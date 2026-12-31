# Plan — Fase 6: Citas Verificadas y Bibliografía Editorial

> **Estado:** Borrador — pendiente de aprobación  
> **Dependencias previas:** Fases 1–5 completadas; bibliografía local descargada en `sources/` (ignorada en `.gitignore`).  
> **Sistema visual:** Dirección A (*Laboratorio Editorial Científico* — `AGENTS.md`).

---

## 1. Objetivo y Principios Editoriales

Respaldar **100% de los 39 temas/laboratorios** (los 38 algoritmos + `introduccion` en `src/data/curriculum.ts`), sus **guías teóricas** (`src/data/guides/`) y los **43 conceptos del Léxico Visual** (`src/data/concepts.ts` + `concepts-deep-dive.ts`) con **citas bibliográficas verificadas directamente contra el texto fuente real** — cero citas de memoria.

### Principios de trabajo
1. **Rigor sin perder claridad:** Las **Capas 1–3** de cada laboratorio (intuición en 30 segundos, controles y retos guiados) mantienen su lenguaje claro, directo y sin saturar párrafos con `[1][2]` ni jerga de paper. El rigor bibliográfico y las mejoras de precisión se reflejan en fórmulas, supuestos, `pitfalls`, `whenNotToUse` y bloques editoriales dedicados de referencias.
2. **Solo editar donde aporta valor real:** Al contrastar nuestro contenido con las fuentes, ajustamos únicamente fórmulas, signos, supuestos o matices de alto valor; no reescribimos por reescribir textos que ya son claros y correctos.
3. **Respeto estricto a derechos de autor:** Prohibida la copia literal de libros o papers. Todo contenido se mantiene como paráfrasis pedagógica propia en español acompañada de metadatos bibliográficos verificados (obra, edición, capítulo, sección y páginas).
4. **Aislamiento de fuentes locales:** `sources/` está en `.gitignore` y nunca entra en el historial de Git ni en el bundle estático.

---

## 2. Canon Bibliográfico (Fuentes del Proyecto)

### A. Libros de texto locales en `sources/` (5 PDFs)
| `sourceId` sugerido | Obra | Archivo local | Cobertura principal |
| :--- | :--- | :--- | :--- |
| `aima-4e` | *Artificial Intelligence: A Modern Approach* (4ª ed., 2020) — Russell & Norvig *(Pearson)* | `sources/Artificial Intelligence. A modern approach (Stuart Russell  Peter Norvig)/parte01.pdf`…`parte29Appendices.pdf` | Introducción a IA, aprendizaje supervisado base, Naive Bayes, árboles, SVM, ensembles base, EM/GMM, redes neuronales/backprop, agentes y refuerzo. |
| `isl` | *An Introduction to Statistical Learning* (ISLP/ISLR) — James, Witten, Hastie, Tibshirani *(Springer)* | `sources/An Introduction to Statistical Learning.pdf` | Bias–Variance, validación cruzada, métricas, regresión lineal/polinómica, Ridge/Lasso, regresión logística, LDA/QDA, KNN, árboles, Bagging, Random Forest, SVM, PCA, K-Means y clustering jerárquico. |
| `esl-2e` | *The Elements of Statistical Learning* (2ª ed.) — Hastie, Tibshirani & Friedman *(Springer)* | `sources/The Elements of Statistical Learning.pdf` | SVR, ElasticNet, AdaBoost, Gradient Boosting, Stacking, EM/GMM y matemática avanzada de regularización y kernels. |
| `udl-2023` | *Understanding Deep Learning* (2023) — Simon J.D. Prince *(MIT Press)* | `sources/Understanding Deep Learning.pdf` | Pérdidas, descenso de gradiente/optimizadores, perceptrón, funciones de activación (ReLU, GELU, Sigmoid, Tanh), MLP, backpropagation, Dropout/regularización, CNN y Self-Attention / Transformers. |
| `sutton-barto-2e` | *Reinforcement Learning: An Introduction* (2ª ed., 2018/rev. 2020) — Sutton & Barto *(MIT Press)* | `sources/Reinforcement Learning: An Introduction.pdf` | Multi-Armed Bandits (ε-greedy, UCB) y Q-Learning (Gridworld, política, recompensa y factor de descuento γ). |

### B. Libro web de acceso abierto (1)
| `sourceId` sugerido | Obra | Acceso | Cobertura principal |
| :--- | :--- | :--- | :--- |
| `fpp3` | *Forecasting: Principles and Practice* (3ª ed.) — Hyndman & Athanasopoulos *(OTexts)* | Web oficial: `https://otexts.com/fpp3/` | Series temporales, descomposición, estacionariedad, autocorrelación, suavizado exponencial y ARIMA. |

### C. Papers fundacionales (12 en total: 11 descargados + 1 solo ficha/DOI)
| `sourceId` sugerido | Paper | Archivo en `sources/papers/` | Estado |
| :--- | :--- | :--- | :--- |
| `kingma-ba-2014` | Kingma & Ba (2014) — *Adam: A Method for Stochastic Optimization* | `kingma-ba-2014-adam.pdf` | Descargado (15 pp.) |
| `chen-guestrin-2016` | Chen & Guestrin (2016) — *XGBoost: A Scalable Tree Boosting System* | `chen-guestrin-2016-xgboost.pdf` | Descargado (13 pp.) |
| `ke-2017` | Ke et al. (2017) — *LightGBM: A Highly Efficient Gradient Boosting Decision Tree* | `ke-2017-lightgbm.pdf` | Descargado (9 pp.) |
| `arthur-vassilvitskii-2007` | Arthur & Vassilvitskii (2007) — *k-means++: The Advantages of Careful Seeding* | `arthur-vassilvitskii-2007-kmeanspp.pdf` | Descargado (9 pp.) |
| `ester-1996` | Ester et al. (1996) — *A Density-Based Algorithm for Discovering Clusters (DBSCAN)* | `ester-1996-dbscan.pdf` | Descargado (6 pp.) |
| `mcinnes-2017` | McInnes, Healy & Astels (2017) — *hdbscan: Hierarchical density based clustering* | `mcinnes-2017-hdbscan.pdf` | Descargado (2 pp.) |
| `vandermaaten-hinton-2008` | van der Maaten & Hinton (2008) — *Visualizing Data using t-SNE* | `vandermaaten-hinton-2008-tsne.pdf` | Descargado (27 pp.) |
| `mcinnes-2018` | McInnes, Healy & Melville (2018) — *UMAP* | `mcinnes-2018-umap.pdf` | Descargado (63 pp.) |
| `liu-2008` | Liu, Ting & Zhou (2008) — *Isolation Forest* | `liu-2008-isolation-forest.pdf` | Descargado (10 pp.) |
| `mikolov-2013` | Mikolov et al. (2013) — *Efficient Estimation of Word Representations (Word2Vec)* | `mikolov-2013-word2vec.pdf` | Descargado (12 pp.) |
| `vaswani-2017` | Vaswani et al. (2017) — *Attention Is All You Need* | `vaswani-2017-attention.pdf` | Descargado (15 pp.) |
| `hochreiter-schmidhuber-1997` | Hochreiter & Schmidhuber (1997) — *Long Short-Term Memory* (`DOI: 10.1162/neco.1997.9.8.1735`) | *Sin PDF local (certificado SSL vencido en JKU / cerrado en MIT Press)* | Ficha y DOI verificados; contenido RNN/LSTM respaldado con `aima-4e` y `udl-2023` |

---

## 3. Estrategia de Búsqueda Eficiente en Contexto

En lugar de montar un RAG (sobre-ingeniería para un sitio estático SSG) o leer libros completos dentro del prompt:

1. **Extracción local de índices (~0 tokens de búsqueda):**
   - Un script Python temporal en el directorio `scratch/` (fuera del repo) usa `pypdf` / `pdftotext` para extraer únicamente la **tabla de contenidos (bookmarks/TOC)** de los 5 libros (y las 29 partes de AIMA) y los **títulos de sección + abstract** de los 11 papers.
2. **Tabla maestra de mapeo (`tema / concepto → sourceId + sección + rango de páginas`):**
   - Cruzamos `src/data/curriculum.ts` y `src/data/concepts.ts` con ese índice compacto para registrar las coordenadas exactas verificables de cada tema antes de leer el cuerpo de ningún libro.
3. **Lectura quirúrgica por módulos:**
   - El script extrae a texto plano únicamente las **2–4 páginas exactas** de cada tema del módulo activo.
   - Procesamos **1 módulo por lote** (apoyándonos en subagentes enfocados por módulo si hace falta) para mantener limpio el contexto principal y asegurar verificación real página por página.

---

## 4. Plan por Sub-fases (6.0 a 6.6)

### 6.0 — Indexación local y tabla maestra de coordenadas
- **Alcance:** Script temporal en `scratch/` para extraer TOC/bookmarks de los 5 libros (incluyendo las 29 partes de `aima-4e`) y encabezados/secciones de los 11 papers en `sources/papers/`.
- **Entregable:** Artefacto/tabla maestra en `scratch/` con el mapeo exacto `slug / conceptId -> sourceId, capítulo, sección, páginas` para los 39 temas y 43 conceptos (incluyendo la edición exacta detectada de *ISLP/ISLR* y *AIMA*).
- **Verificación:** Confirmar que los rangos de páginas existen en cada PDF antes de iniciar la auditoría.
- **Commit:** Ninguno en el repo (todo queda en `scratch/`).

### 6.1 — Catálogo bibliográfico y tipos (`src/data/references.ts`)
- **Archivos:** Crear `src/data/references.ts`.
- **Estructura tipada:**
  - `ReferenceSource` (`id`, `kind: "book" | "web-book" | "paper"`, `title`, `authors`, `year`, `edition?`, `publisherOrVenue`, `url?`, `doi?`, `isbn?`, `summary`, `accessNote?`).
  - `CitationEntry` (`sourceId`, `location` exacto p. ej. `"Cap. 6, §6.2, pp. 237–244"`, `note` en español claro explicando *qué respalda esa cita*, `url?` opcional para capítulos de FPP3).
  - `SOURCES`, `TOPIC_CITATIONS: Record<string, CitationEntry[]>`, `CONCEPT_CITATIONS: Record<string, CitationEntry[]>`.
  - Helpers: `getSourceById`, `getCitationsForTopic`, `getCitationsForConcept`, `getTopicsForSource`, `getConceptsForSource`.
- **Commit:** `feat(data): crear catálogo tipado de fuentes y citas en references.ts`

### 6.2 — Auditoría y citas: Módulos 1–4 (22 temas)
- **Módulos y archivos:**
  1. **Fundamentos** (6 temas): `src/data/guides/fundamentos.ts` + `core-extra.ts` (`introduccion`, `espacio-features`, `funciones-perdida`, `descenso-gradiente`, `bias-variance`, `metricas-evaluacion`).
  2. **Regresión** (5 temas): `src/data/guides/regresion.ts` (`regresion-lineal`, `regresion-polinomica`, `regularizacion-ridge-lasso`, `regresion-arboles`, `svr`).
  3. **Clasificación** (6 temas): `src/data/guides/clasificacion.ts` (`regresion-logistica`, `knn`, `naive-bayes`, `svm`, `arboles-decision`, `lda-qda`).
  4. **Ensembles** (5 temas): `src/data/guides/ensembles.ts` (`bagging`, `random-forest`, `adaboost`, `gradient-boosting`, `xgboost-stacking`).
- **Proceso por módulo:** Extraer las 2–4 páginas exactas de cada tema → contrastar fórmulas, supuestos, `pitfalls` y `whenNotToUse` → aplicar solo mejoras de precisión necesarias en español claro → registrar citas verificadas en `TOPIC_CITATIONS`.
- **Commits:** 1 commit atómico por módulo (`feat(data): auditar y citar módulo fundamentos`, etc.).

### 6.3 — Auditoría y citas: Módulos 5–8 (17 temas)
- **Módulos y archivos:**
  5. **No Supervisado** (6 temas): `src/data/guides/unsupervised.ts` (`kmeans`, `dbscan`, `clustering-jerarquico`, `gmm`, `pca`, `tsne-umap`).
  6. **Redes Neuronales** (4 temas): `src/data/guides/neural.ts` (`perceptron`, `funciones-activacion`, `mlp`, `backpropagation`).
  7. **Deep Learning** (4 temas): `src/data/guides/deep.ts` (`cnn`, `rnn-lstm`, `embeddings`, `attention-transformers`).
  8. **Refuerzo y Series Temporales** (3 temas): `src/data/guides/rl-timeseries.ts` (`bandits`, `q-learning`, `series-temporales` — este último verificado contra capítulos web de `fpp3`).
- **Commits:** 1 commit atómico por módulo.

### 6.4 — Citas del Léxico Visual (43 conceptos)
- **Archivos:** `src/data/references.ts` (`CONCEPT_CITATIONS`) y ajustes puntuales en `src/data/concepts.ts` / `src/data/concepts-deep-dive.ts` si la auditoría detecta alguna imprecisión en definición, fórmula o ejemplo resuelto.
- **Criterio:** 1–2 citas canónicas verificadas por concepto con `location` real y `note` concisa.
- **Commit:** `feat(concepts): añadir citas verificadas y auditoría puntual del léxico`

### 6.5 — Integración UI y página dedicada `/referencias`
- **Componentes nuevos y actualizados (siguiendo Dirección A de `AGENTS.md`):**
  - Crear `src/components/references/VerifiedReferencesList.tsx` (lista editorial compacta reutilizable, bordes `1px solid var(--border-subtle)`, tipografía limpia con `font-mono-tabular` para años/páginas/DOI y enlaces a `/referencias#<sourceId>`).
  - Integrar en **`src/components/lab/LabLayout.tsx`** (al pie de la **Capa 4: Bajo el capó**): se alimenta automáticamente por `resolvedGuideSlug`, cubriendo los 39 laboratorios sin editar cada `page.tsx`.
  - Integrar en **`src/components/lab/TheoryGuideModal.tsx`** al final del cuerpo de la guía.
  - Integrar en **`src/components/concepts/ConceptDrawer.tsx`** debajo de los bloques actuales.
  - Crear **`src/app/referencias/page.tsx`**: catálogo bibliográfico completo agrupado en *Libros de texto*, *Libro web abierto* y *Papers fundacionales*, con nota metodológica (cómo verificamos cada cita sin copiar texto literal) y lista clicable de laboratorios y conceptos respaldados por cada obra.
  - Enlazar `/referencias` en **`src/components/layout/Footer.tsx`** y añadir la ruta en **`src/app/sitemap.ts`**.
- **Commits:**
  - `feat(ui): mostrar referencias verificadas en laboratorios, guías y léxico`
  - `feat(ui): añadir página editorial /referencias y enlace en el footer`

### 6.6 — Verificación integral y QA
- Script de auditoría automática (`node` / `python`) que confirme:
  - **39/39 temas** de `curriculum.ts` tienen al menos 1 entrada válida en `TOPIC_CITATIONS`.
  - **43/43 conceptos** de `concepts.ts` tienen al menos 1 entrada válida en `CONCEPT_CITATIONS`.
  - Cero `sourceId` rotos o huérfanos en `references.ts`.
  - Todos los `sources/` siguen ignorados en `.gitignore`.
- Comandos de verificación del proyecto:
  - `npx tsc --noEmit`
  - `npm run lint`
  - `npm run build`
  - `git status` limpio (sin archivos temporales ni PDFs).
- Actualizar estado de este plan a *Completado* (y revisar si `AGENTS.md` debe mencionar `src/data/references.ts` y `/referencias`).
- **Commit:** `docs: marcar fase 6 completada y actualizar guía del repo`

---

## 5. Criterios de Aceptación (Definition of Done)

- [ ] Todas las citas (`location`: capítulo, sección, páginas) fueron contrastadas contra el texto real en `sources/` o en `otexts.com/fpp3/`.
- [ ] **39/39 temas** y **43/43 conceptos** cuentan con citas verificadas y cero `sourceId` inválidos.
- [ ] Las Capas 1–3 de los laboratorios conservan su claridad y ritmo visual sin saturación académica.
- [ ] `VerifiedReferencesList` aparece en *Bajo el capó*, `TheoryGuideModal` y `ConceptDrawer`.
- [ ] La página `/referencias` es estática, accesible desde el Footer y figura en `sitemap.ts`.
- [ ] `npx tsc --noEmit`, `npm run lint` y `npm run build` pasan sin errores.
- [ ] Ningún PDF ni contenido de `sources/` fue añadido a Git.
