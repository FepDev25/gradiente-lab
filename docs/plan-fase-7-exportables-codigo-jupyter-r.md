# Plan — Fase 7: Exportables de Código Dinámicos (Python Jupyter o R)

> **Estado:** Planificado (post-despliegue, sesión independiente)  
> **Decisiones aprobadas:** Opción B (generación dinámica 100% en cliente) con elección excluyente de lenguaje (**Python `.ipynb` *o* R `.R`**, nunca ambos forzados a la vez).  
> **Dependencias previas:** Ninguna bloqueante (se apoya en `LabLayout.tsx`, los estados de parámetros de cada laboratorio y los datasets de `src/lib/ml/datasets.ts`).  
> **Sistema visual:** Dirección A (*Laboratorio Editorial Científico* — `AGENTS.md`).

---

## 1. Objetivo

Permitir que cualquier usuario que termine de experimentar en un laboratorio (`/tema/[algoritmo]`) descargue un archivo de código **listo para ejecutar y reproducible** en el lenguaje que elija:

- **Python (`Jupyter Notebook .ipynb`, formato nbformat 4.5)**, o
- **R (`script .R` autocontenido para RStudio / Positron / terminal)**.

A diferencia de plantillas estáticas rígidas, la **Opción B** genera el archivo **dinámicamente en el navegador**, inyectando los hiperparámetros exactos que el usuario ajustó en los sliders (por ejemplo `k = 7`, `C = 4.0`, `max_depth = 5`, `lr = 0.05`) y el dataset seleccionado. Cero backend, cero archivos binarios estáticos duplicados y total coherencia con la arquitectura SSG de Gradiente Lab.

---

## 2. Experiencia de Usuario en `LabLayout`

- Añadir un botón discreto **`Exportar código`** en la cabecera o barra de acciones de cada laboratorio (`LabLayout.tsx`), sin competir visualmente con el lienzo ni con los controles principales.
- Al abrirlo (popover o modal editorial con bordes `1px solid var(--border-subtle)`, radios anidados correctos):
  1. **Selector de lenguaje (excluyente — *uno u otro*):**
     - `Python (.ipynb)` — cuaderno Jupyter con celdas Markdown explicativas en español y celdas de código.
     - `R (.R)` — script autocontenido con comentarios didácticos en español.
  2. **Resumen de parámetros capturados:** muestra en `font-mono-tabular` los valores actuales que se inyectarán (ej.: `dataset = "moons"`, `noise = 0.20`, `seed = 42`, `K = 7`, `metric = "euclidean"`).
  3. **Opciones mínimas:** incluir generación sintética del mismo dataset (semilla fija) y comentarios paso a paso.
  4. **Vista previa opcional** del código o estructura de celdas antes de descargar.
  5. **Botón `Descargar .ipynb` o `Descargar .R`** mediante `Blob` + `URL.createObjectURL` + revocación inmediata.
- El nombre de archivo generado será predecible y limpio: `gradiente-lab-<slug>.ipynb` o `gradiente-lab-<slug>.R`.

---

## 3. Cobertura Técnica por Módulo y Lenguaje

| Módulo | Python (`.ipynb`) | R (`.R`) |
| :--- | :--- | :--- |
| **01 Fundamentos** (`espacio-features`, `funciones-perdida`, `descenso-gradiente`, `bias-variance`, `metricas-evaluacion`) | `numpy`, `matplotlib`, `scikit-learn` (métricas/CV) | R base (`optim`, bucles didácticos) + `ggplot2` opcional |
| **02 Regresión** (`regresion-lineal`, `regresion-polinomica`, `regularizacion-ridge-lasso`, `regresion-arboles`, `svr`) | `numpy`, `scikit-learn` (`LinearRegression`, `Ridge`, `Lasso`, `ElasticNet`, `DecisionTreeRegressor`, `SVR`) | `stats::lm`, `glmnet`, `rpart`, `e1071::svm` |
| **03 Clasificación** (`regresion-logistica`, `knn`, `naive-bayes`, `svm`, `arboles-decision`, `lda-qda`) | `scikit-learn` (`LogisticRegression`, `KNeighborsClassifier`, `GaussianNB`, `SVC`, `DecisionTreeClassifier`, `LinearDiscriminantAnalysis`, `QuadraticDiscriminantAnalysis`) | `stats::glm`, `class::knn`, `e1071`, `rpart`, `MASS::lda/qda` |
| **04 Ensembles** (`bagging`, `random-forest`, `adaboost`, `gradient-boosting`, `xgboost-stacking`) | `scikit-learn` (`BaggingClassifier`, `RandomForestClassifier`, `AdaBoostClassifier`, `GradientBoostingClassifier`, `StackingClassifier`) + `xgboost`/`lightgbm` | `ipred`, `randomForest`, `adabag` / implementación breve, `gbm`, `xgboost` |
| **05 No Supervisado** (`kmeans`, `dbscan`, `clustering-jerarquico`, `gmm`, `pca`, `tsne-umap`) | `scikit-learn` (`KMeans`, `DBSCAN`, `AgglomerativeClustering`, `GaussianMixture`, `PCA`, `TSNE`, `IsolationForest`) + `umap-learn` | `stats::kmeans`, `dbscan`, `stats::hclust`, `mclust`, `stats::prcomp`, `Rtsne`, `umap` |
| **06 Redes Neuronales** (`perceptron`, `funciones-activacion`, `mlp`, `backpropagation`) | `numpy` desde cero (transparencia didáctica) + equivalente opcional en `torch` | Implementación matricial en R base (evita exigir `torch`/C++ en R) |
| **07 Deep Learning** (`cnn`, `rnn-lstm`, `embeddings`, `attention-transformers`) | `numpy` didáctico para mini-ejemplos + bloque `torch` claro | R base matricial para convolución 3×3, celda recurrente, similitud coseno y self-attention |
| **08 Refuerzo y Series** (`bandits`, `q-learning`, `series-temporales`) | `numpy` (bandits y Gridworld) + `statsmodels` (`ETS`, `ARIMA`) | R base (bandits y Gridworld) + `forecast` / `stats::arima` |

> **Nota sobre `introduccion`:** el laboratorio introductorio puede ofrecer un pequeño ejemplo comparando una regla `if/else` frente a un ajuste de datos mínimo en Python o R.

### Estándares de calidad de los archivos generados
- **Reproducibilidad:** fijar semilla (`np.random.seed(seed)` en Python, `set.seed(seed)` en R).
- **Autosuficiencia:** incluir el bloque de generación del dataset sintético con exactamente la misma fórmula/ruido que el navegador (o carga de datos propios como comentario alternativo).
- **Visualización:** cada exportable debe generar al menos una gráfica equivalente a la del laboratorio (frontera de decisión, curva de ajuste o curva de pérdida).
- **Cero dependencias innecesarias:** si un paquete no es base, incluir la línea de instalación comentada al inicio (`# pip install ...` o `# install.packages(...)`).

---

## 4. Arquitectura de Archivos

```text
src/
├── lib/
│   └── export/
│       ├── types.ts                # ExportLanguage ("python" | "r"), LabExportConfig, NotebookCell
│       ├── notebookBuilder.ts      # Serializador válido de JSON nbformat 4.5 (.ipynb)
│       ├── rScriptBuilder.ts       # Serializador de scripts .R con cabecera y comentarios
│       ├── datasetCodegen.ts       # Equivalentes en Python y R para los presets de datasets.ts
│       ├── download.ts             # Utilidad cliente Blob + createObjectURL
│       └── templates/
│           ├── fundamentals.ts     # Módulo 1
│           ├── regression.ts       # Módulo 2
│           ├── classification.ts   # Módulo 3
│           ├── ensembles.ts        # Módulo 4
│           ├── unsupervised.ts     # Módulo 5
│           ├── neural.ts           # Módulo 6
│           ├── deep.ts             # Módulo 7
│           └── rlTimeseries.ts     # Módulo 8
└── components/
    └── lab/
        ├── LabLayout.tsx           # Añade slot/prop opcional exportConfig
        └── LabCodeExport.tsx       # Selector Python (.ipynb) | R (.R), vista previa y descarga
```

### Contrato mínimo de integración en cada laboratorio
Cada laboratorio pasa a `LabLayout` un objeto pequeño y serializable:

```ts
export interface LabExportConfig {
  slug: string;
  title: string;
  datasetId: DatasetId | string;
  noise?: number;
  seed?: number;
  params: Record<string, number | string | boolean>;
  supportedLanguages?: ExportLanguage[]; // por defecto ["python", "r"]
}
```

---

## 5. Estrategia de Implementación por Oleadas

1. **Oleada 1 — Núcleo e interfaz:** `types.ts`, `notebookBuilder.ts`, `rScriptBuilder.ts`, `datasetCodegen.ts`, `download.ts`, `LabCodeExport.tsx` e integración en `LabLayout.tsx`.
2. **Oleada 2 — Módulos clásicos (alta adopción en Python y R):** Módulos 1, 2 y 3 (17 temas).
3. **Oleada 3 — Ensembles y No Supervisado:** Módulos 4 y 5 (11 temas).
4. **Oleada 4 — Redes Neuronales, Deep Learning y Refuerzo/Series:** Módulos 6, 7 y 8 (11 temas).

---

## 6. Criterios de Aceptación y Verificación

- [ ] El usuario puede elegir entre **Python (`.ipynb`)** *o* **R (`.R`)** antes de descargar (selector excluyente claro).
- [ ] Los hiperparámetros actuales del laboratorio se reflejan fielmente en el código generado al mover cualquier slider.
- [ ] Todos los `.ipynb` generados pasan validación estructural de **nbformat 4** (`cells`, `metadata.kernelspec`, `nbformat: 4`, `nbformat_minor: 5`, `source` como array de líneas).
- [ ] Los scripts `.R` generados incluyen cabecera editorial (tema, URL al laboratorio, parámetros usados, semilla) y son legibles sin errores de sintaxis.
- [ ] Al menos 1 tema representativo por módulo es ejecutado localmente en Python y en R para confirmar resultados y gráficas.
- [ ] Funciona 100% en cliente (compatible con SSG/build estático).
- [ ] Verificación técnica:
  ```bash
  npx tsc --noEmit && npm run lint && npm run build
  ```

---

## 7. Commits Atómicos Sugeridos

1. `feat(export): añade núcleo de generación dinámica .ipynb / .R y LabCodeExport`
2. `feat(export): añade plantillas Python y R para módulos 1–3 (Fundamentos, Regresión, Clasificación)`
3. `feat(export): añade plantillas Python y R para módulos 4–5 (Ensembles y No Supervisado)`
4. `feat(export): añade plantillas Python y R para módulos 6–8 (Redes, Deep Learning, RL y Series)`
