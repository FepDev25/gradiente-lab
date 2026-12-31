# Plan — Fase 9: Expansión de Laboratorios con Fuentes del Repositorio

> **Estado:** Planificado (post-despliegue, **vía A o B pendiente de elegir antes de ejecutar**)  
> **Dependencias previas:** Fuentes locales auditadas en `sources/` (*UDL* 2023, *Sutton & Barto* 2e, *ISLP* 2023, *ESL* 2e, *AIMA* 4e y papers en `sources/papers/`).  
> **Sistema visual:** Dirección A (*Laboratorio Editorial Científico* — `AGENTS.md`).

---

## 1. Objetivo

Aprovechar de forma rigurosa los libros de texto y artículos ya presentes en `sources/` para incorporar laboratorios de alto valor pedagógico que cubran los huecos actuales del currículo (**39 temas actuales: Introducción + 38 laboratorios**).

Antes de iniciar la implementación, queda pendiente elegir entre dos vías estratégicas:
- **Vía A (foco estricto en ML y Deep Learning moderno):** añadir **8 laboratorios** distribuidos en los módulos existentes (2, 5, 7 y 8).
- **Vía B (alcance ampliado a IA General):** ejecutar toda la **Vía A** más un **Módulo 9 nuevo de IA Clásica y Razonamiento Probabilístico** con **3 laboratorios** basados en *Russell & Norvig (AIMA 4e)*.

---

## 2. Opciones de Expansión (ambas anotadas para decisión futura)

### Vía A — Profundización en ML y Deep Learning Moderno (8 laboratorios)

#### Módulo 7: Deep Learning Moderno *(fuente principal: Prince, Understanding Deep Learning, 2023)*
| # | Slug | Título | Experimento interactivo principal |
| :--- | :--- | :--- | :--- |
| 1 | `autoencoders-vae` | **Autoencoders y VAE** | Proyección a espacio latente 2D, comparación AE vs. VAE, término de regularización KL y muestreo continuo de puntos en el espacio latente |
| 2 | `modelos-difusion` | **Modelos de Difusión (DDPM)** | Proceso *forward* añadiendo ruido gaussiano paso a paso sobre una distribución 2D y proceso inverso de *denoising* iterativo |
| 3 | `normalizacion-resnets` | **Normalización y ResNets** | Comparación visual de distribuciones de activación y magnitud del gradiente con/sin BatchNorm/LayerNorm y *skip connections* |
| 4 | `gans` | **GANs (Redes Generativas Antagónicas)** | Juego minimax generador vs. discriminador en 1D/2D donde se observa convergencia, oscilación y colapso de modos |

#### Módulo 8: Refuerzo y Series Temporales *(fuente principal: Sutton & Barto, 2ª ed.)*
| # | Slug | Título | Experimento interactivo principal |
| :--- | :--- | :--- | :--- |
| 5 | `sarsa-vs-qlearning` | **SARSA vs. Q-Learning** | Entorno interactivo *Cliff Walking*: contrasta en tiempo real política segura (*on-policy*) frente a camino óptimo arriesgado (*off-policy*) según ε |
| 6 | `policy-gradients` | **Policy Gradients (REINFORCE)** | Optimización directa de una política estocástica parametrizada viendo desplazarse las probabilidades de acción según el retorno |

#### Módulos 2 y 5: Estadística No Lineal y Anomalías *(fuentes: ISLP 2023, ESL 2e y `liu-2008-isolation-forest.pdf`)*
| # | Slug | Título | Experimento interactivo principal |
| :--- | :--- | :--- | :--- |
| 7 | `splines-gams` | **Splines y GAMs** | Ajuste con nudos desplazables (*piecewise*, cúbicos y *natural splines*) frente a polinomios de grado alto y efecto aditivo por variable |
| 8 | `deteccion-anomalias` | **Detección de Anomalías (Isolation Forest)** | Laboratorio dedicado (separado de t-SNE/UMAP): visualiza cómo los cortes aleatorios aíslan puntos atípicos en menos divisiones y muestra mapa de *anomaly score* |

---

### Vía B — Vía A + Módulo 9: IA Clásica y Razonamiento Probabilístico *(opcional — fuente: AIMA 4e)*

> **Decisión pendiente:** abrir el Módulo 9 amplía el alcance editorial de Gradiente Lab desde Machine Learning / Deep Learning hacia **Inteligencia Artificial general**. Solo activar si se busca esa cobertura más amplia.

| # | Slug | Título | Experimento interactivo principal |
| :--- | :--- | :--- | :--- |
| 9 | `busqueda-heuristica` | **Búsqueda en Grafos y Heurística (BFS, Dijkstra, A\*)** | Rejilla interactiva con muros y pesos donde se comparan nodos expandidos, frontera y optimalidad según la heurística (Manhattan / Euclidiana) |
| 10 | `juegos-minimax` | **Búsqueda Adversaria (Minimax y Poda Alfa-Beta)** | Árbol de juego editable que resalta los valores propagados y qué ramas exactas quedan podadas al activar Alfa-Beta |
| 11 | `redes-bayesianas-hmm` | **Redes Bayesianas y Cadenas de Markov (HMM)** | Grafo causal interactivo para fijar evidencias y observar la actualización de creencias (más secuencia de estados ocultos con filtro / Viterbi) |

---

## 3. Requisitos Transversales por Cada Nuevo Laboratorio

Todo laboratorio nuevo debe cumplir al 100% la arquitectura estándar del repositorio antes de considerarse cerrado:

1. **Motor ML / IA puro en TypeScript:** en `src/lib/ml/` (reproducible, sin efectos secundarios y ejecutable en navegador).
2. **4 capas pedagógicas de `LabLayout`:**
   - Intuición en 30 segundos + barra de `ConceptChip`.
   - Laboratorio split-screen con 3–5 datasets/escenarios contrastantes + interacción directa.
   - 3 retos guiados (`¿Qué pasa si...?`) en 1 clic.
   - Sección desplegable *Bajo el Capó* con fórmulas KaTeX codificadas por color, pasos del algoritmo y pros/contras/casos de uso.
3. **Guía teórica profunda:** archivo correspondiente en `src/data/guides/`.
4. **Léxico Visual:** registrar los nuevos conceptos previos en `src/data/concepts.ts` (y `concepts-deep-dive.ts` / micro-widgets cuando corresponda).
5. **Trazabilidad bibliográfica:** añadir citas verificadas en `src/data/references.ts` indicando capítulo, sección y páginas exactas contra `sources/`.
6. **Mascota Pulpito:** reutilizar o añadir props temáticos en `src/lib/mascot.ts` y `src/components/mascot/OctopusProps.tsx`.
7. **Navegación, rutas y SEO:** registrar en `src/data/curriculum.ts`, `src/data/learning-paths.ts`, búsqueda global y `src/app/sitemap.ts`.
8. **Exportables (si Fase 7 ya está ejecutada):** añadir plantilla Python (`.ipynb`) y R (`.R`) en `src/lib/export/templates/`.

---

## 4. Criterios de Aceptación y Verificación

- [ ] Se ha confirmado explícitamente si se ejecuta solo la **Vía A** (8 laboratorios) o la **Vía B** (11 laboratorios + Módulo 9).
- [ ] Cada nuevo laboratorio está accesible en `/tema/[slug]`, listado en el Mapa de Conocimiento y con generación estática válida (SSG).
- [ ] Las citas bibliográficas coinciden con las ediciones locales presentes en `sources/` (y la página `/referencias` refleja los nuevos totales automáticamente).
- [ ] Verificación técnica:
  ```bash
  npx tsc --noEmit && npm run lint && npm run build
  ```

---

## 5. Commits Atómicos Sugeridos

- **Vía A:**
  1. `feat(lab): añade Autoencoders/VAE y Modelos de Difusión (Módulo 7)`
  2. `feat(lab): añade Normalización/ResNets y GANs (Módulo 7)`
  3. `feat(lab): añade SARSA vs Q-Learning y Policy Gradients (Módulo 8)`
  4. `feat(lab): añade Splines/GAMs y Detección de Anomalías (Módulos 2 y 5)`
  5. `feat(data): añade guías teóricas, conceptos y citas verificadas de Fase 9`
- **Vía B (adicional si se elige):**
  6. `feat(lab): abre Módulo 9 de IA Clásica (A*, Minimax Alfa-Beta, Redes Bayesianas/HMM)`
