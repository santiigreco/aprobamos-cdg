/**
 * subjects.js — Configuración central de materias
 *
 * Para agregar una materia nueva o una guía nueva:
 * 1. Agregar un objeto a este array con la estructura de abajo
 * 2. Agregar un objeto dentro de 'guides' con id (slug para la URL), título y el HTML a mostrar.
 */

export const SUBJECTS = [
  {
    id: 'control-gestion',
    name: 'Control de Gestión',
    shortName: 'CDG',
    level: 5,
    description: 'Guías de estudio interactivo.',
    color: '#3b82f6',
    accentColor: '#8b5cf6',
    icon: 'BookOpen',
    guides: [
      {
        id: '1er-parcial',
        title: '1er Parcial',
        author: 'S.G.',
        description: 'Presupuestos, Ajuste por Inflación, Leasing y más.',
        htmlFile: './guia-cdg.html'
      },
      {
        id: '2do-parcial',
        title: '2do Parcial',
        author: 'S.G.',
        description: 'Banco Maestro de Teoría (Unidades A a X, 285 preguntas con esquemas, gráficos y notas de corrección).',
        htmlFile: './control-gestion-2do-parcial.html'
      },
      {
        id: '2do-parcial-teoria-practica',
        title: '2do Parcial — Teoría y Práctica',
        author: 'L.C.',
        description: 'Ciclos y NOF, balance corto, ratios, WACC y EVA, CMV, costeo estándar, pronósticos y análisis marginal. Teoría, V/F y 23 ejercicios resueltos.',
        htmlFile: './control-de-gestion-2do-parcial.html'
      },
      {
        id: 'las-5-masas-patrimoniales',
        title: 'Las 5 Masas Patrimoniales',
        author: 'M.A.',
        description: '2º parcial (cátedra Pelaccini): balance consolidado interactivo, NOF, FM, ST, ratios, 75 fórmulas con glosario, teoría de 14 unidades y 66 preguntas de examen.',
        htmlFile: './control-gestion-las-5-masas-patrimoniales.html'
      },
      {
        id: 'final',
        title: 'FINAL CONTROL DE GESTIÓN',
        author: 'B.R.',
        description: 'Guía para el final: ejercicios reales de finales (2012 a 2026) agrupados por tema, 285 preguntas teóricas con respuesta ordenadas por fecha, flashcards por tema y cuadro interactivo de variables de flujo y stock.',
        htmlFile: './control-gestion-final.html'
      }
    ]
  },

  {
    id: 'comercio-exterior',
    name: 'Comercio Exterior',
    shortName: 'CE',
    level: 5,
    description: 'Guías de estudio interactivo.',
    color: '#10b981',
    accentColor: '#06b6d4',
    icon: 'Globe',
    guides: [
      {
        id: '1er-parcial',
        title: '1er Parcial',
        author: 'S.G.',
        description: 'INCOTERMS, territorio aduanero, logística y más.',
        htmlFile: './comercio-exterior.html'
      },
      {
        id: '2do-parcial',
        title: '2do Parcial',
        author: 'S.G.',
        description: 'Exportación, contratos, medios de pago, costos FOB y más.',
        htmlFile: './comercio-exterior-2do-parcial.html'
      }
    ]
  },

  {
    id: 'mantenimiento',
    name: 'Mantenimiento',
    shortName: 'Mant.',
    level: 5,
    description: 'Guías de estudio interactivo.',
    color: '#f59e0b',
    accentColor: '#ef4444',
    icon: 'Wrench',
    guides: [
      {
        id: '1er-parcial',
        title: '1er Parcial',
        author: 'S.G.',
        description: 'Teoría general de Mantenimiento.',
        htmlFile: './mantenimiento.html'
      },
      {
        id: '2do-parcial',
        title: '2do Parcial',
        author: 'S.G.',
        description: 'Predictivo, Servicios y Tercerización (U4, U5 y U6). Parciales reales 10/10, simulador y flashcards.',
        htmlFile: './mantenimiento-2do-parcial.html'
      },
      {
        id: 'recuperatorio',
        title: 'Recuperatorio',
        author: 'S.G.',
        description: 'Guía del Recuperatorio reconstruida del examen real 2026 (Temas 1 a 4).',
        htmlFile: './mantenimiento-recuperatorio.html'
      },
      {
        id: 'recuperatorio-2do-parcial',
        title: 'Recuperatorio 2do Parcial',
        author: 'S.G.',
        description: 'Guía definitiva basada en examen real 2026 (Nota 10): RCM, Selección Múltiple, GEP, Ultrasonido y técnicas que rotan.',
        htmlFile: './mantenimiento-recuperatorio-2do-parcial.html'
      },
      {
        id: 'final',
        title: 'FINAL MANTENIMIENTO',
        author: 'B.R.',
        description: 'Guía para el final (U1 a U6): teoría, 299 preguntas de parciales y finales con solución, 97 V/F y 59 multiple choice interactivos, gráficos, cuadro de RCM y ejercicios prácticos.',
        htmlFile: './mantenimiento-final.html'
      }
    ]
  },

  {
    id: 'manejo-materiales',
    name: 'Manejo de Materiales y Distribución en Planta',
    shortName: 'Man. Mat.',
    level: 5,
    description: 'Guías de estudio interactivo.',
    color: '#8b5cf6',
    accentColor: '#d946ef',
    icon: 'Package',
    guides: [
      {
        id: 'guia-maestra',
        title: 'Guía Maestra',
        author: 'S.G.',
        description: 'Guía de estudio exhaustiva de parciales ordenada por frecuencia.',
        htmlFile: './guia-maestra-manejo-materiales.html'
      },
      {
        id: '1er-parcial',
        title: '1er Parcial',
        author: 'S.G.',
        description: 'Manejo de Materiales y equipos.',
        htmlFile: './manejo-materiales.html'
      },
      {
        id: '2do-parcial-banco',
        title: '2do Parcial — Banco Consolidado',
        author: 'M.A.',
        description: '356 preguntas de parciales y finales ordenadas por probabilidad (U3 a U12), con 28 diagramas SVG, modo examen y números clave.',
        htmlFile: './manejo-materiales-2do-parcial.html'
      },
      {
        id: '2do-parcial-guia-maestra',
        title: '2do Parcial — Guía Maestra',
        author: 'S.G.',
        description: 'Último parcial Nov 2026 (11 preg.), práctica TP4 paso a paso, fórmulas clave, teoría de filminas, 208 preguntas y 76 diagramas técnicos (U3, U4, U5, U6, U7.5, U11 y U12).',
        htmlFile: './guia-2do-parcial-manmat.html'
      },
      {
        id: '2do-parcial-simulacros',
        title: '2do Parcial — Simulacros de Examen',
        author: 'M.A.',
        description: '7 exámenes de práctica reales (1 a 5 con múltiple choice, desarrollo y cálculo; 6 y 7 solo choice) con corrección automática y puntaje.',
        htmlFile: './manejo-materiales-2do-parcial-simulacros.html'
      }
    ]
  },

  {
    id: 'analisis-numerico',
    name: 'Análisis Numérico y Cálculo Avanzado',
    shortName: 'AN',
    level: 3,
    description: 'Guías de estudio interactivo.',
    color: '#0ea5e9',
    accentColor: '#0284c7',
    icon: 'Brain',
    guides: [
      {
        id: 'guia-final',
        title: 'Guía Final — Ing. Barbieri',
        author: 'S.G.',
        description: 'Cátedra Ing. Julián Barbieri: teoría, condiciones de convergencia, algoritmos paso a paso, gráficos interactivos y 16 ejercicios reales de exámenes verificados (incluye Final Julio 2026).',
        htmlFile: './guia-final-an.html'
      }
    ]
  },

  {
    id: 'procesos-industriales',
    name: 'Procesos Industriales',
    shortName: 'PI',
    level: 4,
    description: 'Guías de estudio interactivo.',
    color: '#ef4444',
    accentColor: '#f97316',
    icon: 'Cpu',
    guides: [
      {
        id: '1er-parcial',
        title: '1er Parcial',
        description: 'Próximamente se habilitará el contenido.',
        htmlFile: null
      },
      {
        id: '1er-parcial-sede-avellaneda',
        title: '1er Parcial — Sede Avellaneda',
        author: 'B.R.',
        description: 'UTN FRA: obtención de acero, trituración y molienda, separación de sólidos, metales no ferrosos, uniones fijas y soldadura, y conformado. 58 preguntas de 7 parciales por tipo, simulacro, 232 posibles preguntas y 197 esquemas con las filminas originales.',
        htmlFile: './procesos-industriales-1er-parcial-sede-avellaneda.html'
      },
      {
        id: '2do-parcial',
        author: 'L.C.',
        title: '2do Parcial',
        description: 'Mecanizado, tratamientos superficiales, utilajes y plásticos. Ejercicios y teoría ordenados por frecuencia.',
        htmlFile: './procesos-industriales-2do-parcial.html'
      },
      {
        id: 'guia-final',
        title: 'Guía para el Final',
        author: ['S.G.', 'L.C.', 'M.A.'],
        description: 'Práctica + Oral (Final 2026): 16 temas con fórmulas y calculadoras interactivas, teoría de las 8 unidades, 32 orales, 125 preguntas a desarrollar y entrenador V/F (143 ítems).',
        htmlFile: './procesos-industriales-final-2026.html'
      }
    ]
  },

  {
    id: 'estatica-resistencia-materiales',
    name: 'Estática y Resistencia de los Materiales',
    shortName: 'EyRM',
    level: 3,
    description: 'Guías de estudio interactivo.',
    color: '#4c6ef5',
    accentColor: '#7048e8',
    icon: 'BookOpen',
    guides: [
      {
        id: 'final',
        title: 'FINAL ESTÁTICA',
        author: 'B.R.',
        description: 'Guía para el final: práctica por tema (diagramas, reticulados, geometría de masas, axil, torsión, flexión, pandeo y selección de secciones) con los enunciados de finales 2023 a 2026, teoría de 12 temas con preguntas unificadas, V/F, flashcards y marcas Lo sé / Repasar / No lo sé.',
        htmlFile: './estatica-resistencia-materiales-final.html'
      }
    ]
  },
  {
    id: 'instalaciones-industriales',
    name: 'Instalaciones Industriales',
    shortName: 'II',
    level: 4,
    description: 'Guías de estudio interactivo.',
    color: '#eab308',
    accentColor: '#ca8a04',
    icon: 'Zap',
    guides: [
      {
        id: '1er-parcial',
        title: '1er Parcial',
        description: 'Próximamente se habilitará el contenido.',
        htmlFile: null
      },
      {
        id: '2do-parcial',
        title: '2do Parcial',
        author: 'B.R.',
        description: 'Instalaciones eléctricas, Motores (U3), Luminotecnia (U2), Combustibles (U6) y Refrigeración (U8). 79 preguntas con teoría, gráficos, práctica y simulacros.',
        htmlFile: './instalaciones-industriales-2do-parcial.html'
      }
    ]
  },
  {
    id: 'mecanica-fluidos',
    name: 'Mecánica de los Fluidos',
    shortName: 'MdF',
    level: 3,
    description: 'Guías de estudio interactivo.',
    color: '#06b6d4',
    accentColor: '#3b82f6',
    icon: 'Droplets',
    guides: [
      {
        id: '1er-parcial',
        title: '1er Parcial',
        author: 'L.C.',
        description: 'Viscosidad, manometría, fuerzas sobre superficies planas y curvas, flotación, estabilidad y equilibrio relativo. 50 ejercicios resueltos paso a paso y 11 preguntas teóricas ordenados como FULL RESUELTOS, con capturas de parciales, esquemas y animaciones.',
        htmlFile: './mecanica-fluidos-1er-parcial.html'
      }
    ]
  },
  {
    id: 'mecanica-mecanismos',
    name: 'Mecánica y Mecanismos',
    shortName: 'MyM',
    level: 4,
    description: 'Guías de estudio interactivo.',
    color: '#e5484d',
    accentColor: '#257de0',
    icon: 'Cog',
    guides: [
      {
        id: '1er-parcial',
        title: '1er Parcial',
        author: 'L.C.',
        description: 'Cinemática y dinámica del punto material, vibraciones mecánicas, correas y engranajes, más cuerpo rígido, levas y rodamientos tomados en otros cursos. 29 ejercicios resueltos paso a paso y 23 preguntas teóricas con respuesta modelo, priorizados según 11 parciales relevados y marcados con el profesor que los tomó, con fotos de los parciales, diagramas de cuerpo libre y 10 simuladores.',
        htmlFile: './mecanica-mecanismos-1er-parcial.html'
      }
    ]
  },
];

/**
 * Devuelve una materia por su ID.
 * @param {string} id
 * @returns {object|undefined}
 */
export function getSubjectById(id) {
  return SUBJECTS.find(s => s.id === id);
}

/**
 * Devuelve una guía dentro de una materia por su ID.
 * @param {object} subject
 * @param {string} guideId
 * @returns {object|undefined}
 */
export function getGuideById(subject, guideId) {
  return subject?.guides?.find(g => g.id === guideId);
}
