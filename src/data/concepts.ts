import { CONCEPT_DEEP_DIVES } from "./concepts-deep-dive";

export type ConceptFamilyId =
  | "datos-geometria"
  | "calculo-optimizacion"
  | "mecanica-aprendizaje"
  | "probabilidad-estadistica"
  | "metricas-evaluacion"
  | "redes-secuencias-agentes";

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
  | "r2-rmse"
  | "bootstrap"
  | "kernel-trick"
  | "curse-dimensionality"
  | "vanishing-gradient"
  | "convolution"
  | "attention-qkv"
  | "exploration-exploitation";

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
  {
    id: "redes-secuencias-agentes",
    title: "Redes, Secuencias y Agentes",
    shortTitle: "Redes y Agentes",
    description:
      "Piezas clave de redes neuronales profundas, atención, aprendizaje por refuerzo y datos temporales.",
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
    id: "producto-punto",
    term: "Producto Punto",
    englishTerm: "Dot Product",
    family: "datos-geometria",
    oneLiner:
      "Multiplica coordenada a coordenada dos vectores y suma los resultados para medir su alineación con escala.",
    intuition:
      "Es la operación atómica detrás de casi todo el Machine Learning: cada neurona, regresión lineal, SVM y capa de atención calcula un producto punto entre entradas y pesos. Vale positivo si apuntan hacia el mismo lado, cero si son perpendiculares y negativo si se oponen.",
    formula:
      "\\mathbf{a} \\cdot \\mathbf{b} = \\sum_{i=1}^{d} a_i b_i = \\|\\mathbf{a}\\|\\,\\|\\mathbf{b}\\|\\cos(\\theta)",
    relatedAlgorithms: [
      "regresion-lineal",
      "perceptron",
      "svm",
      "embeddings",
      "attention-transformers",
    ],
    widgetId: "dot-product",
  },
  {
    id: "kernel-trick",
    term: "Truco del Kernel",
    englishTerm: "Kernel Trick",
    family: "datos-geometria",
    oneLiner:
      "Permite separar datos no lineales como si estuvieran proyectados a una dimensión superior sin calcular esa proyección.",
    intuition:
      "Si una recta no puede separar dos clases en el plano actual (como un círculo rodeado por un anillo), elevar los puntos a un espacio más alto suele volverlas separables. Una función kernel calcula directamente el producto punto en ese espacio elevado.",
    formula:
      "K(\\mathbf{a}, \\mathbf{b}) = \\langle \\phi(\\mathbf{a}),\\, \\phi(\\mathbf{b}) \\rangle",
    relatedAlgorithms: ["svm", "svr"],
    widgetId: "kernel-trick",
  },
  {
    id: "maldicion-dimensionalidad",
    term: "Maldición de la Dimensionalidad",
    englishTerm: "Curse of Dimensionality",
    family: "datos-geometria",
    oneLiner:
      "Al añadir muchas características el volumen del espacio crece exponencialmente y los datos se vuelven lejanos y dispersos.",
    intuition:
      "Lo que en 2D es un vecindario compacto se convierte en un desierto vacío en 50D: casi todos los puntos acaban en el borde y las distancias entre el vecino más cercano y el más lejano dejan de distinguirse.",
    formula:
      "l = 0.1^{1/d}",
    relatedAlgorithms: ["knn", "pca", "tsne-umap", "embeddings"],
    widgetId: "curse-dimensionality",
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
    id: "entropia-cruzada",
    term: "Entropía Cruzada (Log-Loss)",
    englishTerm: "Cross-Entropy Loss",
    family: "calculo-optimizacion",
    oneLiner:
      "La pérdida estándar de clasificación que castiga con dureza las predicciones equivocadas hechas con mucha confianza.",
    intuition:
      "Si la etiqueta real es 1 y el modelo predice 0.99, la pérdida casi desaparece. Si predice 0.01 estando convencido de lo contrario, el logaritmo dispara el castigo hacia infinito para forzar una corrección fuerte.",
    formula:
      "L = -\\bigl[y\\ln(p) + (1-y)\\ln(1-p)\\bigr]",
    relatedAlgorithms: ["funciones-perdida", "regresion-logistica", "mlp", "backpropagation"],
    widgetId: "cross-entropy",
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
    id: "validacion-cruzada",
    term: "Validación Cruzada (K-Fold)",
    englishTerm: "K-Fold Cross-Validation",
    family: "mecanica-aprendizaje",
    oneLiner:
      "Divide los datos en K partes y rota cuál actúa como validación para obtener una evaluación más estable.",
    intuition:
      "Cuando tienes pocos datos, un único corte de validación puede salir bien o mal por pura suerte. Con K-Fold cada ejemplo se usa una vez para validar y K−1 veces para entrenar, promediando el desempeño y su dispersión.",
    formula:
      "\\text{CV}_K = \\frac{1}{K}\\sum_{k=1}^{K} \\text{Score}_k",
    relatedAlgorithms: ["bias-variance", "regularizacion-ridge-lasso", "xgboost-stacking"],
  },
  {
    id: "bootstrap",
    term: "Bootstrap (Muestreo con reemplazo)",
    englishTerm: "Bootstrap Aggregating",
    family: "mecanica-aprendizaje",
    oneLiner:
      "Crea múltiples subconjuntos del mismo tamaño extrayendo ejemplos al azar con reposición para entrenar modelos diversos.",
    intuition:
      "Como cada dato se devuelve a la urna tras sacarlo, algunos aparecen repetidos y cerca de un tercio queda fuera (Out-of-Bag). Esos datos excluidos sirven como validación gratuita mientras los modelos se promedian para bajar la varianza.",
    formula:
      "P(\\text{OOB}) = \\left(1 - \\frac{1}{N}\\right)^N \\xrightarrow{N\\to\\infty} e^{-1} \\approx 36.8\\%",
    relatedAlgorithms: ["bagging", "random-forest"],
    widgetId: "bootstrap",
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
    id: "sigmoide-softmax",
    term: "Sigmoide y Softmax",
    englishTerm: "Sigmoid & Softmax",
    family: "mecanica-aprendizaje",
    oneLiner:
      "Convierten puntuaciones sin límite (logits) en probabilidades comprensibles entre 0 y 1 que suman 100%.",
    intuition:
      "La sigmoide comprime un único número real hacia el intervalo (0, 1) para decisiones binarias. Softmax generaliza esa misma idea a varias clases, elevando e^z para amplificar al ganador y repartiendo un presupuesto total de 1.",
    formula:
      "\\sigma(z)=\\frac{1}{1+e^{-z}} \\quad|\\quad \\text{softmax}(z_i)=\\frac{e^{z_i}}{\\sum_j e^{z_j}}",
    relatedAlgorithms: [
      "regresion-logistica",
      "funciones-activacion",
      "mlp",
      "attention-transformers",
    ],
    widgetId: "sigmoid-softmax",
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
    id: "covarianza-correlacion",
    term: "Covarianza y Correlación",
    englishTerm: "Covariance & Correlation",
    family: "probabilidad-estadistica",
    oneLiner:
      "Miden si dos variables tienden a subir juntas, moverse en sentidos opuestos o ser independientes entre sí.",
    intuition:
      "La covarianza indica la dirección conjunta, pero depende de las unidades de medida. La correlación de Pearson divide por ambas desviaciones estándar para dejar un número limpio entre −1 y +1 que explica la inclinación de las elipses en PCA, LDA y GMM.",
    formula:
      "r = \\frac{\\operatorname{Cov}(x,y)}{\\sigma_x\\,\\sigma_y} \\in [-1, 1]",
    relatedAlgorithms: ["pca", "gmm", "lda-qda", "espacio-features"],
    widgetId: "correlation",
  },
  {
    id: "probabilidad-bayes",
    term: "Probabilidad Condicional y Bayes",
    englishTerm: "Bayes' Theorem",
    family: "probabilidad-estadistica",
    oneLiner:
      "Regla para actualizar qué tan probable es una hipótesis cuando observas nueva evidencia.",
    intuition:
      "Combina lo que sabías antes (prior) con qué tan compatible es la pista observada con cada clase (verosimilitud). Es el motor de Naive Bayes y explica por qué un resultado raro sigue siendo engañoso si la condición base es muy poco frecuente.",
    formula:
      "P(A \\mid B) = \\frac{P(B \\mid A)\\,P(A)}{P(B)}",
    relatedAlgorithms: ["naive-bayes", "lda-qda", "gmm", "regresion-logistica"],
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
  {
    id: "rmse-r2",
    term: "RMSE y R²",
    englishTerm: "RMSE & Coefficient of Determination",
    family: "metricas-evaluacion",
    oneLiner:
      "RMSE mide el error típico en las unidades del problema; R² compara el modelo contra predecir siempre el promedio.",
    intuition:
      "Un error cuadrático de 400 dólares² cuesta interpretarlo, pero su raíz (RMSE = $20) se entiende al instante. R² = 1 indica ajuste perfecto; R² = 0 equivale a ignorar las variables y responder siempre la media; un R² negativo avisa que el modelo es peor que el promedio.",
    formula:
      "R^2 = 1 - \\frac{\\sum (y_i - \\hat{y}_i)^2}{\\sum (y_i - \\bar{y})^2}",
    relatedAlgorithms: [
      "regresion-lineal",
      "regresion-polinomica",
      "regresion-arboles",
      "svr",
      "series-temporales",
    ],
    widgetId: "r2-rmse",
  },
  {
    id: "inercia-silueta",
    term: "Inercia y Coeficiente de Silueta",
    englishTerm: "Inertia & Silhouette Score",
    family: "metricas-evaluacion",
    oneLiner:
      "Evalúan la calidad de los grupos formados por clustering cuando no existen etiquetas reales.",
    intuition:
      "La inercia mide cuán compactos son los grupos (siempre baja al añadir más clústeres). La silueta compara qué tan cerca está cada punto de su propio grupo frente al grupo vecino más cercano: +1 es excelente, 0 es frontera y negativo señala mala asignación.",
    formula:
      "s(i) = \\frac{b(i) - a(i)}{\\max\\bigl(a(i),\\, b(i)\\bigr)}",
    relatedAlgorithms: ["kmeans", "dbscan", "clustering-jerarquico", "gmm"],
  },

  // 6. Redes, Secuencias y Agentes (8)
  {
    id: "regla-cadena",
    term: "Regla de la Cadena",
    englishTerm: "Chain Rule",
    family: "redes-secuencias-agentes",
    oneLiner:
      "Permite calcular la derivada de funciones compuestas multiplicando derivadas locales paso a paso.",
    intuition:
      "Una red neuronal es una cadena de capas una dentro de otra. Para saber cuánto afecta el primer peso al error final, backpropagation multiplica las sensibilidades locales desde la salida hacia atrás, igual que engranajes conectados.",
    formula:
      "\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial u}\\cdot\\frac{\\partial u}{\\partial w}",
    relatedAlgorithms: ["backpropagation", "mlp", "rnn-lstm"],
  },
  {
    id: "epoca-batch",
    term: "Época, Batch y Mini-Batch",
    englishTerm: "Epoch, Batch & Mini-Batch",
    family: "redes-secuencias-agentes",
    oneLiner:
      "Organizan cuántas muestras ve el optimizador antes de actualizar los pesos y cuántas pasadas completas da al dataset.",
    intuition:
      "Una época equivale a recorrer todos los datos una vez. En lugar de actualizar tras cada ejemplo (ruidoso) o tras todo el dataset (lento y pesado), el mini-batch agrupa bloques equilibrados de muestras (ej. 32 o 64) para avanzar rápido y estable.",
    formula:
      "\\text{pasos/época} = \\left\\lceil \\frac{N}{\\text{batch}} \\right\\rceil",
    relatedAlgorithms: ["descenso-gradiente", "mlp", "backpropagation", "cnn", "rnn-lstm"],
  },
  {
    id: "vanishing-gradient",
    term: "Desvanecimiento del Gradiente",
    englishTerm: "Vanishing Gradient",
    family: "redes-secuencias-agentes",
    oneLiner:
      "Fenómeno por el cual la señal de error se encoge hasta casi desaparecer al retroceder por muchas capas o pasos temporales.",
    intuition:
      "Al multiplicar repetidamente derivadas menores que 1 (como la de sigmoide, cuyo techo es 0.25), las capas iniciales reciben ajustes minúsculos y dejan de aprender. Es la razón principal por la que se adoptaron ReLU, conexiones residuales y LSTM.",
    formula:
      "\\left(0.25\\right)^L \\xrightarrow{L \\text{ grande}} 0",
    relatedAlgorithms: ["funciones-activacion", "backpropagation", "rnn-lstm"],
    widgetId: "vanishing-gradient",
  },
  {
    id: "convolucion-filtro",
    term: "Convolución y Filtro (Kernel 2D)",
    englishTerm: "Convolution & Filter",
    family: "redes-secuencias-agentes",
    oneLiner:
      "Desliza una pequeña matriz de pesos sobre una imagen para detectar patrones locales como bordes, texturas o esquinas.",
    intuition:
      "En vez de conectar cada píxel con cada neurona, el mismo filtro 3×3 recorre toda la imagen multiplicando y sumando celda por celda. Así reduce drásticamente el número de parámetros y reconoce un rasgo sin importar dónde aparezca.",
    formula:
      "S(r,c) = \\sum_{i,j} I(r+i,\\, c+j)\\, K(i,j)",
    relatedAlgorithms: ["cnn"],
    widgetId: "convolution",
  },
  {
    id: "atencion-qkv",
    term: "Atención (Query, Key, Value)",
    englishTerm: "Scaled Dot-Product Attention",
    family: "redes-secuencias-agentes",
    oneLiner:
      "Mecanismo que permite a cada token ponderar dinámicamente qué otras palabras de la secuencia necesita consultar.",
    intuition:
      "Es como buscar en una biblioteca: cada palabra lanza una pregunta (Query), la compara con la etiqueta de cada palabra disponible (Key) para calcular pesos de relevancia con Softmax, y combina sus contenidos (Value) según esos pesos.",
    formula:
      "\\text{Attn}(Q,K,V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V",
    relatedAlgorithms: ["attention-transformers"],
    widgetId: "attention-qkv",
  },
  {
    id: "exploracion-explotacion",
    term: "Exploración vs. Explotación",
    englishTerm: "Exploration vs. Exploitation",
    family: "redes-secuencias-agentes",
    oneLiner:
      "Dilema entre repetir la mejor acción conocida o probar opciones inciertas que podrían dar una recompensa mayor.",
    intuition:
      "Si siempre cenas en tu restaurante favorito (explotar), quizá nunca descubras uno mejor. Si pruebas uno distinto cada noche (explorar), desperdicias muchas comidas malas. Estrategias como ε-greedy y UCB equilibran ambos polos.",
    formula:
      "P(\\text{mejor}) = 1 - \\varepsilon + \\frac{\\varepsilon}{K}",
    relatedAlgorithms: ["bandits", "q-learning"],
    widgetId: "exploration-exploitation",
  },
  {
    id: "politica-recompensa-gamma",
    term: "Política, Recompensa y Descuento (γ)",
    englishTerm: "Policy, Reward & Discount Factor",
    family: "redes-secuencias-agentes",
    oneLiner:
      "Definen qué acción elige un agente (política), qué premio recibe y cuánto valora las recompensas futuras frente a las inmediatas.",
    intuition:
      "En aprendizaje por refuerzo la meta no es el premio inmediato, sino la suma descontada a largo plazo. Un factor γ cercano a 0 vuelve al agente impaciente; uno cercano a 1 le permite planear varios pasos hacia una gran meta.",
    formula:
      "G_t = r_t + \\gamma r_{t+1} + \\gamma^2 r_{t+2} + \\dots",
    relatedAlgorithms: ["q-learning", "bandits"],
  },
  {
    id: "estacionariedad-autocorrelacion",
    term: "Estacionariedad y Autocorrelación",
    englishTerm: "Stationarity & Autocorrelation",
    family: "redes-secuencias-agentes",
    oneLiner:
      "Una serie es estacionaria si su media y varianza no cambian en el tiempo; la autocorrelación mide cuánto depende del pasado.",
    intuition:
      "A diferencia de una tabla independiente, hoy depende de ayer (autocorrelación) y una tendencia sostenida desplaza el promedio. Modelos como ARIMA diferencian la serie para estabilizarla antes de pronosticar.",
    formula:
      "\\Delta y_t = y_t - y_{t-1}",
    relatedAlgorithms: ["series-temporales"],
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
