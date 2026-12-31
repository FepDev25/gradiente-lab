import type { GuideDefinition } from "./types";

export const REGRESION_GUIDES: GuideDefinition[] = [
  {
    slug: "regresion-lineal",
    readingMinutes: 6,
    subtitle:
      "Cómo trazar la recta que mejor resume una relación numérica y leer qué significan su pendiente, intercepto y residuos.",
    problemStory: [
      "Cuando quieres predecir un número continuo —el precio de un departamento, la nota de un examen o el consumo eléctrico de mañana— el primer paso suele ser dibujar una nube de puntos y preguntarse: «¿qué línea recta atraviesa mejor estos datos?».",
      "La regresión lineal responde esa pregunta encontrando dos números: el intercepto (dónde cruza la recta el eje vertical cuando x = 0) y la pendiente (cuánto sube o baja la predicción cada vez que x aumenta en 1 unidad). Con solo esos dos parámetros puedes estimar cualquier valor nuevo en un instante.",
      "Para decidir cuál es la «mejor» recta entre infinitas posibles, el método clásico de mínimos cuadrados ordinarios (OLS) mide la distancia vertical entre cada dato real y la recta (su residuo), la eleva al cuadrado y busca la única recta que hace mínima la suma total.",
    ],
    stepByStep: {
      intro:
        "Ajustemos una recta a mano sobre 4 estudiantes comparando horas de estudio (x) con su nota (y).",
      datasetSummary:
        "Datos: (1, 3) · (2, 5) · (3, 7) · (4, 8)",
      steps: [
        {
          title: "Calcula el centro de los datos (medias x̄ e ȳ)",
          latex:
            "\\bar{x} = \\frac{1 + 2 + 3 + 4}{4} = 2{,}5 \\qquad \\bar{y} = \\frac{3 + 5 + 7 + 8}{4} = 5{,}75",
          detail:
            "La recta óptima de mínimos cuadrados siempre pasa exactamente por el punto promedio (x̄, ȳ) = (2,5; 5,75).",
        },
        {
          title: "Obtén la pendiente óptima w con mínimos cuadrados",
          latex:
            "\\textcolor{#2563EB}{w} = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sum (x_i - \\bar{x})^2} = \\frac{4{,}125 + 0{,}375 + 0{,}625 + 3{,}375}{2{,}25 + 0{,}25 + 0{,}25 + 2{,}25} = \\frac{8{,}5}{5{,}0} = \\textcolor{#2563EB}{1{,}7}",
          detail:
            "Cada hora adicional de estudio aumenta la nota estimada en 1,7 puntos en promedio. El numerador mide cómo varían juntas x e y; el denominador normaliza por la dispersión de x.",
        },
        {
          title: "Calcula el intercepto b despejando desde el centro",
          latex:
            "\\textcolor{#059669}{b} = \\bar{y} - \\textcolor{#2563EB}{w}\\,\\bar{x} = 5{,}75 - 1{,}7\\,(2{,}5) = \\textcolor{#059669}{1{,}5}",
          detail:
            "Si alguien estudiara 0 horas, la recta predice una base de 1,5 puntos. La ecuación final es ŷ = 1,7x + 1,5.",
        },
        {
          title: "Revisa los residuos y predice un caso nuevo (x = 5)",
          latex:
            "\\textcolor{#DC2626}{e} = y - \\hat{y} = [-0{,}2,\\; +0{,}1,\\; +0{,}4,\\; -0{,}3] \\quad (\\text{MSE} = 0{,}075) \\qquad \\hat{y}(5) = 1{,}7(5) + 1{,}5 = \\textcolor{#D97706}{10{,}0}",
          detail:
            "Los residuos positivos y negativos suman exactamente 0 (equilibrio en el centro). El error cuadrático medio queda en 0,075 y para 5 horas la predicción es 10,0.",
        },
      ],
      conclusion:
        "OLS garantiza la recta con el menor error cuadrático posible para los datos de entrenamiento. Cuando agregas más variables de entrada, la misma idea pasa de ser una recta (2D) a un plano (3D) o un hiperplano en alta dimensión.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#D97706}{\\hat{y}} = \\textcolor{#2563EB}{w}\\,\\textcolor{#111827}{x} + \\textcolor{#059669}{b}",
      parts: [
        {
          symbolLatex: "\\hat{y}",
          colorHex: "#D97706",
          name: "Predicción estimada",
          meaning:
            "El valor continuo que arroja la recta para la entrada x. La diferencia con el valor real y es el residuo.",
        },
        {
          symbolLatex: "w",
          colorHex: "#2563EB",
          name: "Pendiente (peso)",
          meaning:
            "Cuánto cambia la predicción ŷ por cada unidad adicional en x. Signo positivo indica subida; negativo, bajada.",
        },
        {
          symbolLatex: "x",
          colorHex: "#111827",
          name: "Variable de entrada (feature)",
          meaning:
            "El valor numérico observado del ejemplo (por ejemplo, horas de estudio o metros cuadrados).",
        },
        {
          symbolLatex: "b",
          colorHex: "#059669",
          name: "Intercepto (sesgo)",
          meaning:
            "Altura donde la recta corta el eje vertical (x = 0); desplaza toda la línea hacia arriba o hacia abajo.",
        },
      ],
      note: "Al tener varias características x₁, x₂, …, x_d, la fórmula se generaliza a ŷ = w₁x₁ + w₂x₂ + … + w_d x_d + b y el objetivo sigue siendo minimizar el error cuadrático medio (MSE).",
    },
    diagramId: "regresion-lineal",
    diagramCaption:
      "Recta óptima OLS ŷ = 1,7x + 1,5 sobre los 4 estudiantes: el intercepto b fija el origen, la pendiente w indica la subida por cada hora y los segmentos rojos muestran los residuos.",
    pitfalls: [
      {
        mistake:
          "Extrapolar la recta muy lejos del rango donde tienes datos reales.",
        reality:
          "Con el ejemplo anterior, predecir 10 horas de estudio arrojaría 18,5 puntos en una escala de 0 a 10. Las relaciones lineales suelen saturarse o curvarse fuera del dominio observado.",
      },
      {
        mistake:
          "Interpretar una pendiente fuerte como prueba de causalidad.",
        reality:
          "La regresión solo captura correlación estadística. Dos variables pueden moverse juntas por una tercera causa oculta.",
      },
      {
        mistake:
          "Ignorar la presencia de outliers antes de confiar en OLS.",
        reality:
          "Como OLS minimiza errores al cuadrado, un solo punto lejano actúa como palanca y puede girar la inclinación de toda la recta.",
      },
    ],
    whenNotToUse: [
      "Cuando la nube de puntos forma una curva clara (usa regresión polinómica, splines o árboles) y los residuos muestran un patrón sistemático.",
      "Para predecir probabilidades o etiquetas binarias (usa regresión logística u otro clasificador).",
      "Si el dataset contiene outliers extremos que distorsionan la recta: considera Huber o regresión robusta.",
    ],
    tryInLab:
      "Cierra la guía y ajusta manualmente los controles de pendiente e intercepto para intentar igualar el error de OLS. Activa los residuos cuadrados, prueba el reto «Un outlier gira la recta» y cambia a la vista «De recta a plano (3D)» para ver la versión múltiple.",
    relatedConceptIds: [
      "funcion-perdida",
      "rmse-r2",
      "covarianza-correlacion",
      "outlier",
      "parametro-hiperparametro",
    ],
  },
  {
    slug: "regresion-polinomica",
    readingMinutes: 6,
    subtitle:
      "Cómo ajustar curvas suaves añadiendo potencias de x al mismo motor matemático de la regresión lineal, sin caer en sobreajuste.",
    problemStory: [
      "En el mundo real casi nada es perfectamente recto: la distancia de frenado crece con el cuadrado de la velocidad, la temperatura sube y baja a lo largo del día, y el rendimiento de un producto termina saturándose.",
      "Si intentas describir una curva con una línea recta, el modelo siempre fallará sistemáticamente en los extremos y en el centro (subajuste). La regresión polinómica resuelve esto fabricando nuevas columnas a partir de la entrada original: x², x³, …, xᵈ.",
      "Aunque el resultado visual sea una curva, el truco es que el modelo sigue siendo lineal respecto a sus pesos w. Eso permite seguir usando mínimos cuadrados (OLS) y Ridge, pero elegir un grado d demasiado alto hará que la curva persiga el ruido.",
    ],
    stepByStep: {
      intro:
        "Ajustemos un polinomio a tres puntos con forma clara de parábola: (−1, 2), (0, 1) y (1, 2), comparando grado 1 frente a grado 2.",
      datasetSummary:
        "Datos: (−1, 2) · (0, 1) · (1, 2)",
      steps: [
        {
          title: "Comprueba el límite de una recta (grado d = 1)",
          latex:
            "\\hat{y} = \\bar{y} = \\frac{2+1+2}{3} \\approx \\textcolor{#DC2626}{1{,}67} \\;\\Rightarrow\\; \\text{MSE}_{d=1} = \\frac{(1/3)^2+(-2/3)^2+(1/3)^2}{3} = \\frac{2}{9} \\approx \\textcolor{#DC2626}{0{,}222}",
          detail:
            "Como los datos son simétricos, la mejor recta posible es horizontal y pasa por 1,67. No logra doblarse hacia arriba en los extremos ni bajar en el centro.",
        },
        {
          title: "Crea la nueva característica cuadrática z = x²",
          latex:
            "(-1,\\; \\textcolor{#2563EB}{1},\\; 2), \\qquad (0,\\; \\textcolor{#2563EB}{0},\\; 1), \\qquad (1,\\; \\textcolor{#2563EB}{1},\\; 2)",
          detail:
            "La tabla ahora tiene dos entradas: x y x². Al proyectar los datos usando z = x², la relación con y se vuelve completamente recta.",
        },
        {
          title: "Ajusta el polinomio de grado d = 2",
          latex:
            "\\textcolor{#059669}{\\hat{y}} = \\textcolor{#2563EB}{1}\\,x^2 + 0\\,x + \\textcolor{#059669}{1} = x^2 + 1 \\;\\Rightarrow\\; \\text{MSE}_{d=2} = \\textcolor{#059669}{0}",
          detail:
            "Con solo un término cuadrático el error baja a cero: predice 2 en x = −1, 1 en x = 0 y 2 en x = 1 sin ninguna oscilación artificial.",
        },
        {
          title: "Vigila qué pasa si subes el grado sin control (d = 9)",
          latex:
            "\\text{Train MSE} \\to 0, \\qquad \\textcolor{#D97706}{\\text{Val MSE}} \\uparrow\\uparrow",
          detail:
            "Un polinomio de grado alto tiene demasiada libertad: se retuerce entre los puntos de entrenamiento (oscilación de Runge) y dispara el error fuera de muestra.",
        },
      ],
      conclusion:
        "Añadir potencias x², x³ convierte un modelo lineal en un ajustador de curvas muy expresivo. El grado d es el hiperparámetro clave que equilibra sesgo y varianza.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{\\hat{y}} = \\textcolor{#111827}{w_0} + \\textcolor{#2563EB}{w_1}\\,x + \\textcolor{#2563EB}{w_2}\\,x^2 + \\dots + \\textcolor{#D97706}{w_d}\\,x^{\\textcolor{#D97706}{d}}",
      parts: [
        {
          symbolLatex: "\\hat{y}",
          colorHex: "#059669",
          name: "Predicción curva",
          meaning:
            "Salida continua estimada combinando las potencias de la entrada x.",
        },
        {
          symbolLatex: "w_0",
          colorHex: "#111827",
          name: "Intercepto",
          meaning:
            "Valor de la curva cuando x = 0; desplaza toda la gráfica verticalmente.",
        },
        {
          symbolLatex: "w_1, w_2",
          colorHex: "#2563EB",
          name: "Pesos de orden bajo",
          meaning:
            "Controlan la inclinación general (lineal) y la curvatura suave (cuadrática).",
        },
        {
          symbolLatex: "d",
          colorHex: "#D97706",
          name: "Grado del polinomio",
          meaning:
            "Hiperparámetro de complejidad. Valores muy altos permiten ondas bruscas que memorizan el ruido.",
        },
      ],
      note: "Aunque x está elevada a potencias, la ecuación es lineal en los pesos w, por lo que puedes resolverla con OLS o frenar sus oscilaciones con regularización Ridge (L2).",
    },
    diagramId: "regresion-polinomica",
    diagramCaption:
      "Sobre los mismos datos curvos: grado 1 (rojo) subajusta por rigidez, grado 2 (verde) captura la forma real y grado 9 (ámbar) sobreajusta oscilando entre puntos.",
    pitfalls: [
      {
        mistake:
          "Subir el grado d hasta que el error de entrenamiento sea casi cero.",
        reality:
          "Cuanto mayor es d, más se retuerce el polinomio para tocar cada punto de ruido, perdiendo capacidad de generalizar a datos nuevos.",
      },
      {
        mistake:
          "Extrapolar con polinomios de grado alto fuera del rango de entrenamiento.",
        reality:
          "En los bordes un término como x⁹ crece a velocidad vertiginosa y produce predicciones completamente irreales.",
      },
      {
        mistake:
          "No escalar x antes de calcular potencias altas.",
        reality:
          "Si x está entre 0 y 100, entonces x⁶ llega a 10¹²; eso genera matrices mal condicionadas e inestabilidad numérica.",
      },
    ],
    whenNotToUse: [
      "Cuando los datos tienen múltiples variables y el grado es alto (el número de combinaciones polinómicas explota combinatoriamente).",
      "Si la relación presenta saltos bruscos o mesetas planas: los árboles de regresión, splines o SVR suelen funcionar mejor.",
    ],
    tryInLab:
      "Cierra la guía y ejecuta los tres retos del laboratorio en orden: primero «Underfitting con grado 1», luego «Memoriza el ruido (d = 9)» y finalmente «Rescata d = 9 con Ridge L2» para ver cómo la regularización aplana las ondas.",
    relatedConceptIds: [
      "overfitting-underfitting",
      "sesgo-varianza",
      "regularizacion",
      "rmse-r2",
    ],
  },
  {
    slug: "regularizacion-ridge-lasso",
    readingMinutes: 6,
    subtitle:
      "Cómo añadir un impuesto al tamaño de los pesos para frenar el sobreajuste y decidir si encoger (Ridge) o apagar variables (Lasso).",
    problemStory: [
      "Cuando un modelo dispone de muchas columnas —o potencias polinómicas altas— puede aprender coeficientes gigantescos que se cancelan entre sí solo para memorizar el ruido de entrenamiento. Ese equilibrio frágil suele romperse en cuanto llegan datos nuevos.",
      "La regularización frena ese exceso añadiendo una penalización a la función de pérdida proporcional al tamaño de los pesos w. Si un peso quiere crecer mucho, ahora debe justificarlo reduciendo el error de forma real.",
      "Ridge (L2) cobra el cuadrado de cada peso: encoge todas las variables con suavidad sin llevarlas nunca exactamente a cero. Lasso (L1) cobra el valor absoluto: esa esquina aguda en cero apaga variables irrelevantes dejándolas en 0. ElasticNet mezcla ambos efectos.",
    ],
    stepByStep: {
      intro:
        "Comparemos la penalización de Ridge y Lasso sobre un modelo con 1 variable útil (w₁ = 4,0) y 1 variable de ruido (w₂ = 0,4), con MSE = 0,20 y λ = 1.",
      datasetSummary:
        "Pesos actuales: w₁ = 4,0 (señal) · w₂ = 0,4 (ruido) · MSE = 0,20 · λ = 1",
      steps: [
        {
          title: "Calcula la pérdida total con Ridge (penalización L2)",
          latex:
            "\\textcolor{#2563EB}{\\mathcal{L}_{L2}} = 0{,}20 + 1\\,(4{,}0^2 + 0{,}4^2) = 0{,}20 + 16{,}16 = \\textcolor{#2563EB}{16{,}36}",
          detail:
            "Al elevar al cuadrado, el peso grande w₁ = 4 recibe una penalización enorme (16) mientras w₂ = 0,4 apenas paga 0,16. Al optimizar, Ridge encoge ambos suavemente pero rara vez anula w₂.",
        },
        {
          title: "Calcula la pérdida total con Lasso (penalización L1)",
          latex:
            "\\textcolor{#D97706}{\\mathcal{L}_{L1}} = 0{,}20 + 1\\,(|4{,}0| + |0{,}4|) = 0{,}20 + 4{,}40 = \\textcolor{#D97706}{4{,}60}",
          detail:
            "La pendiente del valor absoluto es constante incluso cerca de cero: reducir w₂ de 0,4 a 0 ahorra siempre 0,4 en la penalización, logrando que Lasso apague variables de ruido por completo.",
        },
        {
          title: "Combina ambos mundos con ElasticNet",
          latex:
            "\\textcolor{#059669}{\\mathcal{L}_{\\text{EN}}} = \\text{MSE} + \\lambda\\!\\left(\\rho\\,\\|w\\|_1 + (1-\\rho)\\,\\|w\\|_2^2\\right)",
          detail:
            "Cuando dos variables útiles están muy correlacionadas («gemelas»), Lasso tiende a elegir solo una al azar. Al mezclar L1 y L2 con ρ ∈ (0, 1), ElasticNet apaga el ruido y reparte peso entre ambas.",
        },
      ],
      conclusion:
        "Usa Ridge cuando crees que casi todas tus variables aportan un poco; usa Lasso cuando sospechas que solo unas pocas importan; usa ElasticNet cuando hay grupos de variables correlacionadas.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\mathcal{L} = \\textcolor{#DC2626}{\\text{MSE}} + \\textcolor{#111827}{\\lambda}\\left(\\textcolor{#D97706}{\\rho\\,\\|w\\|_1} + \\textcolor{#2563EB}{(1-\\rho)\\,\\|w\\|_2^2}\\right)",
      parts: [
        {
          symbolLatex: "\\text{MSE}",
          colorHex: "#DC2626",
          name: "Error de ajuste",
          meaning:
            "Empuja al modelo a acercarse a los datos de entrenamiento.",
        },
        {
          symbolLatex: "\\lambda",
          colorHex: "#111827",
          name: "Fuerza de regularización",
          meaning:
            "Hiperparámetro (≥ 0) que decide cuánto pesa el impuesto. Si λ = 0 vuelve OLS; si λ → ∞ todos los pesos tienden a 0.",
        },
        {
          symbolLatex: "\\rho\\,\\|w\\|_1",
          colorHex: "#D97706",
          name: "Término Lasso (L1)",
          meaning:
            "Suma de valores absolutos Σ|w_j|. Favorece modelos dispersos (sparse) con coeficientes exactamente iguales a 0.",
        },
        {
          symbolLatex: "(1-\\rho)\\,\\|w\\|_2^2",
          colorHex: "#2563EB",
          name: "Término Ridge (L2)",
          meaning:
            "Suma de cuadrados Σw_j². Estabiliza y encoge todos los pesos de forma continua.",
        },
      ],
      note: "La mezcla se controla con l1_ratio (ρ): ρ = 0 corresponde a Ridge puro y ρ = 1 corresponde a Lasso puro.",
    },
    diagramId: "regularizacion-ridge-lasso",
    diagramCaption:
      "Vista geométrica de la restricción en (w₁, w₂): el círculo liso de Ridge (L2) suele tocar las elipses de MSE fuera de los ejes; el rombo con esquinas de Lasso (L1) tiende a tocar en w₂ = 0.",
    pitfalls: [
      {
        mistake:
          "Aplicar Ridge o Lasso sin estandarizar antes las variables de entrada.",
        reality:
          "Una columna medida en kilómetros tendrá un peso 1.000 veces mayor que en metros y recibirá una penalización desproporcionada e injusta.",
      },
      {
        mistake:
          "Regularizar el intercepto b junto con las pendientes w.",
        reality:
          "El intercepto solo desplaza la altura media de la predicción; penalizarlo introduce sesgo innecesario.",
      },
      {
        mistake:
          "Dejar λ demasiado alto sin revisar validación cruzada.",
        reality:
          "Un impuesto excesivo aplasta incluso las variables importantes y empuja el modelo al subajuste.",
      },
    ],
    whenNotToUse: [
      "Cuando tienes muy pocas variables limpias y miles de filas (no hay riesgo de sobreajuste por alta dimensión; OLS suele bastar).",
      "Si necesitas inferir valores p o intervalos clásicos sin sesgo de encogimiento sobre un único coeficiente específico.",
    ],
    tryInLab:
      "Vuelve al laboratorio y mueve el deslizador de penalización λ sobre la trayectoria de coeficientes. Ejecuta «Lasso apaga el ruido», «Ridge encoge sin anular» y «ElasticNet con variables gemelas» para ver cómo divergen las rutas.",
    relatedConceptIds: [
      "regularizacion",
      "overfitting-underfitting",
      "normalizacion",
      "parametro-hiperparametro",
    ],
  },
  {
    slug: "regresion-arboles",
    readingMinutes: 6,
    subtitle:
      "Cómo un árbol de decisión predice números continuos partiendo el eje en tramos y asignando el promedio de cada hoja.",
    problemStory: [
      "Los árboles de decisión no solo sirven para clasificar etiquetas: también pueden predecir valores continuos como precios, tiempos de entrega o demanda diaria. La lógica de hacer preguntas de «sí / no» se mantiene intacta.",
      "La diferencia clave está en cómo mide el árbol qué tan «bueno» es un corte y qué devuelve en las hojas. En lugar de Gini o entropía, ahora usa el error cuadrático medio (MSE): busca el umbral que mejor agrupe números parecidos dentro de cada rama.",
      "Cada hoja simplemente responde el promedio de los valores reales que cayeron en ella. Por eso, en lugar de dibujar una recta inclinada, un árbol de regresión traza una función escalonada por peldaños.",
    ],
    stepByStep: {
      intro:
        "Entrenemos el primer corte de un árbol de regresión con 4 departamentos comparando su tamaño (m²) contra su precio (miles de $).",
      datasetSummary:
        "Datos: (40, 100) · (50, 110) · (90, 210) · (100, 230)",
      steps: [
        {
          title: "Calcula la predicción y el MSE en la raíz (sin cortes)",
          latex:
            "\\bar{y} = \\frac{100+110+210+230}{4} = 162{,}5 \\;\\Rightarrow\\; \\textcolor{#DC2626}{\\text{MSE}_{\\text{raíz}} = 3\\,368{,}75}",
          detail:
            "Si el árbol no hace ninguna pregunta, predice 162,5 para cualquier tamaño y comete un error enorme porque mezcla casas pequeñas y grandes.",
        },
        {
          title: "Evalúa el corte x ≤ 70 m² y promedia cada hoja",
          latex:
            "\\text{Izq }[100,110]: \\textcolor{#2563EB}{\\hat{y}=105}\\;(\\text{MSE}=25) \\qquad \\text{Der }[210,230]: \\textcolor{#D97706}{\\hat{y}=220}\\;(\\text{MSE}=100)",
          detail:
            "Las dos casas pequeñas quedan en una hoja con promedio 105 y las dos grandes en otra con promedio 220.",
        },
        {
          title: "Calcula el MSE ponderado y la reducción de error",
          latex:
            "\\text{MSE}_{\\text{split}} = \\frac{2}{4}(25) + \\frac{2}{4}(100) = \\textcolor{#059669}{62{,}5} \\quad (\\text{reducción del }\\textcolor{#059669}{98{,}1\\%})",
          detail:
            "Un solo peldaño desploma el error de 3.368,75 a 62,5. El árbol repite este proceso en cada rama hasta alcanzar la profundidad máxima o el mínimo de muestras por hoja.",
        },
      ],
      conclusion:
        "Un árbol de regresión captura relaciones no lineales y escalonadas de forma automática sin necesidad de escalar las variables, aunque su salida siempre es constante dentro de cada hoja.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{\\Delta\\text{MSE}} = \\textcolor{#DC2626}{\\text{MSE}(S)} - \\left(\\frac{|S_{\\text{izq}}|}{|S|}\\textcolor{#2563EB}{\\text{MSE}(S_{\\text{izq}})} + \\frac{|S_{\\text{der}}|}{|S|}\\textcolor{#D97706}{\\text{MSE}(S_{\\text{der}})}\\right)",
      parts: [
        {
          symbolLatex: "\\Delta\\text{MSE}",
          colorHex: "#059669",
          name: "Reducción de error cuadrático",
          meaning:
            "Criterio que el árbol maximiza en cada nodo para elegir la mejor variable y el mejor umbral de corte.",
        },
        {
          symbolLatex: "\\text{MSE}(S)",
          colorHex: "#DC2626",
          name: "Error del nodo padre",
          meaning:
            "Varianza de los valores y dentro del nodo antes de dividirlo.",
        },
        {
          symbolLatex: "S_{\\text{izq}}, S_{\\text{der}}",
          colorHex: "#2563EB",
          name: "Subgrupos resultantes",
          meaning:
            "Partición izquierda (cumple el umbral) y derecha (no lo cumple), ponderadas por la fracción de datos que reciben.",
        },
      ],
      note: "La predicción final de cada hoja coincide con la media de sus ejemplos y_i; si minimizas MAE en lugar de MSE, la predicción óptima de cada hoja pasa a ser la mediana.",
    },
    diagramId: "regresion-arboles",
    diagramCaption:
      "Un corte en x = 70 divide el plano en dos hojas planas: ŷ = 105 a la izquierda y ŷ = 220 a la derecha, reduciendo el MSE en un 98,1%.",
    pitfalls: [
      {
        mistake:
          "Intentar predecir valores fuera del rango observado (extrapolación).",
        reality:
          "Para una casa de 300 m² el árbol devolverá exactamente 220 (el valor de la última hoja). Los árboles nunca proyectan tendencias lineales más allá del dato máximo.",
      },
      {
        mistake:
          "Permitir profundidad ilimitada con min_samples_leaf = 1.",
        reality:
          "La curva se convierte en una escalera irregular que pasa por cada punto individual de ruido y falla al generalizar.",
      },
    ],
    whenNotToUse: [
      "Series temporales con tendencia creciente donde necesitas extrapolar hacia el futuro.",
      "Relaciones suaves y estrictamente lineales: una regresión lineal o polinómica usa muchísimos menos parámetros y produce curvas continuas.",
      "Si buscas estabilidad y precisión máxima en datos tabulares: combina muchos árboles con Random Forest o Gradient Boosting.",
    ],
    tryInLab:
      "Regresa al laboratorio y prueba «Un solo corte (stump)», «Escalera que memoriza» y «Poda por mínimo de hojas» mientras ajustas la profundidad máxima y el tamaño mínimo de hoja.",
    relatedConceptIds: [
      "funcion-perdida",
      "overfitting-underfitting",
      "varianza-desviacion",
      "parametro-hiperparametro",
    ],
  },
  {
    slug: "svr",
    readingMinutes: 6,
    subtitle:
      "Regresión con margen de tolerancia: ignora errores pequeños dentro de un tubo ±ε y deja que solo los puntos exteriores moldeen la curva.",
    problemStory: [
      "Mientras la regresión lineal clásica intenta minimizar hasta el más mínimo error en todos los puntos, SVR (Support Vector Regression) adopta una postura pragmática: «si te desvías menos que una tolerancia ε, te considero perfecto y no te cobro nada».",
      "Geométricamente, eso dibuja un tubo o banda de ancho ±ε alrededor de la curva estimada. Los puntos que caen dentro de la banda no influyen en la inclinación ni en la forma del modelo.",
      "Solo los puntos que se salen del tubo —o tocan exactamente sus bordes— se convierten en vectores de soporte y tiran de la curva de forma lineal. Con un kernel como RBF, ese tubo puede doblarse suavemente para seguir curvas no lineales.",
    ],
    stepByStep: {
      intro:
        "Evaluemos la pérdida ε-insensible para una recta ŷ = x con tubo de tolerancia ε = 1,0 y penalización C = 1 sobre cuatro observaciones.",
      datasetSummary:
        "Recta ŷ = x · Tubo ε = 1,0 · P₁=(1, 1,4) · P₂=(2, 1,5) · P₃=(3, 4,5) · P₄=(4, 8,0)",
      steps: [
        {
          title: "Comprueba los puntos dentro del tubo (P₁ y P₂)",
          latex:
            "|e_1| = 0{,}4 \\le 1 \\;\\Rightarrow\\; \\textcolor{#059669}{\\xi_1 = 0} \\qquad |e_2| = 0{,}5 \\le 1 \\;\\Rightarrow\\; \\textcolor{#059669}{\\xi_2 = 0}",
          detail:
            "Ambos errores son más pequeños que el radio ε = 1,0. No generan pérdida ni actúan como vectores de soporte.",
        },
        {
          title: "Mide el exceso de los puntos fuera del tubo (P₃ y P₄)",
          latex:
            "\\textcolor{#D97706}{\\xi_3} = |4{,}5 - 3| - 1{,}0 = \\textcolor{#D97706}{0{,}5} \\qquad \\textcolor{#DC2626}{\\xi_4} = |8{,}0 - 4| - 1{,}0 = \\textcolor{#DC2626}{3{,}0}",
          detail:
            "Estos dos puntos sí caen fuera del tubo y se convierten en vectores de soporte. La distancia más allá del borde es su variable de holgura ξ.",
        },
        {
          title: "Suma la pérdida lineal total frente al castigo de MSE",
          latex:
            "\\text{Pérdida}_{\\varepsilon} = 0 + 0 + 0{,}5 + 3{,}0 = \\textcolor{#2563EB}{3{,}5} \\qquad (\\text{vs } 4^2 = \\textcolor{#DC2626}{16}\\text{ solo por }P_4\\text{ en MSE})",
          detail:
            "Porque SVR cobra el exceso de manera lineal y no al cuadrado, el outlier P₄ ejerce mucha menos palanca que en mínimos cuadrados ordinarios.",
        },
      ],
      conclusion:
        "SVR produce modelos dispersos (solo recuerda los vectores de soporte) y robustos frente a pequeños ruidos y outliers. El hiperparámetro ε fija la tolerancia y C controla cuánto se penaliza salirse del tubo.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\min\\; \\frac{1}{2}\\textcolor{#2563EB}{\\|w\\|^2} + \\textcolor{#111827}{C} \\sum_{i=1}^{n} \\max\\!\\left(0,\\; |y_i - \\hat{y}_i| - \\textcolor{#D97706}{\\varepsilon}\\right)",
      parts: [
        {
          symbolLatex: "\\|w\\|^2",
          colorHex: "#2563EB",
          name: "Control de planitud",
          meaning:
            "Minimizar la norma de los pesos favorece una curva suave y regularizada que evite oscilar.",
        },
        {
          symbolLatex: "C",
          colorHex: "#111827",
          name: "Penalización por holgura",
          meaning:
            "Si C es alto, el modelo persigue con rigor los puntos fuera del tubo; si C es bajo, prefiere una curva más plana.",
        },
        {
          symbolLatex: "\\varepsilon",
          colorHex: "#D97706",
          name: "Radio del tubo de tolerancia",
          meaning:
            "Define el margen de error gratuito. Si ε es demasiado ancho, casi todo cabe dentro y la curva se vuelve indiferente.",
        },
      ],
      note: "Aquí C cumple el papel inverso al parámetro λ de Ridge (más C = menos regularización). Al combinar SVR con un kernel RBF aparece γ (gamma), que controla el alcance local de cada vector de soporte: valores altos hacen la curva muy sinuosa y propensa al sobreajuste.",
    },
    diagramId: "svr",
    diagramCaption:
      "La banda azul de ancho ±ε ignora a P₁ y P₂ (pérdida 0). Solo P₃ y P₄ quedan fuera del tubo y actúan como vectores de soporte con holguras ξ₃ = 0,5 y ξ₄ = 3,0.",
    pitfalls: [
      {
        mistake:
          "Fijar ε mayor que la variación real de tus datos.",
        reality:
          "Si todos los puntos caben dentro del tubo, la pérdida es cero para una línea completamente plana y el modelo deja de aprender.",
      },
      {
        mistake:
          "Ejecutar SVR con kernel RBF sin escalar las entradas.",
        reality:
          "El kernel RBF mide distancias euclidianas: si una variable tiene una escala mucho mayor, distorsiona la forma del tubo y el efecto de γ.",
      },
    ],
    whenNotToUse: [
      "Datasets muy grandes (decenas o cientos de miles de filas), porque SVR con kernel tiene coste computacional cuadrático a cúbico.",
      "Cuando necesitas probabilidades o intervalos predictivos calibrados directamente desde la salida del modelo.",
    ],
    tryInLab:
      "Vuelve al laboratorio y juega con el ancho del tubo ε, la penalización C y γ. Prueba los tres retos: «Tubo ancho = modelo indiferente», «Tubo estrecho y C alto» y «Resistencia a outliers».",
    relatedConceptIds: [
      "kernel-trick",
      "outlier",
      "normalizacion",
      "regularizacion",
      "parametro-hiperparametro",
    ],
  },
];
