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
];
