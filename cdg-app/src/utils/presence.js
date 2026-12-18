const ENDPOINT = '/.netlify/functions/presence';
const SESSION_KEY = 'aprobamos_presence_sid_v1';

function createSessionId() {
  try {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID().replace(/-/g, '');
    }
  } catch {
    // fallback
  }
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export function getPresenceSessionId() {
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = createSessionId();
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return createSessionId();
  }
}

function normalizePresence(data) {
  if (!data || typeof data !== 'object' || typeof data.online !== 'number') {
    return null;
  }
  return {
    online: Math.max(0, Math.floor(data.online)),
    bySubject: data.bySubject && typeof data.bySubject === 'object' ? data.bySubject : {},
  };
}

/**
 * Envía un heartbeat de presencia activa y devuelve cuántos estudiantes están en línea.
 */
export async function sendPresenceHeartbeat({ subjectId = null } = {}) {
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: getPresenceSessionId(),
        subjectId,
      }),
    });
    if (!response.ok) return null;
    return normalizePresence(await response.json());
  } catch {
    return null;
  }
}

/**
 * Lee la presencia activa sin registrar sesión (ideal para el panel admin).
 */
export async function fetchPresence() {
  try {
    const response = await fetch(ENDPOINT, { method: 'GET' });
    if (!response.ok) return null;
    return normalizePresence(await response.json());
  } catch {
    return null;
  }
}

/**
 * Notifica la salida de la pestaña usando sendBeacon para liberar la sesión al instante.
 */
export function sendPresenceLeave() {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') {
      return;
    }
    const payload = JSON.stringify({
      sessionId: getPresenceSessionId(),
      action: 'leave',
    });
    const blob = new Blob([payload], { type: 'application/json' });
    navigator.sendBeacon(ENDPOINT, blob);
  } catch {
    // ignorar en cierre de pestaña
  }
}
