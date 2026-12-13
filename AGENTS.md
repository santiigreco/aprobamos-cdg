# AGENTS.md — Aprobamos UTN (`aprobamos-cdg`)

Guía oficial para agentes de IA y colaboradores que trabajen en este repositorio.
Leé este archivo completo antes de crear, modificar o subir una guía nueva.

---

## 1. Qué es este proyecto

**Aprobamos UTN** es un portal web estático multi-materia para estudiantes de la **UTN FRBA**.

- **Stack**: React 19 + Vite 8 + CSS vanilla + `lucide-react`. Sin backend.
- **Ruteo**: Hash routing (`#/`, `#/<subjectId>`, `#/<subjectId>/<guideId>`) manejado en `cdg-app/src/App.jsx`.
- **Guías**: Cada guía es un archivo **HTML standalone** servido desde `cdg-app/public/` y renderizado en pantalla completa dentro de un `<iframe>` por `HtmlGuide.jsx`.
- **Deploy**: Estático (`cdg-app/dist/`) con `base: './'` en `vite.config.js`. **No mover ni renombrar la carpeta `cdg-app/`**, ya que el hosting apunta a ella.

---

## 2. Estructura del repositorio

```text
aprobamos-cdg/
├── AGENTS.md                        ← esta guía (fuente de verdad para agentes)
├── README.md                        ← documentación general y tabla de materias
└── cdg-app/                         ← aplicación React + Vite
    ├── index.html
    ├── package.json
    ├── vite.config.js               ← mantener `base: './'`
    ├── eslint.config.js
    ├── public/
    │   ├── *.html                   ← guías interactivas standalone
    │   ├── favicon.svg
    │   ├── logo-utn-frba.png
    │   └── <subcarpetas-de-assets>/ ← imágenes/recursos de cada guía
    └── src/
        ├── App.jsx                  ← enrutador hash y layout
        ├── index.css / App.css      ← tokens CSS globales y glassmorphism
        ├── data/
        │   └── subjects.js          ← CATÁLOGO CENTRAL de materias y guías
        └── components/
            ├── Dashboard.jsx        ← pantalla principal agrupada por nivel + autores
            ├── SubjectHub.jsx       ← selector de guías de una materia
            ├── HtmlGuide.jsx        ← visor iframe fullscreen + botón "Volver"
            └── AuthorBadge.jsx      ← badges con color por autor
```

---

## 3. Cómo agregar una guía nueva (materia existente)

Seguí estos 3 pasos en orden:

### Paso 1: Guardar el HTML (y sus assets) en `cdg-app/public/`

- **Nombre del archivo**: `kebab-case`, todo en minúsculas, sin espacios, sin tildes ni caracteres especiales.
  - Convención recomendada: `<materia>-<instancia>.html`
  - Ejemplos: `mecanica-fluidos-2do-parcial.html`, `procesos-industriales-1er-parcial.html`, `analisis-numerico-final.html`.
- **Assets locales (imágenes, diagramas externos)**:
  - Guardalos en una subcarpeta propia dentro de `cdg-app/public/` (por ejemplo `cdg-app/public/img-<materia>-<instancia>/`).
  - Referencialos **siempre con rutas relativas** (`./img-.../archivo.webp`), **nunca** con rutas absolutas (`/img-.../archivo.webp`), porque el sitio usa `base: './'` y puede desplegarse en un subdirectorio.
  - Optimizá las imágenes antes de subirlas (preferir `.svg` inline, `.webp` o `.jpg` liviano). Evitá subir fotos sin comprimir de varios MB.

### Paso 2: Registrar la guía en `cdg-app/src/data/subjects.js`

Agregá un objeto dentro del array `guides` de la materia correspondiente:

```js
{
  id: '2do-parcial',                         // slug único en kebab-case → URL: #/<materia>/<id>
  title: '2do Parcial',                      // título visible en la tarjeta y <title>
  author: 'S.G.',                            // iniciales del autor, o array ['S.G.', 'L.C.'] si hay coautores
  description: 'Resumen claro de temas, cátedra/profesor si aplica y cantidad de ejercicios o preguntas.',
  htmlFile: './<materia>-2do-parcial.html',  // ruta relativa desde public/ (o null si es "Próximamente")
}
```

Reglas de campos:
- `id` debe ser único dentro de la materia y usar solo minúsculas, números y guiones.
- `htmlFile` debe empezar con `./` y coincidir **exactamente** (incluyendo mayúsculas/minúsculas) con el archivo en `cdg-app/public/`.
- Si una guía es colaborativa, usá un array en `author`: `author: ['S.G.', 'L.C.']`. Tanto `AuthorBadge.jsx` como el bloque de reconocimiento en `Dashboard.jsx` soportan arrays automáticamente.

### Paso 3: Actualizar `README.md` (opcional pero recomendado)

Si agregaste una guía nueva o una materia nueva, actualizá la tabla de **Materias y Guías Disponibles** en el `README.md` de la raíz.

---

## 4. Cómo agregar una materia nueva

1. Agregá un objeto al array `SUBJECTS` en `cdg-app/src/data/subjects.js`:
   ```js
   {
     id: 'nombre-materia',              // kebab-case → URL: #/nombre-materia
     name: 'Nombre Completo de la Materia',
     shortName: 'SIGLA',                // ej: 'CDG', 'MyM', 'MdF'
     level: 4,                          // nivel de la carrera (1 a 5). Agrupa en Dashboard de 5° a 1°
     description: 'Guías de estudio interactivo.',
     color: '#3b82f6',                  // color principal hex
     accentColor: '#8b5cf6',            // color secundario hex
     icon: 'BookOpen',                  // nombre de ícono en ICON_MAP de Dashboard.jsx
     guides: [ /* ... */ ],
   }
   ```
2. **Íconos disponibles sin tocar componentes** (`ICON_MAP` en `cdg-app/src/components/Dashboard.jsx`):
   `BookOpen`, `Brain`, `Globe`, `Wrench`, `FlaskConical`, `Cpu`, `BarChart3`, `Package`, `Zap`, `Droplets`, `Cog`.
   - Si necesitás otro ícono de `lucide-react`, importalo y agregalo a `ICON_MAP` en `cdg-app/src/components/Dashboard.jsx` (y en `cdg-app/src/components/SubjectHub.jsx` para mantenerlos sincronizados).

---

## 5. Cómo agregar un autor nuevo

- Podés poner cualquier inicial en `author` (ej. `'J.P.'`) y automáticamente recibirá el badge estilo `DEFAULT` (ámbar) y aparecerá en el bloque **"Reconocimiento a los autores"** del Dashboard (que solo cuenta guías con `author` y `htmlFile` no nulo).
- Si querés asignarle un color propio, agregá su clave (iniciales en mayúsculas **sin puntos ni espacios**, ej. `JP`) en `AUTHOR_PRESETS` dentro de `cdg-app/src/components/AuthorBadge.jsx`.

---

## 6. Estándar para las guías HTML standalone

Cada archivo en `cdg-app/public/*.html` debe cumplir con lo siguiente:

1. **Autocontenido**: HTML + CSS + JS propio. Puede usar CDNs estables (ej. KaTeX, MathJax, Google Fonts) si hace falta, pero nunca importar módulos del bundle React.
2. **Respetar el botón flotante del visor**: `HtmlGuide.jsx` superpone en la esquina superior izquierda (`top: 1rem; left: 1rem; z-index: 60`) el botón **"← Volver a guías"** y el badge del autor.
   - Dejá espacio suficiente arriba (por ejemplo `padding-top: 4rem` en el header/hero o una barra superior libre a la izquierda) para que ese botón **no tape el título, pestañas ni el botón de menú** de tu guía en desktop ni en mobile.
3. **Responsive**: debe leerse y usarse bien tanto en celular como en escritorio (evitar tablas o ecuaciones que desborden sin scroll horizontal).
4. **Rutas relativas**: cualquier imagen, audio o recurso local referenciado desde el HTML debe usar `./...`.
5. **No tocar otras guías**: limitá tus cambios a la guía en la que estás trabajando y a los archivos de registro (`subjects.js`, `AuthorBadge.jsx`, `Dashboard.jsx`, `README.md` si aplica).

---

## 7. Reglas de código de la app React (`cdg-app/src/`)

- **No usar Tailwind**. Usá los tokens CSS de `src/index.css` (`.glass-panel`, `.btn`, `.btn-outline`, `.pdf-grid`, `.pdf-card`, variables `--bg-color`, `--text-primary`, `--text-secondary`, etc.) o estilos inline consistentes.
- **No agregar dependencias** en `package.json` salvo que sea estrictamente necesario.
- **No hardcodear datos de materias o guías en componentes**: todo va en `src/data/subjects.js`.
- Mantener `base: './'` en `cdg-app/vite.config.js`.

---

## 8. Flujo de Git y checklist antes de subir cambios

### Ramas y commits
- Creá una rama descriptiva desde `main`:
  - `feat/<materia>-<guia>` (ej. `feat/mecanica-fluidos-2do-parcial`)
  - `fix/<materia>-<detalle>`
- Usá mensajes de commit claros:
  - `feat(<materia>): agregar guía de 2do parcial`
  - `fix(<materia>): corregir fórmula en ejercicio 4`
- **No commitear**: `node_modules/`, `dist/`, PDFs crudos de apuntes, archivos temporales ni capturas sin usar.

### Checklist obligatorio antes de hacer push / abrir PR

Ejecutá desde `cdg-app/`:

```bash
npm run lint    # Debe pasar sin errores
npm run build   # Debe compilar sin errores en dist/
```

Además verificá manualmente:
1. El archivo HTML existe en `cdg-app/public/` y su nombre coincide exactamente con `htmlFile` en `cdg-app/src/data/subjects.js`.
2. Todas las imágenes/assets referenciados existen y usan rutas relativas (`./...`).
3. Al abrir la guía con `npm run dev` en `#/<materia>/<guia>`, el botón flotante **"Volver a guías"** no tapa elementos importantes del header.
4. No se modificaron archivos de otras materias sin querer (`git status` / `git diff --stat`).
