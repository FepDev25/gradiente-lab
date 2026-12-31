import { TOPICS, getTopicBySlug, type TopicDefinition } from "@/data/curriculum";

export interface PathMilestone {
  type: "lab" | "case" | "versus";
  slug: string;
  label?: string;
}

export interface LearningPathDefinition {
  id: string;
  title: string;
  audience: string;
  description: string;
  estimatedLabel: string;
  topicSlugs: string[];
  relatedCaseSlugs: string[];
  milestones: PathMilestone[];
}

export const LEARNING_PATHS: LearningPathDefinition[] = [
  {
    id: "desde-cero-ml-clasico",
    title: "Desde cero a ML clásico",
    audience: "Principiante absoluto",
    description:
      "Construye la intuición geométrica y matemática desde los datos y el gradiente hasta tus primeros clasificadores, regresión, Naive Bayes y clustering con casos reales.",
    estimatedLabel: "13 labs · 4 casos",
    topicSlugs: [
      "introduccion",
      "espacio-features",
      "funciones-perdida",
      "descenso-gradiente",
      "regresion-lineal",
      "regresion-polinomica",
      "bias-variance",
      "regresion-logistica",
      "metricas-evaluacion",
      "knn",
      "naive-bayes",
      "arboles-decision",
      "kmeans",
    ],
    relatedCaseSlugs: [
      "tasacion-viviendas",
      "deteccion-fraude",
      "filtro-spam-resenas",
      "segmentacion-clientes",
    ],
    milestones: [
      { type: "lab", slug: "introduccion" },
      { type: "lab", slug: "espacio-features" },
      { type: "lab", slug: "funciones-perdida" },
      { type: "lab", slug: "descenso-gradiente" },
      { type: "lab", slug: "regresion-lineal" },
      { type: "case", slug: "tasacion-viviendas" },
      { type: "lab", slug: "regresion-polinomica" },
      { type: "lab", slug: "bias-variance" },
      { type: "lab", slug: "regresion-logistica" },
      { type: "lab", slug: "metricas-evaluacion" },
      { type: "case", slug: "deteccion-fraude" },
      { type: "lab", slug: "knn" },
      { type: "lab", slug: "naive-bayes" },
      { type: "case", slug: "filtro-spam-resenas" },
      {
        type: "versus",
        slug: "a=knn&b=naive-bayes&dataset=xor",
        label: "Duelo: KNN vs. Naive Bayes en XOR",
      },
      { type: "lab", slug: "arboles-decision" },
      { type: "lab", slug: "kmeans" },
      { type: "case", slug: "segmentacion-clientes" },
    ],
  },
  {
    id: "datos-tabulares-negocio",
    title: "Datos tabulares y negocio",
    audience: "Analista / ciencia de datos aplicada",
    description:
      "Domina los algoritmos más usados en producción sobre tablas reales: regularización, SVR, SVM RBF, LDA/QDA y toda la familia de ensembles y boosting.",
    estimatedLabel: "14 labs · 4 casos",
    topicSlugs: [
      "espacio-features",
      "regresion-lineal",
      "regularizacion-ridge-lasso",
      "regresion-arboles",
      "svr",
      "metricas-evaluacion",
      "svm",
      "lda-qda",
      "arboles-decision",
      "bagging",
      "random-forest",
      "adaboost",
      "gradient-boosting",
      "xgboost-stacking",
    ],
    relatedCaseSlugs: [
      "tasacion-viviendas",
      "scoring-credito-svm",
      "triaje-medico",
      "riesgo-abandono-churn",
    ],
    milestones: [
      { type: "lab", slug: "espacio-features" },
      { type: "lab", slug: "regresion-lineal" },
      { type: "lab", slug: "regularizacion-ridge-lasso" },
      { type: "case", slug: "tasacion-viviendas" },
      { type: "lab", slug: "regresion-arboles" },
      { type: "lab", slug: "svr" },
      { type: "lab", slug: "metricas-evaluacion" },
      { type: "lab", slug: "svm" },
      { type: "case", slug: "scoring-credito-svm" },
      { type: "lab", slug: "lda-qda" },
      { type: "lab", slug: "arboles-decision" },
      { type: "case", slug: "triaje-medico" },
      { type: "lab", slug: "bagging" },
      { type: "lab", slug: "random-forest" },
      {
        type: "versus",
        slug: "a=tree&b=random-forest&dataset=moons",
        label: "Duelo: Árbol único vs. Random Forest",
      },
      { type: "lab", slug: "adaboost" },
      { type: "lab", slug: "gradient-boosting" },
      { type: "lab", slug: "xgboost-stacking" },
      { type: "case", slug: "riesgo-abandono-churn" },
    ],
  },
  {
    id: "no-supervisado-patrones",
    title: "Descubrimiento sin etiquetas y reducción dimensional",
    audience: "Exploración de datos y anomalías",
    description:
      "Encuentra segmentos, densidades irregulares, jerarquías y proyecciones 2D cuando tus datos no tienen variable objetivo.",
    estimatedLabel: "7 labs · 2 casos",
    topicSlugs: [
      "espacio-features",
      "kmeans",
      "dbscan",
      "clustering-jerarquico",
      "gmm",
      "pca",
      "tsne-umap",
    ],
    relatedCaseSlugs: ["segmentacion-clientes", "anomalias-sensores"],
    milestones: [
      { type: "lab", slug: "espacio-features" },
      { type: "lab", slug: "kmeans" },
      { type: "case", slug: "segmentacion-clientes" },
      { type: "lab", slug: "dbscan" },
      { type: "case", slug: "anomalias-sensores" },
      { type: "lab", slug: "clustering-jerarquico" },
      { type: "lab", slug: "gmm" },
      { type: "lab", slug: "pca" },
      { type: "lab", slug: "tsne-umap" },
    ],
  },
  {
    id: "hacia-deep-learning",
    title: "Hacia Deep Learning y Transformers",
    audience: "Base matemática → IA moderna",
    description:
      "Avanza desde una neurona individual y backpropagation hasta convoluciones en visión, memoria secuencial, embeddings y atención en Transformers.",
    estimatedLabel: "9 labs · 3 casos",
    topicSlugs: [
      "descenso-gradiente",
      "perceptron",
      "funciones-activacion",
      "mlp",
      "backpropagation",
      "cnn",
      "rnn-lstm",
      "embeddings",
      "attention-transformers",
    ],
    relatedCaseSlugs: [
      "control-calidad-vision",
      "recomendacion-contenido",
      "resumen-atencion-soporte",
    ],
    milestones: [
      { type: "lab", slug: "descenso-gradiente" },
      { type: "lab", slug: "perceptron" },
      { type: "lab", slug: "funciones-activacion" },
      { type: "lab", slug: "mlp" },
      { type: "lab", slug: "backpropagation" },
      { type: "lab", slug: "cnn" },
      { type: "case", slug: "control-calidad-vision" },
      { type: "lab", slug: "rnn-lstm" },
      { type: "lab", slug: "embeddings" },
      { type: "case", slug: "recomendacion-contenido" },
      { type: "lab", slug: "attention-transformers" },
      { type: "case", slug: "resumen-atencion-soporte" },
    ],
  },
  {
    id: "decisiones-secuenciales-pronostico",
    title: "Decisiones secuenciales y pronóstico",
    audience: "Optimización en línea y series temporales",
    description:
      "Aprende cómo un agente equilibra exploración y explotación con Bandits y Q-Learning, y cómo pronosticar demanda respetando el orden temporal.",
    estimatedLabel: "5 labs · 3 casos",
    topicSlugs: [
      "funciones-perdida",
      "metricas-evaluacion",
      "bandits",
      "q-learning",
      "series-temporales",
    ],
    relatedCaseSlugs: [
      "campanas-ab-bandits",
      "rutas-almacen-rl",
      "demanda-energetica",
    ],
    milestones: [
      { type: "lab", slug: "funciones-perdida" },
      { type: "lab", slug: "metricas-evaluacion" },
      { type: "lab", slug: "bandits" },
      { type: "case", slug: "campanas-ab-bandits" },
      { type: "lab", slug: "q-learning" },
      { type: "case", slug: "rutas-almacen-rl" },
      { type: "lab", slug: "series-temporales" },
      { type: "case", slug: "demanda-energetica" },
    ],
  },
];

export function getLearningPathById(
  id: string | null
): LearningPathDefinition | undefined {
  if (!id) return undefined;
  return LEARNING_PATHS.find((path) => path.id === id);
}

export interface NextTopicRecommendation {
  nextTopic: TopicDefinition | null;
  path: LearningPathDefinition | null;
  stepIndex: number;
  totalSteps: number;
  isLastInPath: boolean;
}

export function getNextTopicRecommendation(
  currentSlug: string,
  activePathId: string | null
): NextTopicRecommendation {
  const activePath = getLearningPathById(activePathId);

  if (activePath) {
    const idx = activePath.topicSlugs.indexOf(currentSlug);
    if (idx !== -1) {
      const nextSlug = activePath.topicSlugs[idx + 1];
      const nextTopicCandidate = nextSlug ? getTopicBySlug(nextSlug) : undefined;
      const nextTopic =
        nextTopicCandidate?.status === "disponible" ? nextTopicCandidate : null;

      return {
        nextTopic,
        path: activePath,
        stepIndex: idx + 1,
        totalSteps: activePath.topicSlugs.length,
        isLastInPath: idx === activePath.topicSlugs.length - 1,
      };
    }
  }

  const availableTopics = TOPICS.filter(
    (topic) => topic.status === "disponible"
  );
  const currentIndex = availableTopics.findIndex(
    (topic) => topic.slug === currentSlug
  );
  const nextTopic =
    currentIndex !== -1 && currentIndex < availableTopics.length - 1
      ? availableTopics[currentIndex + 1]
      : null;

  return {
    nextTopic,
    path: null,
    stepIndex: currentIndex !== -1 ? currentIndex + 1 : 0,
    totalSteps: availableTopics.length,
    isLastInPath: false,
  };
}
