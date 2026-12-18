import { getStore } from '@netlify/blobs';

const STORE_NAME = 'aprobamos-visits';
const COUNTERS_KEY = 'counters';
const MAX_RETRIES = 4;
const MAX_DAILY_DAYS = 90;
const MAX_RECENT_EVENTS = 25;

const SUBJECT_ID_RE = /^[a-z0-9-]{1,64}$/;
const GUIDE_KEY_RE = /^[a-z0-9-]{1,64}\/[a-z0-9-]{1,64}$/;
const REFERRER_RE = /^[a-z0-9._-]{1,40}$/;

const BASE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * Devuelve fecha YYYY-MM-DD y hora (0..23) en horario de Argentina (UTC-3).
 */
function getArgentinaDateParts(now = new Date()) {
  const argTime = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  const year = argTime.getUTCFullYear();
  const month = String(argTime.getUTCMonth() + 1).padStart(2, '0');
  const day = String(argTime.getUTCDate()).padStart(2, '0');
  const hour = argTime.getUTCHours();
  return {
    dateKey: `${year}-${month}-${day}`,
    hour,
  };
}

function detectDevice(userAgent = '') {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    return 'tablet';
  }
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

function normalizeHourly(raw) {
  const result = Array(24).fill(0);
  if (Array.isArray(raw)) {
    for (let i = 0; i < 24; i += 1) {
      const val = Number(raw[i]);
      result[i] = Number.isFinite(val) && val > 0 ? val : 0;
    }
  }
  return result;
}

function normalizeDaily(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const entries = Object.entries(raw)
    .filter(([key]) => /^\d{4}-\d{2}-\d{2}$/.test(key))
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-MAX_DAILY_DAYS);

  const normalized = {};
  for (const [dateKey, entry] of entries) {
    if (typeof entry === 'number') {
      normalized[dateKey] = { total: entry, guides: 0 };
    } else if (entry && typeof entry === 'object') {
      normalized[dateKey] = {
        total: Number(entry.total) || 0,
        guides: Number(entry.guides) || 0,
      };
    }
  }
  return normalized;
}

function normalizeCounters(raw) {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const rawDevices = safe.devices && typeof safe.devices === 'object' ? safe.devices : {};

  return {
    total: typeof safe.total === 'number' && Number.isFinite(safe.total) ? safe.total : 0,
    subjects: safe.subjects && typeof safe.subjects === 'object' && !Array.isArray(safe.subjects)
      ? { ...safe.subjects }
      : {},
    guides: safe.guides && typeof safe.guides === 'object' && !Array.isArray(safe.guides)
      ? { ...safe.guides }
      : {},
    daily: normalizeDaily(safe.daily),
    hourly: normalizeHourly(safe.hourly),
    devices: {
      desktop: Number(rawDevices.desktop) || 0,
      mobile: Number(rawDevices.mobile) || 0,
      tablet: Number(rawDevices.tablet) || 0,
    },
    referrers: safe.referrers && typeof safe.referrers === 'object' && !Array.isArray(safe.referrers)
      ? { ...safe.referrers }
      : {},
    recent: Array.isArray(safe.recent) ? safe.recent.slice(0, MAX_RECENT_EVENTS) : [],
  };
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: BASE_HEADERS,
  });
}

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: BASE_HEADERS });
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const store = getStore({ name: STORE_NAME, consistency: 'strong' });

    if (req.method === 'GET') {
      const existing = await store.get(COUNTERS_KEY, { type: 'json' });
      return jsonResponse(normalizeCounters(existing));
    }

    let payload = {};
    try {
      payload = await req.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON body' }, 400);
    }

    const incrementSite = payload?.incrementSite === true;
    const subjectId = typeof payload?.subjectId === 'string' && SUBJECT_ID_RE.test(payload.subjectId)
      ? payload.subjectId
      : null;
    const guideKey = typeof payload?.guideKey === 'string' && GUIDE_KEY_RE.test(payload.guideKey)
      ? payload.guideKey
      : null;
    const referrer = typeof payload?.referrer === 'string' && REFERRER_RE.test(payload.referrer)
      ? payload.referrer
      : 'directo';

    if (!incrementSite && !subjectId && !guideKey) {
      const existing = await store.get(COUNTERS_KEY, { type: 'json' });
      return jsonResponse(normalizeCounters(existing));
    }

    const now = new Date();
    const { dateKey, hour } = getArgentinaDateParts(now);
    const device = detectDevice(req.headers.get('user-agent') || '');

    let latestCounters = normalizeCounters(null);

    for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
      const existing = await store.getWithMetadata(COUNTERS_KEY, { type: 'json' });
      const counters = normalizeCounters(existing?.data);

      if (!counters.daily[dateKey]) {
        counters.daily[dateKey] = { total: 0, guides: 0 };
      }

      if (incrementSite) {
        counters.total += 1;
        counters.daily[dateKey].total += 1;
        counters.hourly[hour] = (counters.hourly[hour] || 0) + 1;
        counters.devices[device] = (counters.devices[device] || 0) + 1;
        counters.referrers[referrer] = (counters.referrers[referrer] || 0) + 1;
      }

      if (subjectId) {
        counters.subjects[subjectId] = (Number(counters.subjects[subjectId]) || 0) + 1;
      }

      if (guideKey) {
        counters.guides[guideKey] = (Number(counters.guides[guideKey]) || 0) + 1;
        counters.daily[dateKey].guides += 1;
      }

      const eventType = guideKey ? 'guide' : subjectId ? 'subject' : 'site';
      counters.recent.unshift({
        ts: now.toISOString(),
        type: eventType,
        subjectId: subjectId || (guideKey ? guideKey.split('/')[0] : null),
        guideId: guideKey ? guideKey.split('/')[1] : null,
        device,
      });
      if (counters.recent.length > MAX_RECENT_EVENTS) {
        counters.recent = counters.recent.slice(0, MAX_RECENT_EVENTS);
      }

      // Mantener solo los últimos MAX_DAILY_DAYS días
      const dailyKeys = Object.keys(counters.daily).sort();
      if (dailyKeys.length > MAX_DAILY_DAYS) {
        const toRemove = dailyKeys.slice(0, dailyKeys.length - MAX_DAILY_DAYS);
        for (const oldKey of toRemove) {
          delete counters.daily[oldKey];
        }
      }

      latestCounters = counters;

      const writeOptions = existing?.etag
        ? { onlyIfMatch: existing.etag }
        : { onlyIfNew: true };

      const result = await store.setJSON(COUNTERS_KEY, counters, writeOptions);
      if (result?.modified) {
        return jsonResponse(counters);
      }
    }

    await store.setJSON(COUNTERS_KEY, latestCounters);
    return jsonResponse(latestCounters);
  } catch (error) {
    console.error('Error in visits function:', error);
    return jsonResponse({ error: 'Unable to process visits' }, 500);
  }
};
