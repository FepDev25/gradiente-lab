import type { GuideDefinition } from "./types";

export const CORE_EXTRA_GUIDES: GuideDefinition[] = [
  {
    slug: "kmeans",
    readingMinutes: 6,
    subtitle:
      "Cómo descubrir grupos naturales en datos sin etiquetas alternando asignación al centroide más cercano y recálculo de promedios.",
    problemStory: [
      "En el aprendizaje no supervisado no existe ninguna columna de «respuesta correcta». Imagina que tienes miles de clientes, imágenes o sensores y solo quieres responder: «¿en qué grupos naturales se organizan estos puntos?».",
      "K-Means resuelve ese problema colocando K puntos representantes llamados centroides y repitiendo un baile de dos pasos hasta que nadie quiera mudarse: primero asigna cada observación al centroide más cercano; después mueve cada centroide al promedio (centro de masa) de los puntos que le tocaron.",
      "En cada iteración la distancia total al cuadrado entre los puntos y su centroide (llamada inercia) solo puede bajar o mantenerse igual. El resultado divide el plano en celdas poligonales llamadas regiones de Voronoi, donde cada celda pertenece al centroide más próximo.",
    ],
    stepByStep: {
      intro:
        "Agrupemos 4 puntos sin etiquetas en K = 2 clusters partiendo de dos centroides iniciales colocados ligeramente a la izquierda de cada nube.",
      datasetSummary:
        "Puntos: P₁=(1,1), P₂=(1,3), P₃=(5,1), P₄=(5,3) · Centroides iniciales: μ₁⁽⁰⁾=(0,2), μ₂⁽⁰⁾=(4,2)",
      steps: [
        {
          title: "Paso 1 (Asignación): mide la distancia de cada punto a ambos centroides",
          latex:
            "\\textcolor{#2563EB}{P_1, P_2 \\to \\mu_1}\\;(d=\\sqrt{2}\\approx 1{,}41) \\qquad \\textcolor{#D97706}{P_3, P_4 \\to \\mu_2}\\;(d=\\sqrt{2}\\approx 1{,}41) \\qquad \\textcolor{#DC2626}{J_0 = 2+2+2+2 = 8}",
          detail:
            "Por ejemplo, P₁ = (1,1) está a √2 ≈ 1,41 de μ₁ = (0,2) frente a √10 ≈ 3,16 de μ₂ = (4,2), así que se asigna al grupo Azul. La inercia inicial suma 8.",
        },
        {
          title: "Paso 2 (Actualización): mueve cada centroide al promedio de su grupo",
          latex:
            "\\textcolor{#2563EB}{\\mu_1^{(1)}} = \\left(\\frac{1+1}{2},\\; \\frac{1+3}{2}\\right) = (1,\\,2) \\qquad \\textcolor{#D97706}{\\mu_2^{(1)}} = \\left(\\frac{5+5}{2},\\; \\frac{1+3}{2}\\right) = (5,\\,2)",
          detail:
            "Cada centroide salta justo al centro de los puntos que capturó. La frontera de Voronoi se desplaza de x = 2 a x = 3.",
        },
        {
          title: "Paso 3 (Inercia y convergencia): verifica si alguien cambia de grupo",
          latex:
            "\\textcolor{#059669}{J_1} = 1^2 + 1^2 + 1^2 + 1^2 = \\textcolor{#059669}{4} \\quad (\\text{se reduce a la mitad})",
          detail:
            "Ahora cada punto está exactamente a distancia 1 de su centroide. Si repites el paso de asignación, ningún punto cambia de grupo y el algoritmo se detiene.",
        },
      ],
      conclusion:
        "K-Means minimiza la inercia en apenas unas pocas iteraciones mediante pasos muy baratos. Como el resultado depende de dónde empiezan los centroides, en práctica se usa inicialización K-Means++ y varias repeticiones.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#DC2626}{J} = \\sum_{k=1}^{\\textcolor{#111827}{K}} \\sum_{\\textcolor{#2563EB}{x_i} \\in C_k} \\left\\|\\textcolor{#2563EB}{x_i} - \\textcolor{#D97706}{\\mu_k}\\right\\|^2",
      parts: [
        {
          symbolLatex: "J",
          colorHex: "#DC2626",
          name: "Inercia (WCSS)",
          meaning:
            "Suma de distancias al cuadrado dentro de cada cluster. Cuanto más baja, más compactos son los grupos.",
        },
        {
          symbolLatex: "K",
          colorHex: "#111827",
          name: "Número de clusters",
          meaning:
            "Hiperparámetro que debes fijar de antemano. Suele elegirse combinando el método del codo y la puntuación de silueta.",
        },
        {
          symbolLatex: "x_i",
          colorHex: "#2563EB",
          name: "Punto asignado al cluster k",
          meaning:
            "Cada observación que quedó más cerca de μ_k que de cualquier otro centroide.",
        },
        {
          symbolLatex: "\\mu_k",
          colorHex: "#D97706",
          name: "Centroide del cluster k",
          meaning:
            "Vector promedio (media coordenada a coordenada) de todos los puntos pertenecientes a C_k.",
        },
      ],
      note: "La inercia siempre baja si aumentas K (con K = n puntos llega a 0), así que nunca elijas K buscando el mínimo absoluto: busca el «codo» donde añadir un cluster extra apenas aporta compacidad.",
    },
    diagramId: "kmeans",
    diagramCaption:
      "Al recalcular la media de cada grupo, los centroides pasan de (0,2) y (4,2) a (1,2) y (5,2), la frontera de Voronoi se centra en x = 3 y la inercia cae de J = 8 a J = 4.",
    pitfalls: [
      {
        mistake:
          "Olvidar escalar las columnas antes de ejecutar K-Means.",
        reality:
          "Como usa distancias euclidianas, una variable con rango de miles aplasta a otra de rango 1–5 y define por completo los clusters.",
      },
      {
        mistake:
          "Suponer que K-Means siempre encuentra la mejor partición posible.",
        reality:
          "La función de inercia tiene múltiples mínimos locales: una mala posición inicial puede fusionar dos grupos y partir otro en dos. K-Means++ reduce mucho ese riesgo.",
      },
      {
        mistake:
          "Usarlo en clusters con forma de anillos concéntricos o medias lunas.",
        reality:
          "K-Means solo forma celdas convexas (Voronoi) alrededor de un punto central; nunca podrá separar un anillo interior de uno exterior.",
      },
    ],
    whenNotToUse: [
      "Formas no convexas (anillos, espirales, lunas) o ruido/outliers abundantes: prefiere DBSCAN o clustering jerárquico.",
      "Grupos muy alargados (elipses inclinadas) o de tamaños muy dispares: GMM (mezclas gaussianas) se adapta mejor.",
      "Cuando no conoces ni aproximadamente cuántos clusters esperar y no puedes explorar un rango de K.",
    ],
    tryInLab:
      "Regresa al laboratorio y prueba los tres retos en el lienzo de Voronoi: encuentra el codo en 4 grupos, observa cómo se rompe K-Means con el dataset de anillos y compara inicialización aleatoria frente a K-Means++.",
    relatedConceptIds: [
      "distancia-euclidiana",
      "inercia-silueta",
      "normalizacion",
      "minimo-local-global",
    ],
  },
  {
    slug: "mlp",
    readingMinutes: 7,
    subtitle:
      "Cómo apilar capas ocultas con activaciones no lineales permite doblar el espacio y resolver problemas que ninguna recta puede separar.",
    problemStory: [
      "Una sola neurona lineal (como el perceptrón o la regresión logística) traza una única línea recta para separar dos clases. Eso funciona bien en problemas sencillos, pero falla por completo en patrones como XOR, donde los puntos positivos ocupan esquinas opuestas.",
      "Un Perceptrón Multicapa (MLP) resuelve esta limitación apilando capas ocultas de neuronas. Cada neurona de la primera capa detecta una frontera simple; la siguiente capa combina esas detecciones para formar regiones cerradas, esquinas, anillos o espirales.",
      "El ingrediente secreto no es solo añadir capas, sino colocar una función de activación no lineal (como ReLU, tanh o sigmoide) después de cada suma ponderada. Sin esa no linealidad, apilar 100 capas colapsaría matemáticamente en una sola recta.",
    ],
    stepByStep: {
      intro:
        "Veamos cómo un MLP diminuto de solo 2 neuronas ocultas con activación ReLU(u) = máx(0, u) resuelve exactamente la tabla lógica XOR.",
      datasetSummary:
        "XOR: (0,0)→0 · (1,0)→1 · (0,1)→1 · (1,1)→0 · Arquitectura 2 → 2 (ReLU) → 1",
      steps: [
        {
          title: "Neurona oculta 1: detecta si hay al menos un 1",
          latex:
            "\\textcolor{#2563EB}{h_1} = \\text{ReLU}(x_1 + x_2) \\;\\Rightarrow\\; [0,\\; 1,\\; 1,\\; 2]",
          detail:
            "Evalúa las 4 entradas (0,0), (1,0), (0,1) y (1,1). Casi resuelve XOR, salvo porque en (1,1) devuelve 2 en lugar de 0.",
        },
        {
          title: "Neurona oculta 2: detecta solo el caso (1, 1)",
          latex:
            "\\textcolor{#D97706}{h_2} = \\text{ReLU}(x_1 + x_2 - 1) \\;\\Rightarrow\\; [0,\\; 0,\\; 0,\\; 1]",
          detail:
            "Gracias al sesgo −1 y al recorte en cero de ReLU, esta neurona permanece callada (0) en los tres primeros casos y únicamente se enciende (1) cuando ambas entradas valen 1.",
        },
        {
          title: "Capa de salida: combina ambas señales para anular (1, 1)",
          latex:
            "\\textcolor{#059669}{\\hat{y}} = \\textcolor{#2563EB}{h_1} - 2\\,\\textcolor{#D97706}{h_2} \\;\\Rightarrow\\; [0,\\; 1,\\; 1,\\; 2 - 2(1)] = \\textcolor{#059669}{[0,\\; 1,\\; 1,\\; 0]}",
          detail:
            "Al restar el doble de h₂, el pico en (1,1) vuelve exactamente a 0 mientras los demás casos quedan intactos. En entrenamiento real, estos pesos se descubren automáticamente mediante retropropagación y descenso de gradiente.",
        },
      ],
      conclusion:
        "Las capas ocultas transforman las coordenadas originales en una nueva representación donde el problema sí se vuelve linealmente separable. Sin ReLU (u otra no linealidad), h₁ − 2h₂ sería incapaz de doblar el plano.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{h} = \\textcolor{#D97706}{\\phi}\\!\\left(\\textcolor{#2563EB}{W}\\,\\textcolor{#111827}{x} + \\textcolor{#111827}{b}\\right)",
      parts: [
        {
          symbolLatex: "h",
          colorHex: "#059669",
          name: "Vector de activaciones",
          meaning:
            "Salida transformada de la capa oculta; sirve como nueva entrada para la capa siguiente.",
        },
        {
          symbolLatex: "\\phi(\\cdot)",
          colorHex: "#D97706",
          name: "Función de activación no lineal",
          meaning:
            "Introduce curvas o quiebres (ReLU, tanh, sigmoide). Sin ella, cualquier red profunda equivale a un único modelo lineal.",
        },
        {
          symbolLatex: "W",
          colorHex: "#2563EB",
          name: "Matriz de pesos",
          meaning:
            "Conecta cada entrada con cada neurona de la capa; controla la orientación e intensidad de cada frontera interna.",
        },
        {
          symbolLatex: "x,\\; b",
          colorHex: "#111827",
          name: "Entradas y sesgo",
          meaning:
            "x son las características (o salidas previas) y b desplaza el umbral de encendido de cada neurona.",
        },
      ],
      note: "Los pesos W y sesgos b se ajustan iterando épocas sobre lotes (mini-batches): forward pass → pérdida → backpropagation (regla de la cadena) → actualización con optimizador.",
    },
    diagramId: "mlp",
    diagramCaption:
      "Red 2 → 2 (ReLU) → 1 que resuelve XOR de forma exacta: h₁ suma las entradas, h₂ aísla el caso (1,1) y la salida resta 2·h₂ para recuperar [0, 1, 1, 0].",
    pitfalls: [
      {
        mistake:
          "Añadir muchas capas ocultas usando activación lineal.",
        reality:
          "La composición de transformaciones lineales siempre sigue siendo lineal. Necesitas ReLU, tanh o sigmoide para ganar capacidad no lineal.",
      },
      {
        mistake:
          "Construir una red gigante para un dataset pequeño y tabular.",
        reality:
          "Un MLP con miles de pesos memoriza rápidamente muestras pequeñas. Con datos tabulares moderados, Random Forest o Gradient Boosting suelen superar al MLP con menos ajuste.",
      },
      {
        mistake:
          "Entrenar redes profundas sin escalar las entradas o sin vigilar el desvanecimiento del gradiente.",
        reality:
          "Entradas con escalas dispares desestabilizan los gradientes, y activaciones saturadas (sigmoide/tanh en redes muy profundas) pueden hacer que las primeras capas dejen de aprender.",
      },
    ],
    whenNotToUse: [
      "Datasets tabulares pequeños o medianos donde necesitas interpretabilidad rápida o máximo rendimiento directo (prueba regresión logística, Random Forest o XGBoost).",
      "Imágenes, audio o texto largo en producción: aunque un MLP funciona en teoría, las arquitecturas especializadas (CNN, Transformers) aprovechan mucho mejor la estructura espacial o secuencial.",
    ],
    tryInLab:
      "Cierra esta guía y ejecuta los tres retos del laboratorio: primero «Sin capas ocultas en XOR» para confirmar el límite lineal, luego «Resuelve XOR con 4 neuronas» y finalmente «Doble espiral con red profunda» ajustando capas y neuronas.",
    relatedConceptIds: [
      "sigmoide-softmax",
      "regla-cadena",
      "gradiente",
      "epoca-batch",
      "vanishing-gradient",
    ],
  },
];
