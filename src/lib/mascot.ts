export type OctopusPose =
  | "front"
  | "side"
  | "pointing"
  | "thinking"
  | "eureka"
  | "celebrate"
  | "search";

export type OctopusProp =
  | "none"
  // Props base (Fase 1)
  | "hill"
  | "pencil"
  | "tree"
  | "classifier"
  | "forest"
  | "magnifier"
  | "neurons"
  | "layers"
  | "trophy"
  | "referee"
  // Props de sección (Fase 2)
  | "compass"
  | "briefcase"
  | "book"
  | "references"
  // Diferenciación de laboratorios (Fase 2)
  | "axes"
  | "target"
  | "gauge"
  | "tube"
  | "neighbors"
  | "sigmoid"
  | "bell"
  | "blocks"
  | "dendrogram"
  | "prism"
  | "backprop"
  | "grid"
  | "tape"
  | "slots"
  | "wave";

const TOPIC_PROP_OVERRIDES: Record<string, OctopusProp> = {
  // 01 Fundamentos (descenso-gradiente -> hill)
  introduccion: "compass",
  "espacio-features": "axes",
  "bias-variance": "target",
  "funciones-perdida": "gauge",
  "metricas-evaluacion": "gauge",

  // 02 Regresión (lineal, polinómica, regularización -> pencil)
  "regresion-arboles": "tree",
  svr: "tube",

  // 03 Clasificación (svm -> classifier)
  "arboles-decision": "tree",
  knn: "neighbors",
  "regresion-logistica": "sigmoid",
  "naive-bayes": "bell",
  "lda-qda": "bell",

  // 04 Ensembles (random-forest, bagging -> forest)
  adaboost: "blocks",
  "gradient-boosting": "blocks",
  "xgboost-stacking": "blocks",

  // 05 No Supervisado (kmeans, dbscan -> magnifier)
  gmm: "bell",
  "clustering-jerarquico": "dendrogram",
  pca: "prism",
  "tsne-umap": "prism",

  // 06 Redes Neuronales (perceptron, mlp -> neurons)
  "funciones-activacion": "sigmoid",
  backpropagation: "backprop",

  // 07 Deep Learning (attention-transformers -> layers)
  cnn: "grid",
  "rnn-lstm": "tape",
  embeddings: "axes",

  // 08 Refuerzo y Series (q-learning -> trophy)
  bandits: "slots",
  "series-temporales": "wave",
};

const MODULE_PROP_MAP: Record<string, OctopusProp> = {
  fundamentos: "hill",
  regresion: "pencil",
  clasificacion: "classifier",
  ensembles: "forest",
  "no-supervisado": "magnifier",
  "redes-neuronales": "neurons",
  "deep-learning": "layers",
  "refuerzo-series": "trophy",
};

export function getMascotPropForTopic(
  slug: string,
  moduleId: string
): OctopusProp {
  return TOPIC_PROP_OVERRIDES[slug] ?? MODULE_PROP_MAP[moduleId] ?? "none";
}

export const MASCOT_PROP_LABELS: Record<OctopusProp, string> = {
  none: "Sin objeto",
  hill: "Fundamentos · Colina de gradiente",
  pencil: "Regresión · Lápiz y curva",
  tree: "Árboles de Decisión · Árbol literal",
  classifier: "Clasificación · Banderín separador",
  forest: "Ensembles · Bosquecito",
  magnifier: "No Supervisado · Lupa y grupos",
  neurons: "Redes Neuronales · Bombillas y sinapsis",
  layers: "Deep Learning · Capas apiladas",
  trophy: "Refuerzo y Series · Ola y trofeo",
  referee: "Modo Versus · Banderín de árbitro",
  compass: "Rutas · Mapa y brújula",
  briefcase: "Casos reales · Maletín y métrica",
  book: "Léxico visual · Libro abierto",
  references: "Referencias · Libros apilados, ficha y sello verificado",
  axes: "Ejes vectoriales",
  target: "Bias vs. Variance · Diana",
  gauge: "Pérdida y métricas · Medidor",
  tube: "SVR · Banda elástica",
  neighbors: "KNN · Radio de vecinos",
  sigmoid: "Curva sigmoide / activación",
  bell: "Campanas gaussianas",
  blocks: "Boosting · Torre de bloques",
  dendrogram: "Clustering jerárquico · Dendrograma",
  prism: "Reducción dimensional · Proyección 3D→2D",
  backprop: "Backpropagation · Ida y vuelta",
  grid: "CNN · Rejilla y filtro 2×2",
  tape: "RNN / LSTM · Cinta y bucle",
  slots: "Bandits · Palancas y moneda",
  wave: "Series temporales · Onda y pronóstico",
};
