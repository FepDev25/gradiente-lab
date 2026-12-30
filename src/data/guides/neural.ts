import type { GuideDefinition } from "./types";

export const NEURAL_GUIDES: GuideDefinition[] = [
  {
    slug: "perceptron",
    readingMinutes: 5,
    subtitle:
      "La primera neurona artificial (1958): suma ponderada con sesgo, función escalón y regla de corrección por error.",
    problemStory: [
      "El perceptrón clásico es el átomo histórico del Deep Learning. Funciona como un juez muy sencillo: toma varias pistas numéricas x₁, x₂, …, multiplica cada una por su peso de importancia w, suma un sesgo b y emite una decisión binaria (1 si el total ≥ 0, 0 en caso contrario).",
      "Geométricamente traza una línea recta en el plano. Cuando acierta en un ejemplo no toca nada; cuando se equivoca, empuja ligeramente los pesos y el sesgo en la dirección del punto mal clasificado para girar y desplazar la recta.",
      "Si las dos clases se pueden separar con una recta (como las compuertas lógicas AND u OR), un teorema garantiza que el perceptrón encontrará una solución en un número finito de pasos. Si no (como XOR), chocará contra un muro imposible para una sola neurona.",
    ],
    stepByStep: {
      intro:
        "Entrenemos un perceptrón desde w = (0, 0), b = 0 con tasa η = 0,5 sobre la compuerta lógica AND: solo (1, 1) debe devolver 1.",
      datasetSummary:
        "AND: (0,0)→0 · (1,0)→0 · (0,1)→0 · (1,1)→1 · Inicio w=(0,0), b=0, η=0,5",
      steps: [
        {
          title: "Primer error en (0, 0): predice 1 pero debía ser 0",
          latex:
            "z = 0 \\ge 0 \\Rightarrow \\hat{y}=1,\\; e = 0 - 1 = \\textcolor{#DC2626}{-1} \\;\\Rightarrow\\; b \\leftarrow 0 + 0{,}5(-1) = \\textcolor{#D97706}{-0{,}5}",
          detail:
            "Como x = (0, 0), los pesos w no cambian, pero el sesgo baja a −0,5 para mover la frontera lejos del origen.",
        },
        {
          title: "Segundo error en (1, 1): predice 0 pero debía ser 1",
          latex:
            "z = -0{,}5 < 0 \\Rightarrow \\hat{y}=0,\\; e = \\textcolor{#059669}{+1} \\;\\Rightarrow\\; w \\leftarrow (0{,}5,\\; 0{,}5),\\; b \\leftarrow 0",
          detail:
            "Al sumar η·(+1)·(1,1) ambos pesos suben a 0,5 y el sesgo vuelve a 0, inclinando la recta hacia la esquina positiva.",
        },
        {
          title: "Solución convergente: w = (1, 1), b = −1,5",
          latex:
            "z = [\\textcolor{#2563EB}{-1{,}5},\\; \\textcolor{#2563EB}{-0{,}5},\\; \\textcolor{#2563EB}{-0{,}5},\\; \\textcolor{#059669}{+0{,}5}] \\;\\Rightarrow\\; [0,\\; 0,\\; 0,\\; 1]",
          detail:
            "Tras pocas pasadas la frontera x₁ + x₂ − 1,5 = 0 deja únicamente a (1, 1) en el lado positivo y acierta el 100% de AND. En XOR, en cambio, ninguna recta puede lograrlo.",
        },
      ],
      conclusion:
        "El perceptrón aprende de forma exacta cualquier patrón linealmente separable. Superar el muro histórico de XOR requirió apilar varias capas con activaciones no lineales (MLP).",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{\\hat{y}} = \\mathbf{1}\\!\\left[\\textcolor{#2563EB}{w}\\cdot x + \\textcolor{#D97706}{b} \\ge 0\\right], \\qquad \\textcolor{#2563EB}{w} \\leftarrow w + \\eta\\,(\\textcolor{#DC2626}{y - \\hat{y}})\\,x",
      parts: [
        {
          symbolLatex: "\\hat{y}",
          colorHex: "#059669",
          name: "Salida escalón",
          meaning:
            "Devuelve 1 si la puntuación lineal alcanza o supera 0; de lo contrario devuelve 0.",
        },
        {
          symbolLatex: "w",
          colorHex: "#2563EB",
          name: "Vector de pesos",
          meaning:
            "Controla la inclinación de la línea separadora y cuánta importancia tiene cada entrada.",
        },
        {
          symbolLatex: "b",
          colorHex: "#D97706",
          name: "Sesgo (bias)",
          meaning:
            "Desplaza la frontera de decisión sin cambiar su ángulo (misma lógica que el intercepto).",
        },
        {
          symbolLatex: "y - \\hat{y}",
          colorHex: "#DC2626",
          name: "Error discreto",
          meaning:
            "Vale 0 si acierta (no actualiza), +1 si faltó activar la neurona o −1 si se activó por error.",
        },
      ],
      note: "La función escalón tiene derivada 0 en casi todo lugar, por lo que no permite usar backpropagation en redes multicapa; de ahí nació el uso de Sigmoid, Tanh, ReLU y GELU.",
    },
    diagramId: "perceptron",
    diagramCaption:
      "La recta x₁ + x₂ = 1,5 separa limpiamente AND (izquierda). En XOR (derecha), las esquinas positivas están opuestas y ninguna recta única puede dividirlas.",
    pitfalls: [
      {
        mistake:
          "Dejar entrenando la regla clásica del perceptrón en datos no separables sin límite de épocas.",
        reality:
          "Como siempre quedará al menos un punto mal clasificado, la recta oscilará indefinidamente sin converger jamás.",
      },
      {
        mistake:
          "Confundir la salida dura (0 o 1) con una probabilidad calibrada.",
        reality:
          "El perceptrón no estima confianza; para probabilidades usa regresión logística (sigmoide + entropía cruzada).",
      },
    ],
    whenNotToUse: [
      "Cualquier problema con fronteras curvas o patrones de interacción como XOR (usa MLP, SVM con RBF o árboles).",
      "Si necesitas probabilidades continuas entre 0 y 1 (usa regresión logística).",
    ],
    tryInLab:
      "Cierra la guía y ajusta manualmente los controles Peso w₁, Peso w₂ y Sesgo (b). Prueba los tres retos: «Separar AND en pocos pasos», «Desplazar la frontera con b» y «El muro histórico de XOR».",
    relatedConceptIds: [
      "producto-punto",
      "frontera-decision",
      "learning-rate",
      "parametro-hiperparametro",
    ],
  },
  {
    slug: "funciones-activacion",
    readingMinutes: 6,
    subtitle:
      "El ingrediente no lineal que hace poderosas a las redes neuronales: por qué Sigmoid satura, cómo ReLU evita el desvanecimiento y qué aporta GELU.",
    problemStory: [
      "Cada capa neuronal calcula primero una suma ponderada z = Wx + b. Si no aplicaras una función de activación no lineal después, apilar diez o cien capas seguiría equivaliendo matemáticamente a una sola matriz lineal.",
      "Durante años se usó la sigmoide (Sigmoid) porque comprime todo entre 0 y 1. El problema surge en redes profundas: en sus extremos planos la pendiente casi desaparece y, al propagar el gradiente hacia atrás por varias capas, se multiplica repetidamente por números pequeños hasta desvanecerse (vanishing gradient).",
      "ReLU cambió la historia devolviendo simplemente max(0, z): en la zona positiva su pendiente es exactamente 1, permitiendo entrenar redes muy profundas. Variantes suaves modernas como GELU (estándar en Transformers) mantienen una transición continua cerca de cero.",
    ],
    stepByStep: {
      intro:
        "Comparemos los valores y derivadas de Sigmoid y ReLU en dos puntos concretos (z = +4 y z = −2) y el efecto de multiplicar derivadas a lo largo de 8 capas.",
      datasetSummary:
        "Puntos de prueba: z = +4 (zona saturada) · z = −2 (zona negativa) · Profundidad = 8 capas",
      steps: [
        {
          title: "Evalúa la saturación de Sigmoid en z = +4 y su pico en 8 capas",
          latex:
            "\\sigma(4) \\approx 0{,}982,\\; \\textcolor{#DC2626}{\\sigma'(4) \\approx 0{,}018} \\qquad \\text{Máximo en } 8\\text{ capas: } 0{,}25^8 \\approx \\textcolor{#DC2626}{0{,}000015}",
          detail:
            "Incluso en su punto más empinado (z = 0, derivada 0,25), tras 8 capas el gradiente queda multiplicado por 0,000015: las primeras capas prácticamente dejan de aprender.",
        },
        {
          title: "Evalúa ReLU en z = +4",
          latex:
            "\\text{ReLU}(4) = 4, \\qquad \\textcolor{#2563EB}{\\text{ReLU}'(4) = 1{,}0} \\;\\Rightarrow\\; 1^8 = \\textcolor{#059669}{1{,}0}",
          detail:
            "Mientras la neurona permanezca activa (z > 0), la pendiente es exactamente 1 y el gradiente cruza intacto cualquier número de capas.",
        },
        {
          title: "Evalúa el riesgo de «neurona muerta» en z = −2",
          latex:
            "\\text{ReLU}(-2) = 0,\\; \\textcolor{#D97706}{\\text{ReLU}'(-2) = 0} \\qquad \\text{vs} \\qquad \\text{GELU}: \\text{curva suave}",
          detail:
            "Si un peso grande empuja una neurona ReLU siempre por debajo de 0, su gradiente se vuelve 0 y deja de recuperarse. Leaky ReLU y GELU conservan una pequeña pendiente cerca de cero.",
        },
      ],
      conclusion:
        "En capas ocultas modernas se usan ReLU, Leaky ReLU o GELU para mantener vivo el gradiente; Sigmoid y Softmax se reservan casi siempre para la capa final de salida.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#2563EB}{\\text{ReLU}(z)} = \\max(0,\\, z) \\qquad \\textcolor{#DC2626}{\\sigma(z)} = \\frac{1}{1 + e^{-z}}",
      parts: [
        {
          symbolLatex: "\\text{ReLU}(z)",
          colorHex: "#2563EB",
          name: "Rectified Linear Unit",
          meaning:
            "Rápida de calcular, no satura en z > 0 (derivada = 1), pero anula el gradiente en z < 0.",
        },
        {
          symbolLatex: "\\sigma(z)",
          colorHex: "#DC2626",
          name: "Sigmoide",
          meaning:
            "Ideal para probabilidades binarias en la salida final; peligrosa en capas ocultas profundas por saturación.",
        },
        {
          symbolLatex: "\\text{GELU}(z)",
          colorHex: "#059669",
          name: "Gaussian Error Linear Unit",
          meaning:
            "Suaviza la esquina en z = 0 ponderando z por la probabilidad acumulada gaussiana; estándar en Transformers.",
        },
      ],
      note: "Para clasificación multiclase en la salida final se emplea Softmax, que convierte un vector de puntuaciones en probabilidades que suman exactamente 1.",
    },
    diagramId: "funciones-activacion",
    diagramCaption:
      "Izquierda: comparación entre Sigmoid, ReLU y GELU. Derecha: la derivada máxima de Sigmoid (0,25) se desploma tras 8 capas mientras ReLU conserva el gradiente en 1,0.",
    pitfalls: [
      {
        mistake:
          "Usar Sigmoid en todas las capas ocultas de una red profunda.",
        reality:
          "Causa desvanecimiento del gradiente (vanishing gradient) y frena el aprendizaje de las capas iniciales.",
      },
      {
        mistake:
          "Confundir la activación de las capas ocultas con la activación de salida.",
        reality:
          "Las capas ocultas buscan buenas representaciones (ReLU/GELU); la salida se adapta a la tarea (Lineal para regresión, Sigmoid para binario, Softmax para multiclase).",
      },
    ],
    whenNotToUse: [
      "Evita Sigmoid/Tanh en capas ocultas muy profundas salvo en arquitecturas con compuertas diseñadas para ello (LSTM/GRU).",
      "Si muchas neuronas ReLU se quedan clavadas en 0 con tasas altas, cambia a Leaky ReLU, ELU o GELU y reduce la tasa de aprendizaje.",
    ],
    tryInLab:
      "Regresa al laboratorio y mueve los controles de z y número de capas. Ejecuta los tres retos: «Saturación en Sigmoid», «Neurona muerta en ReLU» y «Suavidad moderna (GELU)».",
    relatedConceptIds: [
      "sigmoide-softmax",
      "vanishing-gradient",
      "derivada-pendiente",
      "gradiente",
    ],
  },
  {
    slug: "backpropagation",
    readingMinutes: 6,
    subtitle:
      "Cómo aplica la regla de la cadena hacia atrás para calcular en una sola pasada cuánto debe cambiar cada peso de la red.",
    problemStory: [
      "En una red neuronal moderna hay millones —o miles de millones— de pesos. Probar a mover cada peso uno por uno para ver si baja el error tardaría siglos.",
      "Backpropagation (retropropagación) resuelve ese problema de eficiencia aplicando sistemáticamente la regla de la cadena del cálculo desde la pérdida final hacia la entrada. En una única pasada hacia adelante (forward) guarda los valores intermedios, y en una única pasada hacia atrás (backward) reparte la culpa exacta del error a cada peso.",
      "Acompañada de técnicas de regularización como Dropout (apagar neuronas al azar durante entrenamiento, bloqueando su gradiente) y L2 / weight decay (frenar pesos grandes), permite entrenar redes profundas de manera estable.",
    ],
    stepByStep: {
      intro:
        "Recorramos una pasada completa (Forward → Backward → Update) en una mini-red lineal x → w₁ → h → w₂ → ŷ con pérdida L = ½(ŷ − y)².",
      datasetSummary:
        "x = 2 · y = 10 · w₁ = 1,5 · w₂ = 2,0 · Tasa η = 0,02",
      steps: [
        {
          title: "Pasada hacia adelante (Forward): calcula la salida y la pérdida",
          latex:
            "h = 1{,}5(2) = \\textcolor{#2563EB}{3{,}0} \\;\\to\\; \\hat{y} = 2{,}0(3{,}0) = \\textcolor{#2563EB}{6{,}0} \\;\\to\\; L = \\tfrac{1}{2}(6-10)^2 = \\textcolor{#DC2626}{8{,}0}",
          detail:
            "La red predice 6,0 cuando la respuesta correcta es 10, generando una pérdida inicial de 8,0.",
        },
        {
          title: "Pasada hacia atrás (Backward): propaga derivadas con regla de la cadena",
          latex:
            "\\frac{\\partial L}{\\partial \\hat{y}} = -4, \\quad \\frac{\\partial L}{\\partial w_2} = (-4)(3) = \\textcolor{#DC2626}{-12}, \\quad \\frac{\\partial L}{\\partial h} = (-4)(2) = -8, \\quad \\frac{\\partial L}{\\partial w_1} = (-8)(2) = \\textcolor{#DC2626}{-16}",
          detail:
            "Cada nodo multiplica el gradiente que le llega desde la derecha por su derivada local. En un solo viaje hacia atrás obtenemos las derivadas de todos los pesos.",
        },
        {
          title: "Actualiza ambos pesos y comprueba la caída de pérdida",
          latex:
            "w_2 \\leftarrow 2{,}0 - 0{,}02(-12) = \\textcolor{#059669}{2{,}24}, \\quad w_1 \\leftarrow 1{,}5 - 0{,}02(-16) = \\textcolor{#059669}{1{,}82} \\;\\Rightarrow\\; \\hat{y}_{\\text{nuevo}} = \\textcolor{#059669}{8{,}15}\\;(L=1{,}70)",
          detail:
            "Con una sola iteración de backpropagation, la predicción salta de 6,0 a 8,15 y el error se desploma de 8,0 a 1,70.",
        },
      ],
      conclusion:
        "Backpropagation no es un optimizador sino el algoritmo exacto que calcula todos los gradientes a la vez; luego SGD, Momentum o Adam usan esos gradientes para actualizar los pesos.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#DC2626}{\\frac{\\partial L}{\\partial w_1}} = \\frac{\\partial L}{\\partial \\hat{y}} \\cdot \\textcolor{#D97706}{\\frac{\\partial \\hat{y}}{\\partial h}} \\cdot \\textcolor{#2563EB}{\\frac{\\partial h}{\\partial w_1}}",
      parts: [
        {
          symbolLatex: "\\partial L / \\partial w_1",
          colorHex: "#DC2626",
          name: "Gradiente del peso temprano",
          meaning:
            "Cuánto cambia el error final si aumentamos un poco w₁. Se obtiene multiplicando las pendientes locales del camino.",
        },
        {
          symbolLatex: "\\partial \\hat{y} / \\partial h",
          colorHex: "#D97706",
          name: "Derivada intermedia",
          meaning:
            "Cómo transmite la segunda capa el error hacia la primera; si pasa por Dropout apagado vale 0 y corta el flujo.",
        },
        {
          symbolLatex: "\\partial h / \\partial w_1",
          colorHex: "#2563EB",
          name: "Derivada local de la entrada",
          meaning:
            "En una suma ponderada equivale simplemente al valor de la entrada x que entró por esa conexión.",
        },
      ],
      note: "Añadir regularización L2 suma λ·w al gradiente de cada peso, empujándolos suavemente hacia cero (weight decay) para controlar el sobreajuste.",
    },
    diagramId: "backpropagation",
    diagramCaption:
      "Arriba (azul): Forward pass de x = 2 hasta L = 8,0. Abajo (rojo): Backward pass multiplicando derivadas locales para obtener ∂L/∂w₂ = −12 y ∂L/∂w₁ = −16.",
    pitfalls: [
      {
        mistake:
          "Inicializar todos los pesos de una red neuronal exactamente en 0.",
        reality:
          "Si todos valen 0, todas las neuronas de una capa reciben exactamente el mismo gradiente y permanecen idénticas para siempre (simetría).",
      },
      {
        mistake:
          "Dejar Dropout encendido durante la evaluación o predicción en producción.",
        reality:
          "Dropout solo se usa en entrenamiento para evitar co-adaptaciones; al predecir deben participar todas las neuronas escaladas adecuadamente.",
      },
    ],
    whenNotToUse: [
      "Cuando una operación no es diferenciable (como saltos discretos o muestreos duros sin trucos de reparametrización).",
      "Para modelos clásicos con solución cerrada o basados en árboles (OLS, Random Forest, XGBoost).",
    ],
    tryInLab:
      "Vuelve al laboratorio y prueba los tres retos: «Sigue la regla de la cadena», «Dropout bloquea el gradiente» y «Freno de pesos con L2» ajustando x₁, x₂, la tasa η y la regularización L2.",
    relatedConceptIds: [
      "regla-cadena",
      "gradiente",
      "vanishing-gradient",
      "regularizacion",
      "epoca-batch",
    ],
  },
];
