const ENDPOINT = '/.netlify/functions/visits';
const STORAGE_KEY = 'aprobamos_visits_counted_v1';

const numberFormatter = new Intl.NumberFormat('es-AR');

/**
 * Formatea un número de visitas con separador de miles (es-AR).
 * @param {number} count
 * @returns {string}
 */
export function formatVisits(count) {
  return numberFormatter.format(Math.max(0, Math.floor(count)));
}

function readCountedSession() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { site: false, subjects: [], guides: [] };
    const parsed = JSON.parse(raw);
    return {
      site: Boolean(parsed?.site),
      subjects: Array.isArray(parsed?.subjects) ? parsed.subjects : [],
      guides: Array.isArray(parsed?.guides) ? parsed.guides : [],
    };
  } catch {
    return { site: false, subjects: [], guides: [] };
  }
}

function saveCountedSession(state) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar si sessionStorage no está disponible
  }
}

function detectReferrerSource() {
  try {
    const ref = document.referrer;
    if (!ref) return 'directo';
    const url = new URL(ref);
    if (url.hostname === window.location.hostname) return 'directo';

    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host.includes('google.')) return 'google';
    if (host.includes('whatsapp') || host === 'wa.me') return 'whatsapp';
    if (host.includes('instagram')) return 'instagram';
    if (host.includes('t.co') || host.includes('twitter') || host === 'x.com') return 'x-twitter';
    if (host.includes('github')) return 'github';
    if (host.includes('campus') || host.includes('utn.edu.ar')) return 'campus-utn';
    if (host.includes('telegram') || host === 't.me') return 'telegram';
    return host.slice(0, 40).replace(/[^a-z0-9._-]/g, '') || 'otro';
  } catch {
    return 'directo';
  }
}

function normalizeResponse(data) {
  if (!data || typeof data !== 'object' || typeof data.total !== 'number') {
    return null;
  }
  return {
    total: data.total,
    subjects: data.subjects && typeof data.subjects === 'object' ? data.subjects : {},
    guides: data.guides && typeof data.guides === 'object' ? data.guides : {},
    daily: data.daily && typeof data.daily === 'object' ? data.daily : {},
    hourly: Array.isArray(data.hourly) && data.hourly.length === 24 ? data.hourly : Array(24).fill(0),
    devices: data.devices && typeof data.devices === 'object'
      ? {
          desktop: Number(data.devices.desktop) || 0,
          mobile: Number(data.devices.mobile) || 0,
          tablet: Number(data.devices.tablet) || 0,
        }
      : { desktop: 0, mobile: 0, tablet: 0 },
    referrers: data.referrers && typeof data.referrers === 'object' ? data.referrers : {},
    recent: Array.isArray(data.recent) ? data.recent : [],
  };
}

/**
 * Obtiene las métricas actuales sin incrementar contadores (ideal para el panel admin).
 */
export async function fetchVisits() {
  try {
    const response = await fetch(ENDPOINT, { method: 'GET' });
    if (!response.ok) return null;
    return normalizeResponse(await response.json());
  } catch {
    return null;
  }
}

/**
 * Registra (una vez por sesión) las visitas correspondientes a la ruta actual
 * y devuelve los contadores actualizados desde Netlify Functions + Blobs.
 * Falla de forma silenciosa en entorno local sin Netlify Dev.
 *
 * @param {{ subjectId?: string | null, guideId?: string | null }} params
 */
export async function trackAndFetchVisits({ subjectId = null, guideId = null } = {}) {
  const counted = readCountedSession();

  const incrementSite = !counted.site;
  const subjectToCount = subjectId && !counted.subjects.includes(subjectId) ? subjectId : null;
  const guideKey = subjectId && guideId ? `${subjectId}/${guideId}` : null;
  const guideToCount = guideKey && !counted.guides.includes(guideKey) ? guideKey : null;

  const shouldPost = Boolean(incrementSite || subjectToCount || guideToCount);

  try {
    const response = await fetch(ENDPOINT, shouldPost
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            incrementSite,
            subjectId: subjectToCount,
            guideKey: guideToCount,
            referrer: incrementSite ? detectReferrerSource() : undefined,
          }),
        }
      : {
          method: 'GET',
        });

    if (!response.ok) return null;

    const data = normalizeResponse(await response.json());
    if (!data) return null;

    if (shouldPost) {
      if (incrementSite) counted.site = true;
      if (subjectToCount && !counted.subjects.includes(subjectToCount)) {
        counted.subjects.push(subjectToCount);
      }
      if (guideToCount && !counted.guides.includes(guideToCount)) {
        counted.guides.push(guideToCount);
      }
      saveCountedSession(counted);
    }

    return data;
  } catch {
    return null;
  }
}
