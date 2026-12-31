export type SourceKind = "book" | "web-book" | "paper";

export type SourceId =
  | "aima-4e"
  | "islp-2023"
  | "esl-2e"
  | "udl-2023"
  | "sutton-barto-2e"
  | "fpp3"
  | "kingma-ba-2014"
  | "chen-guestrin-2016"
  | "ke-2017"
  | "arthur-vassilvitskii-2007"
  | "ester-1996"
  | "mcinnes-2017"
  | "vandermaaten-hinton-2008"
  | "mcinnes-2018"
  | "liu-2008"
  | "mikolov-2013"
  | "vaswani-2017"
  | "hochreiter-schmidhuber-1997";

export interface ReferenceSource {
  id: SourceId;
  kind: SourceKind;
  shortLabel: string;
  title: string;
  authors: string;
  year: string;
  edition?: string;
  publisherOrVenue: string;
  url?: string;
  doi?: string;
  isbn?: string;
  accessNote?: string;
  summary: string;
}

export interface CitationEntry {
  sourceId: SourceId;
  location: string;
  note: string;
  url?: string;
}

export interface ResolvedCitation extends CitationEntry {
  source: ReferenceSource;
}

export const SOURCES: ReferenceSource[] = [
  // Libros de texto base (5)
  {
    id: "aima-4e",
    kind: "book",
    shortLabel: "Russell & Norvig (2020)",
    title: "Artificial Intelligence: A Modern Approach",
    authors: "Stuart Russell & Peter Norvig",
    year: "2020",
    edition: "4ª edición",
    publisherOrVenue: "Pearson",
    url: "https://aima.cs.berkeley.edu/",
    accessNote: "Libro de texto comercial (auditoría sobre copia local).",
    summary:
      "Referencia integral de IA: agentes racionales, aprendizaje supervisado base, Naive Bayes, árboles, SVM, ensembles, EM/GMM, redes neuronales, NLP y aprendizaje por refuerzo.",
  },
  {
    id: "islp-2023",
    kind: "book",
    shortLabel: "James et al. (2023)",
    title:
      "An Introduction to Statistical Learning: with Applications in Python",
    authors:
      "Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani & Jonathan Taylor",
    year: "2023",
    edition: "1ª impresión (edición Python)",
    publisherOrVenue: "Springer Texts in Statistics",
    doi: "10.1007/978-3-031-38747-0",
    url: "https://www.statlearning.com/",
    accessNote: "Acceso oficial gratuito publicado por los autores.",
    summary:
      "Exposición clara y rigurosa de Bias–Variance, validación cruzada, métricas de clasificación, regresión lineal y polinómica, Ridge/Lasso, regresión logística, LDA/QDA, KNN, árboles, Bagging, Random Forest, SVM, PCA, K-Means y clustering jerárquico.",
  },
  {
    id: "esl-2e",
    kind: "book",
    shortLabel: "Hastie et al. (2009/2017)",
    title:
      "The Elements of Statistical Learning: Data Mining, Inference, and Prediction",
    authors: "Trevor Hastie, Robert Tibshirani & Jerome Friedman",
    year: "2009",
    edition: "2ª edición (12ª impresión corregida, 2017)",
    publisherOrVenue: "Springer Series in Statistics",
    url: "https://hastie.su.domains/ElemStatLearn/",
    accessNote: "PDF oficial gratuito publicado por los autores en Stanford.",
    summary:
      "Tratado matemático de referencia para regularización, Elastic Net, SVR, kernels, AdaBoost, Gradient Boosting, Stacking, algoritmo EM y mezclas gaussianas.",
  },
  {
    id: "udl-2023",
    kind: "book",
    shortLabel: "Prince (2023)",
    title: "Understanding Deep Learning",
    authors: "Simon J.D. Prince",
    year: "2023",
    edition: "1ª edición (PDF web revisado feb. 2026)",
    publisherOrVenue: "The MIT Press",
    url: "https://udlbook.github.io/udlbook/",
    accessNote: "PDF oficial gratuito publicado por el autor (CC BY-NC-ND).",
    summary:
      "Texto moderno y visual de Deep Learning: funciones de pérdida, optimizadores (SGD, Momentum, Adam), activaciones (ReLU, Sigmoid, Tanh, GELU), MLP, backpropagation, Dropout, CNN y Transformers.",
  },
  {
    id: "sutton-barto-2e",
    kind: "book",
    shortLabel: "Sutton & Barto (2018/2020)",
    title: "Reinforcement Learning: An Introduction",
    authors: "Richard S. Sutton & Andrew G. Barto",
    year: "2018",
    edition: "2ª edición (revisión 2020)",
    publisherOrVenue: "The MIT Press",
    isbn: "978-0-262-03924-6",
    url: "http://incompleteideas.net/book/the-book-2nd.html",
    accessNote: "PDF oficial gratuito publicado por Richard Sutton.",
    summary:
      "Obra fundacional del aprendizaje por refuerzo: bandidos multibrazo (ε-greedy, UCB), procesos de decisión de Markov, políticas, factor de descuento γ y Q-Learning.",
  },

  // Libro web de acceso abierto (1)
  {
    id: "fpp3",
    kind: "web-book",
    shortLabel: "Hyndman & Athanasopoulos (2021)",
    title: "Forecasting: Principles and Practice",
    authors: "Rob J. Hyndman & George Athanasopoulos",
    year: "2021",
    edition: "3ª edición",
    publisherOrVenue: "OTexts",
    url: "https://otexts.com/fpp3/",
    accessNote: "Libro web abierto de consulta libre.",
    summary:
      "Referencia aplicada de pronóstico de series temporales: autocorrelación, descomposición (tendencia, estacionalidad y residuo), métricas de error como RMSE, suavizado exponencial (ETS), estacionariedad y modelos ARIMA.",
  },

  // Papers fundacionales (12)
  {
    id: "kingma-ba-2014",
    kind: "paper",
    shortLabel: "Kingma & Ba (2015)",
    title: "Adam: A Method for Stochastic Optimization",
    authors: "Diederik P. Kingma & Jimmy Lei Ba",
    year: "2015",
    publisherOrVenue: "ICLR 2015 (arXiv:1412.6980)",
    url: "https://arxiv.org/abs/1412.6980",
    accessNote: "Preprint abierto en arXiv.",
    summary:
      "Introduce el optimizador Adam, que combina estimaciones adaptativas de primer y segundo momento del gradiente con corrección de sesgo en la inicialización.",
  },
  {
    id: "chen-guestrin-2016",
    kind: "paper",
    shortLabel: "Chen & Guestrin (2016)",
    title: "XGBoost: A Scalable Tree Boosting System",
    authors: "Tianqi Chen & Carlos Guestrin",
    year: "2016",
    publisherOrVenue: "KDD 2016 (arXiv:1603.02754)",
    url: "https://arxiv.org/abs/1603.02754",
    accessNote: "Preprint abierto en arXiv.",
    summary:
      "Define el objetivo regularizado de boosting con árboles (penalización sobre hojas y pesos), cortes aproximados por cuantiles ponderados y manejo nativo de datos dispersos.",
  },
  {
    id: "ke-2017",
    kind: "paper",
    shortLabel: "Ke et al. (2017)",
    title: "LightGBM: A Highly Efficient Gradient Boosting Decision Tree",
    authors:
      "Guolin Ke, Qi Meng, Thomas Finley, Taifeng Wang, Wei Chen, Weidong Ma, Qiwei Ye & Tie-Yan Liu",
    year: "2017",
    publisherOrVenue: "NeurIPS 2017",
    url: "https://proceedings.neurips.cc/paper_files/paper/2017/hash/6449f44a102fde848669bdd9eb6b76fa-Abstract.html",
    accessNote: "Publicación abierta en las actas de NeurIPS.",
    summary:
      "Propone cortes basados en histogramas junto con GOSS y EFB para acelerar Gradient Boosting en grandes volúmenes de datos.",
  },
  {
    id: "arthur-vassilvitskii-2007",
    kind: "paper",
    shortLabel: "Arthur & Vassilvitskii (2007)",
    title: "k-means++: The Advantages of Careful Seeding",
    authors: "David Arthur & Sergei Vassilvitskii",
    year: "2007",
    publisherOrVenue: "SODA 2007",
    url: "https://theory.stanford.edu/~sergei/papers/kMeansPP-soda.pdf",
    accessNote: "PDF abierto publicado por los autores.",
    summary:
      "Propone la inicialización probabilística proporcional a la distancia al cuadrado en K-Means, ofreciendo garantía teórica O(log k) frente al óptimo.",
  },
  {
    id: "ester-1996",
    kind: "paper",
    shortLabel: "Ester et al. (1996)",
    title:
      "A Density-Based Algorithm for Discovering Clusters in Large Spatial Databases with Noise",
    authors: "Martin Ester, Hans-Peter Kriegel, Jörg Sander & Xiaowei Xu",
    year: "1996",
    publisherOrVenue: "KDD 1996 (AAAI)",
    url: "https://cdn.aaai.org/KDD/1996/KDD96-037.pdf",
    accessNote: "PDF abierto en el archivo de AAAI.",
    summary:
      "Define formalmente DBSCAN: puntos núcleo, borde y ruido a partir de los parámetros ε y MinPts para descubrir clústeres de forma arbitraria.",
  },
  {
    id: "mcinnes-2017",
    kind: "paper",
    shortLabel: "McInnes, Healy & Astels (2017)",
    title: "hdbscan: Hierarchical density based clustering",
    authors: "Leland McInnes, John Healy & Steve Astels",
    year: "2017",
    publisherOrVenue: "Journal of Open Source Software (JOSS)",
    doi: "10.21105/joss.00205",
    url: "https://joss.theoj.org/papers/10.21105/joss.00205",
    accessNote: "Artículo abierto en JOSS.",
    summary:
      "Presenta la extensión jerárquica HDBSCAN para detectar clústeres de densidad variable sin fijar un único radio ε global.",
  },
  {
    id: "vandermaaten-hinton-2008",
    kind: "paper",
    shortLabel: "van der Maaten & Hinton (2008)",
    title: "Visualizing Data using t-SNE",
    authors: "Laurens van der Maaten & Geoffrey Hinton",
    year: "2008",
    publisherOrVenue: "Journal of Machine Learning Research 9:2579–2605",
    url: "https://www.jmlr.org/papers/volume9/vandermaaten08a/vandermaaten08a.pdf",
    accessNote: "PDF abierto en JMLR.",
    summary:
      "Introduce t-SNE usando distribución t de Student en baja dimensión para mitigar el problema de aglomeración (crowding problem) y documenta sus limitaciones.",
  },
  {
    id: "mcinnes-2018",
    kind: "paper",
    shortLabel: "McInnes, Healy & Melville (2018)",
    title:
      "UMAP: Uniform Manifold Approximation and Projection for Dimension Reduction",
    authors: "Leland McInnes, John Healy & James Melville",
    year: "2018",
    publisherOrVenue: "arXiv:1802.03426",
    url: "https://arxiv.org/abs/1802.03426",
    accessNote: "Preprint abierto en arXiv (v3, sep. 2020).",
    summary:
      "Construye un grafo difuso de vecinos locales para proyectar datos de alta dimensión preservando tanto estructura local como parte de la global.",
  },
  {
    id: "liu-2008",
    kind: "paper",
    shortLabel: "Liu, Ting & Zhou (2008)",
    title: "Isolation Forest",
    authors: "Fei Tony Liu, Kai Ming Ting & Zhi-Hua Zhou",
    year: "2008",
    publisherOrVenue: "ICDM 2008 (IEEE)",
    url: "https://cs.nju.edu.cn/zhouzh/zhouzh.files/publication/icdm08b.pdf",
    accessNote: "PDF abierto publicado por los autores.",
    summary:
      "Propone detectar anomalías aislando observaciones mediante particiones aleatorias en árboles, explotando que los puntos atípicos requieren caminos más cortos.",
  },
  {
    id: "mikolov-2013",
    kind: "paper",
    shortLabel: "Mikolov et al. (2013)",
    title: "Efficient Estimation of Word Representations in Vector Space",
    authors: "Tomas Mikolov, Kai Chen, Greg Corrado & Jeffrey Dean",
    year: "2013",
    publisherOrVenue: "arXiv:1301.3781",
    url: "https://arxiv.org/abs/1301.3781",
    accessNote: "Preprint abierto en arXiv.",
    summary:
      "Introduce las arquitecturas CBOW y Skip-gram (Word2Vec) para aprender embeddings densos de palabras donde la similitud semántica se mide con distancia coseno.",
  },
  {
    id: "vaswani-2017",
    kind: "paper",
    shortLabel: "Vaswani et al. (2017)",
    title: "Attention Is All You Need",
    authors:
      "Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Łukasz Kaiser & Illia Polosukhin",
    year: "2017",
    publisherOrVenue: "NeurIPS 2017 (arXiv:1706.03762)",
    url: "https://arxiv.org/abs/1706.03762",
    accessNote: "Preprint abierto en arXiv (v7, ago. 2023).",
    summary:
      "Define la arquitectura Transformer basada únicamente en mecanismos de atención escalada por producto punto (Query, Key, Value), atención multicabeza y codificación posicional.",
  },
  {
    id: "hochreiter-schmidhuber-1997",
    kind: "paper",
    shortLabel: "Hochreiter & Schmidhuber (1997)",
    title: "Long Short-Term Memory",
    authors: "Sepp Hochreiter & Jürgen Schmidhuber",
    year: "1997",
    publisherOrVenue: "Neural Computation 9(8): 1735–1780 (MIT Press)",
    doi: "10.1162/neco.1997.9.8.1735",
    url: "https://direct.mit.edu/neco/article/9/8/1735/6109/Long-Short-Term-Memory",
    accessNote:
      "Ficha y DOI verificados; contenido auditado en paralelo con AIMA (4ª ed.) §21.6.2 y §24.2.3.",
    summary:
      "Artículo original de las celdas LSTM, diseñadas para conservar información a largo plazo y mitigar el desvanecimiento y explosión del gradiente en secuencias.",
  },
];

const SOURCE_MAP = new Map<SourceId, ReferenceSource>(
  SOURCES.map((source) => [source.id, source])
);

/**
 * Citas verificadas por laboratorio (`/tema/[slug]`).
 * Se puebla durante las sub-fases 6.2 (Módulos 1–4) y 6.3 (Módulos 5–8).
 */
export const TOPIC_CITATIONS: Record<string, CitationEntry[]> = {
  // Módulo 1: Fundamentos (6 temas)
  introduccion: [
    {
      sourceId: "aima-4e",
      location: "Cap. 1, §1.1, pp. 1–4",
      note: "Define qué es la inteligencia artificial y los enfoques de pensamiento y actuación humana frente a racionalidad.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.1, pp. 651–653",
      note: "Explica por qué un programa aprende de ejemplos en lugar de codificar reglas fijas y presenta los tipos de aprendizaje.",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 2, §2.1, pp. 15–17",
      note: "Introduce el marco supervisado y no supervisado junto con la idea de estimar la relación f entre entradas y salida.",
    },
  ],
  "espacio-features": [
    {
      sourceId: "islp-2023",
      location: "Cap. 2, §2.1, pp. 15–17",
      note: "Formaliza las observaciones y predictores (features) como entradas numéricas para estimar la función objetivo.",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 6, §6.2.1, p. 242",
      note: "Justifica por qué estandarizar variables antes de métodos sensibles a la escala evita que las unidades distorsionen el ajuste.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 2, §2.2, pp. 9–11",
      note: "Presenta la representación vectorial de variables cuantitativas y cualitativas en el espacio de entrada.",
    },
  ],
  "funciones-perdida": [
    {
      sourceId: "udl-2023",
      location: "Cap. 5, §5.3–5.7, pp. 61–72",
      note: "Deriva el error cuadrático (regresión) y la entropía cruzada binaria/multiclase, mostrando su equivalencia con la log-verosimilitud negativa.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.4.2, pp. 669–671",
      note: "Conecta el error empírico con funciones de pérdida (loss) que cuantifican el coste real de cada equivocación.",
    },
  ],
  "descenso-gradiente": [
    {
      sourceId: "udl-2023",
      location: "Cap. 6, §6.1–6.4, pp. 77–90",
      note: "Desarrolla descenso de gradiente por lotes, SGD, Momentum y Adam junto con el papel de la tasa de aprendizaje.",
    },
    {
      sourceId: "kingma-ba-2014",
      location: "Algoritmo 1 y §2–3, pp. 2–3",
      note: "Define las reglas de actualización adaptativa de primer y segundo momento y la corrección de sesgo en Adam.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.6.2, pp. 677–679",
      note: "Explica el descenso de gradiente paso a paso aplicado a la minimización de la pérdida cuadrática.",
    },
  ],
  "bias-variance": [
    {
      sourceId: "islp-2023",
      location: "Cap. 2, §2.2.2, pp. 31–34",
      note: "Introduce el compromiso entre sesgo al cuadrado, varianza y error irreducible en forma de curva en U.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 7, §7.2–7.3, pp. 219–225",
      note: "Formaliza la descomposición exacta del error de predicción esperado y la diferencia entre error de entrenamiento y de prueba.",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 5, §5.1.3–5.1.4, pp. 206–209",
      note: "Analiza la validación cruzada k-fold y su propio compromiso entre sesgo y varianza al estimar el error fuera de muestra.",
    },
  ],
  "metricas-evaluacion": [
    {
      sourceId: "islp-2023",
      location: "Cap. 4, §4.4.2, Tablas 4.4–4.7 y Fig. 4.8, pp. 152–156",
      note: "Define matriz de confusión, sensibilidad (Recall), valor predictivo positivo (Precision), trampa de la exactitud en clases desbalanceadas y curva ROC.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.9.3, p. 710",
      note: "Explica el compromiso entre falsos positivos y falsos negativos, la curva ROC, el resumen AUC y la matriz de confusión.",
    },
  ],

  // Módulo 2: Regresión (5 temas)
  "regresion-lineal": [
    {
      sourceId: "islp-2023",
      location: "Cap. 3, §3.1–3.2, pp. 70–82",
      note: "Presenta regresión lineal simple y múltiple, estimación de coeficientes por mínimos cuadrados (OLS) y evaluación del ajuste.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 3, §3.2, pp. 44–47",
      note: "Formaliza el modelo lineal matricial, los residuos cuadráticos y sus propiedades geométricas.",
    },
  ],
  "regresion-polinomica": [
    {
      sourceId: "islp-2023",
      location: "Cap. 7, §7.1, pp. 290–292",
      note: "Explica cómo ampliar la regresión lineal con potencias de x para capturar curvaturas manteniendo linealidad en los pesos.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 5, §5.1–5.2, pp. 139–141",
      note: "Enmarca los polinomios como expansiones de base y advierte sobre el comportamiento inestable en los extremos con grados altos.",
    },
  ],
  "regularizacion-ridge-lasso": [
    {
      sourceId: "islp-2023",
      location: "Cap. 6, §6.2.1–6.2.2, pp. 240–248",
      note: "Compara Ridge (L2) y Lasso (L1), destacando el encogimiento continuo frente a la selección dispersa de variables y la necesidad de estandarizar.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 3, §3.4.1–3.4.2 y Fig. 3.13, pp. 61–63, 68–69, 73",
      note: "Desarrolla la geometría de las restricciones L1 y L2 y contrasta sus contornos frente a la penalización Elastic Net.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 18, §18.4, pp. 662–663",
      note: "Formula la penalización combinada Elastic Net con parámetro de mezcla α para grupos de variables correlacionadas.",
    },
  ],
  "regresion-arboles": [
    {
      sourceId: "islp-2023",
      location: "Cap. 8, §8.1.1, pp. 331–337",
      note: "Describe la partición binaria recursiva que minimiza el error cuadrático y asigna la media de cada hoja como predicción.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 9, §9.2.2, pp. 307–308",
      note: "Formaliza el criterio greedy de división en árboles de regresión y la poda por complejidad de coste.",
    },
  ],
  svr: [
    {
      sourceId: "esl-2e",
      location: "Cap. 12, §12.3.6–12.3.7, pp. 434–437",
      note: "Define la pérdida ε-insensible, las variables de holgura fuera del tubo, los vectores de soporte y su extensión no lineal mediante kernels.",
    },
  ],

  // Módulo 3: Clasificación (6 temas)
  "regresion-logistica": [
    {
      sourceId: "islp-2023",
      location: "Cap. 4, §4.3, pp. 139–145",
      note: "Introduce la función logística (sigmoide), la estimación por máxima verosimilitud y la extensión multinomial.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 4, §4.4, pp. 119–122",
      note: "Formaliza el modelo log-odds lineal y el ajuste numérico de los parámetros.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.6.5, pp. 684–686",
      note: "Explica la clasificación lineal probabilística con sigmoide y la actualización por descenso de gradiente.",
    },
  ],
  knn: [
    {
      sourceId: "islp-2023",
      location: "Cap. 2, §2.2.3, pp. 39–40 · Cap. 3, §3.5, pp. 111–116",
      note: "Muestra el efecto de K en la frontera de decisión (sobreajuste con K = 1) y el impacto de la maldición de la dimensionalidad.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 13, §13.3, pp. 463–466",
      note: "Analiza la geometría de vecindarios, la sensibilidad a la escala y el comportamiento del clasificador k-NN.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.7.1, pp. 687–688",
      note: "Compara métricas de distancia (euclidiana y Manhattan / Minkowski) para buscar los vecinos más cercanos.",
    },
  ],
  "naive-bayes": [
    {
      sourceId: "islp-2023",
      location: "Cap. 4, §4.4.4, pp. 158–161",
      note: "Presenta el supuesto de independencia condicional dentro de cada clase y su uso en clasificación práctica.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 12, §12.6, pp. 402–404",
      note: "Deriva la regla probabilística de Naive Bayes y su aplicación a clasificación de texto con suavizado.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 20, §20.2.2, p. 727",
      note: "Conecta Naive Bayes con el aprendizaje de parámetros por máxima verosimilitud en modelos generativos.",
    },
  ],
  svm: [
    {
      sourceId: "islp-2023",
      location: "Cap. 9, §9.1–9.3, pp. 367–381",
      note: "Desarrolla paso a paso hiperplanos separadores, margen máximo, margen blando (C), vectores de soporte y kernels no lineales.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 12, §12.2–12.3, pp. 417–427",
      note: "Formaliza el problema de optimización con holguras ξ y la formulación dual con funciones kernel.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.7.5–19.7.6, pp. 692–696",
      note: "Explica intuitivamente el truco del kernel para separar datos no lineales en espacios transformados.",
    },
  ],
  "arboles-decision": [
    {
      sourceId: "islp-2023",
      location: "Cap. 8, §8.1.2–8.1.4, pp. 337–342",
      note: "Compara impureza de Gini y entropía en árboles de clasificación y resume ventajas, limitaciones e inestabilidad.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 9, §9.2.3, pp. 308–311",
      note: "Define formalmente las medidas de impureza de nodos y la partición en rectángulos paralelos a los ejes.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.3.2–19.3.4, pp. 658–664",
      note: "Describe la inducción recursiva de árboles por ganancia de información y el control del sobreajuste mediante poda.",
    },
  ],
  "lda-qda": [
    {
      sourceId: "islp-2023",
      location: "Cap. 4, §4.4.1–4.4.3, pp. 147–158",
      note: "Contrasta el supuesto de covarianza compartida (LDA, fronteras lineales) frente a covarianza propia por clase (QDA, fronteras cuadráticas).",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 4, §4.3, pp. 106–112",
      note: "Deriva las funciones discriminantes gaussianas y explica la cancelación de términos cuadráticos cuando Σ es común.",
    },
  ],

  // Módulo 4: Ensembles (5 temas)
  bagging: [
    {
      sourceId: "islp-2023",
      location: "Cap. 8, §8.2.1, pp. 343–346",
      note: "Explica Bootstrap Aggregating para reducir varianza de árboles profundos y la estimación gratuita Out-of-Bag (OOB).",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 8, §8.7, pp. 282–285",
      note: "Formaliza cómo el promedio de muestras bootstrap estabiliza predictores inestables de alta varianza.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.8.1, p. 697",
      note: "Resume la idea de promediar comités independientes entrenados con remuestreo.",
    },
  ],
  "random-forest": [
    {
      sourceId: "islp-2023",
      location: "Cap. 8, §8.2.2, pp. 346–347",
      note: "Describe la selección aleatoria de predictores en cada nodo para descorrelacionar los árboles respecto al Bagging puro.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 15, §15.2, §15.3.1 y §15.4.1, pp. 587–593, 597–600",
      note: "Deriva la fórmula de varianza ρσ² + ((1 − ρ)/B)σ² del bosque, el error OOB y el efecto de descorrelación.",
    },
  ],
  adaboost: [
    {
      sourceId: "esl-2e",
      location: "Cap. 10, §10.1–10.5, pp. 337–346",
      note: "Presenta AdaBoost.M1, los pesos de voto α_m, la reponderación de ejemplos mal clasificados y su relación con la pérdida exponencial.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.8.4, pp. 699–701",
      note: "Explica paso a paso cómo AdaBoost encadena clasificadores débiles ajustando el peso de cada ejemplo.",
    },
  ],
  "gradient-boosting": [
    {
      sourceId: "esl-2e",
      location: "Cap. 10, §10.10–10.12, pp. 358–366",
      note: "Formula Gradient Boosting como descenso de gradiente en el espacio de funciones y analiza la regularización por tasa de aprendizaje (shrinkage).",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 8, §8.2.3, pp. 347–350",
      note: "Presenta de forma accesible el ajuste secuencial a residuos y el papel conjunto de λ (tasa) y número de árboles.",
    },
  ],
  "xgboost-stacking": [
    {
      sourceId: "chen-guestrin-2016",
      location: "§2.1–2.3 y §3.1–3.4, pp. 2–4",
      note: "Deriva la ganancia regularizada de segundo orden (λ, γ, G, H) de XGBoost, submuestreo de columnas y búsqueda aproximada de cortes.",
    },
    {
      sourceId: "ke-2017",
      location: "§2.1 y §3.1–3.2, pp. 2–4",
      note: "Introduce los cortes basados en histogramas, GOSS y EFB en LightGBM para acelerar GBDT a gran escala.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 8, §8.8, pp. 288–290",
      note: "Explica el apilamiento (Stacking) usando predicciones fuera de muestra para evitar premiar al modelo base sobreajustado.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.8.3, p. 699",
      note: "Resume el uso de un meta-aprendiz para combinar modelos base heterogéneos.",
    },
  ],

  // Módulo 5: No Supervisado (6 temas)
  kmeans: [
    {
      sourceId: "islp-2023",
      location: "Cap. 12, §12.4.1, pp. 521–525",
      note: "Describe la alternancia entre asignación y recálculo de centroides para minimizar la variación interna (inercia / WCSS).",
    },
    {
      sourceId: "arthur-vassilvitskii-2007",
      location: "§1–3, pp. 1–4",
      note: "Introduce la inicialización probabilística K-Means++ que mejora la estabilidad y ofrece garantía O(log k) frente al óptimo.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 14, §14.3.6, pp. 509–510",
      note: "Formaliza el objetivo de K-Means y su interpretación geométrica mediante regiones de Voronoi.",
    },
  ],
  dbscan: [
    {
      sourceId: "ester-1996",
      location: "§3–4, pp. 2–5",
      note: "Define los conceptos de vecindad ε, MinPts, puntos núcleo, borde y ruido, y el algoritmo completo DBSCAN.",
    },
    {
      sourceId: "mcinnes-2017",
      location: "Resumen, pp. 1–2",
      note: "Presenta HDBSCAN como extensión jerárquica para detectar clústeres de densidades variables sin un radio ε global.",
    },
  ],
  "clustering-jerarquico": [
    {
      sourceId: "islp-2023",
      location: "Cap. 12, §12.4.2, pp. 525–532",
      note: "Explica el algoritmo aglomerativo, la lectura de dendrogramas y los criterios de enlace (single, complete, average).",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 14, §14.3.12, pp. 520–528",
      note: "Analiza formalmente los distintos criterios de fusión, el efecto cadena en single linkage y el método de Ward.",
    },
  ],
  gmm: [
    {
      sourceId: "aima-4e",
      location: "Cap. 20, §20.3.1 y §20.3.4, pp. 738–741, 744–745",
      note: "Presenta las mezclas de gaussianas como clustering blando y deriva los pasos E y M del algoritmo EM.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 8, §8.5, pp. 272–278 · Cap. 14, §14.3.7, pp. 510–512",
      note: "Desarrolla el algoritmo EM general y muestra cómo GMM generaliza a K-Means con covarianzas elípticas.",
    },
  ],
  pca: [
    {
      sourceId: "islp-2023",
      location: "Cap. 12, §12.2, pp. 505–515",
      note: "Introduce los componentes principales, la proporción de varianza explicada y la importancia de estandarizar las variables.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 14, §14.5.1, pp. 534–541",
      note: "Formaliza PCA mediante descomposición de la matriz de covarianza (autovectores y autovalores) y su propiedad de mejor proyección lineal.",
    },
  ],
  "tsne-umap": [
    {
      sourceId: "vandermaaten-hinton-2008",
      location: "§2–3 y §6.2, pp. 3–10, 20–21",
      note: "Define las afinidades gaussianas por perplejidad, la solución al crowding problem en t-SNE y advierte sus limitaciones sobre distancias globales.",
    },
    {
      sourceId: "mcinnes-2018",
      location: "§3 y §4.3, pp. 13–17, 22–25",
      note: "Describe la construcción del grafo de vecinos, su proyección y el papel de los hiperparámetros clave en UMAP.",
    },
    {
      sourceId: "liu-2008",
      location: "§2–4, pp. 2–6",
      note: "Formula los árboles de aislamiento, el factor de normalización c(n) y la puntuación de anomalía s(x, n) en Isolation Forest.",
    },
  ],

  // Módulo 6: Redes Neuronales (4 temas)
  perceptron: [
    {
      sourceId: "esl-2e",
      location: "Cap. 4, §4.5.1, pp. 130–132",
      note: "Presenta el algoritmo de aprendizaje del perceptrón de Rosenblatt, su regla de actualización por error y su convergencia en datos separables.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.6.4, pp. 682–684",
      note: "Explica los clasificadores lineales con umbral duro y la imposibilidad de resolver patrones no separables como XOR.",
    },
  ],
  "funciones-activacion": [
    {
      sourceId: "udl-2023",
      location: "Cap. 3, §3.1 y notas, pp. 25–26, 37–38 · Cap. 5, §5.4–5.5, pp. 64–69",
      note: "Contrasta ReLU, Sigmoid, Tanh, Leaky ReLU, GELU y Softmax, mostrando tanto su geometría como su uso en capas ocultas y de salida.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 21, §21.1–21.2, pp. 751–759",
      note: "Analiza el papel de las activaciones no lineales en redes profundas y las capas de salida asociadas a cada pérdida.",
    },
  ],
  mlp: [
    {
      sourceId: "udl-2023",
      location: "Cap. 3, §3.1–3.5, pp. 25–36 · Cap. 4, §4.1–4.5, pp. 41–52",
      note: "Muestra visualmente cómo las redes superficiales y profundas combinan activaciones ReLU para doblar el espacio y aproximar funciones complejas.",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 10, §10.1–10.2, pp. 400–406",
      note: "Introduce las redes neuronales de una y múltiples capas ocultas desde una perspectiva estadística clara.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 21, §21.1, pp. 751–756",
      note: "Describe cómo una red multicapa compone funciones simples para superar la limitación lineal del perceptrón.",
    },
  ],
  backpropagation: [
    {
      sourceId: "udl-2023",
      location: "Cap. 7, §7.1–7.5, pp. 96–111 · Cap. 9, §9.1 y §9.3.3, pp. 138–141, 147–149",
      note: "Deriva paso a paso la retropropagación por regla de la cadena, el desvanecimiento del gradiente, la regularización L2 y Dropout.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 21, §21.4.1 y §21.5.3–21.5.4, pp. 766–768, 771–772",
      note: "Explica el cálculo de gradientes en grafos computacionales, weight decay y Dropout durante el entrenamiento.",
    },
  ],

  // Módulo 7: Deep Learning (4 temas)
  cnn: [
    {
      sourceId: "udl-2023",
      location: "Cap. 10, §10.1–10.4, pp. 161–174",
      note: "Explica invariancia y equivariancia, convoluciones 1D/2D con pesos compartidos, stride, padding y downsampling (pooling).",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 10, §10.3, pp. 406–412",
      note: "Presenta capas convolucionales, mapas de características y pooling en clasificación de imágenes.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 21, §21.3, pp. 760–764",
      note: "Resume filtros convolucionales locales, operaciones tensoriales y reducción espacial en CNNs.",
    },
  ],
  "rnn-lstm": [
    {
      sourceId: "aima-4e",
      location: "Cap. 21, §21.6, pp. 772–775 · Cap. 24, §24.2, pp. 860–864",
      note: "Analiza la recurrencia temporal, el desvanecimiento del gradiente y cómo las compuertas de LSTM retienen contexto largo.",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 10, §10.5, pp. 417–424",
      note: "Introduce las redes recurrentes para secuencias de texto y series temporales con pesos compartidos en el tiempo.",
    },
    {
      sourceId: "hochreiter-schmidhuber-1997",
      location: "Neural Computation 9(8), pp. 1735–1780",
      note: "Artículo fundacional de las celdas de memoria LSTM (ficha y DOI verificados; auditoría técnica apoyada en AIMA).",
    },
  ],
  embeddings: [
    {
      sourceId: "mikolov-2013",
      location: "§3–5, pp. 4–10",
      note: "Propone CBOW y Skip-gram (Word2Vec), la similitud coseno en el espacio vectorial y las analogías lineales entre palabras.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 24, §24.1 y §24.5.1, pp. 856–860, 871–873",
      note: "Contrasta representaciones dispersas frente a embeddings densos y explica el uso de embeddings preentrenados.",
    },
  ],
  "attention-transformers": [
    {
      sourceId: "vaswani-2017",
      location: "§3–4, pp. 2–7",
      note: "Define la atención escalada por producto punto (Q, K, V y factor √d_k), multi-head attention, codificación posicional y su ventaja frente a RNNs.",
    },
    {
      sourceId: "udl-2023",
      location: "Cap. 12, §12.1–12.5, pp. 207–219",
      note: "Desarrolla de manera visual la auto-atención, el enmascaramiento causal, los bloques Transformer y su aplicación en texto.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 24, §24.3–24.4, pp. 864–871",
      note: "Conecta los mecanismos de atención en secuencias con la arquitectura Transformer completa.",
    },
  ],

  // Módulo 8: Refuerzo y Series Temporales (3 temas)
  bandits: [
    {
      sourceId: "sutton-barto-2e",
      location: "Cap. 2, §2.1–2.7, pp. 25–36",
      note: "Formula el problema de bandidos multibrazo, ε-greedy, actualización incremental y selección de acciones por límite superior de confianza (UCB).",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 17, §17.3, pp. 581–587",
      note: "Analiza la tensión exploración–explotación y políticas óptimas aproximadas en bandidos.",
    },
  ],
  "q-learning": [
    {
      sourceId: "sutton-barto-2e",
      location: "Cap. 3, §3.1–3.6, pp. 47–63 · Cap. 6, §6.5, pp. 131–133",
      note: "Define los procesos de decisión de Markov, el factor de descuento γ, las ecuaciones de Bellman y el algoritmo off-policy Q-learning.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 22, §22.3.1–22.3.3, pp. 797–803",
      note: "Presenta el aprendizaje por refuerzo activo, la exploración y Q-learning por diferencias temporales en entornos tipo Gridworld.",
    },
    {
      sourceId: "udl-2023",
      location: "Cap. 19, §19.3, pp. 382–386",
      note: "Conecta el aprendizaje por refuerzo tabular con las variantes modernas basadas en redes neuronales.",
    },
  ],
  "series-temporales": [
    {
      sourceId: "fpp3",
      location: "Cap. 3, §3.2",
      url: "https://otexts.com/fpp3/decomposition.html#sec-components",
      note: "Explica la descomposición de una serie temporal en tendencia, estacionalidad y componente residual.",
    },
    {
      sourceId: "fpp3",
      location: "Cap. 8, §8.1–8.3",
      url: "https://otexts.com/fpp3/exponential-smoothing.html#sec-holt-winters",
      note: "Desarrolla el suavizado exponencial simple, Holt (tendencia) y Holt-Winters (estacionalidad).",
    },
    {
      sourceId: "fpp3",
      location: "Cap. 9, §9.1 y §9.5",
      url: "https://otexts.com/fpp3/arima.html#sec-stationarity",
      note: "Define estacionariedad, diferenciación d y la formulación de modelos ARIMA(p, d, q).",
    },
    {
      sourceId: "fpp3",
      location: "Cap. 5, §5.10",
      url: "https://otexts.com/fpp3/toolbox.html#sec-tscv",
      note: "Justifica la validación cronológica (time series cross-validation) para evitar fuga de datos del futuro hacia el pasado.",
    },
  ],
};

/**
 * Citas verificadas por concepto del Léxico Visual (`src/data/concepts.ts`).
 * Se puebla durante la sub-fase 6.4.
 */
export const CONCEPT_CITATIONS: Record<string, CitationEntry[]> = {
  // 1. Datos y Geometría (10)
  "dato-feature": [
    {
      sourceId: "islp-2023",
      location: "Cap. 2, §2.1, pp. 15–17",
      note: "Distingue entre observaciones, variables predictoras (features) y variable respuesta (etiqueta).",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 2, §2.2, pp. 9–11",
      note: "Clasifica los tipos de variables de entrada y salida en aprendizaje supervisado.",
    },
  ],
  "vector-espacio": [
    {
      sourceId: "esl-2e",
      location: "Cap. 2, §2.2–2.3, pp. 9–14",
      note: "Representa cada observación como un punto en el espacio vectorial de características.",
    },
    {
      sourceId: "udl-2023",
      location: "Apéndice B, §B.3, pp. 443–446",
      note: "Repasa la notación de vectores, matrices y tensores usada en aprendizaje automático.",
    },
  ],
  "producto-punto": [
    {
      sourceId: "udl-2023",
      location: "Cap. 12, §12.2, pp. 208–212",
      note: "Emplea el producto punto como medida de alineación entre vectores en capas de atención.",
    },
    {
      sourceId: "udl-2023",
      location: "Apéndice B, §B.3, pp. 443–446",
      note: "Resume la definición algebraica y matricial del producto interno.",
    },
  ],
  "kernel-trick": [
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.7.6, pp. 695–696",
      note: "Explica cómo evaluar productos punto en espacios de mayor dimensión mediante funciones kernel sin calcular la proyección.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 12, §12.3.3, pp. 428–430",
      note: "Formaliza el vínculo entre kernels positivos definidos y espacios de características inducidos.",
    },
  ],
  "maldicion-dimensionalidad": [
    {
      sourceId: "esl-2e",
      location: "Cap. 2, §2.5, Fig. 2.6, pp. 22–25",
      note: "Ilustra cómo la arista del subcubo con 10% del volumen crece como l = 0,1^(1/d) al aumentar la dimensión.",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 3, §3.5, pp. 114–116",
      note: "Muestra por qué los métodos locales como KNN se degradan rápidamente en espacios de alta dimensión.",
    },
  ],
  "distancia-euclidiana": [
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.7.1, pp. 687–688",
      note: "Presenta la norma L2 (distancia euclidiana) dentro de la familia de distancias de Minkowski.",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 12, §12.4.1, pp. 521–522",
      note: "Utiliza la distancia euclidiana al cuadrado para medir disimilitud dentro de cada clúster en K-Means.",
    },
  ],
  "distancia-manhattan": [
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.7.1, pp. 687–688",
      note: "Define la distancia Manhattan (L1) como caso p = 1 de la métrica de Minkowski y la contrasta con L2.",
    },
  ],
  "similitud-coseno": [
    {
      sourceId: "mikolov-2013",
      location: "§4, p. 5",
      note: "Aplica distancia coseno para medir cercanía semántica entre embeddings de palabras ignorando su norma.",
    },
  ],
  normalizacion: [
    {
      sourceId: "islp-2023",
      location: "Cap. 6, §6.2.1, p. 242 · Cap. 12, §12.2.4, pp. 512–513",
      note: "Explica por qué estandarizar cada variable evita que las unidades dominen la regularización o PCA.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 3, §3.4.1, p. 63",
      note: "Indica la necesidad de estandarizar predictores antes de penalizar coeficientes en Ridge.",
    },
  ],
  outlier: [
    {
      sourceId: "islp-2023",
      location: "Cap. 3, §3.3.3, pp. 100–105",
      note: "Analiza el efecto de los valores atípicos y puntos de alto apalancamiento sobre ajustes por mínimos cuadrados.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 10, §10.6, pp. 349–352",
      note: "Compara la sensibilidad a outliers de las pérdidas cuadrática, absoluta y Huber.",
    },
  ],

  // 2. Cálculo y Optimización (6)
  "derivada-pendiente": [
    {
      sourceId: "udl-2023",
      location: "Cap. 6, §6.1, pp. 77–83 · Cap. 7, §7.2, pp. 97–100",
      note: "Define la sensibilidad local de la pérdida respecto a cada parámetro como base de la optimización.",
    },
  ],
  gradiente: [
    {
      sourceId: "udl-2023",
      location: "Cap. 6, §6.1, pp. 77–83",
      note: "Introduce el vector gradiente y la regla de actualización opuesta a su dirección para reducir la pérdida.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.6.2, pp. 677–679",
      note: "Ilustra el uso del gradiente para minimizar el error empírico en regresión lineal.",
    },
  ],
  "learning-rate": [
    {
      sourceId: "udl-2023",
      location: "Cap. 6, §6.1–6.5, pp. 78, 84–86, 91",
      note: "Analiza cómo el tamaño de paso α equilibra velocidad de convergencia frente a oscilación o divergencia.",
    },
  ],
  "funcion-perdida": [
    {
      sourceId: "udl-2023",
      location: "Cap. 5, §5.1–5.3, pp. 56–64",
      note: "Deriva funciones de pérdida como MSE desde el principio de máxima verosimilitud.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.4.2, pp. 669–671",
      note: "Formaliza la pérdida como medida numérica del coste de una predicción incorrecta.",
    },
  ],
  "entropia-cruzada": [
    {
      sourceId: "udl-2023",
      location: "Cap. 5, §5.4–5.7, pp. 64–72",
      note: "Deriva la entropía cruzada binaria y multiclase y muestra su equivalencia con la log-verosimilitud negativa.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 9, §9.2.3, p. 309",
      note: "Define la devianza o entropía cruzada como medida de impureza y error probabilístico en clasificación.",
    },
  ],
  "minimo-local-global": [
    {
      sourceId: "udl-2023",
      location: "Cap. 6, §6.1, pp. 77–83",
      note: "Distingue entre funciones convexas (mínimo único) y paisajes no convexos con múltiples mínimos locales y puntos de silla.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 11, §11.5.5, p. 400",
      note: "Discute la presencia de múltiples mínimos locales al entrenar redes neuronales.",
    },
  ],

  // 3. Mecánica de Aprendizaje (9)
  "parametro-hiperparametro": [
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.4.4, pp. 671–672",
      note: "Separa los parámetros ajustados con datos de entrenamiento de los hiperparámetros sintonizados en validación.",
    },
    {
      sourceId: "udl-2023",
      location: "Cap. 8, §8.5, p. 132",
      note: "Describe la búsqueda de hiperparámetros de arquitectura y entrenamiento fuera del bucle de optimización.",
    },
  ],
  "train-val-test": [
    {
      sourceId: "islp-2023",
      location: "Cap. 5, §5.1.1, pp. 202–204",
      note: "Introduce la separación en entrenamiento y validación para estimar el error fuera de muestra.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 7, §7.2, pp. 219–222",
      note: "Define el rol diferenciado de los conjuntos de entrenamiento, validación y prueba.",
    },
  ],
  "validacion-cruzada": [
    {
      sourceId: "islp-2023",
      location: "Cap. 5, §5.1.3–5.1.4, pp. 206–209",
      note: "Explica la validación cruzada k-fold y el compromiso sesgo–varianza según la elección de k.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 7, §7.10, pp. 241–249",
      note: "Desarrolla propiedades prácticas y errores habituales al aplicar validación cruzada.",
    },
  ],
  bootstrap: [
    {
      sourceId: "islp-2023",
      location: "Cap. 5, §5.2, pp. 212–215",
      note: "Presenta el muestreo con reemplazo para cuantificar incertidumbre y generar conjuntos diversos.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 7, §7.11, pp. 249–254",
      note: "Formaliza el método bootstrap y la probabilidad asintótica (~36,8%) de observaciones fuera de muestra (OOB).",
    },
  ],
  "overfitting-underfitting": [
    {
      sourceId: "islp-2023",
      location: "Cap. 2, §2.2.1, pp. 28–31",
      note: "Contrasta el ajuste insuficiente con la memorización del ruido cuando crece la flexibilidad del modelo.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.3.4, pp. 663–664",
      note: "Ilustra cómo el sobreajuste aparece al capturar coincidencias espurias en datos de entrenamiento.",
    },
  ],
  "sesgo-varianza": [
    {
      sourceId: "islp-2023",
      location: "Cap. 2, §2.2.2, pp. 31–34",
      note: "Explica la descomposición del error de prueba en sesgo², varianza y error irreducible.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 7, §7.3, pp. 223–225",
      note: "Deriva formalmente el compromiso sesgo–varianza bajo pérdida cuadrática.",
    },
  ],
  "frontera-decision": [
    {
      sourceId: "islp-2023",
      location: "Cap. 2, §2.2.3, pp. 34–40 · Cap. 9, §9.1–9.3, pp. 367–381",
      note: "Muestra fronteras lineales y no lineales (KNN, Bayes óptimo y SVM) separando regiones de clase.",
    },
  ],
  "sigmoide-softmax": [
    {
      sourceId: "udl-2023",
      location: "Cap. 5, §5.4–5.6, pp. 64–69",
      note: "Define la sigmoide logística (binaria) y softmax (multiclase) para mapear logits a probabilidades válidas.",
    },
  ],
  regularizacion: [
    {
      sourceId: "islp-2023",
      location: "Cap. 6, §6.2, pp. 240–248",
      note: "Compara penalizaciones L2 (Ridge) y L1 (Lasso) para controlar la magnitud de los coeficientes.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.4.3, p. 671",
      note: "Introduce la penalización de complejidad añadida a la función de pérdida para mejorar generalización.",
    },
  ],

  // 4. Probabilidad y Estadística (5)
  "distribucion-normal": [
    {
      sourceId: "udl-2023",
      location: "Apéndice C, §C.3, pp. 457–460",
      note: "Presenta la densidad gaussiana univariada y multivariada junto con el papel de μ y σ².",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 4, §4.4.1, pp. 147–149",
      note: "Aplica la distribución normal para modelar densidades condicionales por clase en LDA.",
    },
  ],
  "varianza-desviacion": [
    {
      sourceId: "udl-2023",
      location: "Apéndice C, §C.2, pp. 453–457",
      note: "Define esperanza, varianza y desviación estándar como medidas de dispersión de una variable aleatoria.",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 2, §2.2.2, pp. 31–34",
      note: "Relaciona la varianza de una estimación con la sensibilidad al conjunto de entrenamiento.",
    },
  ],
  "covarianza-correlacion": [
    {
      sourceId: "islp-2023",
      location: "Cap. 4, §4.4.2, pp. 149–150 · Cap. 12, §12.4.3, pp. 526–529",
      note: "Define la matriz de covarianza multivariada y compara disimilitud basada en correlación frente a distancia.",
    },
  ],
  "probabilidad-bayes": [
    {
      sourceId: "aima-4e",
      location: "Cap. 12, §12.5, pp. 399–402",
      note: "Deriva el Teorema de Bayes y explica cómo combinar evidencia previa y verosimilitud.",
    },
    {
      sourceId: "islp-2023",
      location: "Cap. 4, §4.4, pp. 145–147",
      note: "Aplica el Teorema de Bayes para convertir densidades por clase en probabilidades posteriores.",
    },
  ],
  "entropia-gini": [
    {
      sourceId: "islp-2023",
      location: "Cap. 8, §8.1.2, pp. 337–340",
      note: "Define impureza de Gini y entropía cruzada para medir la mezcla de clases en nodos de árboles.",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 9, §9.2.3, pp. 308–311",
      note: "Compara geométricamente el índice de Gini, la entropía y el error de clasificación en nodos binarios.",
    },
  ],

  // 5. Métricas de Evaluación (5)
  "matriz-confusion": [
    {
      sourceId: "islp-2023",
      location: "Cap. 4, §4.4.2, Tablas 4.4–4.6, pp. 152–156",
      note: "Desglosa verdaderos/falsos positivos y negativos y muestra qué oculta la exactitud global.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.9.3, p. 710",
      note: "Presenta la matriz de confusión como herramienta de diagnóstico por clase.",
    },
  ],
  "precision-recall-f1": [
    {
      sourceId: "islp-2023",
      location: "Cap. 4, Tabla 4.7, p. 156",
      note: "Define formalmente sensibilidad (Recall = TP/P) y valor predictivo positivo (Precision = TP/P*).",
    },
  ],
  "roc-auc": [
    {
      sourceId: "islp-2023",
      location: "Cap. 4, Fig. 4.8, p. 155",
      note: "Explica la curva ROC recorriendo todos los umbrales posibles y su área bajo la curva (AUC).",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 19, §19.9.3, p. 710",
      note: "Resume el uso de AUC como métrica única para comparar clasificadores antes de elegir el umbral.",
    },
  ],
  "rmse-r2": [
    {
      sourceId: "islp-2023",
      location: "Cap. 3, §3.1.3, pp. 75–80",
      note: "Define el error estándar residual (RSE) y el coeficiente de determinación R² como proporción de varianza explicada.",
    },
    {
      sourceId: "fpp3",
      location: "Cap. 5, §5.8",
      url: "https://otexts.com/fpp3/toolbox.html#sec-accuracy",
      note: "Define RMSE (raíz del error cuadrático medio) y MAE para evaluar errores puntuales en las mismas unidades de la serie.",
    },
  ],
  "inercia-silueta": [
    {
      sourceId: "islp-2023",
      location: "Cap. 12, §12.4.1, pp. 521–524",
      note: "Define la variación total interna (inercia / WCSS) minimizada por K-Means (nota: el coeficiente de silueta no se trata en este libro).",
    },
    {
      sourceId: "esl-2e",
      location: "Cap. 14, §14.3.6, pp. 509–510",
      note: "Analiza la caída monótona de la suma de cuadrados intra-clúster al aumentar K (no incluye coeficiente de silueta).",
    },
  ],

  // 6. Redes, Secuencias y Agentes (8)
  "regla-cadena": [
    {
      sourceId: "udl-2023",
      location: "Cap. 7, §7.2–7.4, pp. 101–107",
      note: "Muestra cómo encadenar derivadas locales mediante la regla de la cadena para calcular gradientes en redes profundas.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 21, §21.1.2, pp. 754–756",
      note: "Deriva los gradientes de una red neuronal aplicando la regla de la cadena paso a paso.",
    },
  ],
  "epoca-batch": [
    {
      sourceId: "udl-2023",
      location: "Cap. 6, §6.2 y §6.4, pp. 85–86, 90",
      note: "Define el concepto de época y mini-batch dentro del entrenamiento por descenso de gradiente estocástico.",
    },
  ],
  "vanishing-gradient": [
    {
      sourceId: "udl-2023",
      location: "Cap. 7, §7.5, pp. 108–110",
      note: "Explica por qué los gradientes se encogen o explotan al retroceder por múltiples capas.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 21, §21.6.1, pp. 773–774",
      note: "Analiza el desvanecimiento del gradiente a través del tiempo en redes recurrentes.",
    },
  ],
  "convolucion-filtro": [
    {
      sourceId: "udl-2023",
      location: "Cap. 10, §10.2–10.3, pp. 163–171",
      note: "Define la operación de convolución con kernels compartidos en 1D y 2D y su interpretación geométrica.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 21, §21.3, pp. 760–763",
      note: "Describe filtros locales deslizantes que reducen parámetros y preservan estructura espacial.",
    },
  ],
  "atencion-qkv": [
    {
      sourceId: "vaswani-2017",
      location: "§3.2.1, pp. 3–4",
      note: "Formula la atención escalada por producto punto con matrices Query, Key, Value y divisor √d_k.",
    },
    {
      sourceId: "udl-2023",
      location: "Cap. 12, §12.2, pp. 208–213",
      note: "Ilustra visualmente cómo las similitudes QKᵀ ponderan los vectores Value mediante Softmax.",
    },
  ],
  "exploracion-explotacion": [
    {
      sourceId: "sutton-barto-2e",
      location: "Cap. 2, §2.1–2.2 y §2.7, pp. 25–28, 35–36",
      note: "Introduce el dilema exploración–explotación y las reglas ε-greedy y UCB en bandidos.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 22, §22.3.1, pp. 797–799",
      note: "Analiza cómo equilibrar exploración de acciones inciertas con explotación de la mejor estimación.",
    },
  ],
  "politica-recompensa-gamma": [
    {
      sourceId: "sutton-barto-2e",
      location: "Cap. 3, §3.2–3.5, pp. 53–62",
      note: "Define recompensa, retorno descontado G_t, factor γ y política π en procesos de decisión de Markov.",
    },
    {
      sourceId: "aima-4e",
      location: "Cap. 17, §17.1.1–17.1.2, pp. 564–569",
      note: "Formaliza las utilidades descontadas a lo largo del tiempo y el concepto de política óptima.",
    },
  ],
  "estacionariedad-autocorrelacion": [
    {
      sourceId: "fpp3",
      location: "Cap. 2, §2.8",
      url: "https://otexts.com/fpp3/graphics.html#sec-acf",
      note: "Define la autocorrelación (ACF) para medir la dependencia entre observaciones separadas por rezagos.",
    },
    {
      sourceId: "fpp3",
      location: "Cap. 9, §9.1",
      url: "https://otexts.com/fpp3/arima.html#sec-stationarity",
      note: "Explica qué es una serie estacionaria y cómo la diferenciación Δy_t = y_t − y_{t−1} estabiliza la media.",
    },
  ],
};

export function getSourceById(id: SourceId): ReferenceSource | undefined {
  return SOURCE_MAP.get(id);
}

export function getSourcesByKind(kind: SourceKind): ReferenceSource[] {
  return SOURCES.filter((source) => source.kind === kind);
}

function resolveCitations(entries: CitationEntry[] | undefined): ResolvedCitation[] {
  if (!entries || entries.length === 0) return [];
  const resolved: ResolvedCitation[] = [];
  for (const entry of entries) {
    const source = SOURCE_MAP.get(entry.sourceId);
    if (source) {
      resolved.push({ ...entry, source });
    }
  }
  return resolved;
}

export function getCitationsForTopic(slug: string): ResolvedCitation[] {
  return resolveCitations(TOPIC_CITATIONS[slug]);
}

export function getCitationsForConcept(conceptId: string): ResolvedCitation[] {
  return resolveCitations(CONCEPT_CITATIONS[conceptId]);
}

export function getTopicSlugsForSource(sourceId: SourceId): string[] {
  return Object.entries(TOPIC_CITATIONS)
    .filter(([, entries]) => entries.some((entry) => entry.sourceId === sourceId))
    .map(([slug]) => slug);
}

export function getConceptIdsForSource(sourceId: SourceId): string[] {
  return Object.entries(CONCEPT_CITATIONS)
    .filter(([, entries]) => entries.some((entry) => entry.sourceId === sourceId))
    .map(([conceptId]) => conceptId);
}
