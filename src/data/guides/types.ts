export type GuideColorHex =
  | "#2563EB"
  | "#D97706"
  | "#059669"
  | "#DC2626"
  | "#111827";

export type GuideDiagramId =
  | "espacio-features"
  | "funciones-perdida"
  | "descenso-gradiente"
  | "bias-variance"
  | "metricas-evaluacion"
  | "regresion-lineal"
  | "regresion-polinomica"
  | "regularizacion-ridge-lasso"
  | "regresion-arboles"
  | "svr"
  | "regresion-logistica"
  | "knn"
  | "naive-bayes"
  | "svm"
  | "arboles-decision"
  | "lda-qda"
  | "bagging"
  | "random-forest"
  | "adaboost"
  | "gradient-boosting"
  | "xgboost-stacking"
  | "kmeans"
  | "dbscan"
  | "clustering-jerarquico"
  | "gmm"
  | "pca"
  | "tsne-umap"
  | "perceptron"
  | "funciones-activacion"
  | "mlp"
  | "backpropagation"
  | "cnn"
  | "rnn-lstm"
  | "embeddings"
  | "attention-transformers"
  | "bandits"
  | "q-learning"
  | "series-temporales";

export interface FormulaPart {
  symbolLatex: string;
  colorHex: GuideColorHex;
  name: string;
  meaning: string;
}

export interface GuideWorkedStep {
  title: string;
  latex?: string;
  detail: string;
}

export interface GuideDefinition {
  slug: string;
  readingMinutes: number;
  subtitle: string;
  problemStory: string[];
  stepByStep: {
    intro: string;
    datasetSummary: string;
    steps: GuideWorkedStep[];
    conclusion: string;
  };
  formulaBreakdown: {
    mainLatex: string;
    parts: FormulaPart[];
    note?: string;
  };
  diagramId?: GuideDiagramId;
  diagramCaption?: string;
  pitfalls: {
    mistake: string;
    reality: string;
  }[];
  whenNotToUse: string[];
  tryInLab: string;
  relatedConceptIds?: string[];
}
