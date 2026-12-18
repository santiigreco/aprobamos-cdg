import React, { Suspense, lazy, useEffect, useState } from 'react';
import { SUBJECTS, getGuideById, getSubjectById } from './data/subjects.js';
import { trackAndFetchVisits } from './utils/visits.js';
import Dashboard from './components/Dashboard';
import { ArrowLeft } from 'lucide-react';

const SubjectHub = lazy(() => import('./components/SubjectHub'));
const HtmlGuide = lazy(() => import('./components/HtmlGuide'));

/**
 * Parsea rutas hash del estilo `#/`, `#/<subjectId>` y `#/<subjectId>/<guideId>`.
 * @param {string} hash
 * @returns {{ subjectId: string|null, guideId: string|null }}
 */
function parseHashRoute(hash) {
  const raw = hash.replace(/^#\/?/, '').trim();
  if (!raw) return { subjectId: null, guideId: null };

  const [subjectId, guideId] = raw
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    });

  return {
    subjectId: subjectId || null,
    guideId: guideId || null,
  };
}

function App() {
  const [route, setRoute] = useState(() => parseHashRoute(window.location.hash));
  const [visitStats, setVisitStats] = useState(null);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo(0, 0);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const currentSubject = route.subjectId ? getSubjectById(route.subjectId) : null;
  const matchedGuide = currentSubject && route.guideId
    ? getGuideById(currentSubject, route.guideId)
    : null;
  const activeGuide = matchedGuide?.htmlFile ? matchedGuide : null;

  // Normaliza URLs inválidas o guías aún no disponibles sin ensuciar el historial.
  useEffect(() => {
    if (route.subjectId && !currentSubject) {
      window.location.replace('#/');
      return;
    }
    if (currentSubject && route.guideId && !activeGuide) {
      window.location.replace(`#/${currentSubject.id}`);
    }
  }, [route.subjectId, route.guideId, currentSubject, activeGuide]);

  useEffect(() => {
    if (activeGuide && currentSubject) {
      document.title = `${activeGuide.title} · ${currentSubject.shortName} — Aprobamos UTN`;
    } else if (currentSubject) {
      document.title = `${currentSubject.shortName} — Aprobamos UTN`;
    } else {
      document.title = 'Aprobamos UTN';
    }
  }, [currentSubject, activeGuide]);

  const activeSubjectId = currentSubject?.id ?? null;
  const activeGuideId = activeGuide?.id ?? null;

  useEffect(() => {
    let cancelled = false;

    trackAndFetchVisits({
      subjectId: activeSubjectId,
      guideId: activeGuideId,
    }).then((stats) => {
      if (!cancelled && stats) {
        setVisitStats(stats);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeSubjectId, activeGuideId]);

  const navigateTo = (path) => {
    const targetHash = path.startsWith('#') ? path : `#${path}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  };

  const isDashboard = !currentSubject;
  const isSubjectHub = Boolean(currentSubject && !activeGuide);
  const isHtmlGuide = Boolean(currentSubject && activeGuide);

  return (
    <div className="app-container">
      {/* ── NAVBAR (oculto en vistas directas que usan pantalla completa) ── */}
      {!isHtmlGuide && (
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
                <>{currentSubject.shortName} — Aprobamos UTN <span className="emoji">🎯</span></>
              ) : (
                <>Aprobamos UTN <span className="emoji">🎯</span></>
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
        <Dashboard subjects={SUBJECTS} visitStats={visitStats} />
      )}

      {currentSubject && (
        <Suspense fallback={<div className="text-center mt-8" style={{ color: 'var(--text-secondary)' }}>Cargando...</div>}>
          {isSubjectHub && (
            <SubjectHub subject={currentSubject} visitStats={visitStats} />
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
