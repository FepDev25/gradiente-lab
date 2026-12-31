<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Gradiente Lab — Guía del Repositorio y Agentes

## 1. Propósito del Proyecto
**Gradiente Lab** es una plataforma web interactiva (en español, pensada para publicación estática/SSG) para aprender Inteligencia Artificial y Machine Learning desde los fundamentos matemáticos y geométricos hasta algoritmos clásicos, ensembles, redes neuronales, Deep Learning y aprendizaje por refuerzo.

Principio rector: **visualmente sorprendente, pero siempre al servicio de la comprensión.** Ninguna animación ni color es decorativo; todo movimiento y matiz representa una magnitud matemática o didáctica real.

## 2. Arquitectura Pedagógica (4 Capas por Laboratorio)
Todo algoritmo en `/tema/[slug]` debe utilizar `LabLayout` y respetar esta secuencia:
1. **Intuición en 30 segundos:** Analogía clara + barra de `ConceptChip` clicables con los conceptos previos del algoritmo.
2. **Laboratorio Principal (Split-Screen):**
   - Izquierda: Lienzo interactivo 2D/3D + selector de **3 a 5 datasets contrastantes** + modo Dibujo Libre.
   - Derecha: Controles con nombres claros (no solo símbolos), sonda de predicción en vivo y métricas `tabular-nums`.
3. **Retos Guiados ("¿Qué pasa si...?"):** 3 micro-experimentos en un clic que ajustan parámetros y explican qué observar.
4. **Bajo el Capó (Desplegable):** Fórmulas KaTeX con colores vinculados a la gráfica, pasos del algoritmo y pros/contras/casos de uso.

## 3. Sistema Visual — Dirección A (*Laboratorio Editorial Científico*)
Modo claro de alta precisión (inspirado en *Distill*, *Brilliant* y diseño industrial suizo).

### Tokens de Color (`src/app/globals.css`)
- **Superficies:** `--bg-canvas: #F7F8FA`, `--bg-surface: #FFFFFF`, `--bg-subtle: #F1F3F7`
- **Bordes / Rejillas:** `--border-subtle: #E2E6EC`, `--border-strong: #CBD5E1`
- **Tinta:** `--ink-primary: #111827`, `--ink-secondary: #4B5563`, `--ink-muted: #6B7280`
- **Colores Semánticos (reservados solo para datos y matemáticas):**
  - `--data-a: #2563EB` (Cobalt Blue — Clase A / señal)
  - `--data-b: #D97706` (Burnt Amber — Clase B / frontera / destacado)
  - `--data-ok: #059669` (Emerald — convergencia / acierto)
  - `--data-err: #DC2626` (Crimson — error / *loss*)

### Tipografía
- Títulos / Display editorial: **`Newsreader`** (`.font-editorial`)
- Interfaz y cuerpo: **`IBM Plex Sans`**
- Parámetros, coordenadas, matrices y métricas: **`JetBrains Mono`** con `font-variant-numeric: tabular-nums` (`.font-mono-tabular`)

### Reglas de Oficio UI
- **Radios anidados:** Cuando un elemento redondeado va dentro de otro con padding `< 32px`, `inner_radius = outer_radius - gap` (ej.: `rounded-2xl` 16px con `p-2` 8px → `rounded-lg` 8px).
- **Bordes completos:** Usar `1px solid var(--border-subtle)` en los 4 lados o sin borde. **Nunca** usar `border-l-4` en tarjetas.
- **Movimiento:** Curva base `cubic-bezier(0.22, 1, 0.36, 1)`; animar solo `transform` y `opacity`; respetar siempre `@media (prefers-reduced-motion: reduce)`.
- **Redacción:** Español técnico claro, preciso y directo. Evitar palabras vacías de marketing (*revoluciona, potencia, de vanguardia, sin esfuerzo, lleva al siguiente nivel*).

## 4. Estructura de Carpetas
```text
src/
├── app/
│   ├── layout.tsx              # Fuentes, KaTeX CSS, OpenGraph, Navbar, Footer, ConceptDrawer
│   ├── globals.css             # Tokens Dirección A, rejilla técnica, sliders
│   ├── sitemap.ts / robots.ts  # SEO para despliegue estático
│   ├── page.tsx                # Portada editorial + HeroPlayground + Mapa de Conocimiento
│   ├── conceptos/page.tsx      # Léxico Visual con buscador, filtros y micro-widgets
│   ├── referencias/page.tsx    # Bibliografía verificada (18 fuentes, 176 citas) con filtros y anclas
│   ├── versus/page.tsx         # Modo Versus (comparador lado a lado de 7 clasificadores)
│   └── tema/[algoritmo]/       # 39 laboratorios interactivos (38 algoritmos + Introducción)
├── components/
│   ├── ui/MathFormula.tsx      # Renderizado KaTeX
│   ├── layout/                 # Navbar, Footer
│   ├── home/                   # HeroPlayground, KnowledgeMap, LexiconPreview
│   ├── concepts/               # ConceptTerm, ConceptChip, ConceptDrawer + widgets/
│   ├── references/             # VerifiedReferencesList, ReferencesCatalog
│   └── lab/                    # InteractiveCanvas2D, LabLayout, MetricCurve, NetworkDiagram, TreeDiagram, Dendrogram
├── data/
│   ├── curriculum.ts           # Fuente única de los 8 módulos y 39 temas (38 algoritmos + Introducción)
│   ├── concepts.ts             # Fuente única del Léxico Visual (6 familias, 43 conceptos)
│   └── references.ts           # Catálogo tipado de 18 fuentes y 176 citas verificadas (temas y conceptos)
├── lib/ml/                     # Motores ML puros en TS (types, math, datasets, fundamentals, knn, optimization,
│                               # regression, svm, kmeans, mlp, trees, ensembles, probabilistic, unsupervised, deep, rl, timeseries)
└── store/useConceptStore.ts    # Estado global Zustand del Drawer contextual de conceptos
```

## 5. Convención del Léxico Visual
- Todos los conceptos previos a los algoritmos se definen **una sola vez** en `src/data/concepts.ts`.
- Dentro de las explicaciones de cualquier laboratorio, usar `<ConceptTerm id="...">término</ConceptTerm>` (subrayado punteado clicable) y en la cabecera usar `<ConceptChip id="..." />`.
- Ambos abren `ConceptDrawer` mediante `useConceptStore` **sin desmontar ni reiniciar el estado del laboratorio**.
- Los conceptos clave cuentan con micro-visualizaciones interactivas de 5 segundos en `src/components/concepts/widgets/` registradas en `ConceptWidgetRenderer.tsx`.

## 6. Convención de Git y Commits Atómicos
- Hacer un **commit atómico** al completar cada unidad lógica de trabajo.
- Formato recomendado: `chore:`, `feat(ui):`, `feat(data):`, `feat(concepts):`, `feat(lab):`, `feat(home):`, `fix(ui):` con descripción concisa en español.
- No incluir archivos temporales, credenciales ni artefactos de build.

## 7. Comandos de Verificación
```bash
npx tsc --noEmit     # Comprobación estricta de TypeScript
npm run lint         # Linter ESLint
npm run build        # Build de producción y generación estática
npm run dev          # Servidor local de desarrollo
```
