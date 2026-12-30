import type { GuideDefinition } from "./types";

export const RL_TIMESERIES_GUIDES: GuideDefinition[] = [
  {
    slug: "bandits",
    readingMinutes: 6,
    subtitle:
      "El dilema fundamental del aprendizaje por refuerzo: ¿explotar lo que ya funciona bien o explorar opciones inciertas que podrían ser mejores?",
    problemStory: [
      "Imagina entrar a un casino con varias máquinas tragamonedas (bandits) cuyas probabilidades de premio desconoces —o diseñar un experimento A/B en una web con tres versiones de un botón—. Cada tirada te da una recompensa y una pista adicional sobre qué tan buena es esa opción.",
      "Si eliges siempre la primera máquina que te dio un buen premio (explotación pura), podrías pasarte todo el día en una opción mediocre sin descubrir que la de al lado paga mucho mejor. Si pruebas todas al azar para siempre (exploración excesiva), desperdicias demasiadas tiradas en opciones malas.",
      "Estrategias como ε-greedy reservan una pequeña fracción ε de tiradas al azar, mientras UCB1 y Thompson Sampling son más inteligentes: añaden un «bono de incertidumbre» a los brazos poco probados para explorar con criterio y concentrarse pronto en el ganador.",
    ],
    stepByStep: {
      intro:
        "Tras t = 20 tiradas, comparemos el Brazo A (probado 18 veces, media 0,50) frente al Brazo B (probado solo 2 veces, media 0,40) usando UCB1 con c = 1,4.",
      datasetSummary:
        "t = 20 (ln 20 ≈ 3,00) · A: N=18, Q=0,50 · B: N=2, Q=0,40 · c = 1,4",
      steps: [
        {
          title: "Compara qué haría explotación pura (ε = 0)",
          latex:
            "Q(A) = \\textcolor{#2563EB}{0{,}50} > Q(B) = 0{,}40 \\;\\Rightarrow\\; \\text{elige siempre A y nunca investiga B}",
          detail:
            "Con solo 2 tiradas en B, su media 0,40 es pura estadística incierta; quizá B paga realmente 0,80.",
        },
        {
          title: "Calcula el bono de incertidumbre UCB1 de ambos brazos",
          latex:
            "\\text{Bono}_A = 1{,}4\\sqrt{\\frac{3{,}00}{18}} \\approx \\textcolor{#2563EB}{0{,}57} \\qquad \\text{Bono}_B = 1{,}4\\sqrt{\\frac{3{,}00}{2}} \\approx \\textcolor{#D97706}{1{,}71}",
          detail:
            "Como B tiene muy pocas muestras (N_B = 2), su intervalo de confianza superior es tres veces más ancho que el de A.",
        },
        {
          title: "Suma valor estimado + bono y decide la próxima tirada",
          latex:
            "\\text{UCB}_A = 0{,}50 + 0{,}57 = \\textcolor{#2563EB}{1{,}07} \\qquad \\text{UCB}_B = 0{,}40 + 1{,}71 = \\textcolor{#059669}{2{,}11} \\;\\Rightarrow\\; \\text{prueba B}",
          detail:
            "UCB1 elige probar B ahora. Si B sigue siendo peor, su bono se encogerá rápidamente al crecer N_B y el algoritmo volverá a explotar A de forma automática.",
        },
      ],
      conclusion:
        "El éxito se mide minimizando el arrepentimiento (regret): la diferencia acumulada entre lo que ganaste y lo que habrías ganado eligiendo siempre el mejor brazo desde el inicio.",
    },
    formulaBreakdown: {
      mainLatex:
        "A_t = \\arg\\max_a \\left(\\textcolor{#2563EB}{Q_t(a)} + \\textcolor{#111827}{c}\\,\\textcolor{#D97706}{\\sqrt{\\frac{\\ln t}{N_t(a)}}}\\right)",
      parts: [
        {
          symbolLatex: "Q_t(a)",
          colorHex: "#2563EB",
          name: "Valor estimado (explotación)",
          meaning:
            "Promedio de recompensas observadas hasta ahora para el brazo a.",
        },
        {
          symbolLatex: "\\sqrt{\\ln t / N_t(a)}",
          colorHex: "#D97706",
          name: "Bono de incertidumbre (exploración)",
          meaning:
            "Alto cuando un brazo se ha probado poco; decrece hacia cero a medida que N_t(a) aumenta.",
        },
        {
          symbolLatex: "c",
          colorHex: "#111827",
          name: "Nivel de confianza",
          meaning:
            "Hiperparámetro que controla qué tan agresivamente explora UCB1 antes de asentarse.",
        },
      ],
      note: "Thompson Sampling logra el mismo efecto autorregulado manteniendo una distribución posterior (Beta) para cada brazo y sorteando una muestra antes de decidir.",
    },
    diagramId: "bandits",
    diagramCaption:
      "Aunque A tiene mayor media observada (0,50 vs 0,40), UCB1 otorga un bono grande a B por tener solo 2 tiradas (1,71 vs 0,57), impulsando una exploración inteligente.",
    pitfalls: [
      {
        mistake:
          "Dejar ε = 0 (explotación pura) en entornos con ruido.",
        reality:
          "El algoritmo se casa con el primer brazo afortunado y puede acumular un regret enorme sin probar nunca la mejor alternativa.",
      },
      {
        mistake:
          "Mantener una ε alta y constante durante miles de tiradas.",
        reality:
          "Aunque ya sepas cuál es el ganador, seguirás desperdiciando ε% de tus oportunidades en opciones peores (regret lineal).",
      },
    ],
    whenNotToUse: [
      "Cuando tus acciones cambian el estado futuro del mundo (por ejemplo, moverte por un mapa o jugar ajedrez): ahí necesitas aprendizaje por refuerzo completo como Q-Learning.",
    ],
    tryInLab:
      "Cierra la guía y prueba los tres retos del laboratorio: «Explotación pura (ε = 0)», «Explorar demasiado sale caro» y «UCB1 y Thompson se autorregulan» moviendo el horizonte de tiradas, ε y c.",
    relatedConceptIds: [
      "exploracion-explotacion",
      "politica-recompensa-gamma",
      "probabilidad-bayes",
      "parametro-hiperparametro",
    ],
  },
  {
    slug: "q-learning",
    readingMinutes: 6,
    subtitle:
      "Cómo un agente aprende a llegar a la meta esquivando peligros sin mapa previo, actualizando valores Q(s, a) con la ecuación de Bellman.",
    problemStory: [
      "En Q-Learning un agente vive dentro de un entorno (como un laberinto Gridworld) donde cada acción tiene un coste pequeño o un peligro (acantilado) y solo al final espera una gran recompensa. Al principio el agente no sabe nada: prueba acciones al azar y anota lo que ocurre.",
      "Su cerebro es una tabla Q(s, a) que estima cuánto premio total futuro espera recibir si estando en el estado s toma la acción a y actúa bien de ahí en adelante.",
      "Después de cada paso, aplica la ecuación de Bellman por diferencias temporales: compara lo que creía (Q actual) contra la recompensa real recibida más el mejor valor futuro posible en la nueva casilla, descontado por un factor γ entre 0 y 1.",
    ],
    stepByStep: {
      intro:
        "Veamos una sola actualización Q-Learning cuando un agente pasa de s a s′ (vecina de la meta, donde máx Q = +10), recibiendo r = −1 con Q(s,a) = 0 y tasa α = 0,5.",
      datasetSummary:
        "Q(s,a) = 0 · r = −1 · máx Q(s′, a′) = +10 · α = 0,5 · Comparando γ = 0,9 vs γ = 0,2",
      steps: [
        {
          title: "Con agente previsor (factor de descuento γ = 0,9)",
          latex:
            "\\text{Obj} = -1 + \\textcolor{#059669}{0{,}9}(10) = +8{,}0 \\;\\Rightarrow\\; Q_{\\text{nuevo}} = 0 + 0{,}5\\,(8{,}0 - 0) = \\textcolor{#059669}{+4{,}0}",
          detail:
            "El agente valora mucho la recompensa futura de la meta (+10) y propaga con fuerza ese atractivo hacia la casilla anterior (+4,0).",
        },
        {
          title: "Con agente miope (factor de descuento γ = 0,2)",
          latex:
            "\\text{Obj} = -1 + \\textcolor{#D97706}{0{,}2}(10) = +1{,}0 \\;\\Rightarrow\\; Q_{\\text{nuevo}} = 0 + 0{,}5\\,(1{,}0 - 0) = \\textcolor{#D97706}{+0{,}5}",
          detail:
            "Al descontar tan agresivamente el futuro, el atractivo de la meta casi no llega hacia atrás y el agente se enfoca solo en el paso inmediato.",
        },
        {
          title: "Repite episodios hasta propagar la ruta óptima",
          latex:
            "\\text{Meta } (+10) \\to s' \\to s \\to \\dots \\to \\text{Inicio}",
          detail:
            "Episodio tras episodio, los valores Q positivos retroceden casilla por casilla desde la meta hasta dibujar una política óptima completa.",
        },
      ],
      conclusion:
        "Q-Learning es off-policy: aprende el valor de la acción futura óptima (máx Q) aunque durante el entrenamiento siga explorando con ε-greedy para descubrir atajos o peligros.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{Q(s,a)} \\leftarrow Q(s,a) + \\textcolor{#2563EB}{\\alpha}\\left[\\textcolor{#D97706}{r} + \\textcolor{#111827}{\\gamma}\\max_{a'} Q(s',a') - Q(s,a)\\right]",
      parts: [
        {
          symbolLatex: "Q(s,a)",
          colorHex: "#059669",
          name: "Valor estado-acción",
          meaning:
            "Recompensa total descontada esperada al tomar la acción a en el estado s.",
        },
        {
          symbolLatex: "\\alpha",
          colorHex: "#2563EB",
          name: "Tasa de aprendizaje",
          meaning:
            "Cuánto peso damos a la experiencia nueva frente a la estimación previa guardada en la tabla.",
        },
        {
          symbolLatex: "r",
          colorHex: "#D97706",
          name: "Recompensa inmediata",
          meaning:
            "Señal recibida justo tras ejecutar la acción (ej. −1 por paso, −100 al caer al acantilado, +10 en la meta).",
        },
        {
          symbolLatex: "\\gamma",
          colorHex: "#111827",
          name: "Factor de descuento (0 a 1)",
          meaning:
            "Valores cercanos a 0 crean un agente miope; valores cercanos a 1 (p. ej. 0,95) planifican a largo plazo.",
        },
      ],
      note: "Cuando el número de estados es inmenso (píxeles de un videojuego o robótica continua), la tabla Q(s,a) se sustituye por una red neuronal (Deep Q-Network / DQN).",
    },
    diagramId: "q-learning",
    diagramCaption:
      "Retroceso del valor desde la meta (+10) hacia la casilla s: con γ = 0,9 la señal llega fuerte (+4,0), mientras con γ = 0,2 se atenúa casi por completo (+0,5).",
    pitfalls: [
      {
        mistake:
          "Usar un γ demasiado bajo en laberintos o tareas con recompensas tardías.",
        reality:
          "El incentivo de la meta se diluye antes de alcanzar el punto de partida y el agente deambula sin propósito.",
      },
      {
        mistake:
          "Mantener ε muy alta en mapas con acantilados cerca del camino óptimo.",
        reality:
          "Como Q-Learning aprende la ruta más corta pegada al acantilado, una exploración aleatoria alta lo arrojará repetidamente al peligro durante el entrenamiento.",
      },
    ],
    whenNotToUse: [
      "Espacios de estados continuos o gigantescos sin aproximación funcional (usa DQN, PPO o Actor-Critic).",
      "Entornos donde explorar a ciegas tiene coste real irreversible en el mundo físico sin simulador.",
    ],
    tryInLab:
      "Vuelve al laboratorio del Gridworld 6×6 y ejecuta «Entrena 100 episodios», «Agente miope (γ = 0.20)» y «Acantilado con exploración alta» para ver el mapa de calor Q propagándose.",
    relatedConceptIds: [
      "politica-recompensa-gamma",
      "exploracion-explotacion",
      "learning-rate",
      "parametro-hiperparametro",
    ],
  },
  {
    slug: "series-temporales",
    readingMinutes: 6,
    subtitle:
      "Pronosticar en el tiempo sin hacer trampas: descomponer nivel, tendencia y estacionalidad (Holt-Winters) y estabilizar con diferenciación (ARIMA).",
    problemStory: [
      "En una serie temporal (ventas mensuales, demanda eléctrica, sensores), el orden de las filas es sagrado: el valor de hoy suele parecerse al de ayer y repetir ciclos cada semana o cada año. Por eso mezclar fechas al azar para validar es una trampa grave que filtra el futuro en el pasado.",
      "El suavizado exponencial de Holt-Winters separa la serie en tres piezas intuitivas: nivel actual (α), tendencia de subida o bajada (β) y estacionalidad repetitiva (γ), dando más peso a los datos recientes.",
      "Por su parte, los modelos ARIMA buscan primero volver estacionaria la serie (media y varianza constantes) restando cada valor al anterior (diferenciación d), para luego predecir con sus rezagos pasados (AR) y errores previos (MA).",
    ],
    stepByStep: {
      intro:
        "Tomemos una serie con tendencia creciente y = [100, 104, 109, 113, 118] para ilustrar la diferenciación d = 1 y el suavizado exponencial (α = 0,5).",
      datasetSummary:
        "Serie y = [100, 104, 109, 113, 118] · Último pronóstico Δ̂₄ = 4,4 · α = 0,5",
      steps: [
        {
          title: "Diferencia la serie (d = 1) para quitar la tendencia",
          latex:
            "\\textcolor{#2563EB}{\\Delta y} = [104-100,\\; 109-104,\\; 113-109,\\; 118-113] = \\textcolor{#2563EB}{[+4,\\; +5,\\; +4,\\; +5]}",
          detail:
            "La serie original subía sin parar (no estacionaria), pero sus diferencias oscilan de manera estable alrededor de +4,5 (estacionaria).",
        },
        {
          title: "Aplica suavizado exponencial al último cambio (Δ₄ = 5,0)",
          latex:
            "\\hat{\\Delta}_5 = 0{,}5\\,(5{,}0) + (1 - 0{,}5)\\,(4{,}4) = \\textcolor{#D97706}{4{,}7}",
          detail:
            "α = 0,5 promedia en partes iguales la observación más reciente (5,0) y la creencia previa (4,4). Con α muy baja la respuesta se vuelve lenta.",
        },
        {
          title: "Reconstruye el pronóstico en la escala original",
          latex:
            "\\textcolor{#059669}{\\hat{y}_6} = y_5 + \\hat{\\Delta}_5 = 118 + 4{,}7 = \\textcolor{#059669}{122{,}7}",
          detail:
            "Deshaciendo la diferenciación obtenemos un pronóstico realista que respeta la tendencia creciente de la serie.",
        },
      ],
      conclusion:
        "Antes de modelar una serie temporal, separa siempre por fecha (validación cronológica), revisa si hay tendencia o estacionalidad y evalúa el error contra una línea base simple (como repetir el último valor o ciclo anterior).",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{\\hat{y}_{t+1}} = \\textcolor{#111827}{\\alpha}\\,\\textcolor{#2563EB}{y_t} + (1 - \\textcolor{#111827}{\\alpha})\\,\\textcolor{#D97706}{\\hat{y}_t}, \\qquad \\Delta y_t = y_t - y_{t-1}",
      parts: [
        {
          symbolLatex: "\\hat{y}_{t+1}",
          colorHex: "#059669",
          name: "Pronóstico del próximo paso",
          meaning:
            "Estimación ponderada entre el último dato observado y el pronóstico anterior.",
        },
        {
          symbolLatex: "\\alpha",
          colorHex: "#111827",
          name: "Suavizado de nivel (0 a 1)",
          meaning:
            "α cercana a 1 reacciona rápido a cambios recientes; α baja suaviza el ruido pero responde lento.",
        },
        {
          symbolLatex: "y_t",
          colorHex: "#2563EB",
          name: "Observación real más reciente",
          meaning:
            "El valor actual medido en el instante t.",
        },
        {
          symbolLatex: "\\hat{y}_t",
          colorHex: "#D97706",
          name: "Pronóstico previo",
          meaning:
            "La estimación acumulada que resume toda la historia pasada con decaimiento exponencial.",
        },
      ],
      note: "Holt-Winters añade dos parámetros equivalentes: β para la pendiente (tendencia) y γ para la amplitud del ciclo repetitivo (estacionalidad). ARIMA(p,d,q) combina p términos autorregresivos, d diferenciaciones y q términos de media móvil.",
    },
    diagramId: "series-temporales",
    diagramCaption:
      "Arriba: serie creciente original con pronóstico ŷ₆ = 122,7. Abajo: tras aplicar d = 1, las diferencias Δy oscilan de forma estable alrededor de 4,5 (estacionaria).",
    pitfalls: [
      {
        mistake:
          "Mezclar fechas aleatoriamente al dividir entrenamiento y prueba.",
        reality:
          "Es fuga temporal (data leakage): el modelo entrena viendo el futuro para predecir el pasado. Divide siempre de forma cronológica o con validación walk-forward.",
      },
      {
        mistake:
          "Dejar d = 0 cuando la serie tiene una tendencia clara.",
        reality:
          "Un modelo sin diferenciación ni tendencia tiende a regresar hacia la media histórica y subestima sistemáticamente las subidas recientes.",
      },
    ],
    whenNotToUse: [
      "Pronósticos a horizontes muy largos en entornos que sufren cambios bruscos de régimen sin variables externas (exógenas).",
      "Datos sin orden temporal real ni autocorrelación entre filas consecutivas.",
    ],
    tryInLab:
      "Regresa al laboratorio y prueba los tres retos: «La estacionalidad en Ventas», «Diferenciación d = 0 vs. d = 1» y «Suavizado demasiado lento» ajustando Nivel (α), Tendencia (β) y Estacionalidad (γ).",
    relatedConceptIds: [
      "estacionariedad-autocorrelacion",
      "train-val-test",
      "validacion-cruzada",
      "rmse-r2",
    ],
  },
];
