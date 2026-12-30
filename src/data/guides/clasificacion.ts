import type { GuideDefinition } from "./types";

export const CLASIFICACION_GUIDES: GuideDefinition[] = [
  {
    slug: "regresion-logistica",
    readingMinutes: 6,
    subtitle:
      "Cómo transformar una puntuación lineal ilimitada en una probabilidad calibrada entre 0% y 100% para clasificar en dos clases.",
    problemStory: [
      "A pesar de su nombre, la regresión logística no predice cantidades continuas: es un clasificador. Si intentaras usar una recta normal para distinguir si un correo es spam (1) o legítimo (0), la recta se saldría fácilmente del rango válido y predeciría absurdos como −0,4 o +1,8.",
      "La solución es elegante: primero se calcula una puntuación lineal z = w·x + b que puede valer cualquier número real, y luego se pasa por la función sigmoide. La sigmoide tiene forma de «S» suave y comprime cualquier z dentro del intervalo (0, 1).",
      "Ese resultado se interpreta directamente como probabilidad de pertenecer a la clase positiva. Finalmente, un umbral de decisión τ (por defecto 0,5) convierte la probabilidad en una etiqueta concreta.",
    ],
    stepByStep: {
      intro:
        "Supongamos un filtro de spam sencillo entrenado con una sola variable: x = número de enlaces sospechosos en el correo, con z = 1,5x − 3.",
      datasetSummary:
        "Modelo z = 1,5x − 3 · Umbral τ = 0,5 · Correos: A (x=0), B (x=2), C (x=4)",
      steps: [
        {
          title: "Evalúa un correo limpio (x = 0 enlaces sospechosos)",
          latex:
            "\\textcolor{#2563EB}{z_A} = 1{,}5(0) - 3 = -3 \\;\\Rightarrow\\; \\textcolor{#059669}{\\hat{p}_A} = \\frac{1}{1 + e^{3}} \\approx \\textcolor{#059669}{0{,}047}\\;(4{,}7\\%)",
          detail:
            "Un valor muy negativo en z se aplasta cerca de 0. Con apenas 4,7% de probabilidad de spam, se clasifica como legítimo.",
        },
        {
          title: "Evalúa un correo en la frontera exacta (x = 2)",
          latex:
            "\\textcolor{#2563EB}{z_B} = 1{,}5(2) - 3 = 0 \\;\\Rightarrow\\; \\textcolor{#D97706}{\\hat{p}_B} = \\frac{1}{1 + e^{0}} = \\textcolor{#D97706}{0{,}500}\\;(50\\%)",
          detail:
            "Siempre que z = 0, la sigmoide vale exactamente 0,5. Esa ecuación w·x + b = 0 define geométricamente la frontera de decisión.",
        },
        {
          title: "Evalúa un correo muy sospechoso (x = 4)",
          latex:
            "\\textcolor{#2563EB}{z_C} = 1{,}5(4) - 3 = +3 \\;\\Rightarrow\\; \\textcolor{#DC2626}{\\hat{p}_C} = \\frac{1}{1 + e^{-3}} \\approx \\textcolor{#DC2626}{0{,}953}\\;(95{,}3\\%)",
          detail:
            "Un puntaje positivo alto se acerca asintóticamente a 1 sin superarlo nunca. Supera ampliamente el umbral τ = 0,5 y se marca como spam.",
        },
        {
          title: "Comprueba cómo la entropía cruzada castiga el error",
          latex:
            "\\text{Si } y_C=1: -\\ln(0{,}953) \\approx \\textcolor{#059669}{0{,}049} \\qquad \\text{Si } y_C=0: -\\ln(0{,}047) \\approx \\textcolor{#DC2626}{3{,}05}",
          detail:
            "Cuando acierta con alta confianza casi no hay pérdida (0,049), pero equivocarse con 95,3% de seguridad recibe un castigo logarítmico severo (3,05).",
        },
      ],
      conclusion:
        "La combinación de puntuación lineal + sigmoide + entropía cruzada produce probabilidades bien comportadas y una frontera de decisión limpia y fácil de interpretar.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{\\hat{p}} = \\sigma(\\textcolor{#2563EB}{z}) = \\frac{1}{1 + e^{-(\\textcolor{#111827}{w\\cdot x + b})}}",
      parts: [
        {
          symbolLatex: "\\hat{p}",
          colorHex: "#059669",
          name: "Probabilidad predicha",
          meaning:
            "Valor entre 0 y 1 que expresa qué tan probable estima el modelo que el ejemplo pertenezca a la clase positiva.",
        },
        {
          symbolLatex: "z",
          colorHex: "#2563EB",
          name: "Logit (puntuación lineal)",
          meaning:
            "Combinación ponderada w·x + b sin límite; z = 0 corresponde justo a una probabilidad de 50%.",
        },
        {
          symbolLatex: "w\\cdot x + b",
          colorHex: "#111827",
          name: "Pesos y sesgo",
          meaning:
            "Parámetros aprendidos durante el entrenamiento que orientan y desplazan la frontera de decisión.",
        },
        {
          symbolLatex: "\\sigma(\\cdot)",
          colorHex: "#D97706",
          name: "Función sigmoide",
          meaning:
            "Curva en forma de S que mapea (−∞, +∞) dentro de (0, 1), permitiendo interpretar la salida como probabilidad.",
        },
      ],
      note: "Con un umbral τ distinto de 0,5 (por ejemplo τ = 0,8), solo se predicen positivos los casos con p̂ ≥ τ, elevando la Precisión a costa de bajar el Recall.",
    },
    diagramId: "regresion-logistica",
    diagramCaption:
      "La función sigmoide mapea cualquier puntuación z a una probabilidad entre 0 y 1. En z = 0 la probabilidad es exactamente 0,5, que marca la frontera de decisión por defecto.",
    pitfalls: [
      {
        mistake:
          "Confundirla con regresión lineal por llevar la palabra «regresión» en el nombre.",
        reality:
          "Su salida es una probabilidad de clase, no un precio ni una temperatura. Se usa para problemas de clasificación.",
      },
      {
        mistake:
          "Esperar que separe patrones en forma de círculos o XOR usando solo x₁ y x₂.",
        reality:
          "Por sí sola solo dibuja una frontera recta (un hiperplano). Para capturar curvas necesitas añadir características polinómicas (x₁², x₂², x₁x₂) o usar un modelo no lineal.",
      },
      {
        mistake:
          "Dejar el umbral τ siempre en 0,5 aunque un falso negativo cueste 10 veces más que una falsa alarma.",
        reality:
          "El entrenamiento estima probabilidades; elegir el umbral τ óptimo es una decisión posterior basada en tus métricas objetivo.",
      },
    ],
    whenNotToUse: [
      "Cuando la frontera real entre clases es muy compleja o discontinua y no quieres diseñar manualmente términos polinómicos (considera SVM con kernel, Random Forest o MLP).",
      "Si el objetivo es predecir un valor continuo sin cota (usa regresión lineal, Ridge/Lasso o árboles de regresión).",
    ],
    tryInLab:
      "Regresa al laboratorio, selecciona el dataset «Círculos» y comprueba cómo falla la frontera recta. Activa los términos cuadráticos para ver cómo la frontera se dobla en una elipse y prueba mover el umbral τ a 0,80.",
    relatedConceptIds: [
      "sigmoide-softmax",
      "frontera-decision",
      "entropia-cruzada",
      "regularizacion",
    ],
  },
  {
    slug: "knn",
    readingMinutes: 5,
    subtitle:
      "Clasificación basada en cercanía pura: sin ecuaciones globales, cada nuevo punto toma la clase más votada entre sus K vecinos.",
    problemStory: [
      "K-Nearest Neighbors (KNN) aplica el sentido común más directo posible: si quieres saber cómo se comporta un elemento nuevo, busca los K ejemplos más parecidos que ya conoces y pregúntales cuál es su etiqueta.",
      "A diferencia de la regresión logística o las redes neuronales, KNN casi no «entrena» nada: simplemente almacena los datos de entrenamiento en el espacio de características. Todo el trabajo ocurre al predecir un punto nuevo.",
      "El hiperparámetro K controla la suavidad de la frontera: con K = 1 el modelo obedece al vecino más cercano (sensible al ruido); con un K grande promedia un vecindario amplio (fronteras más lisas, pero puede borrar detalles locales).",
    ],
    stepByStep: {
      intro:
        "Clasifiquemos el nuevo punto consulta q = (2, 2) usando K = 3 vecinos y distancia euclidiana L₂ sobre 4 ejemplos etiquetados.",
      datasetSummary:
        "A₁=(1,2) Azul · A₂=(2,3) Azul · B₁=(3,1) Ámbar · B₂=(5,4) Ámbar · Consulta q=(2,2)",
      steps: [
        {
          title: "Calcula la distancia euclidiana desde q a cada punto",
          latex:
            "\\textcolor{#2563EB}{d(q,A_1)}=1{,}00, \\quad \\textcolor{#2563EB}{d(q,A_2)}=1{,}00, \\quad \\textcolor{#D97706}{d(q,B_1)}=\\sqrt{2}\\approx 1{,}41, \\quad d(q,B_2)=\\sqrt{13}\\approx 3{,}61",
          detail:
            "Para B₁ la diferencia es (3−2, 1−2) = (1, −1), cuya distancia es √(1² + (−1)²) = √2 ≈ 1,41. Para B₂ es (3, 2) → √(9 + 4) = √13 ≈ 3,61.",
        },
        {
          title: "Ordena de menor a mayor y elige los K = 3 más cercanos",
          latex:
            "\\text{Top 3: } \\{\\textcolor{#2563EB}{A_1\\;(1{,}00)},\\; \\textcolor{#2563EB}{A_2\\;(1{,}00)},\\; \\textcolor{#D97706}{B_1\\;(1{,}41)}\\} \\qquad \\text{Fuera: } B_2\\;(3{,}61)",
          detail:
            "Geométricamente esto equivale a inflar un círculo centrado en q hasta encerrar exactamente 3 puntos de entrenamiento.",
        },
        {
          title: "Cuenta los votos y asigna la clase mayoritaria",
          latex:
            "\\text{Azul: } \\textcolor{#2563EB}{2\\text{ votos}\\;(66{,}7\\%)} \\quad \\text{vs} \\quad \\text{Ámbar: } \\textcolor{#D97706}{1\\text{ voto}\\;(33{,}3\\%)} \\;\\Rightarrow\\; \\hat{y}(q) = \\textcolor{#2563EB}{\\text{Azul}}",
          detail:
            "Se recomienda usar un K impar en problemas binarios para evitar empates exactos cuando votan las dos clases.",
        },
      ],
      conclusion:
        "KNN crea fronteras no lineales de forma automática sin asumir una ecuación previa, pero depende por completo de cómo se midan las distancias y de la escala de las variables.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{d_2(x, q)} = \\sqrt{\\sum_{j=1}^{\\textcolor{#111827}{d}} \\left(\\textcolor{#2563EB}{x_j} - \\textcolor{#D97706}{q_j}\\right)^2}",
      parts: [
        {
          symbolLatex: "d_2(x, q)",
          colorHex: "#059669",
          name: "Distancia euclidiana (L₂)",
          meaning:
            "Longitud en línea recta entre el ejemplo guardado x y la consulta q en el espacio de features.",
        },
        {
          symbolLatex: "x_j",
          colorHex: "#2563EB",
          name: "Coordenada del dato guardado",
          meaning:
            "Valor de la característica j para un ejemplo del conjunto de entrenamiento.",
        },
        {
          symbolLatex: "q_j",
          colorHex: "#D97706",
          name: "Coordenada de la consulta",
          meaning:
            "Valor de esa misma característica j en el punto nuevo que se quiere clasificar.",
        },
        {
          symbolLatex: "d",
          colorHex: "#111827",
          name: "Número de características",
          meaning:
            "Dimensionalidad del espacio. A mayor d, las distancias entre puntos tienden a parecerse cada vez más.",
        },
      ],
      note: "Puedes sustituir L₂ por distancia Manhattan (L₁ = Σ|x_j − q_j|), que mide recorridos en cuadrícula, o ponderar cada voto por 1/d para dar más peso a los vecinos inmediatos.",
    },
    diagramId: "knn",
    diagramCaption:
      "Con K = 3, el círculo centrado en la consulta q encierra dos vecinos azules (A₁, A₂) y uno ámbar (B₁), dejando fuera a B₂. Por votación mayoritaria, q se clasifica como Azul.",
    pitfalls: [
      {
        mistake:
          "Ejecutar KNN sobre columnas con escalas distintas sin estandarizar antes.",
        reality:
          "La columna con números más grandes monopoliza el cálculo de distancia y convierte a las demás variables en invisibles.",
      },
      {
        mistake:
          "Dejar K = 1 porque da 100% de acierto en entrenamiento.",
        reality:
          "Con K = 1 cada punto es su propio vecino más cercano: el error de entrenamiento siempre es 0, pero se crean islas de sobreajuste alrededor de cualquier dato ruidoso.",
      },
      {
        mistake:
          "Aplicarlo en datasets con cientos de columnas sin reducir dimensiones.",
        reality:
          "Por la maldición de la dimensionalidad, en espacios muy grandes casi todos los puntos quedan igual de lejos entre sí y el concepto de «vecino cercano» pierde sentido.",
      },
    ],
    whenNotToUse: [
      "Datasets muy grandes en producción si necesitas predicciones en milisegundos (sin índices espaciales, cada consulta compara contra todas las filas guardadas).",
      "Problemas con muchas características irrelevantes o alta dimensionalidad sin selección/reducción previa (PCA).",
      "Cuando necesitas un modelo interpretable que explique pesos o reglas explícitas.",
    ],
    tryInLab:
      "Cierra la guía y prueba el reto «Provoca overfitting con K = 1» para observar las islas aisladas. Después sube a K = 21 para ver cómo se suaviza la frontera en exceso y alterna entre distancia Manhattan y Euclidiana.",
    relatedConceptIds: [
      "distancia-euclidiana",
      "distancia-manhattan",
      "normalizacion",
      "maldicion-dimensionalidad",
      "frontera-decision",
    ],
  },
  {
    slug: "arboles-decision",
    readingMinutes: 6,
    subtitle:
      "Cómo encadenar preguntas de «sí o no» para partir el plano en rectángulos cada vez más puros e interpretables.",
    problemStory: [
      "Un árbol de decisión clasifica datos de una forma muy parecida a como lo hace un protocolo médico o un analista de crédito: hace una pregunta simple («¿edad ≤ 35?»), sigue la rama correspondiente y repite con otra pregunta hasta llegar a una conclusión.",
      "Geométricamente, cada pregunta traza una línea vertical u horizontal paralela a uno de los ejes. Al encadenar varias preguntas, el plano queda dividido en cajas rectangulares cada vez más pequeñas.",
      "En cada nodo, el algoritmo prueba todos los cortes posibles y elige aquel que deja a los grupos resultantes lo más «puros» posible (es decir, casi todos los puntos de la misma clase), midiendo esa mezcla con impureza de Gini o entropía.",
    ],
    stepByStep: {
      intro:
        "Veamos cómo un árbol de 2 niveles separa 6 solicitudes (3 Azul y 3 Ámbar) maximizando la reducción de impureza de Gini.",
      datasetSummary:
        "Raíz: 6 casos (3 Azul, 3 Ámbar) → Gini = 1 − (0,5² + 0,5²) = 0,50",
      steps: [
        {
          title: "Nivel 1: evalúa el corte x₁ ≤ 35",
          latex:
            "\\text{Izq (}2\\text{ Ámbar, }0\\text{ Azul): } \\textcolor{#059669}{G_{\\text{izq}}=0} \\qquad \\text{Der (}3\\text{ Azul, }1\\text{ Ámbar): } \\textcolor{#D97706}{G_{\\text{der}}=1-(0{,}75^2+0{,}25^2)=0{,}375}",
          detail:
            "La rama izquierda ya quedó completamente pura (Gini = 0): se convierte en hoja Ámbar y no necesita más preguntas.",
        },
        {
          title: "Calcula la impureza ponderada y ganancia de Gini",
          latex:
            "G_{\\text{split}} = \\frac{2}{6}(0) + \\frac{4}{6}(0{,}375) = 0{,}25 \\;\\Rightarrow\\; \\Delta G = 0{,}50 - 0{,}25 = \\textcolor{#059669}{0{,}25}",
          detail:
            "Este corte reduce la impureza a la mitad respecto a la raíz. El árbol elige siempre la variable y umbral que maximicen ΔG.",
        },
        {
          title: "Nivel 2: divide la rama derecha con x₂ ≤ 4",
          latex:
            "\\text{Arriba (}1\\text{ Ámbar): } \\textcolor{#059669}{G=0} \\qquad \\text{Abajo (}3\\text{ Azul): } \\textcolor{#059669}{G=0}",
          detail:
            "Con solo una pregunta adicional en el subespacio x₁ > 35, se aísla el último caso Ámbar de los 3 Azules y todo el árbol queda perfectamente puro.",
        },
      ],
      conclusion:
        "No necesitas escalar las variables para entrenar un árbol y cualquiera puede leer sus reglas en español llano. El reto principal es decidir cuándo dejar de crecer para no memorizar el ruido.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#D97706}{G(S)} = 1 - \\sum_{k=1}^{\\textcolor{#111827}{C}} \\textcolor{#2563EB}{p_k}^2",
      parts: [
        {
          symbolLatex: "G(S)",
          colorHex: "#D97706",
          name: "Impureza de Gini",
          meaning:
            "Vale 0 cuando el nodo es 100% puro (una sola clase) y alcanza su máximo cuando las clases están repartidas por igual (0,5 en binario).",
        },
        {
          symbolLatex: "p_k",
          colorHex: "#2563EB",
          name: "Proporción de la clase k",
          meaning:
            "Fracción de ejemplos dentro del nodo S que pertenecen a la clase k.",
        },
        {
          symbolLatex: "C",
          colorHex: "#111827",
          name: "Número de clases",
          meaning:
            "Total de categorías posibles en el problema (por ejemplo, C = 2 en clasificación binaria).",
        },
      ],
      note: "Una alternativa equivalente es la entropía H(S) = −Σ p_k log₂(p_k), que suele producir árboles muy parecidos. En ambos casos, limitar profundidad máxima o muestras mínimas por hoja evita el sobreajuste.",
    },
    diagramId: "arboles-decision",
    diagramCaption:
      "Cada nodo del árbol (derecha) corresponde exactamente a un corte perpendicular a un eje en el plano 2D (izquierda), creando tres regiones puras con Gini = 0.",
    pitfalls: [
      {
        mistake:
          "Dejar crecer el árbol sin límite de profundidad.",
        reality:
          "El árbol seguirá partiendo el plano en cajitas diminutas hasta encerrar cada punto de ruido por separado, disparando la varianza y el sobreajuste.",
      },
      {
        mistake:
          "Esperar fronteras diagonales o circulares suaves de un único árbol.",
        reality:
          "Como cada pregunta evalúa una sola coordenada, las fronteras siempre tienen forma de escalera perpendicular a los ejes.",
      },
      {
        mistake:
          "Creer que un solo árbol es estable frente a pequeños cambios en los datos.",
        reality:
          "Cambiar unas pocas filas puede alterar el primer corte en la raíz y transformar por completo todo el árbol. Por eso en práctica suelen combinarse muchos árboles (Random Forest o Gradient Boosting).",
      },
    ],
    whenNotToUse: [
      "Cuando la frontera verdadera es claramente lineal/diagonal y suave (la regresión logística o SVM lineal logran mejores resultados con menos varianza).",
      "Si necesitas máxima precisión y estabilidad en datos tabulares complejos: un solo árbol suele ser superado por Random Forest o XGBoost.",
    ],
    tryInLab:
      "Vuelve al laboratorio y prueba los tres retos en orden: un solo corte (profundidad 1) para ver el subajuste, profundidad 8 para ver el sobreajuste en cajas pequeñas y el dataset XOR para comprobar cómo 2 niveles bastan para resolverlo.",
    relatedConceptIds: [
      "entropia-gini",
      "overfitting-underfitting",
      "frontera-decision",
      "parametro-hiperparametro",
    ],
  },
];
