# Gradiente Lab

Plataforma interactiva en español para aprender Inteligencia Artificial y Machine Learning desde la geometría y los fundamentos matemáticos. Todos los modelos se ejecutan **100% en el navegador**, sin backend.

---

## Qué incluye

- **39 temas (38 laboratorios interactivos + Introducción)** organizados en 8 módulos:
  1. Fundamentos de IA y Matemáticas Visuales
  2. Aprendizaje Supervisado: Regresión
  3. Aprendizaje Supervisado: Clasificación
  4. Métodos Ensemble y Boosting
  5. Aprendizaje No Supervisado y Dimensionalidad
  6. Redes Neuronales desde Cero
  7. Deep Learning Moderno
  8. Refuerzo y Series Temporales
- **14 casos reales (`/casos`)** con simuladores en vivo, variables en unidades reales, análisis de límites en producción y ejercicios interactivos.
- **Rutas de aprendizaje (`/rutas`)** con secuencias guiadas según el punto de partida del estudiante.
- **Modo Versus (`/versus`)** para comparar 7 clasificadores lado a lado sobre el mismo dataset y mover una sonda de predicción sincronizada.
- **Léxico Visual (`/conceptos`)** con 43 conceptos en 6 familias, micro-demos interactivas y un `ConceptDrawer` contextual que se abre desde cualquier laboratorio sin reiniciar su estado.
- **Referencias verificadas (`/referencias`)** con 18 fuentes bibliográficas (libros de texto, recurso web abierto y papers fundacionales) y 176 citas auditadas.
- **Búsqueda global** accesible con `⌘K` / `Ctrl+K`.

---

## Arquitectura pedagógica

Cada laboratorio en `/tema/[algoritmo]` sigue la misma secuencia de 4 capas (`LabLayout`):

1. **Intuición en 30 segundos:** analogía directa y barra de `ConceptChip` clicables con los requisitos previos.
2. **Laboratorio principal (split-screen):** lienzo interactivo 2D/3D con datasets contrastantes y modo de dibujo libre a la izquierda; controles claros, sonda de predicción en vivo y métricas `tabular-nums` a la derecha.
3. **Retos guiados («¿Qué pasa si...?»):** 3 micro-experimentos en un clic que ajustan parámetros y señalan qué observar.
4. **Bajo el Capó (desplegable):** fórmulas KaTeX vinculadas por color a la gráfica, pasos del algoritmo, pros/contras y casos de uso.

---

## Stack técnico

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **UI:** React 19, TypeScript, Tailwind CSS v4
- **Fórmulas matemáticas:** KaTeX
- **Estado y utilidades:** Zustand, Lucide React, Motion
- **Motores ML:** implementaciones puras en TypeScript dentro de `src/lib/ml/`
- **Tipografía:** `Newsreader` (display editorial), `IBM Plex Sans` (cuerpo e interfaz) y `JetBrains Mono` (`tabular-nums`)

---

## Estructura del repositorio

```text
src/
├── app/
│   ├── page.tsx            # Portada editorial, HeroPlayground y Mapa de Conocimiento
│   ├── icon.svg            # Favicon vectorial con el logo de Gradiente Lab
│   ├── tema/[algoritmo]/   # 39 laboratorios interactivos (SSG)
│   ├── casos/              # Catálogo y 14 casos reales con simuladores
│   ├── rutas/              # Rutas guiadas de aprendizaje
│   ├── versus/             # Comparador lado a lado de 7 clasificadores
│   ├── conceptos/          # Léxico Visual interactivo
│   └── referencias/        # Catálogo de bibliografía y citas verificadas
├── components/
│   ├── ui/                 # MathFormula (KaTeX)
│   ├── layout/             # Navbar, Footer, búsqueda global
│   ├── home/               # HeroPlayground, KnowledgeMap, LexiconPreview
│   ├── concepts/           # ConceptTerm, ConceptChip, ConceptDrawer y micro-widgets
│   ├── cases/              # Plantilla de 5 pasos y simuladores de casos reales
│   ├── references/         # Listado y catálogo de citas verificadas
│   ├── mascot/             # Pulpito (OctopusMascot y props temáticos SVG)
│   └── lab/                # InteractiveCanvas2D, LabLayout y diagramas
├── data/                   # curriculum, concepts, references, learning-paths, guides, cases
├── lib/ml/                 # Motores ML puros en TypeScript
└── store/                  # Estado global del ConceptDrawer (Zustand)

docs/                       # Planes por fase y hoja de ruta
```

---

## Desarrollo local y verificación

```bash
# Instalar dependencias
npm install

# Servidor local de desarrollo
npm run dev

# Comprobación estricta de tipos
npx tsc --noEmit

# Linter
npm run lint

# Build de producción y generación estática
npm run build
```

---

## Próximos pasos (`docs/`)

Planes redactados para futuras iteraciones post-despliegue:

- [Fase 7 — Exportables de código dinámicos (Python Jupyter o R)](docs/plan-fase-7-exportables-codigo-jupyter-r.md)
- [Fase 8 — Expansión de Casos Reales (de 14 a 20 casos)](docs/plan-fase-8-expansion-casos-reales.md)
- [Fase 9 — Expansión de Laboratorios con fuentes del repositorio](docs/plan-fase-9-expansion-laboratorios-fuentes.md)

---

## Autor y contacto

Diseñado y desarrollado por **Felipe (FepDev)**:

- Sitio web: [me.fepdev.app](https://me.fepdev.app/)
- GitHub: [github.com/FepDev25](https://github.com/FepDev25)
- Correo: [feliebluesdev@gmail.com](mailto:feliebluesdev@gmail.com)
