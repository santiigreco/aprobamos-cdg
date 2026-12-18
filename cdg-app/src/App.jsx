import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { SUBJECTS, getGuideById, getSubjectById } from './data/subjects.js';
import { fetchVisits, trackAndFetchVisits } from './utils/visits.js';
import { fetchPresence, sendPresenceHeartbeat, sendPresenceLeave } from './utils/presence.js';
import Dashboard from './components/Dashboard';
import { ArrowLeft } from 'lucide-react';

const SubjectHub = lazy(() => import('./components/SubjectHub'));
const HtmlGuide = lazy(() => import('./components/HtmlGuide'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

const ADMIN_ROUTE_SLUG = '_metrics';
const SECRET_TAP_COUNT = 5;
const SECRET_TAP_WINDOW_MS = 2500;
const PRESENCE_HEARTBEAT_MS = 75_000;

/**
 * Parsea rutas hash del estilo `#/`, `#/<subjectId>`, `#/<subjectId>/<guideId>` y `#/_metrics`.
 * @param {string} hash
 * @returns {{ subjectId: string|null, guideId: string|null, isAdmin: boolean }}
 */
function parseHashRoute(hash) {
  const raw = hash.replace(/^#\/?/, '').trim();
  if (!raw) return { subjectId: null, guideId: null, isAdmin: false };

  const [first, second] = raw
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    });

  if (first === ADMIN_ROUTE_SLUG) {
    return { subjectId: null, guideId: null, isAdmin: true };
  }

  return {
    subjectId: first || null,
    guideId: second || null,
    isAdmin: false,
  };
}

function App() {
  const [route, setRoute] = useState(() => parseHashRoute(window.location.hash));
  const [visitStats, setVisitStats] = useState(null);
  const [presence, setPresence] = useState(null);
  const tapStateRef = useRef({ count: 0, lastTap: 0 });

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo(0, 0);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = useCallback((path) => {
    const targetHash = path.startsWith('#') ? path : `#${path}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, []);

  // Atajo secreto de teclado: Ctrl + Shift + M abre/cierra el panel de métricas
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        navigateTo(route.isAdmin ? '/' : `/${ADMIN_ROUTE_SLUG}`);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigateTo, route.isAdmin]);

  // Truco secreto en desktop y celular: 5 toques rápidos en el emoji 🎯 del título
  const handleSecretEmojiTap = () => {
    const now = Date.now();
    const state = tapStateRef.current;
    if (now - state.lastTap > SECRET_TAP_WINDOW_MS) {
      state.count = 1;
    } else {
      state.count += 1;
    }
    state.lastTap = now;

    if (state.count >= SECRET_TAP_COUNT) {
      state.count = 0;
      navigateTo(`/${ADMIN_ROUTE_SLUG}`);
    }
  };

  const currentSubject = !route.isAdmin && route.subjectId
    ? getSubjectById(route.subjectId)
    : null;
  const matchedGuide = currentSubject && route.guideId
    ? getGuideById(currentSubject, route.guideId)
    : null;
  const activeGuide = matchedGuide?.htmlFile ? matchedGuide : null;

  // Normaliza URLs inválidas o guías aún no disponibles sin ensuciar el historial.
  useEffect(() => {
    if (route.isAdmin) return;
    if (route.subjectId && !currentSubject) {
      window.location.replace('#/');
      return;
    }
    if (currentSubject && route.guideId && !activeGuide) {
      window.location.replace(`#/${currentSubject.id}`);
    }
  }, [route.isAdmin, route.subjectId, route.guideId, currentSubject, activeGuide]);

  useEffect(() => {
    if (route.isAdmin) {
      document.title = 'Métricas · Aprobamos UTN';
    } else if (activeGuide && currentSubject) {
      document.title = `${activeGuide.title} · ${currentSubject.shortName} — Aprobamos UTN`;
    } else if (currentSubject) {
      document.title = `${currentSubject.shortName} — Aprobamos UTN`;
    } else {
      document.title = 'Aprobamos UTN';
    }
  }, [route.isAdmin, currentSubject, activeGuide]);

  const activeSubjectId = currentSubject?.id ?? null;
  const activeGuideId = activeGuide?.id ?? null;

  useEffect(() => {
    let cancelled = false;

    const loader = route.isAdmin
      ? fetchVisits()
      : trackAndFetchVisits({
          subjectId: activeSubjectId,
          guideId: activeGuideId,
        });

    loader.then((stats) => {
      if (!cancelled && stats) {
        setVisitStats(stats);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [route.isAdmin, activeSubjectId, activeGuideId]);

  const handleRefreshVisits = useCallback(async () => {
    const [stats, live] = await Promise.all([fetchVisits(), fetchPresence()]);
    if (stats) {
      setVisitStats(stats);
    }
    if (live) {
      setPresence(live);
    }
  }, []);

  // Presencia en vivo ("Estudiando ahora")
  useEffect(() => {
    let cancelled = false;

    const ping = () => {
      if (document.visibilityState === 'hidden') return;
      const req = route.isAdmin
        ? fetchPresence()
        : sendPresenceHeartbeat({ subjectId: activeSubjectId });
      req.then((live) => {
        if (!cancelled && live) {
          setPresence(live);
        }
      });
    };

    ping();
    const intervalId = window.setInterval(ping, PRESENCE_HEARTBEAT_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        ping();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [route.isAdmin, activeSubjectId]);

  useEffect(() => {
    const handlePageHide = () => {
      if (!route.isAdmin) {
        sendPresenceLeave();
      }
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => window.removeEventListener('pagehide', handlePageHide);
  }, [route.isAdmin]);

  const isAdminView = route.isAdmin;
  const isDashboard = !isAdminView && !currentSubject;
  const isSubjectHub = Boolean(!isAdminView && currentSubject && !activeGuide);
  const isHtmlGuide = Boolean(!isAdminView && currentSubject && activeGuide);

  return (
    <div className="app-container">
      {/* ── NAVBAR (oculto en vistas fullscreen y panel admin) ── */}
      {!isHtmlGuide && !isAdminView && (
        <nav className="navbar animate-fade-in">
          <div className="flex align-center gap-4">
            {isSubjectHub && (
              <a
                href="#/"
                className="btn btn-outline"
                style={{ textDecoration: 'none' }}
              >
                <ArrowLeft size={18} /> Materias
              </a>
            )}
            <h2 className="title" style={{ fontSize: '1.5rem', marginBottom: 0 }}>
              {currentSubject ? (
                <>
                  {currentSubject.shortName} — Aprobamos UTN{' '}
                  <span className="emoji" onClick={handleSecretEmojiTap}>🎯</span>
                </>
              ) : (
                <>
                  Aprobamos UTN{' '}
                  <span className="emoji" onClick={handleSecretEmojiTap}>🎯</span>
                </>
              )}
            </h2>
          </div>
          {isDashboard && (
            <img
              src="./logo-utn-frba.png"
              alt="UTN.BA — Universidad Tecnológica Nacional Facultad Regional Buenos Aires"
              style={{
                height: 'clamp(28px, 5vw, 42px)',
                width: 'auto',
                display: 'block',
                opacity: 0.92,
              }}
            />
          )}
        </nav>
      )}

      {/* ── VISTAS ── */}
      {isDashboard && (
        <Dashboard subjects={SUBJECTS} visitStats={visitStats} presence={presence} />
      )}

      {isAdminView && (
        <Suspense fallback={<div className="text-center mt-8" style={{ color: 'var(--text-secondary)' }}>Cargando métricas...</div>}>
          <AdminDashboard
            subjects={SUBJECTS}
            visitStats={visitStats}
            presence={presence}
            onRefresh={handleRefreshVisits}
            onClose={() => navigateTo('/')}
          />
        </Suspense>
      )}

      {currentSubject && (
        <Suspense fallback={<div className="text-center mt-8" style={{ color: 'var(--text-secondary)' }}>Cargando...</div>}>
          {isSubjectHub && (
            <SubjectHub subject={currentSubject} visitStats={visitStats} presence={presence} />
          )}

          {isHtmlGuide && (
            <HtmlGuide
              guide={activeGuide}
              htmlFile={activeGuide.htmlFile}
              onBack={() => navigateTo(`/${currentSubject.id}`)}
            />
          )}
        </Suspense>
      )}
    </div>
  );
}

export default App;
