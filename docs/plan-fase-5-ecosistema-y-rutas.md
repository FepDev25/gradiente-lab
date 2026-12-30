# Plan — Fase 5: Ecosistema Bidireccional, Rutas Guiadas y Cobertura Total

> **Estado:** Planificado (sesión independiente)  
> **Dependencias previas:** Fases 2, 3 y 4 completadas (o al menos Fases 3 y 4 para habilitar enlaces bidireccionales reales).  
> **Sistema visual:** Dirección A (*Laboratorio Editorial Científico* — `AGENTS.md`).

---

## 1. Objetivo

Conectar todos los pilares de **Gradiente Lab** (*Léxico Visual ↔ Laboratorios ↔ Guías Teóricas ↔ Casos Reales ↔ Versus*) en un ecosistema sin callejones sin salida, ofrecer **Rutas de Aprendizaje Guiadas** con progreso local sin login (`localStorage`), y completar las guías teóricas restantes hasta cubrir los **38 temas** del currículo.

---

## 2. Pilar A — Conexión Bidireccional del Ecosistema (Propuesta Adicional #1)

Crear un helper central de relaciones (`src/lib/curriculum-links.ts` o funciones puras sobre `data/curriculum.ts`, `data/concepts.ts` y `data/cases/`):

- **De Laboratorio → Caso Real:**
  - En `src/components/lab/LabLayout.tsx`, mostrar una tarjeta editorial compacta cuando exista uno o más casos asociados al algoritmo:
    `"Ver [Algoritmo] aplicado a un caso real: [Título del caso] →"`
- **De Caso Real → Laboratorio y Léxico:**
  - En `CaseStudyLayout.tsx`, incluir sección `"Practica el algoritmo por dentro"` con enlace directo al laboratorio (`/tema/[slug]`), enlace a `/versus` cuando sea un clasificador comparable, y barra de `ConceptChip` de los conceptos usados.
- **De Léxico (`ConceptDrawer`) → Casos Reales:**
  - Debajo de `"¿Dónde aparece?"` (laboratorios), añadir bloque compacto `"Casos reales donde importa"` cuando algún caso haga uso explícito del concepto.
- **De Portada (`/`):**
  - Destacar el acceso directo a `/casos` y a las rutas guiadas sin sobrecargar el Hero.

---

## 3. Pilar B — Rutas de Aprendizaje Guiadas con `localStorage` (Propuesta Adicional #2)

Con 38 laboratorios activos, un usuario nuevo necesita un camino claro. Diseñar **3 rutas curadas** definidas en `src/data/learning-paths.ts` (100% cliente, sin cuentas ni backend):

| Ruta | Perfil | Temas recomendados (ordenados) | Duración estimada |
| :--- | :--- | :--- | :--- |
| **1. Desde cero a ML clásico** | Principiante absoluto | `espacio-features` → `funciones-perdida` → `descenso-gradiente` → `regresion-lineal` → `bias-variance` → `regresion-logistica` → `metricas-evaluacion` → `knn` → `arboles-decision` → `kmeans` | ~10 laboratorios |
| **2. Datos tabulares y negocio** | Analista / ciencia de datos aplicada | `espacio-features` → `regresion-lineal` → `regularizacion-ridge-lasso` → `metricas-evaluacion` → `arboles-decision` → `random-forest` → `gradient-boosting` → `xgboost-stacking` → `series-temporales` | ~9 laboratorios + casos reales |
| **3. Hacia Deep Learning y Transformers** | Base matemática → IA moderna | `descenso-gradiente` → `perceptron` → `funciones-activacion` → `mlp` → `backpropagation` → `cnn` → `rnn-lstm` → `embeddings` → `attention-transformers` → `autoencoders-diffusion` | ~10 laboratorios |

### Estado persistente (`src/store/useProgressStore.ts`)
- Zustand con middleware `persist` en `localStorage` (clave `gradiente-lab-progress-v1`).
- Guarda:
  - `completedSlugs: string[]` (laboratorios marcados como "Entendido / Completado").
  - `activePathId: string | null` (ruta seleccionada por el usuario).
- **Cuidar hidratación SSR/SSG:** leer estado persistido tras montaje (`mounted` guard) para evitar warnings de hidratación en Next.js.

### Integración visual
1. **En `src/components/home/KnowledgeMap.tsx`:**
   - Selector discreto de ruta arriba del mapa (las 3 rutas + `"Ver todo el catálogo"`).
   - Al elegir una ruta, resaltar y numerar los temas de esa secuencia mostrando un contador sutil de progreso (`3 / 10 completados`).
2. **Al pie de `src/components/lab/LabLayout.tsx`:**
   - Botón discreto `"Marcar como comprendido"` (toggle local) + tarjeta **`Siguiente tema recomendado →`** basada en la ruta activa (o en el siguiente tema lógico de `src/data/curriculum.ts` si no hay ruta elegida).

---

## 4. Pilar C — Expansión de Guías Teóricas (de 10 a 38 temas)

Completar en `src/data/guides/` los **~27–28 temas restantes** por tandas manejables (1 módulo por PR/commit):

| Tanda | Módulo | Archivos nuevos |
| :--- | :--- | :--- |
| 1 | **Regresión** (restantes: Polinómica, Ridge/Lasso/ElasticNet, SVR, Regresión con Árboles) | `src/data/guides/regresion.ts` |
| 2 | **Clasificación** (restantes: SVM, Naive Bayes, LDA/QDA, Perceptrón/otros según `curriculum.ts`) | `src/data/guides/clasificacion.ts` |
| 3 | **Ensembles** (Bagging, Random Forest, Gradient Boosting, AdaBoost, XGBoost/Stacking) | `src/data/guides/ensembles.ts` |
| 4 | **No Supervisado** (DBSCAN, Clustering Jerárquico, GMM, PCA, t-SNE/UMAP, Anomalías) | `src/data/guides/no-supervisado.ts` |
| 5 | **Redes Neuronales** (Perceptrón, Funciones de Activación, MLP, Backpropagation) | `src/data/guides/redes-neuronales.ts` |
| 6 | **Deep Learning** (CNN, RNN/LSTM, Embeddings, Attention/Transformers, Autoencoders/Diffusion) | `src/data/guides/deep-learning.ts` |
| 7 | **Refuerzo y Series** (Bandits, Q-Learning, Series Temporales, etc.) | `src/data/guides/refuerzo-series.ts` |

*Regla de consistencia:* cada guía mantiene exactamente las 6 secciones definidas en `docs/plan-fase-3-guias-teoricas-laboratorios.md`, incluyendo el **cálculo numérico vinculado por color** (propuesta adicional #3).

---

## 5. Criterios de Aceptación y Verificación

- [ ] No hay callejones sin salida entre `/conceptos`, `/tema/[slug]`, `/casos/[slug]` y `/versus`.
- [ ] Un usuario nuevo puede elegir una ruta en `KnowledgeMap`, completar temas, cerrar el navegador, volver y conservar su progreso local.
- [ ] Cero errores de hidratación en consola al cargar `/` o `/tema/[slug]` con `localStorage` vacío o poblado.
- [ ] Todos los enlaces bidireccionales verifican `status === "disponible"` y usan rutas existentes.
- [ ] Los 38 temas del currículo cuentan con guía teórica paso a paso en `TheoryGuideModal`.
- [ ] Verificación técnica:
  ```bash
  npx tsc --noEmit && npm run lint && npm run build
  ```

---

## 6. Commits Atómicos Sugeridos

1. `feat(ui): conecta enlaces bidireccionales entre laboratorios, casos y léxico`
2. `feat(home): añade rutas guiadas y progreso local en KnowledgeMap y LabLayout`
3. `feat(guides): completa guías teóricas de Regresión, Clasificación y Ensembles`
4. `feat(guides): completa guías teóricas de No Supervisado, Redes, Deep Learning y Refuerzo`
