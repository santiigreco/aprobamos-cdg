import { getStore } from '@netlify/blobs';

const STORE_NAME = 'aprobamos-visits';
const COUNTERS_KEY = 'counters';
const MAX_RETRIES = 4;

const SUBJECT_ID_RE = /^[a-z0-9-]{1,64}$/;
const GUIDE_KEY_RE = /^[a-z0-9-]{1,64}\/[a-z0-9-]{1,64}$/;

const BASE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function normalizeCounters(raw) {
  const safe = raw && typeof raw === 'object' ? raw : {};
  return {
    total: typeof safe.total === 'number' && Number.isFinite(safe.total) ? safe.total : 0,
    subjects: safe.subjects && typeof safe.subjects === 'object' && !Array.isArray(safe.subjects)
      ? { ...safe.subjects }
      : {},
    guides: safe.guides && typeof safe.guides === 'object' && !Array.isArray(safe.guides)
      ? { ...safe.guides }
      : {},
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

    if (!incrementSite && !subjectId && !guideKey) {
      const existing = await store.get(COUNTERS_KEY, { type: 'json' });
      return jsonResponse(normalizeCounters(existing));
    }

    let latestCounters = normalizeCounters(null);

    for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
      const existing = await store.getWithMetadata(COUNTERS_KEY, { type: 'json' });
      const counters = normalizeCounters(existing?.data);

      if (incrementSite) {
        counters.total += 1;
      }
      if (subjectId) {
        counters.subjects[subjectId] = (Number(counters.subjects[subjectId]) || 0) + 1;
      }
      if (guideKey) {
        counters.guides[guideKey] = (Number(counters.guides[guideKey]) || 0) + 1;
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

    // Fallback final si hubo alta concurrencia en todos los reintentos
    await store.setJSON(COUNTERS_KEY, latestCounters);
    return jsonResponse(latestCounters);
  } catch (error) {
    console.error('Error in visits function:', error);
    return jsonResponse({ error: 'Unable to process visits' }, 500);
  }
};
