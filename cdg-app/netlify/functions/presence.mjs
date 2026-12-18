import { getStore } from '@netlify/blobs';

const STORE_NAME = 'aprobamos-presence';
const ACTIVE_KEY = 'active';
const TTL_MS = 3 * 60 * 1000; // 3 minutos
const MAX_RETRIES = 3;

const SESSION_ID_RE = /^[a-zA-Z0-9_-]{8,48}$/;
const SUBJECT_ID_RE = /^[a-z0-9-]{1,64}$/;

const BASE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function pruneAndSummarize(raw, nowMs) {
  const input = raw && typeof raw === 'object' && raw.sessions && typeof raw.sessions === 'object'
    ? raw.sessions
    : {};

  const activeSessions = {};
  const bySubject = {};
  let online = 0;

  for (const [sid, entry] of Object.entries(input)) {
    if (!entry || typeof entry !== 'object') continue;
    const lastSeen = Number(entry.lastSeen) || 0;
    if (nowMs - lastSeen > TTL_MS) continue;

    const subjectId = typeof entry.subjectId === 'string' && SUBJECT_ID_RE.test(entry.subjectId)
      ? entry.subjectId
      : null;

    activeSessions[sid] = { lastSeen, subjectId };
    online += 1;

    if (subjectId) {
      bySubject[subjectId] = (bySubject[subjectId] || 0) + 1;
    }
  }

  return {
    sessions: activeSessions,
    summary: { online, bySubject },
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
    const nowMs = Date.now();

    if (req.method === 'GET') {
      const existing = await store.get(ACTIVE_KEY, { type: 'json' });
      const { summary } = pruneAndSummarize(existing, nowMs);
      return jsonResponse(summary);
    }

    let payload = {};
    try {
      payload = await req.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON body' }, 400);
    }

    const sessionId = typeof payload?.sessionId === 'string' && SESSION_ID_RE.test(payload.sessionId)
      ? payload.sessionId
      : null;

    if (!sessionId) {
      const existing = await store.get(ACTIVE_KEY, { type: 'json' });
      const { summary } = pruneAndSummarize(existing, nowMs);
      return jsonResponse(summary);
    }

    const isLeave = payload?.action === 'leave';
    const subjectId = typeof payload?.subjectId === 'string' && SUBJECT_ID_RE.test(payload.subjectId)
      ? payload.subjectId
      : null;

    let latestSummary = { online: 0, bySubject: {} };

    for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
      const existing = await store.getWithMetadata(ACTIVE_KEY, { type: 'json' });
      const { sessions } = pruneAndSummarize(existing?.data, nowMs);

      if (isLeave) {
        delete sessions[sessionId];
      } else {
        sessions[sessionId] = { lastSeen: nowMs, subjectId };
      }

      const nextState = { sessions };
      const { summary } = pruneAndSummarize(nextState, nowMs);
      latestSummary = summary;

      const writeOptions = existing?.etag
        ? { onlyIfMatch: existing.etag }
        : { onlyIfNew: true };

      const result = await store.setJSON(ACTIVE_KEY, nextState, writeOptions);
      if (result?.modified) {
        return jsonResponse(summary);
      }
    }

    return jsonResponse(latestSummary);
  } catch (error) {
    console.error('Error in presence function:', error);
    return jsonResponse({ error: 'Unable to process presence' }, 500);
  }
};
