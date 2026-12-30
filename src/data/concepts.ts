import { CONCEPT_DEEP_DIVES } from "./concepts-deep-dive";

export type ConceptFamilyId =
  | "datos-geometria"
  | "calculo-optimizacion"
  | "mecanica-aprendizaje"
  | "probabilidad-estadistica"
  | "metricas-evaluacion";

export type ConceptWidgetId =
  | "distances"
  | "gradient"
  | "normalization"
  | "overfitting"
  | "confusion-matrix"
  | "loss-function"
  | "cosine-similarity"
  | "normal-distribution"
  | "entropy-gini"
  | "decision-boundary"
  | "dot-product"
  | "correlation"
  | "cross-entropy"
  | "sigmoid-softmax"
  | "r2-rmse";

export interface ConceptFamilyDefinition {
  id: ConceptFamilyId;
  title: string;
  shortTitle: string;
  description: string;
}

export interface WorkedExampleStep {
  label: string;
  latex?: string;
  explanation: string;
}

export interface WorkedExample {
  title: string;
  setup: string;
  steps: WorkedExampleStep[];
  result: string;
}

export interface ConceptDefinition {
  id: string;
  term: string;
  englishTerm: string;
  family: ConceptFamilyId;
  oneLiner: string;
  intuition: string;
  formula?: string;
  example?: string;
  relatedAlgorithms: string[];
  widgetId?: ConceptWidgetId;
  deepDive?: string[];
  workedExample?: WorkedExample;
  commonMistakes?: string[];
  visualTakeaway?: string;
  prerequisites?: string[];
}

export const CONCEPT_FAMILIES: ConceptFamilyDefinition[] = [
  {
    id: "datos-geometria",
    title: "Datos y Geometría",
    shortTitle: "Datos y Geometría",
    description:
      "Cómo se traducen ejemplos reales a números, puntos, escalas y distancias en un espacio.",
  },
  {
    id: "calculo-optimizacion",
    title: "Cálculo y Optimización",
    shortTitle: "Optimización",
    description:
      "Las herramientas que miden el error y guían paso a paso el ajuste interno de un modelo.",
  },
  {
    id: "mecanica-aprendizaje",
    title: "Mecánica de Aprendizaje",
    shortTitle: "Aprendizaje",
    description:
      "Conceptos que explican cuándo un modelo realmente aprende, memoriza o se queda corto.",
  },
  {
    id: "probabilidad-estadistica",
    title: "Probabilidad y Estadística",
    shortTitle: "Probabilidad",
    description:
      "Medidas de dispersión, distribuciones e incertidumbre usadas para modelar datos con ruido.",
  },
  {
    id: "metricas-evaluacion",
    title: "Métricas de Evaluación",
    shortTitle: "Métricas",
    description:
      "Cómo juzgar con rigor el desempeño de un modelo más allá de un único porcentaje de acierto.",
  },
];

const BASE_CONCEPTS: ConceptDefinition[] = [
  // 1. Datos y Geometría (7)
  {
    id: "dato-feature",
    term: "Dato y Característica",
    englishTerm: "Sample & Feature",
    family: "datos-geometria",
    oneLiner:
      "Un dato es una observación completa; cada característica es una propiedad numérica que la describe.",
    intuition:
      "Si predices el precio de una vivienda, la casa entera es el dato (muestra), mientras que los metros cuadrados, el número de habitaciones y la antigüedad son sus características (features). La etiqueta (label) es el precio que quieres aprender a estimar.",
    example: "Casa #42 = [85 m², 3 hab., 12 años] → Etiqueta: $145,000.",
    relatedAlgorithms: ["espacio-features", "regresion-lineal", "knn"],
  },
  {
    id: "vector-espacio",
    term: "Vector y Espacio de Características",
    englishTerm: "Feature Vector & Space",
    family: "datos-geometria",
    oneLiner:
      "Cada lista de características define la coordenada de un punto dentro de un espacio geométrico.",
    intuition:
      "Con 2 características puedes dibujar cada ejemplo como un punto en un plano (x, y). Con 3, en un cubo. Con cientos, la geometría sigue las mismas reglas algebraicas aunque ya no podamos visualizarla directamente: ejemplos parecidos caen cerca unos de otros.",
    formula: "\\mathbf{x} = (x_1, x_2, \\dots, x_d) \\in \\mathbb{R}^d",
    relatedAlgorithms: ["espacio-features", "pca", "embeddings", "svm"],
  },
  {
    id: "distancia-euclidiana",
    term: "Distancia Euclidiana",
    englishTerm: "Euclidean Distance (L2)",
    family: "datos-geometria",
    oneLiner:
      "La longitud de la línea recta más corta que une dos puntos en el espacio.",
    intuition:
      "Es la distancia que medirías con una regla usando el teorema de Pitágoras. Penaliza más las diferencias grandes en una sola dimensión porque eleva cada resta al cuadrado antes de sumarlas.",
    formula: "d_2(\\mathbf{a}, \\mathbf{b}) = \\sqrt{\\sum_{i=1}^{d} (a_i - b_i)^2}",
    relatedAlgorithms: ["knn", "kmeans", "dbscan", "clustering-jerarquico"],
    widgetId: "distances",
  },
  {
    id: "distancia-manhattan",
    term: "Distancia de Manhattan",
    englishTerm: "Manhattan Distance (L1)",
    family: "datos-geometria",
    oneLiner:
      "La suma de desplazamientos horizontales y verticales, como caminar por las cuadras de una ciudad.",
    intuition:
      "No permite diagonales: para ir de un punto a otro sumas el valor absoluto de la diferencia en cada eje. Suele ser más estable que la Euclidiana cuando hay muchas dimensiones o valores extremos.",
    formula: "d_1(\\mathbf{a}, \\mathbf{b}) = \\sum_{i=1}^{d} |a_i - b_i|",
    relatedAlgorithms: ["knn", "clustering-jerarquico", "regularizacion-ridge-lasso"],
  },
  {
    id: "similitud-coseno",
    term: "Similitud Coseno",
    englishTerm: "Cosine Similarity",
    family: "datos-geometria",
    oneLiner:
      "Mide qué tan alineada está la dirección de dos vectores, ignorando su longitud.",
    intuition:
      "Un texto corto y uno largo sobre el mismo tema apuntan en una dirección parecida aunque tengan magnitudes distintas. Un valor de 1 significa misma dirección; 0, direcciones perpendiculares; -1, opuestas.",
    formula:
      "\\cos(\\theta) = \\frac{\\mathbf{a} \\cdot \\mathbf{b}}{\\|\\mathbf{a}\\|\\,\\|\\mathbf{b}\\|}",
    relatedAlgorithms: ["embeddings", "attention-transformers", "tsne-umap"],
    widgetId: "cosine-similarity",
  },
  {
    id: "normalizacion",
    term: "Normalización y Estandarización",
    englishTerm: "Scaling & Z-Score",
    family: "datos-geometria",
    oneLiner:
      "Pone todas las características en una escala comparable para que ninguna domine por sus unidades.",
    intuition:
      "Si una variable es edad (18–70) y otra es ingreso anual (15,000–120,000), la distancia entre dos personas dependería casi por completo del ingreso. Estandarizar (Z-score) centra cada eje en media 0 y desviación estándar 1.",
    formula: "z = \\frac{x - \\mu}{\\sigma}",
    relatedAlgorithms: ["knn", "kmeans", "pca", "svm", "descenso-gradiente"],
    widgetId: "normalization",
  },
  {
    id: "outlier",
    term: "Valor Atípico (Outlier)",
    englishTerm: "Outlier",
    family: "datos-geometria",
    oneLiner:
      "Un dato muy alejado del comportamiento general que puede distorsionar promedios y modelos sensibles.",
    intuition:
      "Puede ser un error de medición (una edad de 300 años) o un evento real poco frecuente (un fraude bancario). Modelos basados en distancias o en el error cuadrático sienten un tirón fuerte hacia estos puntos.",
    relatedAlgorithms: ["funciones-perdida", "dbscan", "svr", "tsne-umap"],
  },

  // 2. Cálculo y Optimización (5)
  {
    id: "derivada-pendiente",
    term: "Derivada y Pendiente",
    englishTerm: "Derivative & Slope",
    family: "calculo-optimizacion",
    oneLiner:
      "Indica cuánto cambia el resultado de una función si damos un paso diminuto en su entrada.",
    intuition:
      "Piensa en la inclinación de una colina justo bajo tus pies. Si la pendiente es positiva, avanzar hacia la derecha sube; si es negativa, baja; si es cero, estás en un valle, una cima o una meseta plana.",
    formula: "f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}",
    relatedAlgorithms: ["descenso-gradiente", "funciones-activacion", "backpropagation"],
  },
  {
    id: "gradiente",
    term: "Gradiente",
    englishTerm: "Gradient",
    family: "calculo-optimizacion",
    oneLiner:
      "Vector que reúne las derivadas parciales y apunta en la dirección de mayor crecimiento de la función.",
    intuition:
      "Para minimizar el error no subimos, sino que caminamos en dirección opuesta al gradiente (−∇L). Es la brújula matemática que permite entrenar desde regresiones simples hasta redes neuronales profundas.",
    formula:
      "\\theta_{t+1} = \\theta_t - \\alpha \\nabla_{\\theta} L(\\theta_t)",
    relatedAlgorithms: ["descenso-gradiente", "gradient-boosting", "backpropagation"],
    widgetId: "gradient",
  },
  {
    id: "learning-rate",
    term: "Tasa de Aprendizaje",
    englishTerm: "Learning Rate (α)",
    family: "calculo-optimizacion",
    oneLiner:
      "Define el tamaño de cada paso que da el optimizador al moverse en contra del gradiente.",
    intuition:
      "Si es demasiado pequeña, el entrenamiento avanza con lentitud extrema. Si es demasiado grande, el optimizador salta de un lado a otro del valle sin estabilizarse o incluso hace crecer el error.",
    formula: "\\Delta \\theta = -\\alpha \\nabla L",
    relatedAlgorithms: ["descenso-gradiente", "gradient-boosting", "perceptron", "q-learning"],
  },
  {
    id: "funcion-perdida",
    term: "Función de Pérdida",
    englishTerm: "Loss Function",
    family: "calculo-optimizacion",
    oneLiner:
      "Número que cuantifica qué tan equivocadas son las predicciones actuales del modelo.",
    intuition:
      "Sin una pérdida clara el algoritmo no sabría si mejorar un parámetro lo acerca o lo aleja de la respuesta correcta. MSE eleva los errores al cuadrado (muy severo con outliers), mientras que MAE los mide en línea recta.",
    formula:
      "\\text{MSE} = \\frac{1}{n}\\sum (y_i - \\hat{y}_i)^2 \\quad|\\quad \\text{MAE} = \\frac{1}{n}\\sum |y_i - \\hat{y}_i|",
    relatedAlgorithms: ["funciones-perdida", "regresion-lineal", "regresion-logistica"],
    widgetId: "loss-function",
  },
  {
    id: "minimo-local-global",
    term: "Mínimo Local vs. Global",
    englishTerm: "Local vs. Global Minimum",
    family: "calculo-optimizacion",
    oneLiner:
      "Un mínimo local es el punto más bajo de un pequeño valle; el global es el más bajo de todo el paisaje.",
    intuition:
      "Los problemas convexos (como regresión lineal) tienen un solo valle, por lo que cualquier descenso bien configurado llega al óptimo. En redes neuronales el paisaje tiene múltiples valles y mesetas.",
    relatedAlgorithms: ["descenso-gradiente", "backpropagation"],
  },

  // 3. Mecánica de Aprendizaje (6)
  {
    id: "parametro-hiperparametro",
    term: "Parámetro vs. Hiperparámetro",
    englishTerm: "Parameter vs. Hyperparameter",
    family: "mecanica-aprendizaje",
    oneLiner:
      "Los parámetros los aprende el algoritmo desde los datos; los hiperparámetros los eliges tú antes de entrenar.",
    intuition:
      "En una regresión lineal, la pendiente y el corte son parámetros. En KNN, el valor de K y el tipo de distancia son hiperparámetros que controlan cómo razona el modelo.",
    example: "Pesos de una red = parámetros · Tasa de aprendizaje o K = hiperparámetros.",
    relatedAlgorithms: ["knn", "svm", "kmeans", "regularizacion-ridge-lasso"],
  },
  {
    id: "train-val-test",
    term: "Train / Validation / Test",
    englishTerm: "Data Splits",
    family: "mecanica-aprendizaje",
    oneLiner:
      "Separación estricta de datos para aprender, ajustar hiperparámetros y evaluar al final sin trampa.",
    intuition:
      "Evaluar un modelo con los mismos ejemplos con los que estudió es como repetir exactamente el examen de práctica. El conjunto de validación sirve para elegir hiperparámetros; el de prueba (test) se guarda sellado para el veredicto final.",
    relatedAlgorithms: ["bias-variance", "regresion-polinomica", "bagging", "series-temporales"],
  },
  {
    id: "overfitting-underfitting",
    term: "Overfitting y Underfitting",
    englishTerm: "Overfitting & Underfitting",
    family: "mecanica-aprendizaje",
    oneLiner:
      "Underfitting es un modelo demasiado rígido que no capta el patrón; overfitting memoriza el ruido.",
    intuition:
      "Un buen modelo captura la tendencia real y falla poco tanto en datos vistos como en datos nuevos. Cuando el error de entrenamiento es casi cero pero el de validación se dispara, el modelo se sobreajustó.",
    relatedAlgorithms: ["knn", "bias-variance", "regresion-polinomica", "arboles-decision", "mlp"],
    widgetId: "overfitting",
  },
  {
    id: "sesgo-varianza",
    term: "Sesgo y Varianza",
    englishTerm: "Bias–Variance Tradeoff",
    family: "mecanica-aprendizaje",
    oneLiner:
      "Tensión entre el error por simplificar demasiado (sesgo) y el error por reaccionar a cada cambio de datos (varianza).",
    intuition:
      "Un modelo con alto sesgo siempre se equivoca de la misma manera (demasiado simple). Uno con alta varianza cambia drásticamente su curva si quitas o cambias unos pocos puntos de entrenamiento.",
    relatedAlgorithms: ["bias-variance", "random-forest", "gradient-boosting", "bagging"],
  },
  {
    id: "frontera-decision",
    term: "Frontera de Decisión",
    englishTerm: "Decision Boundary",
    family: "mecanica-aprendizaje",
    oneLiner:
      "La línea, curva o superficie que separa las regiones donde un clasificador predice una clase u otra.",
    intuition:
      "Cada algoritmo tiene una firma geométrica propia: la regresión logística y LDA trazan rectas; los árboles construyen rectángulos paralelos a los ejes; KNN y SVM con RBF generan curvas suaves que rodean grupos.",
    relatedAlgorithms: ["knn", "svm", "regresion-logistica", "arboles-decision", "mlp"],
    widgetId: "decision-boundary",
  },
  {
    id: "regularizacion",
    term: "Regularización (L1 y L2)",
    englishTerm: "L1 & L2 Regularization",
    family: "mecanica-aprendizaje",
    oneLiner:
      "Añade una penalización a la complejidad del modelo para mantener sus pesos pequeños y suaves.",
    intuition:
      "L2 (Ridge) encoge los pesos grandes de forma proporcional. L1 (Lasso) puede llevar pesos poco útiles exactamente a cero, seleccionando características automáticamente.",
    formula:
      "L_{\\text{reg}} = L_{\\text{datos}} + \\lambda \\sum w_j^2",
    relatedAlgorithms: ["regularizacion-ridge-lasso", "svm", "xgboost-stacking", "backpropagation"],
  },

  // 4. Probabilidad y Estadística (3)
  {
    id: "distribucion-normal",
    term: "Distribución Normal",
    englishTerm: "Gaussian Distribution",
    family: "probabilidad-estadistica",
    oneLiner:
      "Curva en forma de campana simétrica definida por su media (centro) y desviación estándar (ancho).",
    intuition:
      "Describe infinidad de fenómenos naturales y errores de medición. Aproximadamente el 68% de los datos cae a ±1 desviación estándar de la media y el 95% a ±2.",
    formula:
      "p(x) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}} \\exp\\!\\left(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right)",
    relatedAlgorithms: ["naive-bayes", "lda-qda", "gmm", "bandits"],
    widgetId: "normal-distribution",
  },
  {
    id: "varianza-desviacion",
    term: "Varianza y Desviación Estándar",
    englishTerm: "Variance & Std. Deviation",
    family: "probabilidad-estadistica",
    oneLiner:
      "Miden qué tan dispersos se encuentran los datos alrededor de su valor promedio.",
    intuition:
      "Dos grupos pueden tener exactamente la misma media y verse muy distintos: uno compacto y predecible, otro muy extendido. La desviación estándar devuelve la dispersión en las mismas unidades que los datos originales.",
    formula:
      "\\sigma^2 = \\frac{1}{n}\\sum_{i=1}^{n} (x_i - \\mu)^2, \\quad \\sigma = \\sqrt{\\sigma^2}",
    relatedAlgorithms: ["pca", "naive-bayes", "gmm", "regresion-arboles"],
  },
  {
    id: "entropia-gini",
    term: "Entropía e Impureza de Gini",
    englishTerm: "Entropy & Gini Impurity",
    family: "probabilidad-estadistica",
    oneLiner:
      "Cuantifican qué tan mezcladas están las clases dentro de un nodo antes de dividir un árbol.",
    intuition:
      "Si todos los puntos de un grupo pertenecen a la misma clase, la impureza es 0 (grupo puro). Si hay 50% de cada clase, la mezcla es máxima. Los árboles buscan cortes que reduzcan esta impureza lo más posible.",
    formula:
      "\\text{Gini} = 1 - \\sum_{c} p_c^2 \\quad|\\quad H = -\\sum_{c} p_c \\log_2 p_c",
    relatedAlgorithms: ["arboles-decision", "random-forest"],
    widgetId: "entropy-gini",
  },

  // 5. Métricas de Evaluación (3)
  {
    id: "matriz-confusion",
    term: "Matriz de Confusión",
    englishTerm: "Confusion Matrix",
    family: "metricas-evaluacion",
    oneLiner:
      "Tabla 2×2 que separa aciertos y tipos de error: falsas alarmas (FP) frente a casos perdidos (FN).",
    intuition:
      "El simple porcentaje de acierto engaña cuando una clase es rara (ej. 99% sanos y 1% enfermos). La matriz de confusión muestra exactamente en qué dirección se equivoca el clasificador al cambiar su umbral.",
    relatedAlgorithms: ["metricas-evaluacion", "regresion-logistica"],
    widgetId: "confusion-matrix",
  },
  {
    id: "precision-recall-f1",
    term: "Precision, Recall y F1-Score",
    englishTerm: "Precision, Recall & F1",
    family: "metricas-evaluacion",
    oneLiner:
      "Precision mide la pureza de las alertas positivas; Recall mide cuántos positivos reales se lograron detectar.",
    intuition:
      "En detección de spam importa no borrar correos buenos (alta Precision). En diagnóstico médico importa no dejar pasar enfermos (alto Recall). F1 combina ambas en una media armónica que castiga extremos desequilibrados.",
    formula:
      "F_1 = 2 \\cdot \\frac{P \\cdot R}{P + R}",
    relatedAlgorithms: ["metricas-evaluacion", "regresion-logistica"],
  },
  {
    id: "roc-auc",
    term: "Curva ROC y AUC",
    englishTerm: "ROC Curve & Area Under Curve",
    family: "metricas-evaluacion",
    oneLiner:
      "Resume la capacidad del clasificador para separar dos clases recorriendo todos los umbrales posibles.",
    intuition:
      "Un modelo que adivina al azar tiene AUC = 0.5 (la diagonal). Un separador perfecto logra AUC = 1.0 porque acierta todos los positivos antes de cometer una sola falsa alarma.",
    relatedAlgorithms: ["metricas-evaluacion", "regresion-logistica", "svm"],
  },
];

export const CONCEPTS: ConceptDefinition[] = BASE_CONCEPTS.map((c) => ({
  ...c,
  ...CONCEPT_DEEP_DIVES[c.id],
}));

export function getConceptById(id: string): ConceptDefinition | undefined {
  return CONCEPTS.find((c) => c.id === id);
}

export function getFamilyById(
  id: ConceptFamilyId
): ConceptFamilyDefinition | undefined {
  return CONCEPT_FAMILIES.find((f) => f.id === id);
}
