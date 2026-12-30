# Roadmap de Laboratorios Restantes — Gradiente Lab

> **Estado inicial:** 16 / 38 laboratorios disponibles · 22 pendientes  
> **Estado objetivo:** 38 / 38 laboratorios disponibles (8 módulos completos)  
> **Avance actual:** Fase 1 completada (20 / 38 disponibles · Módulo 1: 5 / 5)

---

## Criterios de diseño y calidad (todos los laboratorios)

1. **Arquitectura pedagógica de 4 capas (`LabLayout`):**
   - **Intuición en 30 segundos:** analogía clara en 2–3 frases directas con `<ConceptTerm />` clicables + `ConceptChip` de conceptos previos.
   - **Laboratorio principal (Split-Screen):** lienzo interactivo con datasets contrastantes a la izquierda; controles claros en español, sonda/estado en vivo y métricas `font-mono-tabular` a la derecha.
   - **Retos guiados ("¿Qué pasa si…?"):** 3 micro-experimentos en un clic que ajustan parámetros y explican exactamente qué observar.
   - **Bajo el capó (desplegable):** fórmulas KaTeX (`MathFormula`), pasos del algoritmo y pros/contras/casos de uso.
2. **Dirección visual editorial (*Dirección A*):**
   - Superficies `#F7F8FA` / `#FFFFFF` / `#F1F3F7`, bordes completos `1px solid var(--border-subtle)` en los 4 lados (nunca `border-l-4`).
   - Colores semánticos reservados para datos y matemáticas (`#2563EB`, `#D97706`, `#059669`, `#DC2626`).
   - Sin etiquetas diminutas (`text-[10px]`) ni `uppercase` microscópico en encabezados.
   - Sliders con clase `.lab-slider`, áreas táctiles cómodas (`min-h-10` en móvil), soporte de teclado donde aplique.
   - Radios anidados coherentes (`inner_radius = outer_radius - gap`).
3. **Calidad técnica y cierre por fase:**
   - Motores ML puros y deterministas en `src/lib/ml/`.
   - Activación en `src/data/curriculum.ts` (`status: "disponible"`).
   - Verificación obligatoria: `npx tsc --noEmit`, `npm run lint`, `npm run build`.
   - Commit atómico en español al completar cada fase.

---

## Plan por Fases

### Fase 1 — Fundamentos Visuales y Evaluación *(Módulo 1: 5/5 — completada)*
**Motor:** `src/lib/ml/fundamentals.ts`
- [x] `espacio-features` — Espacio de Características (escalado crudo, Min-Max, Z-Score y su impacto en distancias y vecinos).
- [x] `funciones-perdida` — Funciones de Pérdida (MSE, MAE, Huber y Cross-Entropy arrastrando outliers y probabilidad predicha).
- [x] `bias-variance` — Bias vs. Variance (curvas por submuestras, descomposición Bias² + Varianza + Ruido y curva en U).
- [x] `metricas-evaluacion` — Validación y Métricas (distribuciones por clase, umbral deslizable, Matriz de Confusión, Precision, Recall, F1 y ROC-AUC).

### Fase 2 — Regresión Completa *(Módulo 2: 4 labs → 5/5)*
**Motores:** ampliación de `src/lib/ml/regression.ts` y `src/lib/ml/trees.ts`
- [ ] `regresion-lineal` — Regresión Lineal Simple y Múltiple (OLS vs. ajuste manual con cuadrados de residuos + plano 3D).
- [ ] `regularizacion-ridge-lasso` — Regularización Ridge, Lasso y ElasticNet (trayectoria de coeficientes y geometría L1/L2).
- [ ] `regresion-arboles` — Regresión con Árboles (ajuste escalonado 1D, profundidad y diagrama de árbol).
- [ ] `svr` — Support Vector Regression (tubo de tolerancia $\varepsilon$, kernels lineal/RBF y vectores de soporte).

### Fase 3 — Discriminantes y Ensembles Completos *(Módulos 3 y 4: 4 labs → 6/6 y 5/5)*
**Motores:** ampliación de `src/lib/ml/probabilistic.ts` y `src/lib/ml/trees.ts` (o `src/lib/ml/ensembles.ts`)
- [ ] `lda-qda` — Análisis Discriminante LDA / QDA (elipses de covarianza compartida vs. por clase).
- [ ] `bagging` — Bagging (submuestras bootstrap con reemplazo y reducción de varianza del comité).
- [ ] `adaboost` — AdaBoost (pesos dinámicos por muestra mal clasificada y voto $\alpha_t$ de cada stump).
- [ ] `xgboost-stacking` — XGBoost, LightGBM y Stacking (regularización/histogramas y meta-modelo en 2 niveles).

### Fase 4 — No Supervisado Avanzado y Dimensionalidad *(Módulo 5: 3 labs → 6/6)*
**Motor y componente:** ampliación de `src/lib/ml/unsupervised.ts` + `src/components/lab/Dendrogram.tsx`
- [ ] `clustering-jerarquico` — Clustering Jerárquico (plano 2D sincronizado con dendrograma interactivo y tipos de enlace).
- [ ] `gmm` — Gaussian Mixture Models con EM (pertenencia blanda, elipses gaussianas y Log-Likelihood).
- [ ] `tsne-umap` — t-SNE, UMAP y Anomalías (proyección de vecindarios + pestaña Isolation Forest).

### Fase 5 — Fundamentos de Redes Neuronales *(Módulo 6: 3 labs → 4/4)*
**Motor:** ampliación de `src/lib/ml/mlp.ts`
- [ ] `perceptron` — El Perceptrón Clásico (pesos y sesgo interactivos en AND, OR y la barrera lineal de XOR).
- [ ] `funciones-activacion` — Funciones de Activación (ReLU, Sigmoid, Tanh, Leaky ReLU, GELU y sus derivadas).
- [ ] `backpropagation` — Backpropagation y Regularización (paso forward/backward con gradientes por peso, Dropout y L2).

### Fase 6 — Deep Learning Secuencial/Semántico, Refuerzo y Series Temporales *(Módulos 7 y 8: 4 labs → 4/4 y 3/3)*
**Motores:** ampliación de `src/lib/ml/deep.ts`, `src/lib/ml/rl.ts` y nuevo `src/lib/ml/timeseries.ts`
- [ ] `rnn-lstm` — RNN y LSTM (memoria secuencial y compuertas Forget / Input / Output en estado de celda).
- [ ] `embeddings` — Embeddings Vectoriales (espacio semántico, analogías y similitud coseno).
- [ ] `bandits` — Multi-Armed Bandits ($\varepsilon$-greedy, UCB1, Thompson Sampling y regret acumulado).
- [ ] `series-temporales` — Series Temporales y ARIMA (descomposición y pronóstico con suavizado exponencial vs. ARIMA).

---

## Cierre Final
- [ ] Actualizar `AGENTS.md` (estado 38/38 y nuevos motores en `src/lib/ml/`).
- [ ] Verificar `src/app/sitemap.ts` y generación estática completa.
- [ ] Ejecutar verificación final `npx tsc --noEmit && npm run lint && npm run build`.
