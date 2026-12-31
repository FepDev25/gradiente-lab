import type { CaseQuizQuestion } from "./types";

export const CASE_LIVE_MISSION_IDS: Record<string, string[]> = {
  "tasacion-viviendas": ["housing-m1-target", "housing-m2-ridge"],
  "deteccion-fraude": ["fraud-m1-cost", "fraud-m2-borderline"],
  "triaje-medico": ["triage-m1-alta", "triage-m2-baja"],
  "riesgo-abandono-churn": ["churn-m1-rescue", "churn-m2-annual"],
  "segmentacion-clientes": ["seg-m1-k4-vip", "seg-m2-borderline"],
  "recomendacion-contenido": ["rec-m1-hybrid", "rec-m2-scale-invariance"],
  "demanda-energetica": ["energy-m1-peak", "energy-m2-horizon-uncertainty"],
  "campanas-ab-bandits": ["bandit-m1-beat-ab", "bandit-m2-trampa"],
  "filtro-spam-resenas": ["spam-m1-laplace", "spam-m2-borderline"],
  "scoring-credito-svm": ["credit-m1-nonlinear", "credit-m2-gamma"],
  "anomalias-sensores": ["sensor-m1-calibrate", "sensor-m2-alert"],
  "control-calidad-vision": ["vision-m1-detect", "vision-m2-draw"],
  "rutas-almacen-rl": ["rl-m1-converge", "rl-m2-gamma"],
  "resumen-atencion-soporte": ["att-m1-negation", "att-m2-sharp"],
};

export const CASE_QUIZZES: Record<string, CaseQuizQuestion[]> = {
  "tasacion-viviendas": [
    {
      id: "housing-q1-drift",
      prompt:
        "Tu modelo se entrenó con ventas de 2021–2023 en una ciudad. En 2025 los tipos de interés suben y los pisos de >120 m² caen un 18%, mientras que los estudios mantienen precio. ¿Qué falla primero?",
      options: [
        { id: "a", label: "La estandarización de las columnas de entrada deja de ser reversible." },
        { id: "b", label: "Hay concept drift: la relación real entre variables y precio cambió." },
        { id: "c", label: "La regresión Ridge converge en un mínimo local incorrecto." },
      ],
      correctOptionId: "b",
      explanation:
        "La solución Ridge tiene un único mínimo global convexo. El problema es concept drift: los pesos históricos βᵢ ya no reflejan cómo el mercado actual valora el tamaño frente al coste hipotecario.",
    },
    {
      id: "housing-q2-collinearity",
      prompt:
        "Añades una quinta variable «superficie construida» casi idéntica a «superficie útil» (r = 0,98). Sin regularización, ¿qué efecto práctico debes esperar?",
      options: [
        { id: "a", label: "El R² en entrenamiento baja automáticamente a la mitad." },
        { id: "b", label: "Coeficientes muy grandes con signos opuestos e inestables ante pequeños cambios en los datos." },
        { id: "c", label: "El modelo ignora por completo la distancia al centro." },
      ],
      correctOptionId: "b",
      explanation:
        "La colinealidad fuerte permite que ambas variables se cancelen mutuamente con pesos enormes (ej. +9 000 y −6 800 €/m²), dañando la interpretabilidad auditada de la tasación.",
    },
  ],
  "deteccion-fraude": [
    {
      id: "fraud-q1-accuracy",
      prompt:
        "En producción solo el 1% de los pagos son fraudulentos. Un modelo nuevo presumen de 99,0% de accuracy. ¿Por qué no debes aprobar su despliegue todavía?",
      options: [
        { id: "a", label: "Porque un clasificador trivial que aprueba todo también logra 99,0% de accuracy y pierde el 100% del fraude." },
        { id: "b", label: "Porque la regresión logística siempre exige accuracy inferior al 95%." },
        { id: "c", label: "Porque la accuracy solo funciona con tres o más clases." },
      ],
      correctOptionId: "a",
      explanation:
        "Con clases desbalanceadas, la accuracy oculta los falsos negativos. Necesitas revisar recall, precisión, matriz de confusión y coste esperado en euros (FP vs FN).",
    },
    {
      id: "fraud-q2-cost-shift",
      prompt:
        "En campaña navideña el ticket medio sube y un fraude escapado (FN) pasa de costar 650 € a 1 300 €, mientras la llamada de verificación (FP) sigue costando 15 €. ¿Cómo debes ajustar el umbral τ?",
      options: [
        { id: "a", label: "Subir τ hacia 0,80 para reducir molestias al cliente." },
        { id: "b", label: "Mantener τ = 0,50 porque es el estándar matemático." },
        { id: "c", label: "Bajar τ para revisar antes operaciones dudosas y minimizar el coste total esperado." },
      ],
      correctOptionId: "c",
      explanation:
        "El umbral óptimo bayesiano depende de la razón de costes C_FP / (C_FP + C_FN). Al duplicarse el daño de un falso negativo, conviene ser más conservador y bajar τ.",
    },
  ],
  "triaje-medico": [
    {
      id: "triage-q1-overfit",
      prompt:
        "Un colega propone quitar el límite max_depth del árbol porque así la exactitud en entrenamiento sube del 88% al 99%. ¿Cuál es el riesgo principal en urgencias?",
      options: [
        { id: "a", label: "Sobreajuste: crea reglas hiperespecíficas sobre ruido que generalizan peor y son difíciles de auditar." },
        { id: "b", label: "El índice de Gini deja de poder calcularse pasados 4 niveles." },
        { id: "c", label: "Las probabilidades de las hojas suman más de 100%." },
      ],
      correctOptionId: "a",
      explanation:
        "Un árbol sin poda memoriza casos aislados de la muestra. En apoyo clínico se prefieren árboles poco profundos validados en pacientes no vistos.",
    },
    {
      id: "triage-q2-shift",
      prompt:
        "El hospital cambia de laboratorio y el biomarcador inflamatorio empieza a reportarse en μg/dL en vez de mg/L (valores 10× más pequeños). ¿Qué ocurre si no actualizas el preprocesamiento?",
      options: [
        { id: "a", label: "El árbol se reescala solo porque los cortes son invariantes a la unidad." },
        { id: "b", label: "Casi todos los pacientes caen en la rama izquierda (≤ umbral) y se subestima la gravedad." },
        { id: "c", label: "Solo cambia el orden de la edad en la raíz." },
      ],
      correctOptionId: "b",
      explanation:
        "Los árboles son invariantes a transformaciones monótonas solo al reentrenar. En inferencia, un cambio de unidades rompe los umbrales fijos ya guardados.",
    },
  ],
  "riesgo-abandono-churn": [
    {
      id: "churn-q1-leakage",
      prompt:
        "Al añadir la columna «motivo de cancelación» al entrenamiento, el Random Forest sube al 98% de exactitud. ¿Qué ha sucedido?",
      options: [
        { id: "a", label: "El bosque ha descubierto una interacción causal profunda." },
        { id: "b", label: "Data leakage: esa variable solo existe cuando el cliente ya se dio de baja." },
        { id: "c", label: "El bootstrap eliminó el sesgo de clase." },
      ],
      correctOptionId: "b",
      explanation:
        "Incluir información posterior al evento objetivo (fuga de datos) produce métricas ilusorias que se desploman en producción, donde aún no sabes el motivo de baja.",
    },
    {
      id: "churn-q2-intervention",
      prompt:
        "El modelo indica que un cliente en plan mensual tiene 72% de riesgo de baja, y el equipo quiere ofrecerle un 30% de descuento anual. ¿Qué límite del modelo debes recordar?",
      options: [
        { id: "a", label: "Correlación no es causalidad: predecir quién cancelará no garantiza que el descuento retenga a esa cuenta sin margen negativo." },
        { id: "b", label: "Random Forest solo funciona si hay exactamente 15 árboles." },
        { id: "c", label: "El voto por mayoría impide estimar probabilidades entre 0 y 1." },
      ],
      correctOptionId: "a",
      explanation:
        "Algunos clientes con riesgo alto se irán igual o solo aceptarán el descuento si iban a quedarse (uplift nulo). Conviene validar la retención con un experimento controlado.",
    },
  ],
  "segmentacion-clientes": [
    {
      id: "seg-q1-scaling",
      prompt:
        "Decides añadir «ingresos anuales estimados en euros» (15 000–120 000 €) junto a «frecuencia» (1–24 pedidos/año) y ejecutas K-Means directo. ¿Qué pasará?",
      options: [
        { id: "a", label: "K-Means formará franjas casi verticales u horizontales dominadas por los ingresos e ignorará la frecuencia." },
        { id: "b", label: "La inercia se vuelve negativa." },
        { id: "c", label: "El algoritmo reduce automáticamente los ingresos a escala 0–1." },
      ],
      correctOptionId: "a",
      explanation:
        "K-Means minimiza distancias euclidianas cuadráticas. Una diferencia de 1 000 € aplasta por completo una diferencia de 10 pedidos anuales si no se estandarizan las variables.",
    },
    {
      id: "seg-q2-naming",
      prompt:
        "Reentrenas K-Means con los datos del nuevo trimestre y el antiguo «Cluster 0 (VIP)» ahora recibe el índice «Cluster 2». ¿Cómo debes proteger tus automatizaciones de marketing?",
      options: [
        { id: "a", label: "No hacer nada: el ID numérico siempre conserva su significado de negocio." },
        { id: "b", label: "Reasignar las etiquetas de negocio según el perfil del centroide (media de gasto y frecuencia), no por el número de cluster." },
        { id: "c", label: "Cambiar a K = 2 para evitar permutaciones." },
      ],
      correctOptionId: "b",
      explanation:
        "Los IDs de cluster son arbitrarios entre entrenamientos (label switching). Hay que mapear cada cluster a su nombre comercial inspeccionando sus centroides en unidades reales.",
    },
  ],
  "recomendacion-contenido": [
    {
      id: "rec-q1-coldstart",
      prompt:
        "Se registra un usuario nuevo sin historial de clics ni valoraciones (vector [0, 0, 0, 0]). ¿Qué ocurre al calcular similitud coseno?",
      options: [
        { id: "a", label: "Devuelve 1,0 para todo el catálogo." },
        { id: "b", label: "Es indefinida (división entre cero): exige una estrategia de arranque en frío." },
        { id: "c", label: "Prioriza automáticamente las comedias cortas." },
      ],
      correctOptionId: "b",
      explanation:
        "Con ||u|| = 0 no hay dirección definida. En producción se resuelve con popularidad general, preferencias iniciales elegidas en onboarding o exploración controlada.",
    },
    {
      id: "rec-q2-bubble",
      prompt:
        "El recomendador siempre muestra los títulos con mayor coseno respecto al perfil actual. Tras tres meses, el consumo de categorías nuevas cae a cero. ¿Qué efecto se produjo?",
      options: [
        { id: "a", label: "Cámara de eco (filter bubble): solo reforzar afinidad actual reduce diversidad y descubrimiento." },
        { id: "b", label: "Sobreajuste del algoritmo de normalización L2." },
        { id: "c", label: "Error numérico por usar 4 dimensiones en lugar de 2." },
      ],
      correctOptionId: "a",
      explanation:
        "Un sistema real mezcla explotación (alto coseno) con un porcentaje pequeño de exploración o diversidad controlada (re-ranking / bandits) para no encerrar al usuario.",
    },
  ],
  "demanda-energetica": [
    {
      id: "energy-q1-split",
      prompt:
        "Para validar tu pronóstico de los últimos 28 días decides hacer un train/test split aleatorio del 80%/20%. ¿Por qué invalida tu estimación de error?",
      options: [
        { id: "a", label: "Porque filtra información del futuro hacia el pasado (autocorrelación temporal) y subestima el error real." },
        { id: "b", label: "Porque Holt-Winters no acepta menos de 100 días." },
        { id: "c", label: "Porque elimina los fines de semana del dataset." },
      ],
      correctOptionId: "a",
      explanation:
        "En series temporales la validación debe ser cronológica (ventanas expansivas o rodantes): siempre se entrena con el pasado y se evalúa sobre días posteriores.",
    },
    {
      id: "energy-q2-band",
      prompt:
        "¿Por qué el operador de la red eléctrica necesita la banda de incertidumbre al 90% además del valor medio previsto en MWh?",
      options: [
        { id: "a", label: "Para planificar capacidad de reserva ante picos extremos y dimensionar el riesgo creciente al alargar el horizonte." },
        { id: "b", label: "Porque la banda siempre mantiene el mismo ancho del día +1 al día +14." },
        { id: "c", label: "Porque el valor puntual ignora la estacionalidad semanal." },
      ],
      correctOptionId: "a",
      explanation:
        "Un fallo por falta de generación cuesta mucho más que un excedente leve. La banda crece con √h y permite dimensionar reservas en función del nivel de riesgo aceptable.",
    },
  ],
  "campanas-ab-bandits": [
    {
      id: "bandit-q1-delay",
      prompt:
        "En tu campaña real, los usuarios ven el anuncio hoy pero compran entre 3 y 10 días después (recompensa retrasada). ¿Cómo afecta esto a UCB1 o ε-greedy?",
      options: [
        { id: "a", label: "No afecta en absoluto porque la exploración es independiente del tiempo." },
        { id: "b", label: "Puede penalizar injustamente variantes buenas cuya conversión tarda más en registrarse." },
        { id: "c", label: "Convierte automáticamente el algoritmo en un test A/B fijo." },
      ],
      correctOptionId: "b",
      explanation:
        "Las políticas en línea asumen feedback rápido. Con recompensas retrasadas conviene modelar el retardo o actualizar las decisiones en lotes diarios/semanales.",
    },
    {
      id: "bandit-q2-metric",
      prompt:
        "La creatividad A obtiene el doble de CTR que la B usando un titular exagerado, pero su conversión final a pago es la mitad. ¿Qué error de diseño cometió el experimento?",
      options: [
        { id: "a", label: "Optimizar una métrica proxy mal alineada con el objetivo de negocio real (clickbait / Goodhart)." },
        { id: "b", label: "Usar un parámetro c demasiado alto en UCB1." },
        { id: "c", label: "Reiniciar la semilla antes de llegar a 100 impresiones." },
      ],
      correctOptionId: "a",
      explanation:
        "El bandido maximiza exactamente la recompensa que le das. Si premias clics en lugar de compras o retención, aprenderá a enviar todo el presupuesto al anuncio más sensacionalista.",
    },
  ],
  "filtro-spam-resenas": [
    {
      id: "spam-q1-zero",
      prompt:
        "Un correo legítimo de un banco incluye por primera vez la palabra «oferta» (que nunca estuvo en tu muestra legítima). Sin suavizado de Laplace, ¿qué ocurre?",
      options: [
        { id: "a", label: "La verosimilitud de la clase legítima se vuelve 0 y anula todo el resto del mensaje." },
        { id: "b", label: "Naive Bayes descarta la palabra automáticamente." },
        { id: "c", label: "La probabilidad de ambas clases se fija en 50%." },
      ],
      correctOptionId: "a",
      explanation:
        "Al multiplicar probabilidades condicionales, un solo factor igual a cero colapsa el producto completo. El suavizado de Laplace (α > 0) corrige exactamente ese fallo.",
    },
    {
      id: "spam-q2-fp",
      prompt:
        "Si un correo legítimo de un cliente cae por error en la carpeta de spam (falso positivo), ¿qué métrica empeora directamente?",
      options: [
        { id: "a", label: "La precisión sobre los mensajes marcados como spam." },
        { id: "b", label: "El número de neuronas ocultas." },
        { id: "c", label: "La norma L2 del vector de entrada." },
      ],
      correctOptionId: "a",
      explanation:
        "La precisión mide qué fracción de las alertas de spam eran realmente spam: TP / (TP + FP). Más falsos positivos reducen la precisión y generan quejas de usuarios legítimos.",
    },
  ],
  "scoring-credito-svm": [
    {
      id: "credit-q1-scale",
      prompt:
        "Entrenas una SVM con kernel RBF pasando ingresos en euros (20 000–120 000) y ratio de deuda en porcentaje (5–65) sin estandarizar. ¿Qué ocurre?",
      options: [
        { id: "a", label: "Las distancias del kernel quedan dominadas casi al 100% por los ingresos e ignoran la deuda." },
        { id: "b", label: "El kernel RBF se convierte automáticamente en un árbol de decisión." },
        { id: "c", label: "C se ajusta solo para compensar la escala." },
      ],
      correctOptionId: "a",
      explanation:
        "exp(−γ ||x − xᵢ||²) depende de la distancia euclidiana al cuadrado. Estandarizar todas las columnas es obligatorio antes de ajustar una SVM RBF.",
    },
    {
      id: "credit-q2-gamma",
      prompt:
        "Subes γ a un valor muy alto (ej. γ = 15) y la exactitud en entrenamiento llega al 100%, pero en nuevos solicitantes cae. ¿Qué pasó?",
      options: [
        { id: "a", label: "Subajuste extremo: la frontera se volvió completamente recta." },
        { id: "b", label: "Sobreajuste: cada dato crea una isla muy estrecha a su alrededor que no generaliza." },
        { id: "c", label: "Se perdió el signo de la clase mayoritaria." },
      ],
      correctOptionId: "b",
      explanation:
        "Un γ demasiado grande reduce el radio de influencia de cada vector soporte y permite que el modelo memorice el ruido del conjunto de entrenamiento.",
    },
  ],
  "anomalias-sensores": [
    {
      id: "sensor-q1-eps",
      prompt:
        "Durante una semana de mantenimiento se sube ε demasiado para reducir las alertas de los técnicos. ¿Cuál es el peligro oculto?",
      options: [
        { id: "a", label: "Las anomalías reales quedan absorbidas dentro de los clústeres normales y aumentan los falsos negativos." },
        { id: "b", label: "DBSCAN exige conocer K de antemano." },
        { id: "c", label: "El número de puntos núcleo se reduce a cero." },
      ],
      correctOptionId: "a",
      explanation:
        "Un radio ε excesivo fusiona modos de operación y clasifica fallos incipientes como vecinos normales, arriesgando una avería costosa sin aviso previo.",
    },
    {
      id: "sensor-q2-multi",
      prompt:
        "La fábrica añade 45 sensores adicionales de presión y caudal. ¿Por qué conviene aplicar PCA o selección de variables antes de DBSCAN?",
      options: [
        { id: "a", label: "Porque en alta dimensión las distancias euclidianas se concentran y el radio ε pierde poder discriminante." },
        { id: "b", label: "Porque DBSCAN solo acepta archivos CSV de dos columnas." },
        { id: "c", label: "Porque PCA convierte anomalías en etiquetas supervisadas." },
      ],
      correctOptionId: "a",
      explanation:
        "La maldición de la dimensionalidad hace que la distancia al vecino más cercano y al más lejano se parezcan demasiado, dificultando definir qué es una región densa.",
    },
  ],
  "control-calidad-vision": [
    {
      id: "vision-q1-shift",
      prompt:
        "Una grieta vertical idéntica aparece desplazada 3 píxeles a la izquierda en una nueva foto. ¿Por qué la CNN la sigue detectando?",
      options: [
        { id: "a", label: "Porque el mismo kernel 3×3 se comparte por toda la imagen (equivariancia traslacional) y el pooling resume la región." },
        { id: "b", label: "Porque ReLU centra automáticamente la imagen." },
        { id: "c", label: "Porque se entrena un filtro distinto para cada píxel." },
      ],
      correctOptionId: "a",
      explanation:
        "El peso compartido del filtro convolucional reacciona al patrón local en cualquier posición, reduciendo drásticamente los parámetros frente a una red densa.",
    },
    {
      id: "vision-q2-lighting",
      prompt:
        "Al cambiar una bombilla en la línea de producción aumenta el brillo en el borde izquierdo y suben los rechazos falsos. ¿Qué mejora la robustez?",
      options: [
        { id: "a", label: "Normalizar contraste y entrenar con data augmentation de iluminación antes de desplegar." },
        { id: "b", label: "Quitar la función ReLU de todas las capas." },
        { id: "c", label: "Aumentar solo el tamaño de la imagen al doble." },
      ],
      correctOptionId: "a",
      explanation:
        "Variar exposición y contraste durante el entrenamiento enseña al modelo a ignorar cambios de luz y concentrarse en la geometría real del defecto.",
    },
  ],
  "rutas-almacen-rl": [
    {
      id: "rl-q1-gamma",
      prompt:
        "Si bajas el factor de descuento γ hacia 0,20 en un almacén grande, ¿qué comportamiento esperas del agente?",
      options: [
        { id: "a", label: "Se vuelve miope: ignora la recompensa lejana de la meta y se queda estancado o evita moverse." },
        { id: "b", label: "Planifica rodeos más largos automáticamente." },
        { id: "c", label: "La tabla Q converge en 1 episodio." },
      ],
      correctOptionId: "a",
      explanation:
        "Con γ pequeño, una recompensa a k pasos vale γᵏ veces menos; el objetivo (+20) casi no logra propagarse de vuelta hacia la casilla de salida (0,0).",
    },
    {
      id: "rl-q2-sim",
      prompt:
        "¿Por qué en logística industrial casi nunca se entrena un robot desde cero (ε alto) directamente en el almacén físico?",
      options: [
        { id: "a", label: "Porque la exploración aleatoria real provoca colisiones, retrasos y desgaste; primero se entrena en simulación." },
        { id: "b", label: "Porque Q-Learning no funciona en tiempo real." },
        { id: "c", label: "Porque la ecuación de Bellman prohíbe recompensas negativas." },
      ],
      correctOptionId: "a",
      explanation:
        "El aprendizaje por refuerzo requiere miles de ensayos erróneos. En producción se usa simulación (sim-to-real) o datos históricos antes de desplegar con exploración muy acotada.",
    },
  ],
  "resumen-atencion-soporte": [
    {
      id: "att-q1-scale",
      prompt:
        "¿Por qué se divide el producto punto Q·Kᵀ por √dₖ antes de aplicar softmax?",
      options: [
        { id: "a", label: "Para evitar que valores grandes saturen softmax en extremos (0 y 1) con gradientes casi nulos." },
        { id: "b", label: "Para que la atención solo mire las dos primeras palabras." },
        { id: "c", label: "Para eliminar la necesidad de vectores Value (V)." },
      ],
      correctOptionId: "a",
      explanation:
        "Cuando la dimensión dₖ crece, la varianza del producto punto crece proporcionalmente. Escalar por √dₖ mantiene las entradas de softmax en un rango bien comportado.",
    },
    {
      id: "att-q2-privacy",
      prompt:
        "Un cliente escribe su número de tarjeta completo en un ticket de soporte. ¿Qué paso es obligatorio antes de pasarlo por el modelo en producción?",
      options: [
        { id: "a", label: "Anonimizar o enmascarar datos personales (PII) para cumplir privacidad y evitar memorización." },
        { id: "b", label: "Bajar la temperatura T a 0,1." },
        { id: "c", label: "Eliminar todas las palabras de negación del ticket." },
      ],
      correctOptionId: "a",
      explanation:
        "Los modelos de lenguaje y atención nunca deben ingerir o almacenar secretos financieros ni PII sin enmascarado previo en el pipeline de ingestión.",
    },
  ],
};

export function getCaseQuizQuestions(slug: string): CaseQuizQuestion[] {
  return CASE_QUIZZES[slug] ?? [];
}

export function getCaseTotalExercises(slug: string): number {
  const missions = CASE_LIVE_MISSION_IDS[slug]?.length ?? 0;
  const quizzes = CASE_QUIZZES[slug]?.length ?? 0;
  return missions + quizzes;
}

export function getCaseSolvedCount(
  slug: string,
  solvedIds: string[] | undefined
): number {
  if (!solvedIds || solvedIds.length === 0) return 0;
  const valid = new Set([
    ...(CASE_LIVE_MISSION_IDS[slug] ?? []),
    ...(CASE_QUIZZES[slug]?.map((q) => q.id) ?? []),
  ]);
  return solvedIds.filter((id) => valid.has(id)).length;
}
