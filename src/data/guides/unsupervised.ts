import type { GuideDefinition } from "./types";

export const UNSUPERVISED_GUIDES: GuideDefinition[] = [
  {
    slug: "dbscan",
    readingMinutes: 6,
    subtitle:
      "Clustering por densidad: encuentra grupos con formas arbitrarias (anillos, lunas) sin fijar K y aísla automáticamente los puntos de ruido.",
    problemStory: [
      "K-Means solo entiende de esferas alrededor de un centro, por lo que fracasa por completo cuando los datos forman anillos concéntricos, espirales o dos medias lunas entrelazadas. Además, te obliga a adivinar cuántos grupos existen antes de empezar.",
      "DBSCAN cambia de enfoque: en lugar de buscar centros, busca «barrios llenos». Define un radio de vecindad ε y un número mínimo de puntos minPts. Si un punto tiene suficientes vecinos dentro de su radio, se declara punto núcleo (core) y extiende el grupo en cadena a todo lo que alcance.",
      "Los puntos que no son núcleo pero alcanzan a alguno quedan como puntos borde (border), y los que viven solos en zonas vacías se etiquetan automáticamente como ruido u outliers. HDBSCAN lleva esta misma idea un paso más allá permitiendo densidades distintas en cada grupo.",
    ],
    stepByStep: {
      intro:
        "Clasifiquemos 5 puntos en 2D usando radio ε = 1,5 y mínimo minPts = 3 vecinos (contando el propio punto).",
      datasetSummary:
        "P₁=(0,0) · P₂=(1,0) · P₃=(0,1) · P₄=(2,0) · P₅=(5,5) · ε = 1,5 · minPts = 3",
      steps: [
        {
          title: "Identifica los puntos núcleo (al menos 3 vecinos en radio 1,5)",
          latex:
            "\\textcolor{#2563EB}{N_{1{,}5}(P_1)}=\\{P_1, P_2, P_3\\}\\;(3), \\quad \\textcolor{#2563EB}{N_{1{,}5}(P_2)}=\\{P_1, P_2, P_3, P_4\\}\\;(4), \\quad \\textcolor{#2563EB}{N_{1{,}5}(P_3)}=\\{P_1, P_2, P_3\\}\\;(3)",
          detail:
            "P₁, P₂ y P₃ tienen al menos 3 puntos dentro de su círculo (incluyéndose a sí mismos). Como se conectan entre sí, forman el núcleo del Cluster 1.",
        },
        {
          title: "Evalúa el punto borde P₄ = (2, 0)",
          latex:
            "N_{1{,}5}(P_4) = \\{P_2, P_4\\}\\;(2 < 3), \\quad \\text{pero } P_2 \\text{ es núcleo} \\;\\Rightarrow\\; \\textcolor{#D97706}{P_4 \\in \\text{Cluster 1 (borde)}}",
          detail:
            "P₄ no es lo bastante denso para crear un grupo por su cuenta, pero cae dentro del radio de P₂ (distancia 1,0 ≤ 1,5) y se une al Cluster 1 como punto borde.",
        },
        {
          title: "Aísla el punto aislado P₅ = (5, 5)",
          latex:
            "N_{1{,}5}(P_5) = \\{P_5\\}\\;(1 < 3) \\;\\Rightarrow\\; \\textcolor{#DC2626}{P_5 = \\text{ruido } (-1)}",
          detail:
            "P₅ no tiene vecinos cercanos ni alcanza ningún punto núcleo, por lo que DBSCAN lo marca automáticamente como outlier sin contaminar el grupo.",
        },
      ],
      conclusion:
        "Al encadenar vecindarios densos, DBSCAN sigue cualquier curva o anillo sin imponer formas esféricas y sin necesitar que especifiques K de antemano.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#2563EB}{N_{\\varepsilon}(p)} = \\{q \\in D : d(p,q) \\le \\textcolor{#D97706}{\\varepsilon}\\}, \\qquad |N_{\\varepsilon}(p)| \\ge \\textcolor{#059669}{\\text{minPts}}",
      parts: [
        {
          symbolLatex: "N_{\\varepsilon}(p)",
          colorHex: "#2563EB",
          name: "Vecindad ε de p",
          meaning:
            "Conjunto de puntos del dataset cuya distancia a p no supera el radio ε.",
        },
        {
          symbolLatex: "\\varepsilon",
          colorHex: "#D97706",
          name: "Radio de vecindad",
          meaning:
            "Define qué tan cerca deben estar dos puntos para considerarse vecinos. Si es muy grande fusiona todo; si es muy pequeño todo parece ruido.",
        },
        {
          symbolLatex: "\\text{minPts}",
          colorHex: "#059669",
          name: "Densidad mínima",
          meaning:
            "Mínimo de vecinos para declarar un punto núcleo. Como regla práctica suele probarse entre 2·d y 2·d+1.",
        },
      ],
      note: "Si tu dataset tiene un cluster muy compacto y otro más disperso, un único ε no servirá para ambos; en ese caso HDBSCAN adapta la densidad automáticamente.",
    },
    diagramId: "dbscan",
    diagramCaption:
      "P₁, P₂ y P₃ tienen ≥ 3 vecinos dentro de su radio ε = 1,5 (núcleos azules), P₄ queda como borde ámbar conectado a P₂ y P₅ queda marcado como ruido rojo.",
    pitfalls: [
      {
        mistake:
          "Usar un único ε fijo en datos con grupos de densidades muy distintas.",
        reality:
          "Un ε pequeño disuelve el grupo disperso en ruido; un ε grande fusiona los grupos compactos. Considera HDBSCAN.",
      },
      {
        mistake:
          "Ejecutar DBSCAN sin escalar las columnas.",
        reality:
          "Como ε es una distancia circular igual en todos los ejes, una variable con escala mucho mayor deforma la vecindad.",
      },
    ],
    whenNotToUse: [
      "Alta dimensión sin reducción previa (las distancias pierden contraste por la maldición de la dimensionalidad).",
      "Si necesitas asignar obligatoriamente un grupo incluso a puntos aislados o muy lejanos (DBSCAN los marca como −1).",
    ],
    tryInLab:
      "Cierra la guía y prueba los tres retos del laboratorio: «Separa Anillos (donde K-Means falló)», «Dos Lunas limpias» y «Detecta ruido subiendo minPts» activando los radios ε en el lienzo.",
    relatedConceptIds: [
      "distancia-euclidiana",
      "outlier",
      "normalizacion",
      "parametro-hiperparametro",
    ],
  },
  {
    slug: "clustering-jerarquico",
    readingMinutes: 6,
    subtitle:
      "Construye un árbol completo de fusiones (dendrograma) para explorar cualquier número de clusters deslizando una sola línea de corte.",
    problemStory: [
      "¿Y si no quieres decidir de entrada si tus datos tienen 2, 3 o 5 grupos? El clustering jerárquico aglomerativo empieza tratando cada punto como su propio micro-cluster individual y, en cada paso, fusiona los dos grupos más cercanos hasta dejar todo unido en una sola familia.",
      "Todo ese historial de fusiones se dibuja en un diagrama en forma de árbol invertido llamado dendrograma. La altura de cada puente indica qué tan lejos estaban los grupos cuando se unieron.",
      "Su gran ventaja práctica es la flexibilidad: entrenas el dendrograma una sola vez y después puedes elegir cualquier número de clusters K simplemente trazando un corte horizontal a la altura deseada.",
    ],
    stepByStep: {
      intro:
        "Construyamos paso a paso el dendrograma sobre 4 puntos en una línea: A = 1, B = 2, C = 6 y D = 9.",
      datasetSummary:
        "Puntos 1D: A = 1 · B = 2 · C = 6 · D = 9",
      steps: [
        {
          title: "Primera fusión: une los dos puntos más próximos (A y B)",
          latex:
            "d(A,B) = |2 - 1| = \\textcolor{#2563EB}{1} \\;\\Rightarrow\\; \\{A, B\\}\\text{ en altura } h = \\textcolor{#2563EB}{1}",
          detail:
            "Ahora quedan tres grupos: {A, B}, {C} y {D}.",
        },
        {
          title: "Segunda fusión: une C y D",
          latex:
            "d(C,D) = |9 - 6| = \\textcolor{#D97706}{3} \\;\\Rightarrow\\; \\{C, D\\}\\text{ en altura } h = \\textcolor{#D97706}{3}",
          detail:
            "Ahora quedan dos grupos: {A, B} y {C, D}.",
        },
        {
          title: "Fusión final: compara Single vs Complete linkage",
          latex:
            "\\textcolor{#059669}{d_{\\text{single}}} = \\min d = |6-2| = 4 \\qquad \\text{vs} \\qquad \\textcolor{#DC2626}{d_{\\text{complete}}} = \\max d = |9-1| = 8",
          detail:
            "En Single basta el par más cercano (B y C, distancia 4); en Complete se mide el par más lejano (A y D, distancia 8), favoreciendo grupos compactos. Cortar en h = 3,5 da 2 clusters; cortar en h = 2 da 3 clusters sin re-entrenar.",
        },
      ],
      conclusion:
        "El criterio de enlace (Single, Complete, Average o Ward) determina la forma de los grupos, mientras que la altura de corte del dendrograma te permite explorar diferentes valores de K al instante.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{d_{\\text{single}}(A,B)} = \\min_{a\\in A,\\,b\\in B} d(a,b) \\qquad \\textcolor{#DC2626}{d_{\\text{complete}}(A,B)} = \\max_{a\\in A,\\,b\\in B} d(a,b)",
      parts: [
        {
          symbolLatex: "d_{\\text{single}}",
          colorHex: "#059669",
          name: "Enlace simple (Single)",
          meaning:
            "Distancia mínima entre dos miembros de distintos grupos. Puede seguir formas alargadas, pero sufre «efecto cadena» con ruido.",
        },
        {
          symbolLatex: "d_{\\text{complete}}",
          colorHex: "#DC2626",
          name: "Enlace completo (Complete)",
          meaning:
            "Distancia máxima entre los puntos más lejanos de ambos grupos. Produce clusters compactos y aproximadamente iguales.",
        },
        {
          symbolLatex: "A,\\; B",
          colorHex: "#2563EB",
          name: "Clusters candidatos",
          meaning:
            "En cada iteración se fusiona el par de grupos que minimiza la distancia elegida.",
        },
      ],
      note: "El enlace de Ward fusiona el par que produce el menor aumento de varianza interna (similar a K-Means) y suele dar resultados muy equilibrados en datos euclidianos.",
    },
    diagramId: "clustering-jerarquico",
    diagramCaption:
      "Dendrograma de A=1, B=2, C=6, D=9: al cortar en h = 3,5 se obtienen 2 grupos ({A,B} y {C,D}); al bajar el corte a h = 2 aparecen 3 grupos ({A,B}, {C} y {D}) sin recalcular nada.",
    pitfalls: [
      {
        mistake:
          "Usar Single linkage sobre datos con ruido entre clusters.",
        reality:
          "Un par de puntos ruidosos haciendo puente basta para encadenar dos grupos totalmente distintos en una sola tira larga.",
      },
      {
        mistake:
          "Intentar ejecutarlo directamente sobre cientos de miles de filas.",
        reality:
          "Guardar la matriz de distancias entre todos los pares cuesta O(n²) en memoria y tiempo; para grandes volúmenes usa K-Means o MiniBatch.",
      },
    ],
    whenNotToUse: [
      "Datasets masivos donde la matriz de distancias no cabe en memoria.",
      "Cuando una mala fusión temprana no se puede deshacer (el algoritmo es voraz/irreversible).",
    ],
    tryInLab:
      "Vuelve al laboratorio y mueve la barra de corte del dendrograma. Prueba los retos «Efecto cadena en Single», «Clústeres compactos (Complete)» y «Cambiar K sin re-entrenar».",
    relatedConceptIds: [
      "distancia-euclidiana",
      "inercia-silueta",
      "normalizacion",
      "outlier",
    ],
  },
  {
    slug: "gmm",
    readingMinutes: 6,
    subtitle:
      "Mezclas de gaussianas ajustadas con el algoritmo EM: clusters elípticos y pertenencia probabilística («70% grupo A, 30% grupo B»).",
    problemStory: [
      "K-Means obliga a cada punto a pertenecer de forma absoluta (100%) a un solo cluster y supone que todos los grupos son círculos de igual tamaño. Pero en la práctica los grupos suelen tener forma de elipse inclinada y solaparse en sus fronteras.",
      "Un Modelo de Mezcla Gaussiana (GMM) describe los datos como la suma de K campanas gaussianas, cada una con su centro μ_k, su covarianza Σ_k (ancho e inclinación) y su peso de mezcla π_k.",
      "Para entrenarlo usa el algoritmo EM (Expectation-Maximization), una versión blanda de K-Means: en el paso E calcula la probabilidad (responsabilidad) de que cada punto pertenezca a cada elipse; en el paso M actualiza los centros, formas y pesos promediando con esas probabilidades.",
    ],
    stepByStep: {
      intro:
        "Evaluemos el paso E de una mezcla en 1D con dos gaussianas iguales (π₁ = π₂ = 0,5, σ = 1) centradas en μ₁ = 0 y μ₂ = 2.",
      datasetSummary:
        "Componente 1: N(0, 1²) · Componente 2: N(2, 1²) · Pesos π₁ = π₂ = 0,5",
      steps: [
        {
          title: "Paso E en la frontera exacta (x = 1,0)",
          latex:
            "p_1(1{,}0) = p_2(1{,}0) \\approx 0{,}242 \\;\\Rightarrow\\; \\textcolor{#2563EB}{\\gamma_1 = 50\\%}, \\quad \\textcolor{#D97706}{\\gamma_2 = 50\\%}",
          detail:
            "En vez de forzar una decisión rígida, GMM reconoce explícitamente que x = 1,0 tiene exactamente la misma probabilidad de provenir de cualquiera de los dos grupos.",
        },
        {
          title: "Paso E en el centro del primer grupo (x = 0,0)",
          latex:
            "p_1(0) \\approx 0{,}399,\\; p_2(0) \\approx 0{,}054 \\;\\Rightarrow\\; \\textcolor{#2563EB}{\\gamma_1 = 88{,}1\\%}, \\quad \\textcolor{#D97706}{\\gamma_2 = 11{,}9\\%}",
          detail:
            "Aunque x = 0,0 coincide con la media μ₁, el modelo sigue asignando un 11,9% de responsabilidad a la cola de la segunda campana.",
        },
        {
          title: "Paso M: recalcula parámetros ponderados por γ",
          latex:
            "\\textcolor{#059669}{\\mu_k} = \\frac{\\sum_i \\gamma_{ik}\\,x_i}{\\sum_i \\gamma_{ik}}, \\qquad \\Sigma_k = \\frac{\\sum_i \\gamma_{ik}(x_i-\\mu_k)(x_i-\\mu_k)^T}{\\sum_i \\gamma_{ik}}",
          detail:
            "Repitiendo E y M la verosimilitud de los datos sube monótonamente hasta converger en las elipses óptimas.",
        },
      ],
      conclusion:
        "GMM generaliza a K-Means añadiendo formas elípticas flexibles y probabilidades suaves en las fronteras de solapamiento.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{p(x)} = \\sum_{k=1}^{K} \\textcolor{#111827}{\\pi_k}\\,\\mathcal{N}\\!\\left(x \\mid \\textcolor{#2563EB}{\\mu_k},\\; \\textcolor{#D97706}{\\Sigma_k}\\right)",
      parts: [
        {
          symbolLatex: "p(x)",
          colorHex: "#059669",
          name: "Densidad total",
          meaning:
            "Probabilidad estimada de observar el punto x como combinación de las K campanas gaussianas.",
        },
        {
          symbolLatex: "\\pi_k",
          colorHex: "#111827",
          name: "Peso de mezcla",
          meaning:
            "Proporción de datos que explica la componente k (todos los π_k suman 1).",
        },
        {
          symbolLatex: "\\mu_k",
          colorHex: "#2563EB",
          name: "Centro de la elipse k",
          meaning:
            "Media ponderada de las observaciones asignadas a la componente k.",
        },
        {
          symbolLatex: "\\Sigma_k",
          colorHex: "#D97706",
          name: "Covarianza de la elipse k",
          meaning:
            "Controla el tamaño, elongación e inclinación de cada elipse de forma independiente.",
        },
      ],
      note: "Para elegir el número de componentes K suele usarse el criterio BIC o AIC, que premia un buen ajuste penalizando el número extra de parámetros.",
    },
    diagramId: "gmm",
    diagramCaption:
      "Dos gaussianas solapadas N(0,1²) y N(2,1²): en x = 1,0 las responsabilidades se reparten 50% / 50%; en x = 0,0 la componente 1 concentra 88,1% frente a 11,9% de la 2.",
    pitfalls: [
      {
        mistake:
          "Creer que GMM puede separar anillos concéntricos o medias lunas.",
        reality:
          "GMM modela elipses convexas; aunque es mucho más flexible que los círculos de K-Means, no captura variedades curvas no convexas como DBSCAN.",
      },
      {
        mistake:
          "Ajustar demasiadas componentes K en un dataset pequeño.",
        reality:
          "Una gaussiana puede colapsar sobre un solo punto con varianza casi 0 y verosimilitud infinita; añade regularización en la covarianza o usa BIC.",
      },
    ],
    whenNotToUse: [
      "Formas fuertemente no convexas (usa DBSCAN/HDBSCAN o clustering espectral).",
      "Alta dimensión sin reducción previa, porque cada matriz de covarianza completa requiere d(d+1)/2 parámetros por cluster.",
    ],
    tryInLab:
      "Regresa al laboratorio, mueve el paso de iteración EM y prueba los tres retos: «Iteración 0 frente a convergencia», «Donde K-Means se queda corto» y «Pertenencia blanda en fronteras».",
    relatedConceptIds: [
      "distribucion-normal",
      "covarianza-correlacion",
      "probabilidad-bayes",
      "inercia-silueta",
    ],
  },
  {
    slug: "pca",
    readingMinutes: 6,
    subtitle:
      "Cómo proyectar tus datos sobre los ejes perpendiculares de máxima varianza para comprimir dimensiones conservando la mayor información posible.",
    problemStory: [
      "Cuando un dataset tiene decenas o cientos de columnas correlacionadas —por ejemplo, largo, ancho y área de una pieza, o precios de empresas del mismo sector—, muchas columnas repiten la misma historia.",
      "PCA (Análisis de Componentes Principales) rota el sistema de coordenadas para buscar la dirección a lo largo de la cual la nube de puntos está más estirada (máxima varianza): ese es el primer componente principal (PC1). Luego busca la dirección perpendicular con la siguiente mayor varianza (PC2), y así sucesivamente.",
      "Al quedarte solo con los primeros k componentes y descartar los ejes donde los datos casi no varían, comprimes los datos con la menor pérdida cuadrática posible y eliminas ruido y redundancia.",
    ],
    stepByStep: {
      intro:
        "Apliquemos PCA a mano sobre 4 puntos 2D ya centrados en el origen: (−2, −1), (−1, −2), (1, 2) y (2, 1).",
      datasetSummary:
        "Puntos centrados: (−2,−1) · (−1,−2) · (1,2) · (2,1)",
      steps: [
        {
          title: "Construye la matriz de covarianza Σ",
          latex:
            "\\Sigma = \\begin{pmatrix} 2{,}5 & \\textcolor{#2563EB}{2{,}0} \\\\ \\textcolor{#2563EB}{2{,}0} & 2{,}5 \\end{pmatrix}",
          detail:
            "La varianza en x₁ y en x₂ es 2,5 en cada una, y su covarianza positiva (+2,0) indica que ambas variables crecen juntas a lo largo de la diagonal.",
        },
        {
          title: "Obtén los autovectores y autovalores de Σ",
          latex:
            "\\textcolor{#059669}{\\lambda_1 = 4{,}5},\\; v_1 = \\tfrac{1}{\\sqrt{2}}(1, 1) \\qquad \\textcolor{#D97706}{\\lambda_2 = 0{,}5},\\; v_2 = \\tfrac{1}{\\sqrt{2}}(1, -1)",
          detail:
            "Cada autovector v_k marca la dirección de un nuevo eje ortogonal, y su autovalor λ_k mide exactamente cuánta varianza captura ese eje.",
        },
        {
          title: "Calcula el porcentaje de varianza explicada",
          latex:
            "\\text{PC1} = \\frac{4{,}5}{4{,}5+0{,}5} = \\textcolor{#059669}{90\\%}, \\qquad \\text{PC2} = \\frac{0{,}5}{5{,}0} = \\textcolor{#D97706}{10\\%}",
          detail:
            "Si proyectas todos los puntos perpendicularmente sobre la diagonal PC1 y descartas PC2, pasas de 2D a 1D conservando el 90% de toda la variabilidad original.",
        },
      ],
      conclusion:
        "PCA encuentra de forma exacta la mejor proyección lineal posible. Sirve para visualizar en 2D/3D, quitar colinealidad, acelerar modelos y filtrar ruido menor.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\Sigma\\,\\textcolor{#2563EB}{v_k} = \\textcolor{#059669}{\\lambda_k}\\,\\textcolor{#2563EB}{v_k}, \\qquad \\text{Var. explicada} = \\frac{\\textcolor{#059669}{\\lambda_k}}{\\sum_{j=1}^{d} \\lambda_j}",
      parts: [
        {
          symbolLatex: "\\Sigma",
          colorHex: "#111827",
          name: "Matriz de covarianza",
          meaning:
            "Resume cómo varía cada variable y cómo se correlaciona con todas las demás (calculada tras centrar los datos).",
        },
        {
          symbolLatex: "v_k",
          colorHex: "#2563EB",
          name: "Componente principal (autovector)",
          meaning:
            "Vector unitario que define la nueva dirección ortogonal sobre la que se proyectan los datos.",
        },
        {
          symbolLatex: "\\lambda_k",
          colorHex: "#059669",
          name: "Varianza capturada (autovalor)",
          meaning:
            "Mide qué tan dispersos quedan los datos al proyectarse sobre v_k. Se ordenan de mayor a menor.",
        },
      ],
      note: "Siempre centra y estandariza (Z-Score) tus variables antes de aplicar PCA si están en unidades distintas.",
    },
    diagramId: "pca",
    diagramCaption:
      "Los puntos (−2,−1), (−1,−2), (1,2) y (2,1) se estiran sobre la diagonal PC1 (90% de varianza, verde); las líneas punteadas muestran las proyecciones ortogonales que descarta PC2.",
    pitfalls: [
      {
        mistake:
          "Ejecutar PCA sin estandarizar columnas con escalas incompatibles.",
        reality:
          "Una columna medida en millones tendrá una varianza gigante y monopolizará PC1 aunque sea puro ruido respecto al resto.",
      },
      {
        mistake:
          "Suponer que los ejes de máxima varianza siempre separan mejor las clases.",
        reality:
          "PCA es no supervisado (no mira las etiquetas y). A veces la señal clave vive justo en un eje de poca varianza (PC2 o PC3).",
      },
    ],
    whenNotToUse: [
      "Estructuras fuertemente curvas o en espiral (PCA es puramente lineal; usa t-SNE, UMAP o kernels).",
      "Cuando necesitas conservar el significado original directo de cada columna sin mezclarla en combinaciones lineales.",
    ],
    tryInLab:
      "Cierra la guía y gira manualmente el ángulo del eje en el laboratorio hasta dar con el máximo de varianza explicada. Luego prueba «Nube circular sin dirección clara» y «Dos grupos alineados».",
    relatedConceptIds: [
      "varianza-desviacion",
      "covarianza-correlacion",
      "normalizacion",
      "maldicion-dimensionalidad",
      "vector-espacio",
    ],
  },
  {
    slug: "tsne-umap",
    readingMinutes: 6,
    subtitle:
      "Mapas no lineales para visualizar alta dimensión en 2D (t-SNE y UMAP) junto a la detección de anomalías por aislamiento (Isolation Forest).",
    problemStory: [
      "Cuando tus datos viven en 50 o 500 dimensiones sobre una superficie curva (una variedad), PCA suele aplastar grupos distintos unos encima de otros al proyectar de forma plana. t-SNE y UMAP resuelven esto construyendo un mapa 2D que prioriza mantener juntos a los vecinos que ya eran cercanos en alta dimensión.",
      "t-SNE convierte las distancias originales en probabilidades de vecindad y minimiza la divergencia KL entre el mapa original y el 2D, destacando con nitidez clústeres locales. UMAP parte de grafos de vecinos y suele preservar mejor el equilibrio entre estructura local y global además de ser mucho más rápido.",
      "Por su parte, Isolation Forest detecta anomalías sin etiquetas invirtiendo la lógica habitual: en lugar de modelar qué es «normal», realiza cortes aleatorios. Los puntos normales quedan enterrados tras muchos cortes; un outlier aislado se queda solo en apenas dos o tres cortes.",
    ],
    stepByStep: {
      intro:
        "Veamos en números los dos mecanismos clave del laboratorio: la afinidad local de t-SNE y la profundidad de aislamiento de Isolation Forest.",
      datasetSummary:
        "t-SNE: A con B (d=1) y C (d=4), σ=1 · Isolation Forest: n=100 puntos (normal h≈9 vs outlier h≈2)",
      steps: [
        {
          title: "Calcula los pesos gaussianos de vecindad para t-SNE",
          latex:
            "\\textcolor{#2563EB}{w_{AB}} = e^{-1^2 / 2} = e^{-0{,}5} \\approx \\textcolor{#2563EB}{0{,}607} \\qquad w_{AC} = e^{-4^2 / 2} = e^{-8} \\approx 0{,}00034",
          detail:
            "La caída exponencial hace que un vecino cercano tenga casi 1.800 veces más peso que un punto lejano.",
        },
        {
          title: "Normaliza para obtener las probabilidades condicionales p_{j|i}",
          latex:
            "\\textcolor{#059669}{p_{B\\mid A}} = \\frac{0{,}607}{0{,}607 + 0{,}00034} \\approx \\textcolor{#059669}{99{,}9\\%} \\qquad p_{C\\mid A} \\approx 0{,}1\\%",
          detail:
            "El hiperparámetro perplejidad ajusta σᵢ automáticamente para que cada punto atienda aproximadamente a ese número de vecinos efectivos.",
        },
        {
          title: "Contrasta la profundidad de corte en Isolation Forest",
          latex:
            "\\text{Anómalo } (h=2) \\implies s \\approx \\textcolor{#DC2626}{0{,}85} \\qquad \\text{Normal } (h=9) \\implies s \\approx \\textcolor{#2563EB}{0{,}47}",
          detail:
            "Con 100 puntos, la longitud media de camino esperada es c(100) = 2H(99) − 2(99)/100 ≈ 8,37. Un punto lejano queda aislado en solo 2 cortes y recibe una puntuación cercana a 1 (anomalía).",
        },
      ],
      conclusion:
        "t-SNE y UMAP son lupas excelentes para explorar y visualizar datos de alta dimensión, mientras Isolation Forest ofrece una forma rápida y escalable de señalar outliers sin etiquetas.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{p_{j\\mid i}} = \\frac{\\exp\\!\\left(-\\|\\textcolor{#2563EB}{x_i - x_j}\\|^2 / 2\\textcolor{#D97706}{\\sigma_i^2}\\right)}{\\sum_{k\\neq i} \\exp\\!\\left(-\\|x_i - x_k\\|^2 / 2\\sigma_i^2\\right)}",
      parts: [
        {
          symbolLatex: "p_{j\\mid i}",
          colorHex: "#059669",
          name: "Probabilidad de vecindad",
          meaning:
            "Probabilidad de que el punto i elija a j como vecino en el espacio original de alta dimensión.",
        },
        {
          symbolLatex: "x_i - x_j",
          colorHex: "#2563EB",
          name: "Distancia entre puntos",
          meaning:
            "Las distancias cortas obtienen afinidad alta; las grandes se comprimen casi a cero.",
        },
        {
          symbolLatex: "\\sigma_i",
          colorHex: "#D97706",
          name: "Ancho local (perplejidad)",
          meaning:
            "Se adapta a la densidad local alrededor de x_i según la perplejidad elegida.",
        },
      ],
      note: "En Isolation Forest la puntuación de anomalía es s(x) = 2^(−E[h(x)] / c(n)): valores próximos a 1 indican anomalías claras; valores ≤ 0,5 indican puntos normales.",
    },
    diagramId: "tsne-umap",
    diagramCaption:
      "Izquierda: en t-SNE la afinidad gaussiana concentra 99,9% en el vecino cercano B. Derecha: en Isolation Forest un outlier se aísla en ~2 cortes frente a ~9 en un punto normal.",
    pitfalls: [
      {
        mistake:
          "Leer el tamaño de los grupos o la distancia entre islas en t-SNE como medidas reales.",
        reality:
          "t-SNE estira zonas densas y comprime huecos vacíos para evitar solapamientos; las distancias globales entre clústeres lejanos no son fiables.",
      },
      {
        mistake:
          "Usar t-SNE directamente como entrada de un clasificador en producción.",
        reality:
          "t-SNE no aprende una función reutilizable para nuevos puntos y cambia con la semilla; úsalo solo para exploración visual (para transformación en producción usa PCA o UMAP).",
      },
    ],
    whenNotToUse: [
      "Si necesitas preservar exactamente las distancias globales o proyectar datos nuevos de forma determinista y rápida (usa PCA).",
      "No juzgues un resultado de t-SNE con una sola perplejidad: siempre prueba varios valores.",
    ],
    tryInLab:
      "Regresa al laboratorio y prueba los tres retos: «Perplejidad muy baja», «UMAP y estructura global» e «Isolation Forest en acción» ajustando la perplejidad, el número de árboles y el umbral de anomalía.",
    relatedConceptIds: [
      "maldicion-dimensionalidad",
      "distancia-euclidiana",
      "outlier",
      "parametro-hiperparametro",
    ],
  },
];
