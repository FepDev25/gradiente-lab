import type { GuideDefinition } from "./types";

export const FUNDAMENTOS_GUIDES: GuideDefinition[] = [
  {
    slug: "espacio-features",
    readingMinutes: 5,
    subtitle:
      "Cómo una tabla de datos se convierte en geometría y por qué escalar evita que una columna domine a las demás.",
    problemStory: [
      "Un modelo de Machine Learning no entiende palabras como «habitaciones» ni «precio». Antes de aprender cualquier patrón, traduce cada fila de tu tabla a una lista de números llamada vector de características (features). Esos números actúan como coordenadas en un espacio geométrico donde cada fila es un punto.",
      "Cuando dos ejemplos tienen valores parecidos, sus puntos quedan cerca; cuando son distintos, quedan lejos. El problema aparece cuando mezclas unidades con magnitudes muy diferentes: si el precio se mide en cientos de miles y las habitaciones van de 1 a 5, la diferencia de precio aplasta por completo cualquier diferencia en habitaciones.",
      "Escalar las características (por ejemplo, con Z-Score o Min-Max) pone todas las columnas en un terreno comparable para que la geometría del espacio refleje la importancia real de cada variable y no el tamaño arbitrario de su unidad de medida.",
    ],
    stepByStep: {
      intro:
        "Comparemos tres casas en el plano (habitaciones, precio) antes y después de aplicar estandarización Z-Score.",
      datasetSummary:
        "A = (2 hab, 200.000 $) · B = (5 hab, 200.100 $) · C = (2 hab, 250.000 $)",
      steps: [
        {
          title: "Calcula la distancia euclidiana sin escalar",
          latex:
            "\\textcolor{#DC2626}{d(A,B)} = \\sqrt{(5-2)^2 + (100)^2} \\approx 100{,}04 \\qquad \\textcolor{#DC2626}{d(A,C)} = \\sqrt{0^2 + (50\\,000)^2} = 50\\,000",
          detail:
            "Aunque B tiene 3 habitaciones más que A y C solo difiere en precio, la distancia sin escalar dice que A está 500 veces más lejos de C que de B. Las habitaciones casi no existen en el cálculo.",
        },
        {
          title: "Obtén la media y desviación estándar de cada columna",
          latex:
            "\\text{Habitaciones: } \\textcolor{#D97706}{\\mu}=3,\\; \\textcolor{#059669}{\\sigma}\\approx 1{,}414 \\qquad \\text{Precio: } \\textcolor{#D97706}{\\mu}=216\\,700,\\; \\textcolor{#059669}{\\sigma}\\approx 23\\,547",
          detail:
            "Cada columna se resume con su centro (media μ) y su dispersión típica (desviación estándar σ). Estos valores se calculan únicamente con el conjunto de entrenamiento.",
        },
        {
          title: "Transforma cada valor a unidades de desviación (Z-Score)",
          latex:
            "\\textcolor{#2563EB}{z_{\\text{hab}}} = [-0{,}71,\\; +1{,}41,\\; -0{,}71] \\qquad \\textcolor{#2563EB}{z_{\\text{precio}}} = [-0{,}71,\\; -0{,}70,\\; +1{,}41]",
          detail:
            "Ahora las coordenadas estandarizadas son A = (−0,71, −0,71), B = (+1,41, −0,70) y C = (−0,71, +1,41). Un valor positivo indica estar por encima de la media; uno negativo, por debajo.",
        },
        {
          title: "Vuelve a medir las distancias en el espacio escalado",
          latex:
            "\\textcolor{#059669}{d_z(A,B)} = \\sqrt{2{,}12^2 + 0{,}01^2} \\approx 2{,}12 \\qquad \\textcolor{#059669}{d_z(A,C)} = \\sqrt{0^2 + 2{,}12^2} \\approx 2{,}12",
          detail:
            "Con ambas variables en la misma escala, B y C quedan exactamente a la misma distancia de A. Ninguna columna domina solo por usar números más grandes.",
        },
      ],
      conclusion:
        "Estandarizar con Z-Score transforma unidades incompatibles (metros, pesos, años) en una escala adimensional centrada en 0, devolviendo equidad geométrica a algoritmos basados en distancias o gradientes.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{z} = \\frac{\\textcolor{#2563EB}{x} - \\textcolor{#D97706}{\\mu}}{\\textcolor{#111827}{\\sigma}}",
      parts: [
        {
          symbolLatex: "z",
          colorHex: "#059669",
          name: "Valor estandarizado",
          meaning:
            "Indica cuántas desviaciones estándar se aleja la observación del promedio de su columna.",
        },
        {
          symbolLatex: "x",
          colorHex: "#2563EB",
          name: "Valor original",
          meaning:
            "El dato crudo tal como aparece en la tabla (por ejemplo, 5 habitaciones o 250.000 $).",
        },
        {
          symbolLatex: "\\mu",
          colorHex: "#D97706",
          name: "Media de la columna",
          meaning:
            "El promedio calculado sobre el conjunto de entrenamiento; resta este valor para centrar los datos en 0.",
        },
        {
          symbolLatex: "\\sigma",
          colorHex: "#111827",
          name: "Desviación estándar",
          meaning:
            "Mide la dispersión típica de la columna; dividir por σ fija la nueva dispersión en 1.",
        },
      ],
      note: "A diferencia de Z-Score, el escalado Min-Max comprime los datos al rango [0, 1] usando el mínimo y el máximo, por lo que es mucho más sensible a valores atípicos extremos.",
    },
    diagramId: "espacio-features",
    diagramCaption:
      "Sin escalar, la variación en precio estira el eje horizontal y comprime las habitaciones. Tras aplicar Z-Score, ambos ejes tienen la misma escala y los vecinos cambian.",
    pitfalls: [
      {
        mistake:
          "Usar Min-Max sin revisar si hay outliers extremos en los datos.",
        reality:
          "Un único valor desproporcionado (por ejemplo, una mansión de 20 millones) empuja al resto de los puntos a un rango diminuto como [0, 0,02]. Z-Score o escalado robusto soportan mejor los valores atípicos.",
      },
      {
        mistake:
          "Calcular la media y desviación estándar con todo el dataset (train + test).",
        reality:
          "Eso introduce fuga de datos (data leakage). Debes ajustar el escalador solo en entrenamiento y aplicar esos mismos μ y σ para transformar validación y prueba.",
      },
      {
        mistake:
          "Creer que todos los algoritmos necesitan escalado obligatoriamente.",
        reality:
          "Es vital para KNN, SVM, K-Means, PCA y redes neuronales, pero los árboles de decisión y ensembles de árboles (Random Forest, Gradient Boosting) hacen cortes por umbral y son invariantes a cambios de escala.",
      },
    ],
    whenNotToUse: [
      "Modelos basados en árboles (Decision Tree, Random Forest, XGBoost), donde el orden de los valores importa pero la magnitud no.",
      "Cuando una columna representa una variable categórica codificada como enteros arbitrarios (ej. país = 1, 2, 3): escalarla no crea una geometría válida; conviene one-hot encoding.",
      "Si el dataset contiene muchos outliers y planeas usar Min-Max: prefiere Z-Score o escalado por mediana/IQR.",
    ],
    tryInLab:
      "Cierra esta guía y alterna entre «Sin escalar», «Min-Max» y «Z-Score» en el laboratorio. Haz clic en cualquier punto para observar cómo cambian sus 3 vecinos más cercanos, y mueve el control de outlier para comprobar cómo Min-Max aplasta al resto de observaciones.",
    relatedConceptIds: [
      "dato-feature",
      "vector-espacio",
      "distancia-euclidiana",
      "normalizacion",
      "outlier",
    ],
  },
  {
    slug: "funciones-perdida",
    readingMinutes: 6,
    subtitle:
      "Cómo convertir el error de un modelo en una puntuación única que el entrenamiento intenta minimizar.",
    problemStory: [
      "Para mejorar una predicción, un modelo necesita un árbitro objetivo que le diga qué tan equivocado estuvo. Si predices el precio de una casa en 210.000 $ y el valor real era 200.000 $, el error individual (residuo) es 10.000 $. Pero un modelo comete miles de errores distintos a la vez.",
      "Una función de pérdida resume todos esos residuos en un solo número positivo: 0 significa predicción perfecta, y valores más altos indican peor desempeño. Elegir esa función no es un trámite técnico, porque define qué errores duelen más.",
      "Si castigas el error en línea recta (MAE), un fallo enorme duele de forma proporcional. Si lo elevas al cuadrado (MSE), un solo dato atípico domina casi toda la puntuación y arrastra al modelo para intentar complacerlo.",
    ],
    stepByStep: {
      intro:
        "Evaluemos una predicción sobre 4 datos donde el cuarto punto es un valor atípico (outlier) muy lejos de la tendencia.",
      datasetSummary:
        "Reales y = [10, 12, 14, 30] · Predichos ŷ = [11, 11, 15, 16] · Residuos e = [−1, +1, −1, +14]",
      steps: [
        {
          title: "Calcula el error absoluto medio (MAE)",
          latex:
            "\\textcolor{#2563EB}{\\text{MAE}} = \\frac{|{-1}| + |{+1}| + |{-1}| + |{+14}|}{4} = \\frac{17}{4} = 4{,}25",
          detail:
            "MAE suma el tamaño de cada residuo sin signo y promedia. El outlier de +14 aporta 14/17 ≈ 82,4% de la pérdida total.",
        },
        {
          title: "Calcula el error cuadrático medio (MSE)",
          latex:
            "\\textcolor{#DC2626}{\\text{MSE}} = \\frac{(-1)^2 + 1^2 + (-1)^2 + 14^2}{4} = \\frac{1 + 1 + 1 + 196}{4} = 49{,}75",
          detail:
            "Al elevar al cuadrado, el error de +14 se convierte en 196. Ahora ese único punto genera 196/199 ≈ 98,5% de la pérdida total, empujando fuertemente la recta hacia arriba.",
        },
        {
          title: "Compara con la pérdida Huber (umbral δ = 2)",
          latex:
            "\\textcolor{#059669}{\\text{Huber}} = \\frac{0{,}5 + 0{,}5 + 0{,}5 + 2\\,(14 - 1)}{4} = \\frac{27{,}5}{4} = 6{,}88",
          detail:
            "Los tres errores pequeños (|e| = 1 ≤ 2) reciben castigo cuadrático suave (½e² = 0,5), mientras que el outlier (|e| = 14 > 2) pasa a castigo lineal δ(|e| − ½δ) = 26, frenando su influencia desmedida.",
        },
      ],
      conclusion:
        "MAE trata los errores de forma proporcional y resiste outliers; MSE penaliza con dureza los errores grandes y es suave para derivar; Huber combina lo mejor de ambos según el umbral δ.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#DC2626}{\\mathcal{L}_{\\text{MSE}}} = \\frac{1}{\\textcolor{#111827}{n}} \\sum_{i=1}^{\\textcolor{#111827}{n}} \\left(\\textcolor{#2563EB}{y_i} - \\textcolor{#D97706}{\\hat{y}_i}\\right)^2",
      parts: [
        {
          symbolLatex: "\\mathcal{L}_{\\text{MSE}}",
          colorHex: "#DC2626",
          name: "Pérdida cuadrática media",
          meaning:
            "Puntuación global del error. Cuanto más cercana a 0, mejor se ajusta el modelo a los datos.",
        },
        {
          symbolLatex: "y_i",
          colorHex: "#2563EB",
          name: "Valor real",
          meaning:
            "La etiqueta o medición verdadera correspondiente al ejemplo i.",
        },
        {
          symbolLatex: "\\hat{y}_i",
          colorHex: "#D97706",
          name: "Predicción del modelo",
          meaning:
            "El valor estimado por la recta o modelo actual para el ejemplo i.",
        },
        {
          symbolLatex: "n",
          colorHex: "#111827",
          name: "Número de ejemplos",
          meaning:
            "Se divide por n para obtener un promedio comparable aunque cambie el tamaño del dataset.",
        },
      ],
      note: "Al tomar la raíz cuadrada de MSE se obtiene RMSE, que vuelve a estar en las mismas unidades que y (por ejemplo, dólares o grados). En clasificación no se usa MSE sino entropía cruzada (log-loss), que equivale a minimizar la log-verosimilitud negativa del modelo.",
    },
    diagramId: "funciones-perdida",
    diagramCaption:
      "MAE mide el error como la longitud vertical de cada residuo (|e|). MSE lo mide como el área de un cuadrado (e²), amplificando de forma dramática el outlier a la derecha.",
    pitfalls: [
      {
        mistake:
          "Elegir MSE por defecto en problemas con valores atípicos extremos.",
        reality:
          "Un puñado de errores de captura o casos raros puede torcer todo el modelo. Revisa si MAE o Huber representan mejor tu objetivo real.",
      },
      {
        mistake:
          "Usar MSE para entrenar un clasificador binario con salida sigmoide.",
        reality:
          "La combinación MSE + sigmoide produce gradientes muy pequeños cuando el modelo se equivoca con mucha seguridad. La entropía cruzada castiga logarítmicamente ese exceso de confianza y converge mucho mejor.",
      },
    ],
    whenNotToUse: [
      "MSE no conviene cuando los outliers son errores de medición que no quieres que definan el modelo.",
      "MAE puro tiene una esquina en e = 0 donde la pendiente salta de −1 a +1, lo que puede dificultar el ajuste fino en descenso de gradiente; Huber suaviza esa zona.",
      "Ninguna pérdida de regresión (MSE, MAE, Huber) es adecuada para probabilidades de clase: en ese caso usa entropía cruzada.",
    ],
    tryInLab:
      "Regresa al laboratorio, arrastra el control del outlier extremo y observa cómo se dispara MSE mientras MAE y Huber permanecen contenidos. Luego ajusta el umbral δ de Huber, la pendiente y el intercepto para ver el efecto directo sobre los residuos.",
    relatedConceptIds: [
      "funcion-perdida",
      "outlier",
      "entropia-cruzada",
      "rmse-r2",
    ],
  },
  {
    slug: "descenso-gradiente",
    readingMinutes: 6,
    subtitle:
      "La regla iterativa que guía a los modelos cuesta abajo sobre la superficie del error hasta encontrar un mínimo.",
    problemStory: [
      "Imagina que te dejan en una montaña cubierta de niebla densa y tu misión es llegar al punto más bajo del valle. No puedes ver el mapa completo, pero sí puedes sentir con los pies hacia dónde se inclina el terreno bajo ti.",
      "Si el suelo baja hacia la derecha, das un paso a la derecha; si baja hacia la izquierda, das un paso a la izquierda. En Machine Learning, la altura de la montaña es la función de pérdida, tu posición es el valor de los parámetros w y la inclinación del suelo es el gradiente.",
      "El tamaño del paso se llama tasa de aprendizaje (α). Si es demasiado pequeña, tardarás una eternidad en bajar; si es demasiado grande, saltarás de un lado al otro del valle e incluso subirás cada vez más alto.",
    ],
    stepByStep: {
      intro:
        "Minimicemos la curva simple L(w) = (w − 3)² cuya derivada es L′(w) = 2(w − 3). El mínimo real está en w* = 3 (con L = 0). Partimos desde w₀ = 0 con α = 0,2.",
      datasetSummary:
        "L(w) = (w − 3)² · Derivada L′(w) = 2(w − 3) · Inicio w₀ = 0 (L = 9) · α = 0,2",
      steps: [
        {
          title: "Paso 1: mide la pendiente en w₀ = 0 y avanza",
          latex:
            "\\textcolor{#DC2626}{g_0} = 2(0 - 3) = -6 \\;\\Rightarrow\\; w_1 = 0 - \\textcolor{#D97706}{0{,}2}\\,(\\textcolor{#DC2626}{-6}) = \\textcolor{#059669}{1{,}2} \\quad (L = 3{,}24)",
          detail:
            "La pendiente es negativa (baja hacia la derecha). Al restar un número negativo, el parámetro suma 1,2 y la pérdida cae de 9 a 3,24.",
        },
        {
          title: "Paso 2: vuelve a medir en w₁ = 1,2",
          latex:
            "\\textcolor{#DC2626}{g_1} = 2(1{,}2 - 3) = -3{,}6 \\;\\Rightarrow\\; w_2 = 1{,}2 - \\textcolor{#D97706}{0{,}2}\\,(\\textcolor{#DC2626}{-3{,}6}) = \\textcolor{#059669}{1{,}92} \\quad (L \\approx 1{,}17)",
          detail:
            "A medida que nos acercamos al valle la pendiente se suaviza, así que el paso se acorta de forma natural y el error baja a 1,17.",
        },
        {
          title: "Paso 3: refina en w₂ = 1,92",
          latex:
            "\\textcolor{#DC2626}{g_2} = 2(1{,}92 - 3) = -2{,}16 \\;\\Rightarrow\\; w_3 = 1{,}92 - \\textcolor{#D97706}{0{,}2}\\,(\\textcolor{#DC2626}{-2{,}16}) = \\textcolor{#059669}{2{,}352} \\quad (L \\approx 0{,}42)",
          detail:
            "En apenas tres iteraciones pasamos de L = 9 a L ≈ 0,42 sin necesitar la fórmula exacta del mínimo.",
        },
        {
          title: "Contraste: ¿qué pasa si α = 1,1 es demasiado alta?",
          latex:
            "w_1 = 0 - \\textcolor{#DC2626}{1{,}1}\\,(-6) = 6{,}6 \\quad (L = 3{,}6^2 = \\textcolor{#DC2626}{12{,}96} > 9)",
          detail:
            "El paso salta por encima de w* = 3 y aterriza en el lado opuesto aún más arriba que al inicio. En los siguientes pasos el error seguirá creciendo (divergencia).",
        },
      ],
      conclusion:
        "Cada iteración resta una fracción α del gradiente: mientras el suelo esté inclinado, los pasos empujan hacia el valle y se frenan automáticamente al acercarse al mínimo.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{w_{t+1}} = \\textcolor{#2563EB}{w_t} - \\textcolor{#D97706}{\\alpha}\\,\\textcolor{#DC2626}{\\nabla L(w_t)}",
      parts: [
        {
          symbolLatex: "w_{t+1}",
          colorHex: "#059669",
          name: "Parámetro actualizado",
          meaning:
            "La nueva posición después de dar un paso en dirección descendente.",
        },
        {
          symbolLatex: "w_t",
          colorHex: "#2563EB",
          name: "Parámetro actual",
          meaning:
            "Los pesos actuales del modelo antes de aplicar la corrección.",
        },
        {
          symbolLatex: "\\alpha",
          colorHex: "#D97706",
          name: "Tasa de aprendizaje",
          meaning:
            "Hiperparámetro que controla qué tan largo es cada paso. Muy pequeña vuelve lento el proceso; muy grande provoca rebote o divergencia.",
        },
        {
          symbolLatex: "\\nabla L(w_t)",
          colorHex: "#DC2626",
          name: "Gradiente de la pérdida",
          meaning:
            "Vector de derivadas parciales que apunta en la dirección de mayor subida; el signo menos invierte el sentido para bajar.",
        },
      ],
      note: "En redes neuronales se suelen usar variantes con inercia o tasa adaptativa (Momentum, Adam) para atravesar valles estrechos y llanuras con mayor estabilidad.",
    },
    diagramId: "descenso-gradiente",
    diagramCaption:
      "Tres trayectorias desde el mismo punto inicial: con α pequeña el avance es lento, con α óptima se converge al mínimo y con α grande el paso rebota y diverge.",
    pitfalls: [
      {
        mistake:
          "Suponer que el mínimo al que converge el algoritmo es siempre el mejor posible (global).",
        reality:
          "En superficies no convexas (como redes neuronales o funciones multimodales), el descenso puede quedar atrapado en un mínimo local o frenarse en un punto de silla.",
      },
      {
        mistake:
          "Mantener una α demasiado grande porque «así entrena más rápido».",
        reality:
          "Cuando α supera la curvatura segura del valle, el error oscila en zig-zag o explota a infinito en lugar de converger.",
      },
      {
        mistake:
          "Ejecutar descenso de gradiente sobre features sin escalar.",
        reality:
          "Las curvas de nivel se alargan en forma de elipse muy estrecha, obligando al gradiente a rebotar lateralmente durante muchísimas iteraciones.",
      },
    ],
    whenNotToUse: [
      "Cuando existe una solución cerrada exacta y barata (por ejemplo, regresión lineal con pocas características mediante ecuaciones normales).",
      "Para optimizar parámetros discretos o funciones no diferenciables (como cortes de un árbol de decisión) donde no hay pendiente definida.",
    ],
    tryInLab:
      "Vuelve al laboratorio, selecciona una superficie de pérdida y prueba primero subir la tasa de aprendizaje α para provocar zig-zag. Después cambia a una superficie multimodal y compara cómo se comportan SGD, Momentum y Adam en el mapa de curvas de nivel.",
    relatedConceptIds: [
      "derivada-pendiente",
      "gradiente",
      "learning-rate",
      "minimo-local-global",
      "funcion-perdida",
    ],
  },
  {
    slug: "bias-variance",
    readingMinutes: 6,
    subtitle:
      "Por qué un modelo demasiado simple se queda corto, uno demasiado complejo memoriza el ruido y dónde vive el equilibrio.",
    problemStory: [
      "Un error habitual al empezar en Machine Learning es celebrar un 100% de acierto en los datos de entrenamiento. Pero memorizar el pasado no sirve de nada si el modelo se equivoca con ejemplos nuevos que nunca vio.",
      "El error que comete cualquier modelo sobre datos nuevos puede dividirse en tres piezas distintas: sesgo (bias), varianza y ruido irreducible. El sesgo ocurre cuando el modelo es demasiado rígido y ni siquiera capta la tendencia real (subajuste).",
      "La varianza aparece cuando el modelo es tan flexible que persigue cada pequeña fluctuación del muestreo: si cambias unos pocos datos de entrenamiento, la curva cambia por completo (sobreajuste). El ruido irreducible es la aleatoriedad propia del mundo que ningún modelo puede predecir.",
    ],
    stepByStep: {
      intro:
        "Supongamos que el valor real en un punto x₀ es f(x₀) = 10 y existe un ruido irreducible σ² = 1. Entrenamos tres modelos en 3 muestras distintas de datos y miramos lo que predicen para x₀.",
      datasetSummary:
        "Verdad f(x₀) = 10 · Ruido irreducible σ² = 1 · 3 muestras de entrenamiento por modelo",
      steps: [
        {
          title: "Modelo rígido (polinomio de grado 1)",
          latex:
            "\\hat{y} = [6{,}0,\\; 6{,}2,\\; 5{,}8] \\;\\Rightarrow\\; \\bar{y}=6{,}0,\\; \\textcolor{#2563EB}{\\text{Sesgo}^2}=16,\\; \\textcolor{#D97706}{\\text{Var}}\\approx 0{,}03",
          detail:
            "Sus 3 predicciones apenas cambian (varianza mínima), pero siempre falla lejos del valor real 10. Error total esperado ≈ 16 + 0,03 + 1 = 17,03 (subajuste).",
        },
        {
          title: "Modelo equilibrado (polinomio de grado 3)",
          latex:
            "\\hat{y} = [9{,}5,\\; 10{,}5,\\; 10{,}0] \\;\\Rightarrow\\; \\bar{y}=10{,}0,\\; \\textcolor{#2563EB}{\\text{Sesgo}^2}=0,\\; \\textcolor{#D97706}{\\text{Var}}\\approx 0{,}17",
          detail:
            "Captura la forma real y mantiene poca dispersión entre muestras. Error total esperado ≈ 0 + 0,17 + 1 = 1,17 (zona óptima).",
        },
        {
          title: "Modelo sobreajustado (polinomio de grado 9)",
          latex:
            "\\hat{y} = [5{,}0,\\; 15{,}0,\\; 10{,}0] \\;\\Rightarrow\\; \\bar{y}=10{,}0,\\; \\textcolor{#2563EB}{\\text{Sesgo}^2}=0,\\; \\textcolor{#D97706}{\\text{Var}}\\approx 16{,}67",
          detail:
            "En promedio acierta el centro (sesgo 0), pero cada muestra produce una predicción radicalmente distinta. Error total esperado ≈ 0 + 16,67 + 1 = 17,67 (sobreajuste).",
        },
      ],
      conclusion:
        "Tanto el exceso de rigidez (alto sesgo) como el exceso de flexibilidad (alta varianza) disparan el error fuera de muestra. El objetivo es encontrar la complejidad que minimiza la suma de ambos en validación.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\mathbb{E}\\left[(y - \\hat{f}(x))^2\\right] = \\textcolor{#2563EB}{\\text{Sesgo}^2} + \\textcolor{#D97706}{\\text{Varianza}} + \\textcolor{#111827}{\\sigma_{\\varepsilon}^2}",
      parts: [
        {
          symbolLatex: "\\text{Sesgo}^2",
          colorHex: "#2563EB",
          name: "Sesgo al cuadrado",
          meaning:
            "Error sistemático por simplificar demasiado el problema (por ejemplo, ajustar una recta a una curva en forma de ola).",
        },
        {
          symbolLatex: "\\text{Varianza}",
          colorHex: "#D97706",
          name: "Varianza del modelo",
          meaning:
            "Sensibilidad del modelo al conjunto de entrenamiento exacto que le tocó ver; alta varianza equivale a memorizar el ruido.",
        },
        {
          symbolLatex: "\\sigma_{\\varepsilon}^2",
          colorHex: "#111827",
          name: "Ruido irreducible",
          meaning:
            "Incertidumbre intrínseca en los datos (sensores, azar, variables no observadas). Ningún algoritmo puede bajar por debajo de este piso.",
        },
      ],
      note: "Al aumentar la complejidad del modelo, el sesgo suele bajar mientras la varianza sube. La regularización, la validación cruzada y el aumento de datos ayudan a controlar la varianza.",
    },
    diagramId: "bias-variance",
    diagramCaption:
      "El error de entrenamiento cae sin parar al aumentar la complejidad, pero el error de validación tiene forma de U: alcanza un mínimo en la zona óptima antes de dispararse por sobreajuste.",
    pitfalls: [
      {
        mistake:
          "Elegir la complejidad del modelo mirando únicamente el error de entrenamiento.",
        reality:
          "Un modelo cada vez más flexible casi siempre reduce el error en entrenamiento hasta cerca de 0 mientras empeora su desempeño en datos nuevos.",
      },
      {
        mistake:
          "Recopilar muchos más datos esperando arreglar un problema de alto sesgo.",
        reality:
          "Más datos reducen la varianza, pero no corrigen una hipótesis demasiado simple: una recta seguirá siendo una recta aunque tengas un millón de puntos curvos.",
      },
    ],
    whenNotToUse: [
      "No intentes diagnosticar sesgo o varianza sin separar un conjunto de validación (o usar validación cruzada).",
      "Si el dataset es minúsculo (unas decenas de filas), un único split de validación tiene mucho ruido: usa validación cruzada k-fold.",
    ],
    tryInLab:
      "Vuelve al laboratorio y sube el grado del polinomio para ver cómo se abren en abanico las 14 curvas ajustadas (varianza alta). Luego aumenta el tamaño de muestra para comprobar en vivo cómo más datos vuelven a juntar esas curvas alrededor de la función verdadera.",
    relatedConceptIds: [
      "sesgo-varianza",
      "overfitting-underfitting",
      "train-val-test",
      "validacion-cruzada",
      "regularizacion",
    ],
  },
  {
    slug: "metricas-evaluacion",
    readingMinutes: 6,
    subtitle:
      "Por qué la exactitud engaña con clases desbalanceadas y cómo decidir según el coste real de cada error.",
    problemStory: [
      "Supón que construyes un sistema para detectar una enfermedad rara que solo padece 1 de cada 10 personas. Si un programa perezoso responde siempre «sano» sin mirar ningún análisis, acertará el 90% de las veces. Su exactitud (accuracy) parece excelente, pero su utilidad es cero: dejó escapar al 100% de los enfermos.",
      "Por eso la clasificación desglosa los resultados en una matriz de confusión 2×2: aciertos en positivos (VP) y negativos (VN), falsas alarmas (FP) y positivos perdidos (FN). Distinguir estos cuatro casos permite medir exactamente qué falla.",
      "La Precisión responde «cuando digo positivo, ¿con qué frecuencia acierto?» y el Recall responde «de todos los positivos reales, ¿a cuántos logré encontrar?». Además, al mover el umbral de probabilidad τ intercambias una métrica por la otra.",
    ],
    stepByStep: {
      intro:
        "Evaluemos un cribado médico sobre 100 pacientes (10 enfermos reales y 90 sanos reales) comparando un modelo trivial con un clasificador con umbral τ = 0,5.",
      datasetSummary:
        "100 pacientes: 10 positivos reales · 90 negativos reales",
      steps: [
        {
          title: "Comprueba la trampa del modelo trivial («todos sanos»)",
          latex:
            "VP=0,\\; FN=10,\\; FP=0,\\; VN=90 \\;\\Rightarrow\\; \\text{Exactitud}=90\\%,\\; \\textcolor{#DC2626}{\\text{Recall}=0\\%}",
          detail:
            "Un número global alto esconde un fracaso total en la clase minoritaria, que suele ser justo la que más te importa detectar.",
        },
        {
          title: "Lee la matriz de confusión del clasificador (τ = 0,5)",
          latex:
            "\\textcolor{#059669}{VP = 8}, \\quad \\textcolor{#DC2626}{FN = 2}, \\quad \\textcolor{#D97706}{FP = 4}, \\quad \\textcolor{#059669}{VN = 86}",
          detail:
            "De los 10 enfermos reales detecta 8 (y pierde 2). De los 90 sanos clasifica bien 86 (y genera 4 falsas alarmas).",
        },
        {
          title: "Calcula Precisión y Recall",
          latex:
            "\\textcolor{#2563EB}{\\text{Precisión}} = \\frac{8}{8+4} \\approx 66{,}7\\% \\qquad \\textcolor{#D97706}{\\text{Recall}} = \\frac{8}{8+2} = 80{,}0\\%",
          detail:
            "Cuando el sistema activa una alerta, 2 de cada 3 veces tiene razón (66,7%). Y logra capturar a 4 de cada 5 enfermos reales (80,0%).",
        },
        {
          title: "Resume ambas en la media armónica F1",
          latex:
            "\\textcolor{#059669}{F_1} = 2 \\cdot \\frac{0{,}667 \\cdot 0{,}80}{0{,}667 + 0{,}80} \\approx \\textcolor{#059669}{72{,}7\\%}",
          detail:
            "F1 usa media armónica para castigar los desequilibrios: no permite obtener un puntaje alto si una de las dos métricas se desploma cerca de 0.",
        },
      ],
      conclusion:
        "No existe una única métrica perfecta: en fraudes o cribados médicos suele priorizarse Recall (evitar FN), mientras que en filtros de spam o recomendaciones estrictas se prioriza Precisión (evitar FP).",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{F_1} = 2 \\cdot \\frac{\\textcolor{#2563EB}{\\text{Precisión}} \\cdot \\textcolor{#D97706}{\\text{Recall}}}{\\textcolor{#2563EB}{\\text{Precisión}} + \\textcolor{#D97706}{\\text{Recall}}}",
      parts: [
        {
          symbolLatex: "F_1",
          colorHex: "#059669",
          name: "Puntaje F1",
          meaning:
            "Equilibrio armónico entre Precisión y Recall entre 0 y 1; exige que ambas métricas sean razonablemente altas a la vez.",
        },
        {
          symbolLatex: "\\text{Precisión}",
          colorHex: "#2563EB",
          name: "Precisión (VP / (VP + FP))",
          meaning:
            "Fiabilidad de las alertas positivas. Útil cuando cada falsa alarma (FP) tiene un coste alto.",
        },
        {
          symbolLatex: "\\text{Recall}",
          colorHex: "#D97706",
          name: "Sensibilidad o Recall (VP / (VP + FN))",
          meaning:
            "Cobertura sobre los positivos reales. Útil cuando dejar escapar un positivo (FN) resulta muy peligroso o costoso.",
        },
      ],
      note: "Mientras F1 depende del umbral τ elegido, la curva ROC (y su área ROC-AUC) resume qué tan bien separa el modelo las dos clases a lo largo de todos los umbrales posibles.",
    },
    diagramId: "metricas-evaluacion",
    diagramCaption:
      "Matriz de confusión 2×2 vinculada al desplazamiento del umbral τ entre dos distribuciones de probabilidad: bajar τ reduce los FN (sube Recall) pero aumenta los FP (baja Precisión).",
    pitfalls: [
      {
        mistake:
          "Reportar solo exactitud (accuracy) cuando una clase supera el 85–90% de los casos.",
        reality:
          "Una clase mayoritaria infla el porcentaje aunque el modelo ignore por completo la clase crítica. Complementa siempre con matriz de confusión, F1 o curva Precisión-Recall.",
      },
      {
        mistake:
          "Dejar el umbral de decisión fijo en 0,5 sin cuestionarlo.",
        reality:
          "0,5 solo es óptimo cuando FP y FN cuestan exactamente lo mismo y las clases están equilibradas. Ajusta τ según tu problema de negocio.",
      },
    ],
    whenNotToUse: [
      "Las métricas de clasificación (Precisión, Recall, F1, ROC-AUC) no sirven para evaluar predicciones numéricas continuas: allí usa RMSE, MAE o R².",
      "Con desbalance muy extremo (por ejemplo, 1 positivo por cada 1.000), la curva ROC-AUC puede verse optimista; conviene revisarla junto a Precisión-Recall.",
    ],
    tryInLab:
      "Cierra la guía y arrastra el deslizador de umbral en el laboratorio. Observa cómo se mueve el punto sobre la curva ROC y prueba el reto «La trampa de la exactitud» para ver cómo Accuracy permanece engañosa mientras Recall se desploma.",
    relatedConceptIds: [
      "matriz-confusion",
      "precision-recall-f1",
      "roc-auc",
      "frontera-decision",
    ],
  },
];
