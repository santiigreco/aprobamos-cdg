# 🎯 Aprobamos UTN

Plataforma web de estudio interactivo para estudiantes de la **UTN FRBA**. Nacida originalmente para **Control de Gestión (CDG)**, evolucionó hacia un portal multi-materia que reúne **8 materias** y **22 guías interactivas** con teoría, bancos de preguntas, simulacros de examen, ejercicios resueltos paso a paso, diagramas y calculadoras.

## ✨ Características Principales

- **📚 Portal Multi-Materia**: Selector principal (`Dashboard`) con acceso rápido a todas las materias y sus guías disponibles.
- **🧭 Rutas Hash Compartibles**: Navegación directa mediante `#/`, `#/<materia>` y `#/<materia>/<guia>`, compatible con cualquier hosting estático.
- **🖥️ Guías Interactivas en Pantalla Completa**: Cada guía es una experiencia HTML autónoma que incluye según la materia: bancos de preguntas ordenados por frecuencia, simulacros con corrección automática, modo examen, flashcards, diagramas técnicos SVG, ejercicios resueltos paso a paso y calculadoras interactivas.
- **⭐ Reconocimiento a Autores**: Badges diferenciados por autor en cada guía y resumen automático de contribuciones en la pantalla principal.
- **⚡ Carga Optimizada**: Carga diferida (`React.lazy` + `Suspense`) para las vistas de materias y guías, e imágenes optimizadas.

## 📖 Materias y Guías Disponibles

| Materia | Sigla | Guías disponibles |
| :--- | :---: | :--- |
| **Control de Gestión** | `CDG` | • **1er Parcial** *(S.G.)* — Presupuestos, Ajuste por Inflación, Leasing y más.<br>• **2do Parcial** *(S.G.)* — Banco Maestro de Teoría (Unidades A a X, 285 preguntas con esquemas y gráficos).<br>• **2do Parcial — Teoría y Práctica** *(L.C.)* — Ciclos y NOF, balance corto, ratios, WACC y EVA, CMV, costeo estándar, pronósticos y análisis marginal (V/F y 23 ejercicios resueltos).<br>• **Las 5 Masas Patrimoniales** *(M.A.)* — 2º parcial (cátedra Pelaccini): balance consolidado interactivo, NOF, FM, ST, ratios, 75 fórmulas, teoría de 14 unidades y 66 preguntas.<br>• **FINAL CONTROL DE GESTIÓN** *(B.R.)* — Guía para el final: ejercicios reales de finales (2012 a 2026) por tema, 285 preguntas teóricas con respuesta, flashcards y cuadro interactivo de variables de flujo y stock. |
| **Comercio Exterior** | `CE` | • **1er Parcial** *(S.G.)* — INCOTERMS, territorio aduanero, logística y más.<br>• **2do Parcial** *(S.G.)* — Exportación, contratos, medios de pago, costos FOB y más. |
| **Mantenimiento** | `Mant.` | • **1er Parcial** *(S.G.)* — Teoría general de Mantenimiento.<br>• **2do Parcial** *(S.G.)* — Predictivo, Servicios y Tercerización (U4, U5 y U6), parciales reales, simulador y flashcards.<br>• **Recuperatorio** *(S.G.)* — Reconstrucción del examen real 2026 (Temas 1 a 4).<br>• **Recuperatorio 2do Parcial** *(S.G.)* — Basada en examen real 2026: RCM, Selección Múltiple, GEP, Ultrasonido y técnicas que rotan.<br>• **FINAL MANTENIMIENTO** *(B.R.)* — Guía para el final (U1 a U6): 299 preguntas de parciales y finales con solución, V/F y multiple choice interactivos, gráficos y ejercicios prácticos. |
| **Manejo de Materiales y Distribución en Planta** | `Man. Mat.` | • **Guía Maestra** *(S.G.)* — Guía exhaustiva de parciales ordenada por frecuencia.<br>• **1er Parcial** *(S.G.)* — Manejo de Materiales y equipos.<br>• **2do Parcial — Banco Consolidado** *(M.A.)* — 356 preguntas ordenadas por probabilidad (U3 a U12), 28 diagramas SVG, modo examen y números clave.<br>• **2do Parcial — Guía Maestra** *(S.G.)* — Último parcial Nov 2026, práctica TP4 paso a paso, fórmulas, teoría, 208 preguntas y 76 diagramas técnicos.<br>• **2do Parcial — Simulacros de Examen** *(M.A.)* — 7 exámenes reales de práctica con corrección automática y puntaje. |
| **Análisis Numérico y Cálculo Avanzado** | `AN` | • **Guía Final** *(S.G.)* — Contenidos de Análisis Numérico para el final. |
| **Procesos Industriales** | `PI` | • **2do Parcial** *(L.C.)* — Mecanizado, tratamientos superficiales, utilajes y plásticos.<br>• **Guía para el Final** *(S.G.)* — Práctica + Oral (Final 2026): 16 temas con fórmulas y calculadoras, teoría de 8 unidades, 32 orales, 125 preguntas a desarrollar y entrenador V/F (143 ítems).<br>• *1er Parcial — Próximamente.* |
| **Instalaciones Industriales** | `II` | • **2do Parcial** *(B.R.)* — Instalaciones eléctricas, Motores (U3), Luminotecnia (U2), Combustibles (U6) y Refrigeración (U8). 79 preguntas con teoría, gráficos, práctica y simulacros.<br>• *1er Parcial — Próximamente.* |
| **Estática y Resistencia de los Materiales** | `EyRM` | • **FINAL ESTÁTICA** *(B.R.)* — Guía para el final: práctica por tema con enunciados de finales 2023 a 2026, teoría de 12 temas con preguntas unificadas, V/F, flashcards y marcas Lo sé / Repasar / No lo sé. |
| **Mecánica de los Fluidos** | `MdF` | • **1er Parcial** *(L.C.)* — Viscosidad, manometría, fuerzas sobre superficies planas y curvas, flotación, estabilidad y equilibrio relativo. 50 ejercicios resueltos paso a paso y 11 preguntas teóricas. |
| **Mecánica y Mecanismos** | `MyM` | • **1er Parcial** *(L.C.)* — Cinemática y dinámica del punto material, vibraciones mecánicas, correas y engranajes, más cuerpo rígido, levas y rodamientos. 29 ejercicios resueltos paso a paso y 23 preguntas teóricas, priorizados según 11 parciales relevados y marcados con el profesor que los tomó, con 10 simuladores. |

## 🛠️ Tecnologías Utilizadas

- **React 19**
- **Vite 8** (configurado con `base: './'` para despliegue estático en subdirectorios)
- **CSS Vanilla** (sistema de tokens, modo oscuro y glassmorphism)
- **Lucide React** (iconografía)
- **ESLint 10** (linting)

## 🚀 Instalación y Uso Local

1. **Clonar el repositorio y entrar a la app**:
   ```bash
   git clone https://github.com/santiigreco/aprobamos-cdg.git
   cd aprobamos-cdg/cdg-app
   ```

2. **Instalar las dependencias**:
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo**:
   ```bash
   npm run dev
   ```

4. **Otros scripts disponibles**:
   ```bash
   npm run build    # Genera el build de producción en cdg-app/dist/
   npm run preview  # Previsualiza el build de producción localmente
   npm run lint     # Ejecuta ESLint sobre el proyecto
   ```

## 📁 Estructura del Proyecto

```text
aprobamos-cdg/
├── README.md
└── cdg-app/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   ├── *.html                # Guías interactivas standalone
    │   ├── img/, img_2p/, ...    # Imágenes y recursos estáticos de las guías
    │   ├── favicon.svg
    │   └── logo-utn-frba.png
    └── src/
        ├── App.jsx               # Enrutador hash (#/, #/:subject, #/:subject/:guide) y layout
        ├── index.css             # Tokens CSS globales y estilos base
        ├── App.css
        ├── components/
        │   ├── Dashboard.jsx     # Pantalla inicial de materias y reconocimiento a autores
        │   ├── SubjectHub.jsx    # Selector de guías dentro de una materia
        │   ├── HtmlGuide.jsx     # Visor en pantalla completa de cada guía HTML
        │   └── AuthorBadge.jsx   # Badges de autoría
        └── data/
            └── subjects.js       # Configuración central de materias y guías
```

## ➕ Cómo Agregar una Materia o Guía

1. Guardá el archivo HTML de la guía en `cdg-app/public/` (y sus imágenes o recursos en una subcarpeta dentro de `cdg-app/public/`).
2. Registrá la nueva guía (o materia) en [`cdg-app/src/data/subjects.js`](cdg-app/src/data/subjects.js) indicando `id`, `title`, `author`, `description` y `htmlFile` (por ejemplo `'./mi-guia.html'`).
3. Si agregás una materia con un nuevo ícono de `lucide-react`, asegurate de incluirlo en `ICON_MAP` dentro de `Dashboard.jsx` y `SubjectHub.jsx`.

## 👨‍💻 Autores y Contribuciones

- **Santiago Greco (`S.G.`)** — Creador, desarrollador y autor de guías · GitHub: [@santiigreco](https://github.com/santiigreco)
- **M.A.** — Guías y simulacros de *Control de Gestión* y *Manejo de Materiales*
- **L.C.** — Guías de *Control de Gestión*, *Procesos Industriales*, *Mecánica de los Fluidos* y *Mecánica y Mecanismos*
- **B.R.** — Guías de *Control de Gestión*, *Instalaciones Industriales* y *Mantenimiento*

---
*Hecho con ❤️ para aprobar las materias de la UTN.*
