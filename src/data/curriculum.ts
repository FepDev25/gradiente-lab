export type DifficultyLevel = "Básico" | "Intermedio" | "Avanzado";
export type TopicStatus = "disponible" | "proximamente";

export interface ModuleDefinition {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  accent: "data-a" | "data-b" | "data-ok" | "data-err";
}

export interface TopicDefinition {
  id: string;
  slug: string;
  title: string;
  moduleId: string;
  shortDescription: string;
  difficulty: DifficultyLevel;
  status: TopicStatus;
  prerequisites: string[];
  conceptIds: string[];
}

export const MODULES: ModuleDefinition[] = [
  {
    id: "fundamentos",
    order: 1,
    title: "Fundamentos de IA y Matemáticas Visuales",
    shortTitle: "Fundamentos",
    description:
      "Cómo se representan los datos, qué mide una función de pérdida, cómo desciende un optimizador y cómo se evalúa si un modelo generaliza.",
    accent: "data-a",
  },
  {
    id: "regresion",
    order: 2,
    title: "Aprendizaje Supervisado: Regresión",
    shortTitle: "Regresión",
    description:
      "Modelado de valores continuos desde rectas mínimas hasta polinomios controlados con penalizaciones L1 y L2.",
    accent: "data-ok",
  },
  {
    id: "clasificacion",
    order: 3,
    title: "Aprendizaje Supervisado: Clasificación",
    shortTitle: "Clasificación",
    description:
      "Algoritmos que dibujan fronteras en el espacio para separar clases: distancias, márgenes, probabilidad y reglas de corte.",
    accent: "data-b",
  },
  {
    id: "ensembles",
    order: 4,
    title: "Métodos Ensemble y Boosting",
    shortTitle: "Ensembles",
    description:
      "Combinación de múltiples modelos débiles en comités más estables, precisos y resistentes al sobreajuste.",
    accent: "data-ok",
  },
  {
    id: "no-supervisado",
    order: 5,
    title: "Aprendizaje No Supervisado y Dimensionalidad",
    shortTitle: "No Supervisado",
    description:
      "Descubrimiento de grupos, densidades, anomalías y proyecciones de baja dimensión cuando no hay etiquetas.",
    accent: "data-a",
  },
  {
    id: "redes-neuronales",
    order: 6,
    title: "Redes Neuronales desde Cero",
    shortTitle: "Redes Neuronales",
    description:
      "Del perceptrón lineal a redes multicapa capaces de doblar el espacio mediante activaciones no lineales y backpropagation.",
    accent: "data-err",
  },
  {
    id: "deep-learning",
    order: 7,
    title: "Deep Learning Moderno",
    shortTitle: "Deep Learning",
    description:
      "Intuición visual de convoluciones, memoria secuencial, embeddings, self-attention y modelos generativos.",
    accent: "data-a",
  },
  {
    id: "refuerzo-series",
    order: 8,
    title: "Refuerzo y Series Temporales",
    shortTitle: "Refuerzo y Series",
    description:
      "Agentes que aprenden por recompensa en entornos secuenciales y pronóstico sobre datos ordenados en el tiempo.",
    accent: "data-b",
  },
];

export const TOPICS: TopicDefinition[] = [
  // Módulo 1: Fundamentos (6 temas)
  {
    id: "introduccion",
    slug: "introduccion",
    title: "Introducción",
    moduleId: "fundamentos",
    shortDescription:
      "Qué es la IA, en qué se diferencia de programar reglas a mano y cómo sacarle partido a Gradiente Lab.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: [],
    conceptIds: [
      "dato-feature",
      "frontera-decision",
      "funcion-perdida",
      "parametro-hiperparametro",
    ],
  },
  {
    id: "espacio-features",
    slug: "espacio-features",
    title: "Espacio de Características",
    moduleId: "fundamentos",
    shortDescription:
      "Convierte observaciones reales en puntos vectoriales y entiende cómo la escala altera la geometría.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: [],
    conceptIds: ["dato-feature", "vector-espacio", "normalizacion"],
  },
  {
    id: "funciones-perdida",
    slug: "funciones-perdida",
    title: "Funciones de Pérdida (MSE, MAE, Cross-Entropy)",
    moduleId: "fundamentos",
    shortDescription:
      "Arrastra valores atípicos para observar por qué el error cuadrático y el absoluto penalizan distinto.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["espacio-features"],
    conceptIds: ["funcion-perdida", "entropia-cruzada", "outlier"],
  },
  {
    id: "descenso-gradiente",
    slug: "descenso-gradiente",
    title: "Descenso de Gradiente",
    moduleId: "fundamentos",
    shortDescription:
      "Compara Batch, SGD, Momentum y Adam descendiendo por superficies de error 2D y 3D.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["funciones-perdida"],
    conceptIds: ["derivada-pendiente", "gradiente", "learning-rate", "epoca-batch", "minimo-local-global"],
  },
  {
    id: "bias-variance",
    slug: "bias-variance",
    title: "Bias vs. Variance (Overfitting)",
    moduleId: "fundamentos",
    shortDescription:
      "Equilibra subajuste y sobreajuste viendo separarse el error de entrenamiento y validación.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["funciones-perdida"],
    conceptIds: ["overfitting-underfitting", "sesgo-varianza", "train-val-test", "validacion-cruzada"],
  },
  {
    id: "metricas-evaluacion",
    slug: "metricas-evaluacion",
    title: "Validación y Métricas (ROC-AUC, F1)",
    moduleId: "fundamentos",
    shortDescription:
      "Mueve el umbral de decisión y observa cambiar la matriz de confusión, Precision, Recall y curva ROC.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["bias-variance"],
    conceptIds: ["matriz-confusion", "precision-recall-f1", "roc-auc"],
  },

  // Módulo 2: Regresión (5 temas)
  {
    id: "regresion-lineal",
    slug: "regresion-lineal",
    title: "Regresión Lineal Simple y Múltiple",
    moduleId: "regresion",
    shortDescription:
      "Ajusta la recta y el plano que minimizan los residuos cuadráticos con actualización inmediata al añadir puntos.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["descenso-gradiente"],
    conceptIds: ["funcion-perdida", "producto-punto", "rmse-r2", "parametro-hiperparametro", "gradiente"],
  },
  {
    id: "regresion-polinomica",
    slug: "regresion-polinomica",
    title: "Regresión Polinómica",
    moduleId: "regresion",
    shortDescription:
      "Aumenta el grado del polinomio y comprueba el momento exacto en que memoriza el ruido.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["regresion-lineal"],
    conceptIds: ["overfitting-underfitting", "sesgo-varianza", "train-val-test", "validacion-cruzada"],
  },
  {
    id: "regularizacion-ridge-lasso",
    slug: "regularizacion-ridge-lasso",
    title: "Regularización (Ridge, Lasso, ElasticNet)",
    moduleId: "regresion",
    shortDescription:
      "Controla el peso de la penalización L1 y L2 y mira encogerse cada coeficiente en directo.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["regresion-polinomica"],
    conceptIds: ["regularizacion", "parametro-hiperparametro", "overfitting-underfitting"],
  },
  {
    id: "regresion-arboles",
    slug: "regresion-arboles",
    title: "Regresión con Árboles",
    moduleId: "regresion",
    shortDescription:
      "Divide el eje en escalones constantes y comprueba cómo cada nivel de profundidad refina el ajuste.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["regresion-lineal"],
    conceptIds: ["varianza-desviacion", "overfitting-underfitting"],
  },
  {
    id: "svr",
    slug: "svr",
    title: "SVR (Support Vector Regression)",
    moduleId: "regresion",
    shortDescription:
      "Explora el tubo de tolerancia ε y descubre qué puntos fuera de él definen la curva.",
    difficulty: "Avanzado",
    status: "disponible",
    prerequisites: ["regularizacion-ridge-lasso"],
    conceptIds: ["outlier", "kernel-trick", "parametro-hiperparametro", "regularizacion"],
  },

  // Módulo 3: Clasificación (6 temas)
  {
    id: "regresion-logistica",
    slug: "regresion-logistica",
    title: "Regresión Logística",
    moduleId: "clasificacion",
    shortDescription:
      "Transforma una combinación lineal en probabilidades mediante sigmoide y softmax.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["descenso-gradiente"],
    conceptIds: ["frontera-decision", "sigmoide-softmax", "entropia-cruzada", "funcion-perdida", "roc-auc"],
  },
  {
    id: "knn",
    slug: "knn",
    title: "K-Nearest Neighbors (KNN)",
    moduleId: "clasificacion",
    shortDescription:
      "Clasifica cada punto por el voto de sus K vecinos más cercanos comparando distancias y pesos.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["espacio-features"],
    conceptIds: [
      "distancia-euclidiana",
      "distancia-manhattan",
      "maldicion-dimensionalidad",
      "parametro-hiperparametro",
      "frontera-decision",
      "overfitting-underfitting",
    ],
  },
  {
    id: "naive-bayes",
    slug: "naive-bayes",
    title: "Naive Bayes (Gaussiano y Multinomial)",
    moduleId: "clasificacion",
    shortDescription:
      "Visualiza campanas gaussianas por clase y cómo se combinan probabilidades condicionales.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["espacio-features"],
    conceptIds: ["probabilidad-bayes", "distribucion-normal", "varianza-desviacion", "frontera-decision"],
  },
  {
    id: "svm",
    slug: "svm",
    title: "Máquinas de Vectores de Soporte (SVM)",
    moduleId: "clasificacion",
    shortDescription:
      "Ajusta el margen suave C y aplica el kernel trick (lineal, RBF, polinómico) para doblar el plano.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["regresion-logistica"],
    conceptIds: ["frontera-decision", "kernel-trick", "regularizacion", "parametro-hiperparametro"],
  },
  {
    id: "arboles-decision",
    slug: "arboles-decision",
    title: "Árboles de Decisión",
    moduleId: "clasificacion",
    shortDescription:
      "Inspecciona cada división rectangular comparando Gini y entropía con poda interactiva.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["metricas-evaluacion"],
    conceptIds: ["entropia-gini", "frontera-decision", "overfitting-underfitting"],
  },
  {
    id: "lda-qda",
    slug: "lda-qda",
    title: "Análisis Discriminante (LDA / QDA)",
    moduleId: "clasificacion",
    shortDescription:
      "Contrasta fronteras lineales con covarianza compartida frente a fronteras cuadráticas por clase.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["naive-bayes"],
    conceptIds: ["distribucion-normal", "covarianza-correlacion", "probabilidad-bayes", "frontera-decision"],
  },

  // Módulo 4: Ensembles (5 temas)
  {
    id: "bagging",
    slug: "bagging",
    title: "Bagging",
    moduleId: "ensembles",
    shortDescription:
      "Entrena modelos sobre submuestras con reemplazo para ver reducirse la varianza al promediarlos.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["arboles-decision"],
    conceptIds: ["bootstrap", "sesgo-varianza", "train-val-test"],
  },
  {
    id: "random-forest",
    slug: "random-forest",
    title: "Random Forest",
    moduleId: "ensembles",
    shortDescription:
      "Combina 1, 5, 20 o 100 árboles aleatorizados y comprueba cómo se suaviza la frontera.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["bagging"],
    conceptIds: ["bootstrap", "sesgo-varianza", "entropia-gini", "frontera-decision"],
  },
  {
    id: "adaboost",
    slug: "adaboost",
    title: "AdaBoost",
    moduleId: "ensembles",
    shortDescription:
      "Observa cómo crecen de tamaño los puntos mal clasificados para guiar al siguiente clasificador débil.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["arboles-decision"],
    conceptIds: ["funcion-perdida", "sesgo-varianza"],
  },
  {
    id: "gradient-boosting",
    slug: "gradient-boosting",
    title: "Gradient Boosting",
    moduleId: "ensembles",
    shortDescription:
      "Avanza iteración por iteración viendo cómo cada nuevo árbol corrige los residuos acumulados.",
    difficulty: "Avanzado",
    status: "disponible",
    prerequisites: ["adaboost", "descenso-gradiente"],
    conceptIds: ["gradiente", "learning-rate", "sesgo-varianza"],
  },
  {
    id: "xgboost-stacking",
    slug: "xgboost-stacking",
    title: "XGBoost, LightGBM y Stacking",
    moduleId: "ensembles",
    shortDescription:
      "Intuición visual de regularización en árboles, cortes por histogramas y meta-modelos en capas.",
    difficulty: "Avanzado",
    status: "disponible",
    prerequisites: ["gradient-boosting"],
    conceptIds: ["regularizacion", "parametro-hiperparametro", "sesgo-varianza"],
  },

  // Módulo 5: No Supervisado (6 temas)
  {
    id: "kmeans",
    slug: "kmeans",
    title: "K-Means y K-Means++",
    moduleId: "no-supervisado",
    shortDescription:
      "Ejecuta paso a paso la asignación y movimiento de centroides junto con el método del codo.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["espacio-features"],
    conceptIds: ["distancia-euclidiana", "normalizacion", "inercia-silueta", "parametro-hiperparametro"],
  },
  {
    id: "dbscan",
    slug: "dbscan",
    title: "DBSCAN y HDBSCAN",
    moduleId: "no-supervisado",
    shortDescription:
      "Descubre clústeres de formas arbitrarias por densidad ajustando ε y mínimo de vecinos.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["kmeans"],
    conceptIds: ["distancia-euclidiana", "outlier", "parametro-hiperparametro"],
  },
  {
    id: "clustering-jerarquico",
    slug: "clustering-jerarquico",
    title: "Clustering Jerárquico",
    moduleId: "no-supervisado",
    shortDescription:
      "Corta el dendrograma a distintas alturas para elegir el número de grupos y su enlace.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["kmeans"],
    conceptIds: ["distancia-euclidiana", "distancia-manhattan", "inercia-silueta"],
  },
  {
    id: "gmm",
    slug: "gmm",
    title: "Gaussian Mixture Models (EM)",
    moduleId: "no-supervisado",
    shortDescription:
      "Asigna pertenencia blanda mediante elipses gaussianas actualizadas por Expectation-Maximization.",
    difficulty: "Avanzado",
    status: "disponible",
    prerequisites: ["kmeans", "naive-bayes"],
    conceptIds: ["distribucion-normal", "covarianza-correlacion"],
  },
  {
    id: "pca",
    slug: "pca",
    title: "PCA (Componentes Principales)",
    moduleId: "no-supervisado",
    shortDescription:
      "Rota ejes 3D para encontrar las direcciones de máxima varianza y mide la información retenida.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["espacio-features"],
    conceptIds: ["vector-espacio", "varianza-desviacion", "covarianza-correlacion", "maldicion-dimensionalidad", "normalizacion"],
  },
  {
    id: "tsne-umap",
    slug: "tsne-umap",
    title: "t-SNE, UMAP y Anomalías",
    moduleId: "no-supervisado",
    shortDescription:
      "Proyecta vecindarios de alta dimensión a 2D y detecta puntos raros con Isolation Forest.",
    difficulty: "Avanzado",
    status: "disponible",
    prerequisites: ["pca", "dbscan"],
    conceptIds: ["similitud-coseno", "maldicion-dimensionalidad", "outlier", "parametro-hiperparametro"],
  },

  // Módulo 6: Redes Neuronales (4 temas)
  {
    id: "perceptron",
    slug: "perceptron",
    title: "El Perceptrón Clásico",
    moduleId: "redes-neuronales",
    shortDescription:
      "Mueve pesos y sesgo de una neurona individual y comprueba visualmente por qué falla en XOR.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["regresion-logistica"],
    conceptIds: ["vector-espacio", "producto-punto", "frontera-decision", "learning-rate"],
  },
  {
    id: "funciones-activacion",
    slug: "funciones-activacion",
    title: "Funciones de Activación",
    moduleId: "redes-neuronales",
    shortDescription:
      "Compara ReLU, Sigmoid, Tanh y GELU junto con la forma exacta de sus derivadas.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["perceptron"],
    conceptIds: ["derivada-pendiente", "gradiente", "sigmoide-softmax", "vanishing-gradient"],
  },
  {
    id: "mlp",
    slug: "mlp",
    title: "Perceptrón Multicapa (MLP)",
    moduleId: "redes-neuronales",
    shortDescription:
      "Agrega capas y neuronas e inspecciona la frontera parcial que aporta cada unidad oculta.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["funciones-activacion"],
    conceptIds: ["frontera-decision", "regla-cadena", "epoca-batch", "overfitting-underfitting", "parametro-hiperparametro"],
  },
  {
    id: "backpropagation",
    slug: "backpropagation",
    title: "Backpropagation y Regularización",
    moduleId: "redes-neuronales",
    shortDescription:
      "Activa el paso en cámara lenta para seguir el gradiente desde la pérdida hasta cada peso, con Dropout.",
    difficulty: "Avanzado",
    status: "disponible",
    prerequisites: ["mlp", "descenso-gradiente"],
    conceptIds: ["gradiente", "derivada-pendiente", "regla-cadena", "vanishing-gradient", "epoca-batch", "regularizacion"],
  },

  // Módulo 7: Deep Learning (4 temas)
  {
    id: "cnn",
    slug: "cnn",
    title: "CNN (Redes Convolucionales)",
    moduleId: "deep-learning",
    shortDescription:
      "Desliza un filtro 3×3 manualmente sobre una imagen y mira formarse el mapa de activación.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["mlp"],
    conceptIds: ["vector-espacio", "convolucion-filtro", "epoca-batch", "parametro-hiperparametro"],
  },
  {
    id: "rnn-lstm",
    slug: "rnn-lstm",
    title: "RNN y LSTM",
    moduleId: "deep-learning",
    shortDescription:
      "Sigue cómo las compuertas retienen u olvidan contexto paso a paso en una secuencia.",
    difficulty: "Avanzado",
    status: "disponible",
    prerequisites: ["backpropagation"],
    conceptIds: ["gradiente", "vanishing-gradient", "regla-cadena", "vector-espacio"],
  },
  {
    id: "embeddings",
    slug: "embeddings",
    title: "Embeddings Vectoriales",
    moduleId: "deep-learning",
    shortDescription:
      "Explora relaciones semánticas y mide cercanía angular mediante similitud coseno.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["pca"],
    conceptIds: ["vector-espacio", "similitud-coseno"],
  },
  {
    id: "attention-transformers",
    slug: "attention-transformers",
    title: "Self-Attention y Transformers",
    moduleId: "deep-learning",
    shortDescription:
      "Haz clic en cada palabra de una oración y observa cómo se reparten los pesos de atención.",
    difficulty: "Avanzado",
    status: "disponible",
    prerequisites: ["embeddings", "backpropagation"],
    conceptIds: ["similitud-coseno", "producto-punto", "atencion-qkv", "sigmoide-softmax", "vector-espacio", "gradiente"],
  },

  // Módulo 8: Refuerzo y Series Temporales (3 temas)
  {
    id: "bandits",
    slug: "bandits",
    title: "Multi-Armed Bandits",
    moduleId: "refuerzo-series",
    shortDescription:
      "Equilibra exploración y explotación con estrategias ε-greedy y UCB en tiempo real.",
    difficulty: "Básico",
    status: "disponible",
    prerequisites: ["espacio-features"],
    conceptIds: ["exploracion-explotacion", "parametro-hiperparametro", "distribucion-normal"],
  },
  {
    id: "q-learning",
    slug: "q-learning",
    title: "Q-Learning (Gridworld)",
    moduleId: "refuerzo-series",
    shortDescription:
      "Coloca muros y recompensas en un tablero y observa propagarse los valores Q y la política óptima.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["bandits"],
    conceptIds: ["exploracion-explotacion", "politica-recompensa-gamma", "learning-rate", "parametro-hiperparametro"],
  },
  {
    id: "series-temporales",
    slug: "series-temporales",
    title: "Series Temporales y ARIMA",
    moduleId: "refuerzo-series",
    shortDescription:
      "Descompón tendencia, estacionalidad y residuo, y compara suavizado exponencial frente a ARIMA.",
    difficulty: "Intermedio",
    status: "disponible",
    prerequisites: ["regresion-lineal"],
    conceptIds: ["estacionariedad-autocorrelacion", "rmse-r2", "varianza-desviacion", "funcion-perdida", "train-val-test"],
  },
];

export function getTopicBySlug(slug: string): TopicDefinition | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

export function getModuleById(id: string): ModuleDefinition | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getTopicsByModule(moduleId: string): TopicDefinition[] {
  return TOPICS.filter((t) => t.moduleId === moduleId);
}
