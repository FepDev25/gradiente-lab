import { TOPICS, getTopicBySlug, type TopicDefinition } from "@/data/curriculum";

export interface LearningPathDefinition {
  id: string;
  title: string;
  audience: string;
  description: string;
  estimatedLabel: string;
  topicSlugs: string[];
  relatedCaseSlugs: string[];
}

export const LEARNING_PATHS: LearningPathDefinition[] = [
  {
    id: "desde-cero-ml-clasico",
    title: "Desde cero a ML clásico",
    audience: "Principiante absoluto",
    description:
      "Construye la intuición geométrica y matemática desde los datos y el gradiente hasta tus primeros clasificadores, árboles y clustering.",
    estimatedLabel: "~10 laboratorios",
    topicSlugs: [
      "espacio-features",
      "funciones-perdida",
      "descenso-gradiente",
      "regresion-lineal",
      "bias-variance",
      "regresion-logistica",
      "metricas-evaluacion",
      "knn",
      "arboles-decision",
      "kmeans",
    ],
    relatedCaseSlugs: [
      "tasacion-viviendas",
      "deteccion-fraude",
      "segmentacion-clientes",
    ],
  },
  {
    id: "datos-tabulares-negocio",
    title: "Datos tabulares y negocio",
    audience: "Analista / ciencia de datos aplicada",
    description:
      "Domina los modelos más usados en producción sobre tablas reales: regresión regularizada, ensembles de árboles, métricas de riesgo y series temporales.",
    estimatedLabel: "~9 laboratorios",
    topicSlugs: [
      "espacio-features",
      "regresion-lineal",
      "regularizacion-ridge-lasso",
      "metricas-evaluacion",
      "arboles-decision",
      "random-forest",
      "gradient-boosting",
      "xgboost-stacking",
      "series-temporales",
    ],
    relatedCaseSlugs: [
      "tasacion-viviendas",
      "triaje-medico",
      "riesgo-abandono-churn",
      "demanda-energetica",
    ],
  },
  {
    id: "hacia-deep-learning",
    title: "Hacia Deep Learning y Transformers",
    audience: "Base matemática → IA moderna",
    description:
      "Avanza desde una neurona individual y la regla de la cadena hasta convoluciones, memoria secuencial, embeddings y atención en Transformers.",
    estimatedLabel: "~9 laboratorios",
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
    relatedCaseSlugs: ["recomendacion-contenido"],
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
