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
    // Ignorar si sessionStorage no está disponible (modo privado estricto, etc.)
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
  };
}

/**
 * Registra (una vez por sesión) las visitas correspondientes a la ruta actual
 * y devuelve los contadores actualizados desde Netlify Functions + Blobs.
 * Falla de forma silenciosa en entorno local sin Netlify Dev.
 *
 * @param {{ subjectId?: string | null, guideId?: string | null }} params
 * @returns {Promise<{ total: number, subjects: Record<string, number>, guides: Record<string, number> } | null>}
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
