import type { GuideDefinition } from "./types";

export const ENSEMBLES_GUIDES: GuideDefinition[] = [
  {
    slug: "bagging",
    readingMinutes: 6,
    subtitle:
      "Cómo reducir drásticamente la varianza de modelos inestables entrenando múltiples copias en paralelo sobre muestras bootstrap y promediando sus votos.",
    problemStory: [
      "Un árbol de decisión profundo aprende patrones muy detallados, pero tiene un defecto grave: es extremadamente nervioso. Si cambias unas pocas filas de tu tabla de entrenamiento, la estructura entera del árbol cambia y sus predicciones saltan.",
      "Bagging (Bootstrap Aggregating) aplica la sabiduría de las multitudes: toma B muestras aleatorias con reemplazo del tamaño original (muestras bootstrap), entrena un modelo independiente en cada una y promedia todas las respuestas.",
      "Al promediar modelos distintos, los errores aleatorios de cada copia se compensan entre sí mientras la señal verdadera se refuerza. Además, cada muestra bootstrap deja fuera cerca del 36,8% de los datos originales, que pueden usarse gratis como validación Out-of-Bag (OOB).",
    ],
    stepByStep: {
      intro:
        "Supongamos que queremos predecir un valor real y = 10 usando 4 árboles bootstrap independientes, cada uno con varianza individual σ² = 16.",
      datasetSummary:
        "Valor real y = 10 · Predicciones de los 4 árboles: [13, 7, 12, 8] · Varianza individual σ² = 16",
      steps: [
        {
          title: "Genera B = 4 muestras bootstrap (con reemplazo)",
          latex:
            "D_1,\\; D_2,\\; D_3,\\; D_4 \\quad (\\text{cada una deja fuera } \\approx 36{,}8\\%\\text{ de las filas})",
          detail:
            "Cada muestra tiene el mismo tamaño que el dataset original, pero algunas filas se repiten y otras no aparecen. Esas filas excluidas forman el conjunto Out-of-Bag (OOB) para validar cada árbol.",
        },
        {
          title: "Entrena un árbol independiente en paralelo sobre cada muestra",
          latex:
            "\\hat{f}_1=13,\\quad \\hat{f}_2=7,\\quad \\hat{f}_3=12,\\quad \\hat{f}_4=8",
          detail:
            "Cada árbol individual se desvía bastante del valor real 10 (unos por arriba, otros por abajo), reflejando su alta varianza.",
        },
        {
          title: "Promedia las predicciones y mide la caída de varianza",
          latex:
            "\\textcolor{#059669}{\\hat{f}_{\\text{bag}}} = \\frac{13+7+12+8}{4} = \\textcolor{#059669}{10{,}0} \\qquad \\text{Var}(\\bar{f}) = \\frac{\\textcolor{#DC2626}{16}}{\\textcolor{#2563EB}{4}} = \\textcolor{#059669}{4{,}0}",
          detail:
            "El comité acierta exactamente 10,0 y, si los modelos fueran independientes, la varianza se divide entre B = 4 (baja de 16 a 4).",
        },
      ],
      conclusion:
        "Bagging ataca específicamente la varianza sin aumentar el sesgo. Como todos los modelos se entrenan de forma independiente, es ideal para ejecutarse en paralelo.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{\\hat{f}_{\\text{bag}}(x)} = \\frac{1}{\\textcolor{#2563EB}{B}} \\sum_{b=1}^{\\textcolor{#2563EB}{B}} \\textcolor{#D97706}{\\hat{f}_b(x)}",
      parts: [
        {
          symbolLatex: "\\hat{f}_{\\text{bag}}(x)",
          colorHex: "#059669",
          name: "Predicción del ensemble",
          meaning:
            "Promedio numérico en regresión o voto mayoritario en clasificación sobre todos los modelos base.",
        },
        {
          symbolLatex: "B",
          colorHex: "#2563EB",
          name: "Número de modelos base",
          meaning:
            "Cantidad de muestras bootstrap entrenadas. Más modelos estabilizan la salida sin provocar sobreajuste.",
        },
        {
          symbolLatex: "\\hat{f}_b(x)",
          colorHex: "#D97706",
          name: "Modelo b entrenado en bootstrap",
          meaning:
            "Cada estimador individual (típicamente un árbol profundo de baja bias y alta varianza).",
        },
      ],
      note: "La fórmula supone modelos poco correlacionados: en la práctica, si todos los árboles usan las mismas variables dominantes, la varianza deja de bajar y conviene Random Forest.",
    },
    diagramId: "bagging",
    diagramCaption:
      "Un mismo dataset genera 4 muestras bootstrap en paralelo; los 4 árboles cometen errores individuales opuestos [13, 7, 12, 8] que se cancelan al promediar en 10,0.",
    pitfalls: [
      {
        mistake:
          "Aplicar Bagging sobre un modelo rígido con alto sesgo (como una recta en datos curvos).",
        reality:
          "Promediar 50 rectas distintas sigue produciendo una recta: Bagging reduce varianza, nunca corrige un subajuste estructural.",
      },
      {
        mistake:
          "Esperar mejoras mágicas al usar Bagging con regresión lineal OLS limpia.",
        reality:
          "OLS ya tiene baja varianza cuando hay suficientes datos; todas las copias bootstrap darán casi la misma recta.",
      },
    ],
    whenNotToUse: [
      "Modelos base con alto sesgo (usa Boosting o modelos más expresivos).",
      "Si una sola variable domina tanto el problema que todos los árboles se vuelven idénticos (pasa a Random Forest).",
    ],
    tryInLab:
      "Vuelve al laboratorio y recorre el deslizador de árbol individual para comprobar lo inestable que es cada copia. Después prueba los retos «El poder del promedio (31 árboles)» y «Bagging no cura el alto sesgo».",
    relatedConceptIds: [
      "bootstrap",
      "sesgo-varianza",
      "overfitting-underfitting",
      "validacion-cruzada",
    ],
  },
  {
    slug: "random-forest",
    readingMinutes: 6,
    subtitle:
      "Bagging con un ingrediente extra decisivo: en cada corte solo ve un subconjunto aleatorio de variables para descorrelacionar los árboles.",
    problemStory: [
      "Cuando aplicas Bagging a árboles de decisión sobre un problema donde hay una o dos columnas muy potentes, casi todos los árboles eligen exactamente la misma pregunta en la raíz. Se vuelven clones muy parecidos, y promediar clones que se equivocan igual casi no reduce el error.",
      "Random Forest rompe esa clonación con una regla brillante: en cada nodo de cada árbol, prohíbe mirar todas las columnas y solo permite elegir el mejor corte entre un subconjunto aleatorio (normalmente √d en clasificación o d/3 en regresión).",
      "Gracias a eso, algunos árboles se ven obligados a descubrir señales secundarias. Los errores individuales se descorrelacionan, el promedio se vuelve mucho más estable y el bosque captura fronteras curvas complejas sin sobreajustar fácilmente.",
    ],
    stepByStep: {
      intro:
        "Comparemos la varianza de un comité de B = 20 árboles (cada uno con σ² = 10) cuando la correlación ρ entre pares de árboles baja gracias a la aleatoriedad en features.",
      datasetSummary:
        "B = 20 árboles · Varianza individual σ² = 10 · Bagging (ρ = 0,70) vs Random Forest (ρ = 0,20)",
      steps: [
        {
          title: "Evalúa la varianza del Bagging puro (árboles clones, ρ = 0,70)",
          latex:
            "\\textcolor{#DC2626}{\\text{Var}_{\\text{bag}}} = 0{,}70(10) + \\frac{1 - 0{,}70}{20}(10) = 7{,}00 + 0{,}15 = \\textcolor{#DC2626}{7{,}15}",
          detail:
            "Aunque agregues 1.000 árboles más, el primer término (ρσ² = 7,00) nunca desaparece: la correlación actúa como un piso duro.",
        },
        {
          title: "Evalúa la varianza de Random Forest (max_features ≈ √d, ρ = 0,20)",
          latex:
            "\\textcolor{#059669}{\\text{Var}_{\\text{RF}}} = 0{,}20(10) + \\frac{1 - 0{,}20}{20}(10) = 2{,}00 + 0{,}40 = \\textcolor{#059669}{2{,}40}",
          detail:
            "Al ocultar temporalmente las columnas dominantes en muchos nodos, ρ cae de 0,70 a 0,20 y la varianza del bosque se reduce casi tres veces.",
        },
        {
          title: "Observa el efecto de añadir más árboles (B → ∞)",
          latex:
            "\\lim_{B\\to\\infty} \\text{Var}(\\bar{f}) = \\textcolor{#2563EB}{\\rho\\,\\sigma^2}",
          detail:
            "El segundo término tiende a 0 sin penalización por sobreajuste: añadir más árboles siempre estabiliza la estimación a cambio de algo más de tiempo y memoria.",
        },
      ],
      conclusion:
        "Random Forest combina dos fuentes de diversidad —muestras bootstrap y selección aleatoria de variables por nodo— logrando uno de los algoritmos más fiables y fáciles de usar en datos tabulares.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\text{Var}(\\bar{f}) = \\textcolor{#D97706}{\\rho\\,\\sigma^2} + \\frac{1 - \\textcolor{#D97706}{\\rho}}{\\textcolor{#2563EB}{B}}\\,\\sigma^2",
      parts: [
        {
          symbolLatex: "\\rho",
          colorHex: "#D97706",
          name: "Correlación entre árboles",
          meaning:
            "Mide qué tan parecidos son dos árboles del bosque. Bajar ρ con max_features es el secreto principal de Random Forest.",
        },
        {
          symbolLatex: "\\sigma^2",
          colorHex: "#DC2626",
          name: "Varianza de un árbol individual",
          meaning:
            "Inestabilidad propia de un árbol profundo entrenado sobre una sola muestra.",
        },
        {
          symbolLatex: "B",
          colorHex: "#2563EB",
          name: "Número de árboles",
          meaning:
            "A mayor B, desaparece el segundo término y la predicción converge suavemente al piso ρσ².",
        },
      ],
      note: "Random Forest no requiere escalar variables, maneja bien relaciones no lineales y ofrece una estimación de importancia de características (aunque conviene preferir permutation importance frente a la basada en Gini).",
    },
    diagramId: "random-forest",
    diagramCaption:
      "Al restringir las variables candidatas en cada nodo, la correlación entre árboles cae de 0,70 a 0,20 y el piso de varianza del ensemble se desploma de 7,15 a 2,40.",
    pitfalls: [
      {
        mistake:
          "Creer que subir el número de árboles de 100 a 500 provoca sobreajuste.",
        reality:
          "En Random Forest los árboles se promedian en paralelo; sumar más árboles reduce varianza y nunca aumenta el sobreajuste (lo que sí puede sobreajustar es una profundidad mal controlada en datos muy ruidosos).",
      },
      {
        mistake:
          "Esperar que un bosque de regresión extrapole una tendencia creciente futura.",
        reality:
          "Al promediar hojas constantes, Random Forest nunca predice valores por encima del máximo ni por debajo del mínimo visto en entrenamiento.",
      },
    ],
    whenNotToUse: [
      "Cuando necesitas un modelo minúsculo e instantáneo en dispositivos con muy poca memoria (decenas de árboles profundos pesan bastante).",
      "Si buscas la máxima precisión en competencias tabulares muy estructuradas (Gradient Boosting / XGBoost / LightGBM suelen rendir ligeramente mejor).",
    ],
    tryInLab:
      "Cierra esta guía y compara el reto «Un árbol inestable vs. 30» con «Comité completo (30 árboles)». Luego prueba «Anillos concéntricos con bosque» para ver cómo un conjunto de cortes rectos termina formando un anillo suave.",
    relatedConceptIds: [
      "bootstrap",
      "sesgo-varianza",
      "entropia-gini",
      "frontera-decision",
    ],
  },
  {
    slug: "adaboost",
    readingMinutes: 6,
    subtitle:
      "Boosting secuencial por reponderación: cada nuevo corte débil recibe más presión para acertar justo en los ejemplos que fallaron sus predecesores.",
    problemStory: [
      "Mientras Bagging y Random Forest entrenan árboles fuertes en paralelo, AdaBoost (Adaptive Boosting) construye un comité en cadena usando modelos muy débiles —habitualmente stumps, es decir, árboles de un solo corte—.",
      "Al inicio todos los ejemplos de entrenamiento tienen el mismo peso. Después de que el primer stump hace su mejor esfuerzo, AdaBoost recompensa al stump dándole un voto α proporcional a su precisión, y castiga al dataset subiendo el peso de los puntos que quedaron mal clasificados.",
      "El segundo stump nace obligado a prestar muchísima atención a esos casos difíciles que se equivocaron en la ronda anterior. Repitiendo el ciclo decenas de veces, la suma ponderada de muchos cortes simples forma una frontera no lineal sorprendentemente precisa.",
    ],
    stepByStep: {
      intro:
        "Sigamos la Ronda 1 de AdaBoost sobre 4 puntos que empiezan con igual importancia (0,25 cada uno), donde el primer stump falla únicamente el punto 4.",
      datasetSummary:
        "Pesos iniciales: w = [0,25, 0,25, 0,25, 0,25] · Fallo en punto 4 → error ponderado ε₁ = 0,25",
      steps: [
        {
          title: "Calcula el peso de voto α₁ del primer stump",
          latex:
            "\\textcolor{#2563EB}{\\alpha_1} = \\frac{1}{2}\\ln\\!\\left(\\frac{1 - 0{,}25}{0{,}25}\\right) = \\frac{1}{2}\\ln(3) \\approx \\textcolor{#2563EB}{0{,}549}",
          detail:
            "Como el error (25%) es mejor que el azar (50%), α₁ es positivo. Si un stump fallara menos, su voto valdría mucho más; si acertara 50%, valdría 0.",
        },
        {
          title: "Multiplica el peso de aciertos por e^(−α₁) y fallos por e^(+α₁)",
          latex:
            "\\text{Aciertos (3): } 0{,}25\\,e^{-0{,}549} \\approx 0{,}144 \\qquad \\text{Fallo (1): } 0{,}25\\,e^{+0{,}549} \\approx \\textcolor{#DC2626}{0{,}433}",
          detail:
            "El punto fallado multiplica su peso por 3 respecto a cada uno de los puntos acertados.",
        },
        {
          title: "Normaliza para que los pesos vuelvan a sumar 100%",
          latex:
            "\\textcolor{#059669}{w^{(2)}} = \\left[\\textcolor{#2563EB}{16{,}7\\%},\\; \\textcolor{#2563EB}{16{,}7\\%},\\; \\textcolor{#2563EB}{16{,}7\\%},\\; \\textcolor{#DC2626}{50{,}0\\%}\\right]",
          detail:
            "En la Ronda 2, el único punto fallado pesa la mitad de todo el dataset, forzando al siguiente stump a resolverlo.",
        },
      ],
      conclusion:
        "AdaBoost reduce principalmente el sesgo: encadena aprendices muy simples que se especializan progresivamente en las regiones difíciles del plano.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{F(x)} = \\operatorname{sign}\\!\\left(\\sum_{m=1}^{M} \\textcolor{#2563EB}{\\alpha_m}\\,\\textcolor{#D97706}{h_m(x)}\\right), \\qquad \\textcolor{#2563EB}{\\alpha_m} = \\frac{1}{2}\\ln\\!\\left(\\frac{1-\\textcolor{#DC2626}{\\varepsilon_m}}{\\textcolor{#DC2626}{\\varepsilon_m}}\\right)",
      parts: [
        {
          symbolLatex: "F(x)",
          colorHex: "#059669",
          name: "Clasificación final",
          meaning:
            "Signo de la votación ponderada acumulada entre las M rondas.",
        },
        {
          symbolLatex: "\\alpha_m",
          colorHex: "#2563EB",
          name: "Peso del voto en la ronda m",
          meaning:
            "Determina cuánta autoridad tiene el stump m según qué tan bajo fue su error ponderado ε_m.",
        },
        {
          symbolLatex: "h_m(x)",
          colorHex: "#D97706",
          name: "Aprendiz débil (stump)",
          meaning:
            "Clasificador muy simple (devuelve −1 o +1) entrenado con los pesos actualizados de la ronda m.",
        },
        {
          symbolLatex: "\\varepsilon_m",
          colorHex: "#DC2626",
          name: "Error ponderado",
          meaning:
            "Suma de los pesos w_i de los ejemplos que el stump m clasificó mal.",
        },
      ],
      note: "Al añadir una tasa de aprendizaje η < 1 (F ← F + ηα_m h_m), el comité aprende con mayor suavidad y resiste mejor el ruido.",
    },
    diagramId: "adaboost",
    diagramCaption:
      "Tras fallar el punto 4 en la Ronda 1, su peso pasa de 25% a 50% (círculo rojo grande) mientras los tres acertados bajan a 16,7%, obligando a la Ronda 2 a priorizarlo.",
    pitfalls: [
      {
        mistake:
          "Usar AdaBoost en datos con muchas etiquetas erróneas u outliers extremos.",
        reality:
          "La pérdida exponencial dispara el peso de los casos imposibles o mal etiquetados, haciendo que rondas posteriores se dediquen exclusivamente a perseguir ruido.",
      },
      {
        mistake:
          "No regularizar con tasa de aprendizaje ni limitar rondas cuando el ruido es alto.",
        reality:
          "Aunque AdaBoost suele generalizar bien, demasiadas rondas sobre ruido terminan deteriorando el error en validación.",
      },
    ],
    whenNotToUse: [
      "Datasets ruidosos con alta tasa de etiquetas equivocadas (Gradient Boosting con pérdida logística/Huber o Random Forest son más robustos).",
      "Problemas modernos a gran escala donde XGBoost/LightGBM ofrecen más control de regularización y velocidad.",
    ],
    tryInLab:
      "Regresa al laboratorio y avanza ronda por ronda con el deslizador. Ejecuta «Ronda 1: un solo corte débil», «Ronda 4: los errores crecen» y «Comité completo (20 rondas)» observando cómo se agrandan los puntos que cuestan clasificar.",
    relatedConceptIds: [
      "sesgo-varianza",
      "outlier",
      "learning-rate",
      "frontera-decision",
    ],
  },
  {
    slug: "gradient-boosting",
    readingMinutes: 6,
    subtitle:
      "Cómo construir un modelo potente sumando árboles pequeños que corrigen los residuos (el gradiente negativo del error) que dejaron los anteriores.",
    problemStory: [
      "Gradient Boosting toma una idea extraordinariamente limpia: si un modelo F₀ todavía se equivoca, ¿por qué no entrenar un segundo modelo h₁ que prediga exactamente cuánto se equivocó F₀ (sus residuos)?",
      "Luego sumas una fracción pequeña (controlada por la tasa de aprendizaje η) de esa corrección: F₁ = F₀ + η·h₁. Ahora los errores que quedan son más pequeños, así que entrenas un árbol h₂ para predecir esos nuevos residuos, y repites.",
      "El nombre «Gradient» viene de que, para cualquier función de pérdida diferenciable (no solo MSE, también entropía cruzada o Huber), los residuos equivalen al gradiente negativo de la pérdida respecto a la predicción actual: es literalmente descenso de gradiente en el espacio de funciones.",
    ],
    stepByStep: {
      intro:
        "Entrenemos la primera etapa de Gradient Boosting en regresión sobre 3 valores reales y = [10, 14, 24] usando tasa de aprendizaje η = 0,5.",
      datasetSummary:
        "y = [10, 14, 24] · Modelo base constante F₀ = 16 (media) · Tasa η = 0,5",
      steps: [
        {
          title: "Calcula los residuos iniciales de F₀ = 16",
          latex:
            "\\textcolor{#DC2626}{r^{(1)}} = y - F_0 = [-6,\\; -2,\\; +8] \\qquad \\text{MSE}_0 = \\frac{36+4+64}{3} \\approx \\textcolor{#DC2626}{34{,}67}",
          detail:
            "El residuo indica en qué dirección y cuánto debe subir o bajar la predicción para acertar cada ejemplo.",
        },
        {
          title: "Entrena un árbol pequeño h₁ sobre los residuos",
          latex:
            "\\textcolor{#D97706}{h_1} = [\\,-4,\\; -4,\\; +8\\,]",
          detail:
            "El primer corte agrupa los dos primeros residuos (promedio −4) y separa el tercero (+8). No intenta predecir y directamente, sino el error r⁽¹⁾.",
        },
        {
          title: "Da un paso controlado con η = 0,5 y mide el nuevo MSE",
          latex:
            "\\textcolor{#059669}{F_1} = 16 + 0{,}5\\,[-4, -4, +8] = [14,\\; 14,\\; 20] \\;\\Rightarrow\\; \\text{MSE}_1 = \\frac{16+0+16}{3} \\approx \\textcolor{#059669}{10{,}67}",
          detail:
            "En una sola etapa el MSE cae un 69,2% (de 34,67 a 10,67). Los residuos restantes r⁽²⁾ = [−4, 0, +4] alimentarán el siguiente árbol.",
        },
      ],
      conclusion:
        "En lugar de aprender todo de golpe con un árbol gigante, Gradient Boosting da cientos de pasos pequeños guiados por el gradiente. Usar η baja y muchos árboles suele generalizar mejor que pocos árboles con η alta.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{F_m(x)} = \\textcolor{#2563EB}{F_{m-1}(x)} + \\textcolor{#111827}{\\eta}\\,\\textcolor{#D97706}{h_m(x)}",
      parts: [
        {
          symbolLatex: "F_m(x)",
          colorHex: "#059669",
          name: "Comité actualizado",
          meaning:
            "La nueva predicción acumulada tras sumar la corrección de la etapa m.",
        },
        {
          symbolLatex: "F_{m-1}(x)",
          colorHex: "#2563EB",
          name: "Predicción previa",
          meaning:
            "Suma de todos los árboles anteriores (partiendo de una constante F₀).",
        },
        {
          symbolLatex: "\\eta",
          colorHex: "#111827",
          name: "Tasa de aprendizaje (shrinkage)",
          meaning:
            "Escala entre 0 y 1 que frena cada corrección para que ningún árbol individual domine ni memorice el ruido.",
        },
        {
          symbolLatex: "h_m(x)",
          colorHex: "#D97706",
          name: "Árbol de residuos",
          meaning:
            "Árbol poco profundo ajustado al gradiente negativo −∂L/∂F del error actual.",
        },
      ],
      note: "A diferencia de Random Forest, seguir añadiendo árboles indefinidamente en Gradient Boosting sí termina sobreajustando: por eso se combina con early stopping en un set de validación.",
    },
    diagramId: "gradient-boosting",
    diagramCaption:
      "Esquema aditivo: la base plana F₀ = 16 más una fracción η = 0,5 del árbol de residuos h₁ produce F₁ = [14, 14, 20] y reduce el MSE en un 69,2%.",
    pitfalls: [
      {
        mistake:
          "Subir η cerca de 1 y añadir cientos de árboles profundos sin validación.",
        reality:
          "El error de entrenamiento cae a cero rápidamente mientras el modelo memoriza cada punto ruidoso y empeora fuera de muestra.",
      },
      {
        mistake:
          "Tratar el número de árboles igual que en Random Forest.",
        reality:
          "En Boosting los árboles son dependientes y acumulativos: debes sintonizar conjuntamente η y el número de rondas (idealmente con early stopping).",
      },
    ],
    whenNotToUse: [
      "Si necesitas entrenamiento totalmente paralelizable entre árboles (los árboles de boosting son secuenciales; usa Random Forest o variantes optimizadas con histogramas como LightGBM).",
      "Si tienes muy pocos datos muy ruidosos y no puedes regularizar/validar correctamente.",
    ],
    tryInLab:
      "Vuelve al laboratorio y prueba los tres retos: «Paso a paso con stumps (prof. 1)», «Tasa η baja y estable» y «Espiral con árboles prof. 3» ajustando el número de etapas, η y la profundidad.",
    relatedConceptIds: [
      "gradiente",
      "learning-rate",
      "funcion-perdida",
      "overfitting-underfitting",
    ],
  },
  {
    slug: "xgboost-stacking",
    readingMinutes: 7,
    subtitle:
      "Ingeniería de boosting regularizado (XGBoost y LightGBM por histogramas) y meta-aprendizaje combinando familias distintas con Stacking.",
    problemStory: [
      "Gradient Boosting clásico ya era muy preciso, pero XGBoost y LightGBM lo llevaron a dominar los datos tabulares modernos combinando dos avances: regularización explícita de segundo orden (pesos de hoja con λ y coste de cada corte γ) e histogramas discretizados (bins) para acelerar drásticamente la búsqueda de umbrales.",
      "Por otro lado, ¿qué pasa cuando ya tienes modelos muy distintos que aciertan en zonas diferentes (por ejemplo, una regresión logística, un Random Forest y un Gradient Boosting)? Stacking entrena un «meta-modelo» encima de sus predicciones para aprender cuándo confiar más en cada uno.",
      "La regla de oro en Stacking es la honestidad: el meta-modelo nunca debe entrenarse con predicciones hechas sobre los mismos datos que memorizaron los modelos base, sino con predicciones out-of-fold obtenidas mediante validación cruzada.",
    ],
    stepByStep: {
      intro:
        "Veamos cómo decide XGBoost si vale la pena dividir un nodo usando su fórmula de ganancia regularizada con λ = 1, comparando un umbral de poda γ = 2 frente a γ = 6.",
      datasetSummary:
        "Padre: G = 0, H = 4 (Score = 0) · Hijos: L (G_L=−4, H_L=2) y R (G_R=+4, H_R=2) · λ = 1",
      steps: [
        {
          title: "Calcula la puntuación regularizada de cada hoja hija",
          latex:
            "\\textcolor{#2563EB}{\\text{Score}_L} = \\frac{(-4)^2}{2 + 1} = \\frac{16}{3} \\approx 5{,}33 \\qquad \\textcolor{#D97706}{\\text{Score}_R} = \\frac{(+4)^2}{2 + 1} = \\frac{16}{3} \\approx 5{,}33",
          detail:
            "El denominador H + λ incluye tanto la curvatura (Hessiano H) como la regularización L2 (λ), impidiendo hojas extremas con pocos datos.",
        },
        {
          title: "Evalúa el corte con penalización suave (γ = 2)",
          latex:
            "\\textcolor{#059669}{\\text{Gain}} = \\frac{1}{2}\\,(5{,}33 + 5{,}33 - 0) - 2 = \\textcolor{#059669}{+3{,}33 > 0} \\quad (\\text{aceptado})",
          detail:
            "La mejora supera el coste mínimo γ = 2 exigido por abrir una nueva rama, así que el nodo se divide.",
        },
        {
          title: "Evalúa el mismo corte con penalización estricta (γ = 6)",
          latex:
            "\\textcolor{#DC2626}{\\text{Gain}} = \\frac{1}{2}\\,(5{,}33 + 5{,}33 - 0) - 6 = \\textcolor{#DC2626}{-0{,}67 < 0} \\quad (\\text{podado})",
          detail:
            "Cuando γ es más alto que la mejora aportada, XGBoost poda automáticamente el corte para conservar un árbol más simple y generalizable.",
        },
      ],
      conclusion:
        "LightGBM acelera esta búsqueda agrupando valores continuos en histogramas (bins), mientras Stacking aporta diversidad real combinando familias de algoritmos distintas mediante un meta-modelo.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\text{Gain} = \\frac{1}{2}\\!\\left(\\frac{G_L^2}{H_L+\\textcolor{#2563EB}{\\lambda}} + \\frac{G_R^2}{H_R+\\textcolor{#2563EB}{\\lambda}} - \\frac{(G_L+G_R)^2}{H_L+H_R+\\textcolor{#2563EB}{\\lambda}}\\right) - \\textcolor{#D97706}{\\gamma}",
      parts: [
        {
          symbolLatex: "G_L,\\; G_R",
          colorHex: "#111827",
          name: "Suma de gradientes",
          meaning:
            "Primera derivada acumulada de la pérdida en la hoja izquierda y derecha (similar a la suma de residuos).",
        },
        {
          symbolLatex: "H_L,\\; H_R",
          colorHex: "#059669",
          name: "Suma de Hessianos",
          meaning:
            "Segunda derivada (curvatura) de la pérdida en cada hoja; mide cuánta confianza efectiva hay en ese nodo.",
        },
        {
          symbolLatex: "\\lambda",
          colorHex: "#2563EB",
          name: "Regularización L2 en hojas",
          meaning:
            "Aumentar λ frena los pesos extremos en hojas pequeñas y suaviza las predicciones.",
        },
        {
          symbolLatex: "\\gamma",
          colorHex: "#D97706",
          name: "Penalización mínima por corte",
          meaning:
            "Ganancia mínima requerida para dividir un nodo. Si Gain ≤ 0, la rama se poda automáticamente.",
        },
      ],
      note: "En Stacking, la ganancia real viene de la diversidad: mezclar modelos lineales, árboles y KNN/SVM suele aportar más que apilar tres variantes casi idénticas.",
    },
    diagramId: "xgboost-stacking",
    diagramCaption:
      "Izquierda: XGBoost acepta un corte solo cuando la ganancia regularizada supera γ. Derecha: Stacking entrena un meta-modelo usando predicciones out-of-fold de modelos diversos.",
    pitfalls: [
      {
        mistake:
          "Entrenar el meta-modelo de Stacking sobre predicciones hechas en el mismo set de entrenamiento (in-sample).",
        reality:
          "El meta-modelo favorecerá absurdamente al modelo base más sobreajustado. Usa siempre predicciones out-of-fold con validación cruzada.",
      },
      {
        mistake:
          "Usar un Stacking complejo en producción cuando aporta solo +0,1% respecto a un único modelo limpio.",
        reality:
          "Mantener varios modelos en cascada multiplica la latencia, el coste y la complejidad de monitoreo.",
      },
    ],
    whenNotToUse: [
      "Problemas sencillos donde una regresión logística regularizada o un único árbol interpretable ya cumplen el objetivo.",
      "Cuando no tienes un pipeline de validación cruzada sólido para generar predicciones out-of-fold limpias.",
    ],
    tryInLab:
      "Cierra la guía y prueba los tres retos del laboratorio: «Poda por γ en XGBoost», «Histogramas (LightGBM)» moviendo el número de bins y «Comité diverso con Stacking» activando y desactivando los modelos base.",
    relatedConceptIds: [
      "regularizacion",
      "gradiente",
      "validacion-cruzada",
      "parametro-hiperparametro",
    ],
  },
];
