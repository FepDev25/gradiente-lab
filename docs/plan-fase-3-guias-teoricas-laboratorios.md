# Plan — Fase 3: Guías Teóricas Paso a Paso en Laboratorios

> **Estado:** Planificado (sesión independiente)  
> **Dependencias previas:** Ninguna bloqueante (puede ejecutarse después de Fase 2 para reutilizar `<ConceptTerm>` con explicaciones profundas).  
> **Sistema visual:** Dirección A (*Laboratorio Editorial Científico* — `AGENTS.md`).

---

## 1. Objetivo

Añadir a cada laboratorio (`/tema/[algoritmo]`) un botón de **"Guía teórica paso a paso"** que abra un **modal de lectura editorial** (`max-w-3xl`, estilo *Distill*) con teoría completa, accesible para principiantes y vinculada visualmente al experimento interactivo, **sin desmontar ni reiniciar** el estado del laboratorio que queda debajo.

---

## 2. Por qué NO inflar los 38 archivos de página

Cada archivo en `src/app/tema/[algoritmo]/page.tsx` ya encapsula lógica interactiva y controles. Repetir código de modal y teoría allí volvería costoso mantener 38 rutas.  
**Decisión arquitectónica:**
- Centralizar las guías como datos estructurados y tipados en `src/data/guides/`.
- Renderizar el botón y el modal automáticamente dentro de `src/components/lab/LabLayout.tsx` en función del `slug` de la ruta (o prop opcional `guideSlug` / `topicSlug`).
- Si un tema aún no tiene guía redactada, el botón no se muestra (degradación limpia que permite lanzar la primera tanda de 10 temas y escalar progresivamente hasta los 38).

---

## 3. Anatomía Estándar de Cada Guía (6 Secciones)

Pensada para que un usuario nuevo entienda el algoritmo de principio a fin antes o durante el experimento:

1. **¿Qué problema resuelve?** — Analogía cotidiana y objetivo en 2–3 párrafos sin jerga.
2. **Cómo funciona paso a paso** — Secuencia numerada clara con un **ejemplo numérico pequeño resuelto a mano** (3–5 datos) y **código de color vinculado a la fórmula y a la gráfica** (propuesta adicional aprobada #3).
3. **La fórmula desarmada pieza por pieza** — Fórmula principal KaTeX con leyenda tabla/lista que traduce cada símbolo a español llano (`--data-a`, `--data-b`, `--data-ok`, `--data-err`).
4. **Diagrama visual editorial** — Ilustración SVG limpia y ligera (o referencia a componente reutilizable en `src/components/lab/guides/`) que refuerza la geometría o flujo del algoritmo.
5. **Errores típicos de principiante y cuándo NO usarlo** — 2–4 trampas comunes y alternativas recomendadas.
6. **Puente de regreso al laboratorio** — 1–2 frases concretas invitando a cerrar el modal y mover un control específico del lienzo para comprobar la teoría en vivo.

---

## 4. Arquitectura de Archivos

```text
src/
├── data/guides/
│   ├── types.ts              # Interfaces GuideDefinition, GuideSection, FormulaPart, WorkedStep
│   ├── index.ts              # Registro central getGuideBySlug(slug), hasGuide(slug)
│   ├── fundamentos.ts        # Guías del Módulo 1 (5 temas)
│   ├── regresion.ts          # Guías del Módulo 2 (primero Regresión Lineal)
│   ├── clasificacion.ts      # Guías del Módulo 3 (primero Regresión Logística y KNN)
│   └── core-extra.ts         # Árboles, K-Means, MLP (o archivos por módulo según crecimiento)
└── components/lab/
    ├── TheoryGuideModal.tsx  # Modal editorial max-w-3xl con índice lateral/superior, KaTeX, SVG y Esc
    ├── GuideDiagram.tsx      # Registro de diagramas SVG editoriales ligeros por diagramId
    └── LabLayout.tsx         # Integración automática de disparadores (cabecera + Bajo el capó)
```

### Contrato de tipos (`src/data/guides/types.ts`)

```ts
export interface FormulaPart {
  symbolLatex: string;
  colorHex: "#2563EB" | "#D97706" | "#059669" | "#DC2626" | "#111827";
  name: string;
  meaning: string;
}

export interface GuideWorkedStep {
  title: string;
  latex?: string;
  detail: string;
}

export interface GuideDefinition {
  slug: string;                   // Coincide con src/data/curriculum.ts
  readingMinutes: number;         // Ej.: 6
  subtitle: string;
  problemStory: string[];         // Sección 1
  stepByStep: {
    intro: string;
    datasetSummary: string;       // Ej.: "4 vecinos etiquetados y 1 punto nuevo q = (2, 2)"
    steps: GuideWorkedStep[];     // Sección 2 con colores vinculados
    conclusion: string;
  };
  formulaBreakdown: {             // Sección 3
    mainLatex: string;
    parts: FormulaPart[];
    note?: string;
  };
  diagramId?: string;             // Sección 4 (SVG editorial registrado en GuideDiagram.tsx)
  diagramCaption?: string;
  pitfalls: {                     // Sección 5
    mistake: string;
    reality: string;
  }[];
  whenNotToUse: string[];
  tryInLab: string;               // Sección 6
  relatedConceptIds?: string[];   // Chips clicables hacia ConceptDrawer
}
```

---

## 5. Diseño de `TheoryGuideModal.tsx`

- **Dimensiones y capas:** backdrop `bg-ink/30 backdrop-blur-[2px]`, diálogo centrado o sheet amplia `max-w-3xl max-h-[90vh]` con `overflow-y-auto`, encabezado sticky con título editorial (`Newsreader`), tiempo estimado de lectura (`JetBrains Mono`) y botón cerrar (`Esc`).
- **Z-index compatible con `ConceptDrawer`:** `TheoryGuideModal` en `z-45` / `z-50` y `ConceptDrawer` en `z-[60]` para que pulsar un `ConceptChip` o `<ConceptTerm>` desde la guía abra el drawer **encima** del modal sin cerrarlo.
- **Disparadores en `LabLayout.tsx`:**
  1. En la cabecera (Capa 1), junto a `Conceptos clave`: botón secundario elegante **`Guía teórica paso a paso`** con icono `BookOpen` y lectura estimada (`~6 min`).
  2. Al final de **Bajo el capó** (Capa 4): enlace discreto **`¿Primera vez con este tema? Abrir guía teórica completa →`**.
- **Detección del `slug`:** usar `usePathname()` dentro de `LabLayout` para extraer el segmento después de `/tema/` (cero cambios obligatorios en los 38 archivos `page.tsx`), con prop opcional `guideSlug` por si algún día se reutiliza fuera de `/tema/`.
- **Navegación interna:** enlaces ancla suaves entre las 6 secciones (`Problema`, `Paso a paso`, `Fórmula`, `Diagrama`, `Errores`, `Al laboratorio`).
- **Animación:** `motion/react` con curva `cubic-bezier(0.22, 1, 0.36, 1)`, solo `opacity` y `transform`, respetando `prefers-reduced-motion`.

---

## 6. Primera Tanda: 10 Temas Troncales

Implementar las primeras 10 guías en esta sesión para cubrir los algoritmos de mayor entrada:

| # | Slug | Módulo | Diagrama SVG clave |
| :--- | :--- | :--- | :--- |
| 1 | `espacio-features` | Fundamentos | Tabla de datos → puntos en plano 2D antes y después de escalar |
| 2 | `funciones-perdida` | Fundamentos | Comparativa visual de residuos lineales (MAE) vs cuadrados (MSE) |
| 3 | `descenso-gradiente` | Fundamentos | Curva de costo con pasos para α pequeña, óptima y grande |
| 4 | `bias-variance` | Fundamentos | Curvas de error Train vs Val marcando zona óptima |
| 5 | `metricas-evaluacion` | Fundamentos | Matriz 2×2 mapeando FP/FN a impacto y movimiento del umbral |
| 6 | `regresion-lineal` | Regresión | Recta ajustada mostrando intercepto $b$, pendiente $w$ y residuos |
| 7 | `regresion-logistica` | Clasificación | Curva sigmoide mapeando $z \in (-\infty, \infty)$ a probabilidad $[0,1]$ |
| 8 | `knn` | Clasificación | Punto consulta rodeado por $K=3$ vecinos con distancias L2 coloreadas |
| 9 | `arboles-decision` | Clasificación | División de un plano 2D en paralelo a un pequeño árbol de 2 niveles |
| 10 | `kmeans` / `mlp` *(elegir según prioridad; ideal ambos -> 11)* | No Supervisado / Redes | Centroides reasignando clusters / neurona con pesos + activación |

*(Las ~27 guías restantes se planifican por tandas en `docs/plan-fase-5-ecosistema-y-rutas.md`.)*

---

## 7. Criterios de Aceptación y Verificación

- [ ] `TheoryGuideModal` se abre y cierra sin desmontar ni alterar el estado de los controles o puntos dibujados en el laboratorio.
- [ ] Un `ConceptChip` clicado dentro de `TheoryGuideModal` abre `ConceptDrawer` por encima sin cerrar la guía ni perder la posición de scroll.
- [ ] Los temas sin guía todavía **no** muestran botón roto ni vacío.
- [ ] Las 10 guías troncales cumplen las 6 secciones, incluyen ejemplo numérico verificado manualmente y usan los colores semánticos de Dirección A.
- [ ] Verificación de accesibilidad: `role="dialog"`, `aria-modal="true"`, cierre con `Esc`, contraste legible y fórmulas `overflow-x-auto` en móvil.
- [ ] Verificación técnica:
  ```bash
  npx tsc --noEmit && npm run lint && npm run build
  ```

---

## 8. Commits Atómicos Sugeridos

1. `feat(lab): añade TheoryGuideModal e integración automática en LabLayout`
2. `feat(guides): añade guías teóricas del Módulo 1 (Fundamentos)`
3. `feat(guides): añade guías teóricas troncales (Regresión, Logística, KNN, Árboles, K-Means/MLP)`
