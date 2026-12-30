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
  {
    slug: "naive-bayes",
    readingMinutes: 6,
    subtitle:
      "Clasificación probabilística basada en el Teorema de Bayes y en el supuesto simplificador de independencia condicional entre variables.",
    problemStory: [
      "Imagina recibir un correo que contiene las palabras «oferta» y «premio». ¿Cuál es la probabilidad de que sea spam? El Teorema de Bayes permite responder eso invirtiendo la pregunta: primero miras qué tan común es el spam en general (prior) y qué tan frecuentes son esas palabras dentro del spam (verosimilitud).",
      "Calcular la probabilidad exacta de todas las combinaciones de palabras juntas sería imposible cuando hay miles de columnas. Naive Bayes resuelve el problema haciendo una suposición «ingenua» (naive): asume que, una vez fijada la clase, cada característica es independiente de las demás.",
      "Aunque en la vida real las palabras sí suelen ir correlacionadas, ese supuesto permite simplemente multiplicar las probabilidades individuales, haciendo el algoritmo ultrarrápido, ligero en memoria y sorprendentemente eficaz en filtrado de texto y alta dimensión.",
    ],
    stepByStep: {
      intro:
        "Clasifiquemos un correo que contiene simultáneamente las palabras «oferta» y «premio» a partir de las probabilidades estimadas en entrenamiento.",
      datasetSummary:
        "Priors: P(Spam)=0,4 · P(Leg)=0,6 · Verosimilitudes: Spam (0,8; 0,5) · Leg (0,1; 0,05)",
      steps: [
        {
          title: "Calcula la puntuación proporcional para la clase Spam",
          latex:
            "\\textcolor{#DC2626}{s(\\text{Spam})} = 0{,}4 \\times 0{,}8 \\times 0{,}5 = \\textcolor{#DC2626}{0{,}160}",
          detail:
            "Multiplicamos la probabilidad previa de Spam (0,4) por la frecuencia de «oferta» en spam (0,8) y por la de «premio» en spam (0,5).",
        },
        {
          title: "Calcula la puntuación proporcional para la clase Legítimo",
          latex:
            "\\textcolor{#2563EB}{s(\\text{Leg})} = 0{,}6 \\times 0{,}1 \\times 0{,}05 = \\textcolor{#2563EB}{0{,}003}",
          detail:
            "Aunque los correos legítimos son más frecuentes al inicio (0,6), ver ambas palabras juntas en un correo legítimo es muy raro.",
        },
        {
          title: "Normaliza para obtener la probabilidad posterior",
          latex:
            "\\textcolor{#059669}{P(\\text{Spam}\\mid x)} = \\frac{0{,}160}{0{,}160 + 0{,}003} \\approx \\textcolor{#059669}{98{,}2\\%} \\qquad P(\\text{Leg}\\mid x) = \\frac{0{,}003}{0{,}163} \\approx 1{,}8\\%",
          detail:
            "Dividir por la suma total garantiza que ambas probabilidades sumen 100%. El correo se clasifica con claridad como Spam.",
        },
      ],
      conclusion:
        "Naive Bayes solo necesita estimar la frecuencia (o media y varianza en su versión Gaussiana) de cada variable por clase. En la práctica se trabaja en logaritmos para evitar errores numéricos al multiplicar decenas de probabilidades pequeñas.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{P(y\\mid x)} \\propto \\textcolor{#D97706}{P(y)} \\prod_{j=1}^{d} \\textcolor{#2563EB}{P(x_j\\mid y)}",
      parts: [
        {
          symbolLatex: "P(y\\mid x)",
          colorHex: "#059669",
          name: "Probabilidad posterior",
          meaning:
            "La probabilidad de que el ejemplo pertenezca a la clase y después de observar todas sus características x.",
        },
        {
          symbolLatex: "P(y)",
          colorHex: "#D97706",
          name: "Probabilidad previa (prior)",
          meaning:
            "Qué tan frecuente es la clase y en los datos de entrenamiento antes de mirar el ejemplo.",
        },
        {
          symbolLatex: "P(x_j\\mid y)",
          colorHex: "#2563EB",
          name: "Verosimilitud individual",
          meaning:
            "Probabilidad de observar el valor x_j dentro de la clase y. En Naive Bayes Gaussiano se modela con una campana normal independiente por eje.",
        },
      ],
      note: "Si una palabra nueva nunca apareció en Spam, su probabilidad sería 0 y anularía todo el producto. El suavizado de Laplace suma un pequeño α (p. ej. 1) a cada conteo para evitarlo.",
    },
    diagramId: "naive-bayes",
    diagramCaption:
      "Actualización bayesiana paso a paso: el prior favorece inicialmente a Legítimo (0,6 vs 0,4), pero multiplicar las verosimilitudes de ambas palabras inclina la posterior al 98,2% para Spam.",
    pitfalls: [
      {
        mistake:
          "Olvidar el suavizado de Laplace en variables discretas o texto.",
        reality:
          "Basta que una sola palabra tenga probabilidad 0 para que todo el producto se vuelva 0, ignorando el resto de la evidencia.",
      },
      {
        mistake:
          "Confiar ciegamente en las probabilidades calibradas cuando hay columnas redundantes.",
        reality:
          "Si duplicas una variable muy informativa, el modelo «cuenta» la misma evidencia dos veces y produce probabilidades exageradamente cercanas a 0% o 100%, aunque el ranking de clases suele seguir siendo bueno.",
      },
      {
        mistake:
          "Esperar que Naive Bayes resuelva patrones de interacción pura como XOR.",
        reality:
          "Al modelar cada eje de forma independiente, no puede capturar que la clase dependa exclusivamente de la combinación simultánea de x₁ y x₂.",
      },
    ],
    whenNotToUse: [
      "Problemas donde las clases dependen de interacciones fuertes entre variables (como XOR o imágenes complejas).",
      "Si necesitas probabilidades perfectamente calibradas en datos tabulares con columnas muy correlacionadas (considera regresión logística o calibración posterior).",
    ],
    tryInLab:
      "Regresa al laboratorio y prueba los tres retos en orden: «Elipses limpias en Lineal», «Por qué falla en XOR» y «Frontera curva en Círculos» para observar cómo las gaussianas alineadas con los ejes definen la frontera.",
    relatedConceptIds: [
      "probabilidad-bayes",
      "distribucion-normal",
      "frontera-decision",
      "covarianza-correlacion",
    ],
  },
  {
    slug: "svm",
    readingMinutes: 6,
    subtitle:
      "Cómo elegir la frontera con el margen de seguridad más ancho posible apoyándose solo en los puntos críticos y doblar el espacio con kernels.",
    problemStory: [
      "Cuando dos clases son separables por una línea recta, existen infinitas rectas que logran 100% de acierto en entrenamiento. Pero una recta que roza demasiado cerca a un punto corre el riesgo de equivocarse ante la menor perturbación en datos nuevos.",
      "Las Máquinas de Vectores de Soporte (SVM) eligen la única recta que maximiza la «calle» o margen de seguridad entre las dos clases. Curiosamente, solo los puntos más cercanos a la calle sostienen la frontera: esos puntos se llaman vectores de soporte; mover o borrar todos los demás no cambia nada.",
      "Cuando los datos no se pueden separar con una recta (por ejemplo, círculos concéntricos), SVM aplica el truco del kernel (como RBF): calcula similitudes entre puntos como si hubiera proyectado los datos a un espacio de dimensión superior donde sí son separables por un plano.",
    ],
    stepByStep: {
      intro:
        "Verifiquemos el margen y los vectores de soporte de un hiperplano vertical w = (1, 0), b = −2 (ecuación x₁ = 2) frente a 4 puntos con etiquetas y ∈ {+1, −1}.",
      datasetSummary:
        "Azul (+1): A₁=(3,1), A₂=(4,3) · Ámbar (−1): B₁=(1,1), B₂=(0,2) · Frontera: x₁ = 2",
      steps: [
        {
          title: "Evalúa el margen funcional yᵢ(w·xᵢ + b) en cada punto",
          latex:
            "\\textcolor{#2563EB}{A_1:\\; (+1)(3-2)=+1}, \\quad A_2:\\; +2 \\qquad \\textcolor{#D97706}{B_1:\\; (-1)(1-2)=+1}, \\quad B_2:\\; +2",
          detail:
            "Todos los puntos tienen margen ≥ 1 (están fuera o en el borde de la calle). A₁ y B₁ obtienen exactamente +1: son los vectores de soporte.",
        },
        {
          title: "Calcula el ancho total de la calle (margen geométrico)",
          latex:
            "\\textcolor{#059669}{\\text{Margen}} = \\frac{2}{\\|w\\|} = \\frac{2}{\\sqrt{1^2+0^2}} = \\textcolor{#059669}{2{,}0}",
          detail:
            "La distancia desde la línea central x₁ = 2 hasta cada borde de la calle es 1/‖w‖ = 1,0, dando un ancho total de 2,0 unidades.",
        },
        {
          title: "Comprueba la robustez frente a puntos interiores",
          latex:
            "A_2 = (4,3) \\to (20,3) \\;\\Rightarrow\\; \\text{la frontera } x_1 = 2 \\text{ no cambia}",
          detail:
            "Mientras A₂ y B₂ permanezcan detrás de sus respectivos bordes, no ejercen ninguna influencia en la solución óptima. Con margen blando (parámetro C), algunos puntos pueden violar la calle pagando una holgura ξᵢ.",
        },
      ],
      conclusion:
        "Maximizar el margen reduce la varianza y produce fronteras robustas. El hiperparámetro C regula el pulso entre mantener una calle ancha (C bajo) o clasificar sin errores cada punto de entrenamiento (C alto).",
    },
    formulaBreakdown: {
      mainLatex:
        "\\min\\; \\frac{1}{2}\\textcolor{#2563EB}{\\|w\\|^2} + \\textcolor{#111827}{C}\\sum_{i=1}^{n} \\textcolor{#DC2626}{\\xi_i} \\quad \\text{s.a. } y_i(w\\cdot x_i + b) \\ge 1 - \\textcolor{#DC2626}{\\xi_i}",
      parts: [
        {
          symbolLatex: "\\|w\\|^2",
          colorHex: "#2563EB",
          name: "Inverso del ancho de margen",
          meaning:
            "Minimizar ‖w‖² equivale exactamente a maximizar el ancho 2/‖w‖ de la calle que separa ambas clases.",
        },
        {
          symbolLatex: "C",
          colorHex: "#111827",
          name: "Costo por violar el margen",
          meaning:
            "C alto prohíbe errores (margen estricto, riesgo de sobreajuste); C bajo tolera excepciones para conseguir un margen más amplio y estable.",
        },
        {
          symbolLatex: "\\xi_i",
          colorHex: "#DC2626",
          name: "Variable de holgura",
          meaning:
            "Vale 0 para puntos bien separados fuera del margen, y mide cuánto se adentra o se equivoca un punto que viola la calle.",
        },
      ],
      note: "Con el kernel RBF, K(x, x′) = exp(−γ‖x − x′‖²), el hiperparámetro γ controla cuánto se localiza la influencia de cada vector de soporte: γ alto curva mucho la frontera.",
    },
    diagramId: "svm",
    diagramCaption:
      "Hiperplano x₁ = 2 maximizando el margen (ancho 2,0). Solo A₁ y B₁ tocan los bordes de la calle y actúan como vectores de soporte; A₂ y B₂ quedan atrás sin afectar la solución.",
    pitfalls: [
      {
        mistake:
          "Entrenar SVM (lineal o RBF) sobre variables con escalas muy distintas.",
        reality:
          "El ancho del margen y las distancias del kernel dependen directamente de la escala de cada eje; sin estandarizar, la variable más grande domina la frontera.",
      },
      {
        mistake:
          "Usar simultáneamente C muy alto y γ muy alto en kernel RBF.",
        reality:
          "El modelo crea burbujas diminutas alrededor de cada punto de entrenamiento, logrando 100% en train pero colapsando en validación.",
      },
    ],
    whenNotToUse: [
      "Datasets muy grandes (cientos de miles de filas) con kernel no lineal, donde el entrenamiento se vuelve muy lento.",
      "Cuando necesitas probabilidades nativas sin un paso extra de calibración (SVM devuelve distancias al margen, no probabilidades).",
    ],
    tryInLab:
      "Cierra esta guía y ejecuta los tres retos del laboratorio: «Lineal falla en Círculos», «Activa RBF y dobla el espacio» y «Margen ancho (C bajo) vs. estricto», fijándote en qué puntos se marcan como vectores de soporte.",
    relatedConceptIds: [
      "frontera-decision",
      "kernel-trick",
      "normalizacion",
      "regularizacion",
      "parametro-hiperparametro",
    ],
  },
  {
    slug: "lda-qda",
    readingMinutes: 6,
    subtitle:
      "Clasificadores gaussianos hermanos: LDA comparte una sola covarianza para trazar rectas; QDA da forma propia a cada clase para trazar curvas.",
    problemStory: [
      "En lugar de buscar directamente una línea separadora como hace la regresión logística, el Análisis Discriminante describe cómo se distribuye cada clase en el espacio ajustándole una campana gaussiana (con su centro μ y su matriz de covarianza Σ) y luego aplica el Teorema de Bayes.",
      "La diferencia entre sus dos versiones es una sola suposición geométrica. LDA (Linear Discriminant Analysis) asume que todas las clases tienen la misma forma y orientación (Σ común), lo que cancela los términos cuadráticos y deja siempre una frontera recta.",
      "QDA (Quadratic Discriminant Analysis) permite que cada clase tenga su propia matriz de covarianza Σ_k (una puede ser compacta y circular; la otra, ancha o inclinada). Eso permite fronteras curvas —elipses, parábolas, hipérbolas— capaces incluso de rodear a otra clase.",
    ],
    stepByStep: {
      intro:
        "Comparemos LDA y QDA en 1D con priors iguales (50%/50%) sobre una clase A estrecha (μ_A = 0, σ_A² = 1) y una clase B el doble de ancha (μ_B = 4, σ_B² = 4).",
      datasetSummary:
        "Clase A: N(0, 1²) · Clase B: N(4, 2²) · Priors: π_A = π_B = 0,5",
      steps: [
        {
          title: "Calcula la frontera de LDA (varianza compartida)",
          latex:
            "\\textcolor{#6B7280}{x^*_{\\text{LDA}}} = \\frac{\\mu_A + \\mu_B}{2} = \\frac{0 + 4}{2} = \\textcolor{#111827}{2{,}0}",
          detail:
            "Al forzar la misma varianza en ambas clases, la frontera cae simétricamente a mitad de camino entre las dos medias.",
        },
        {
          title: "Evalúa ambas densidades reales en x = 2,0 con QDA",
          latex:
            "\\textcolor{#2563EB}{p(2\\mid A)} \\approx 0{,}054 \\qquad \\text{vs} \\qquad \\textcolor{#D97706}{p(2\\mid B)} \\approx 0{,}121",
          detail:
            "En x = 2,0, la clase A ya está a 2 desviaciones estándar de su centro mientras B está solo a 1 desviación. Con varianzas propias, x = 2,0 es más del doble de probable en B que en A.",
        },
        {
          title: "Encuentra las fronteras cuadráticas exactas de QDA",
          latex:
            "p(x\\mid A)=p(x\\mid B) \\;\\Rightarrow\\; \\textcolor{#059669}{x_1 \\approx 1{,}66}, \\qquad \\textcolor{#059669}{x_2 \\approx -4{,}33}",
          detail:
            "Como las colas de B decaen más despacio que las de A, B vuelve a ganar incluso muy a la izquierda de A. La clase compacta A queda envuelta dentro de la clase ancha B.",
        },
      ],
      conclusion:
        "LDA tiene menos parámetros y es más estable con pocos datos; QDA es más flexible y envuelve clases con distinta dispersión. Un parámetro de regularización permite interpolar suavemente entre ambos extremos.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{\\delta_k(x)} = -\\frac{1}{2}\\ln|\\textcolor{#D97706}{\\Sigma_k}| - \\frac{1}{2}(x-\\textcolor{#2563EB}{\\mu_k})^T \\textcolor{#D97706}{\\Sigma_k}^{-1} (x-\\textcolor{#2563EB}{\\mu_k}) + \\ln\\textcolor{#111827}{\\pi_k}",
      parts: [
        {
          symbolLatex: "\\delta_k(x)",
          colorHex: "#059669",
          name: "Función discriminante",
          meaning:
            "Puntuación logarítmica para la clase k; el modelo predice la clase con el δ_k(x) más alto.",
        },
        {
          symbolLatex: "\\mu_k",
          colorHex: "#2563EB",
          name: "Media de la clase k",
          meaning:
            "El centro geométrico de la nube gaussiana de la clase k.",
        },
        {
          symbolLatex: "\\Sigma_k",
          colorHex: "#D97706",
          name: "Matriz de covarianza",
          meaning:
            "Describe el ancho y la inclinación de cada clase. Si todas comparten Σ, el término cuadrático se cancela y se obtiene LDA.",
        },
        {
          symbolLatex: "\\pi_k",
          colorHex: "#111827",
          name: "Probabilidad previa (prior)",
          meaning:
            "Proporción de ejemplos de la clase k en entrenamiento; desplaza la frontera hacia la clase minoritaria.",
        },
      ],
      note: "Al regularizar la covarianza (Σ_reg = (1 − λ)Σ_k + λΣ_común), λ = 0 da QDA puro y λ = 1 recupera LDA.",
    },
    diagramId: "lda-qda",
    diagramCaption:
      "Con dos gaussianas de distinto ancho, LDA traza una frontera fija en x = 2,0, mientras QDA desplaza la frontera a x ≈ 1,66 (y envuelve la cola izquierda en x ≈ −4,33).",
    pitfalls: [
      {
        mistake:
          "Usar QDA sin regularización cuando tienes pocas muestras y muchas columnas.",
        reality:
          "Estimar una matriz de covarianza completa por cada clase consume muchos parámetros y puede volverse inestable o singular; la regularización o LDA controlan esa varianza.",
      },
      {
        mistake:
          "Aplicar LDA/QDA a clases formadas por varios grupos separados (multimodales).",
        reality:
          "Cada clase se resume en una sola campana gaussiana; si una clase tiene dos islas separadas, su centro caerá justo en el hueco entre ambas.",
      },
    ],
    whenNotToUse: [
      "Clases con formas arbitrarias no gaussianas o múltiples modas (usa SVM con RBF, KNN, GMM por clase o Random Forest).",
      "Datasets con variables categóricas puras o distribuciones con colas muy pesadas y outliers extremos que distorsionan la media y covarianza.",
    ],
    tryInLab:
      "Vuelve al laboratorio y prueba los tres retos: «Frontera recta con LDA», «QDA envuelve anillos concéntricos» y «Exceso de regularización» deslizando el control de regularización para ver cómo se transforma la frontera.",
    relatedConceptIds: [
      "distribucion-normal",
      "covarianza-correlacion",
      "probabilidad-bayes",
      "frontera-decision",
      "regularizacion",
    ],
  },
];
