import type { CaseStudyDefinition } from "./types";
import { EXTENDED_CASE_STUDIES } from "./extended";

export type {
  BusinessMetric,
  CaseQuizOption,
  CaseQuizQuestion,
  CaseStudyDefinition,
  FeatureExplanation,
  IndustryId,
  ProductionLimit,
  SampleColumn,
  SampleRow,
} from "./types";
export {
  CASE_LIVE_MISSION_IDS,
  CASE_QUIZZES,
  getCaseQuizQuestions,
  getCaseSolvedCount,
  getCaseTotalExercises,
} from "./exercises";
export { INDUSTRIES } from "./types";

export const CASE_STUDIES: CaseStudyDefinition[] = [
  {
    slug: "tasacion-viviendas",
    order: 1,
    title: "Tasación de viviendas",
    shortTitle: "Tasación",
    industry: "vivienda",
    industryLabel: "Vivienda",
    moduleId: "regresion",
    moduleLabel: "Regresión",
    algorithmLabel: "Regresión lineal + Regularización",
    difficulty: "Básico",
    businessQuestion:
      "¿Cuánto debería valer una vivienda concreta según sus metros, ubicación y antigüedad?",
    summary:
      "Estimar precios inmobiliarios con coeficientes interpretables para justificar cada euro sumado o restado en la tasación.",
    decisionContext:
      "Un portal inmobiliario y un equipo de tasadores necesitan una primera estimación rápida y auditable antes de emitir una oferta o aprobar una hipoteca. A diferencia de una caja negra, el modelo debe explicar con claridad qué parte del precio viene de la superficie, de la cercanía al centro o del desgaste por antigüedad.",
    sampleCaption:
      "Muestra ilustrativa de 6 operaciones históricas cerradas en una ciudad europea mediana (valores sintéticos reproducibles).",
    sampleColumns: [
      { key: "id", label: "Ref.", role: "id", align: "left" },
      { key: "area", label: "Superficie", unit: "m²", role: "feature", align: "right" },
      { key: "rooms", label: "Habitaciones", unit: "ud", role: "feature", align: "right" },
      { key: "distance", label: "Dist. centro", unit: "km", role: "feature", align: "right" },
      { key: "age", label: "Antigüedad", unit: "años", role: "feature", align: "right" },
      { key: "price", label: "Precio cierre", unit: "€", role: "target", align: "right" },
    ],
    sampleRows: [
      { id: "VIV-101", area: 48, rooms: 1, distance: 1.4, age: 12, price: "178 400 €" },
      { id: "VIV-102", area: 86, rooms: 3, distance: 3.1, age: 8, price: "264 900 €" },
      { id: "VIV-103", area: 124, rooms: 4, distance: 6.8, age: 19, price: "308 200 €" },
      { id: "VIV-104", area: 65, rooms: 2, distance: 0.9, age: 4, price: "249 500 €" },
      { id: "VIV-105", area: 102, rooms: 3, distance: 8.5, age: 27, price: "218 700 €" },
      { id: "VIV-106", area: 148, rooms: 4, distance: 2.2, age: 2, price: "438 600 €" },
    ],
    features: [
      {
        name: "Superficie útil",
        unit: "m²",
        role: "feature",
        description: "Área habitable real. Suele ser el predictor con mayor peso positivo sobre el precio.",
        conceptId: "dato-feature",
      },
      {
        name: "Habitaciones",
        unit: "ud",
        role: "feature",
        description: "Número de estancias principales; correlacionada con los metros, lo que exige vigilar la colinealidad.",
        conceptId: "covarianza-correlacion",
      },
      {
        name: "Distancia al centro",
        unit: "km",
        role: "feature",
        description: "Mide accesibilidad a empleo, transporte y servicios; aporta una penalización negativa por kilómetro.",
      },
      {
        name: "Antigüedad",
        unit: "años",
        role: "feature",
        description: "Años desde la construcción o reforma integral; suele restar valor salvo en fincas rehabilitadas.",
      },
      {
        name: "Precio de cierre",
        unit: "€",
        role: "target",
        description: "Valor continuo que queremos predecir con el menor error medio en euros.",
        conceptId: "rmse-r2",
      },
    ],
    preparationTitle: "Escalas distintas y viviendas atípicas",
    preparationSummary:
      "Un piso de 100 m² y 2 habitaciones mezcla órdenes de magnitud muy diferentes. Si no se estandarizan las variables ni se revisan los áticos de lujo extremos, la penalización por regularización afecta de forma injusta a cada coeficiente.",
    preparationBullets: [
      "Estandarizar superficie, habitaciones, distancia y antigüedad (media 0, desviación 1) antes de aplicar Ridge.",
      "Separar entrenamiento y prueba por fecha de cierre para no filtrar precios futuros en el pasado.",
      "Comprobar correlación entre metros² y habitaciones para evitar coeficientes inestables.",
    ],
    modelTitle: "Cada peso es una regla de tasación auditable",
    modelSummary:
      "La regresión lineal múltiple con regularización Ridge estima un precio base y un ajuste por unidad de cada variable. La penalización L2 evita que dos variables parecidas (como superficie y habitaciones) se disparen con signos opuestos.",
    formulaLatex:
      "\\hat{y} = \\beta_0 + \\beta_1\\,\\text{m}^2 + \\beta_2\\,\\text{hab} + \\beta_3\\,\\text{km} + \\beta_4\\,\\text{edad}",
    formulaCaption:
      "Cada término βᵢ · xᵢ representa exactamente cuántos euros suma o resta esa característica al precio base.",
    businessMetrics: [
      {
        label: "Error medio (MAE)",
        value: "±14 200 €",
        detail: "Desviación típica absoluta frente al precio real de escritura.",
        tone: "positive",
      },
      {
        label: "Varianza explicada (R²)",
        value: "0,87",
        detail: "87% de la variación de precios queda explicada por las 4 variables.",
        tone: "positive",
      },
      {
        label: "Error en outliers",
        value: "±42 800 €",
        detail: "En áticos singulares o reformas de lujo la relación lineal se queda corta.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Simulador de tasación por variable",
    simulatorSubtitle:
      "Ajusta superficie, habitaciones, distancia al centro y antigüedad para obtener el precio estimado y cuánto aporta cada factor.",
    productionLimits: [
      {
        title: "Ceguera ante la calidad no tabular",
        description:
          "El modelo no ve la luz natural, el estado del tejado ni el ruido de la calle salvo que esos datos existan en la tabla.",
      },
      {
        title: "Cambios de régimen macroeconómico",
        description:
          "Una subida de tipos de interés o una nueva ley de alquiler desplaza el precio base β₀ en pocas semanas (data drift).",
      },
      {
        title: "Correlación no es causalidad",
        description:
          "Añadir un tabique para tener una habitación extra en los mismos m² no incrementa el valor real en la misma proporción que el coeficiente.",
      },
    ],
    conceptIds: ["dato-feature", "funcion-perdida", "rmse-r2", "regularizacion"],
    relatedLabSlugs: ["regresion-lineal", "regularizacion-ridge-lasso"],
    simulatorReady: true,
  },
  {
    slug: "deteccion-fraude",
    order: 2,
    title: "Detección de fraude en tarjetas",
    shortTitle: "Fraude",
    industry: "finanzas",
    industryLabel: "Finanzas",
    moduleId: "fundamentos",
    moduleLabel: "Fundamentos",
    algorithmLabel: "Regresión logística + Métricas",
    difficulty: "Intermedio",
    businessQuestion:
      "Con solo un 2% de operaciones fraudulentas, ¿en qué umbral bloqueamos un pago sin molestar a clientes legítimos?",
    summary:
      "Evaluar transacciones desbalanceadas eligiendo el umbral de probabilidad que minimiza el coste económico real de falsos positivos y falsos negativos.",
    decisionContext:
      "Un banco procesa cientos de miles de compras diarias. Bloquear una compra legítima genera fricción y llamadas al soporte (coste moderado), mientras que dejar pasar un fraude implica reembolsar el importe completo y asumir cargos de red (coste alto).",
    sampleCaption:
      "Muestra ilustrativa de 6 transacciones autorizadas/revisadas con indicadores de riesgo normalizados.",
    sampleColumns: [
      { key: "id", label: "Tx", role: "id", align: "left" },
      { key: "amount", label: "Monto", unit: "€", role: "feature", align: "right" },
      { key: "hour", label: "Hora", unit: "h", role: "feature", align: "right" },
      { key: "distance", label: "Dist. habitual", unit: "km", role: "feature", align: "right" },
      { key: "intl", label: "Internacional", unit: "sí/no", role: "feature", align: "left" },
      { key: "fraud", label: "Resultado", role: "target", align: "left" },
    ],
    sampleRows: [
      { id: "TX-8841", amount: "38 €", hour: "14:20", distance: 2, intl: "No", fraud: "Legítima" },
      { id: "TX-8842", amount: "1 420 €", hour: "03:15", distance: 480, intl: "Sí", fraud: "Fraude" },
      { id: "TX-8843", amount: "94 €", hour: "19:05", distance: 6, intl: "No", fraud: "Legítima" },
      { id: "TX-8844", amount: "680 €", hour: "02:40", distance: 215, intl: "No", fraud: "Fraude" },
      { id: "TX-8845", amount: "290 €", hour: "11:10", distance: 120, intl: "Sí", fraud: "Legítima" },
      { id: "TX-8846", amount: "2 150 €", hour: "04:05", distance: 920, intl: "Sí", fraud: "Fraude" },
    ],
    features: [
      {
        name: "Monto de la operación",
        unit: "€",
        role: "feature",
        description: "Importe del cargo; los fraudes suelen concentrarse en tickets anormalmente altos o pruebas muy bajas.",
        conceptId: "dato-feature",
      },
      {
        name: "Hora del día",
        unit: "h",
        role: "feature",
        description: "Franja horaria local del titular; la actividad nocturna inesperada eleva el riesgo.",
      },
      {
        name: "Distancia al patrón habitual",
        unit: "km",
        role: "feature",
        description: "Separación geográfica respecto a las últimas compras legítimas verificadas.",
      },
      {
        name: "Probabilidad / Fraude",
        unit: "0–1",
        role: "target",
        description: "El modelo estima P(fraude | x); después un umbral de negocio decide si se alerta o se aprueba.",
        conceptId: "sigmoide-softmax",
      },
    ],
    preparationTitle: "Por qué el 98% de exactitud (accuracy) es engañoso",
    preparationSummary:
      "Si solo el 2% de las operaciones son fraudulentas, un modelo inútil que aprueba absolutamente todo acierta el 98% de las veces pero pierde el 100% del fraude. Por eso la evaluación exige matriz de confusión, precisión, recall y coste en euros.",
    preparationBullets: [
      "Reemplazar el accuracy global por precisión, recall y curva ROC/PR.",
      "Asignar costes explícitos: una falsa alarma cuesta gestión (~15 €) y un fraude no detectado cuesta el importe medio (~650 €).",
      "Aplicar transformación logarítmica al monto para que unas pocas compras gigantes no dominen el gradiente.",
    ],
    modelTitle: "De probabilidad calibrada a decisión de bloqueo",
    modelSummary:
      "La regresión logística combina los factores en una puntuación lineal y la transforma mediante la función sigmoide en una probabilidad entre 0 y 1. Mover el umbral de decisión cambia de inmediato el equilibrio entre fraudes frenados y clientes bloqueados por error.",
    formulaLatex:
      "p = \\sigma(w^\\top x + b) = \\frac{1}{1 + e^{-(w^\\top x + b)}}",
    formulaCaption:
      "La decisión final depende de comparar p con un umbral τ elegido según el coste económico de cada error.",
    businessMetrics: [
      {
        label: "Accuracy engañosa",
        value: "98,0%",
        detail: "Cifra de un modelo que jamás detecta un fraude cuando la clase es 2%.",
        tone: "danger",
      },
      {
        label: "Recall con τ = 0,30",
        value: "86%",
        detail: "Detecta la mayoría de los intentos fraudulentos antes del cargo definitivo.",
        tone: "positive",
      },
      {
        label: "Coste falsa alarma",
        value: "~15 €",
        detail: "SMS/revisión manual frente a ~650 € medios por fraude aprobado.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Simulador de riesgo y umbral de decisión",
    simulatorSubtitle:
      "Cambia monto, hora, distancia inusual y umbral τ para ver cuándo salta la alerta y cómo varía el coste esperado.",
    productionLimits: [
      {
        title: "Adversarios que se adaptan",
        description:
          "A diferencia de la física o el clima, los defraudadores cambian de táctica en cuanto detectan qué patrones disparan la alarma.",
      },
      {
        title: "Etiquetas retrasadas",
        description:
          "Un contracargo puede tardar 30–60 días en confirmarse, por lo que el entrenamiento reciente siempre va con retraso.",
      },
      {
        title: "Impacto en clientes viajeros",
        description:
          "Bloquear en exceso operaciones internacionales legítimas erosiona la confianza aunque el ahorro de fraude parezca alto.",
      },
    ],
    conceptIds: ["matriz-confusion", "precision-recall-f1", "roc-auc", "sigmoide-softmax"],
    relatedLabSlugs: ["metricas-evaluacion", "regresion-logistica"],
    simulatorReady: true,
  },
  {
    slug: "triaje-medico",
    order: 3,
    title: "Apoyo al diagnóstico y triaje clínico",
    shortTitle: "Triaje médico",
    industry: "salud",
    industryLabel: "Salud",
    moduleId: "clasificacion",
    moduleLabel: "Clasificación",
    algorithmLabel: "Árbol de decisión",
    difficulty: "Básico",
    businessQuestion:
      "¿Qué pacientes requieren revisión médica inmediata siguiendo reglas explícitas y verificables?",
    summary:
      "Priorizar la atención en urgencias usando cortes claros sobre edad, presión arterial y un biomarcador para que el equipo clínico entienda la ruta exacta.",
    decisionContext:
      "En un servicio de triaje no basta con emitir un número de riesgo: el personal médico necesita verificar qué condición concreta motivó la alerta para contrastarla con su criterio clínico y los protocolos del hospital.",
    sampleCaption:
      "Muestra ilustrativa de 6 registros de triaje anonimizados (datos sintéticos con fines educativos).",
    sampleColumns: [
      { key: "id", label: "Caso", role: "id", align: "left" },
      { key: "age", label: "Edad", unit: "años", role: "feature", align: "right" },
      { key: "bp", label: "Presión sist.", unit: "mmHg", role: "feature", align: "right" },
      { key: "biomarker", label: "Biomarcador", unit: "mg/L", role: "feature", align: "right" },
      { key: "priority", label: "Prioridad", role: "target", align: "left" },
    ],
    sampleRows: [
      { id: "PAC-01", age: 31, bp: 118, biomarker: 2.4, priority: "Baja" },
      { id: "PAC-02", age: 67, bp: 158, biomarker: 14.8, priority: "Alta" },
      { id: "PAC-03", age: 54, bp: 136, biomarker: 8.2, priority: "Media" },
      { id: "PAC-04", age: 72, bp: 124, biomarker: 11.5, priority: "Alta" },
      { id: "PAC-05", age: 42, bp: 146, biomarker: 5.1, priority: "Media" },
      { id: "PAC-06", age: 28, bp: 112, biomarker: 1.9, priority: "Baja" },
    ],
    features: [
      {
        name: "Edad",
        unit: "años",
        role: "feature",
        description: "Modula el riesgo basal; el árbol puede combinarla con el biomarcador en ramas específicas.",
      },
      {
        name: "Presión arterial sistólica",
        unit: "mmHg",
        role: "feature",
        description: "Indicador hemodinámico rápido obtenido al ingreso en triaje.",
      },
      {
        name: "Biomarcador inflamatorio",
        unit: "mg/L",
        role: "feature",
        description: "Medición de laboratorio (tipo PCR) con alto poder para separar urgencia alta frente a baja.",
        conceptId: "entropia-gini",
      },
      {
        name: "Nivel de prioridad",
        unit: "Baja / Media / Alta",
        role: "target",
        description: "Categoría de atención asignada para organizar el orden de valoración médica.",
        conceptId: "frontera-decision",
      },
    ],
    preparationTitle: "Controlar la profundidad para evitar reglas memorizadas",
    preparationSummary:
      "Un árbol de decisión no necesita escalar unidades porque compara umbrales por separado, pero si crece sin límite termina creando reglas frágiles para 1 o 2 pacientes concretos.",
    preparationBullets: [
      "Limitar la profundidad máxima (ej. 3 niveles) para mantener reglas auditables por el equipo médico.",
      "Definir un tamaño mínimo de muestras por hoja para que ninguna alerta se base en un caso aislado.",
      "Priorizar sensibilidad en la clase Alta: pasar por alto una urgencia real es más grave que una reevaluación.",
    ],
    modelTitle: "Reglas jerárquicas que se leen como un protocolo",
    modelSummary:
      "En cada nodo, el árbol elige la variable y el corte que más reducen la impureza de Gini o entropía. El resultado es un diagrama de preguntas sí/no cuya ruta exacta se puede imprimir o mostrar en la ficha clínica.",
    formulaLatex:
      "\\text{Gini}(D) = 1 - \\sum_{k=1}^{K} p_k^2",
    formulaCaption:
      "El árbol divide el grupo en el corte que más reduce la mezcla de niveles de prioridad.",
    businessMetrics: [
      {
        label: "Profundidad del árbol",
        value: "3 niveles",
        detail: "Cada recomendación se explica en un máximo de tres preguntas clínicas.",
        tone: "positive",
      },
      {
        label: "Sensibilidad (Alta)",
        value: "91%",
        detail: "Prioriza no dejar pacientes graves en espera prolongada.",
        tone: "positive",
      },
      {
        label: "Sobrecarga revisión",
        value: "14%",
        detail: "Casos de prioridad Media escalados preventivamente para confirmación médica.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Simulador de ruta de triaje",
    simulatorSubtitle:
      "Introduce edad, presión y biomarcador para recorrer nodo a nodo la decisión del árbol y ver la regla exacta activada.",
    productionLimits: [
      {
        title: "No sustituye el juicio clínico",
        description:
          "Es una herramienta de apoyo a la decisión; síntomas atípicos o antecedentes no codificados exigen valoración humana.",
      },
      {
        title: "Inestabilidad ante pequeños cambios de muestra",
        description:
          "Un árbol único puede elegir cortes distintos si cambian unos pocos registros históricos.",
      },
      {
        title: "Sesgo entre hospitales o poblaciones",
        description:
          "Los rangos de laboratorio y la distribución etaria varían entre centros; se requiere validación local antes de desplegar.",
      },
    ],
    conceptIds: ["entropia-gini", "frontera-decision", "overfitting-underfitting", "matriz-confusion"],
    relatedLabSlugs: ["arboles-decision", "metricas-evaluacion"],
    simulatorReady: true,
  },
  {
    slug: "riesgo-abandono-churn",
    order: 4,
    title: "Predicción de abandono de clientes (Churn)",
    shortTitle: "Churn",
    industry: "comercio",
    industryLabel: "Comercio",
    moduleId: "ensembles",
    moduleLabel: "Ensembles",
    algorithmLabel: "Random Forest / Gradient Boosting",
    difficulty: "Intermedio",
    businessQuestion:
      "¿Qué clientes tienen mayor riesgo de cancelar su suscripción el próximo mes y por qué?",
    summary:
      "Combinar múltiples árboles para capturar interacciones no lineales entre uso del producto, antigüedad y fricción en soporte.",
    decisionContext:
      "Adquirir un cliente nuevo cuesta varias veces más que retener uno existente. El equipo de éxito del cliente dispone de un presupuesto limitado de llamadas y descuentos, así que necesita ordenar las cuentas por riesgo y conocer qué señal disparó la alerta.",
    sampleCaption:
      "Muestra ilustrativa de 6 cuentas de un servicio por suscripción mensual.",
    sampleColumns: [
      { key: "id", label: "Cuenta", role: "id", align: "left" },
      { key: "tenure", label: "Antigüedad", unit: "meses", role: "feature", align: "right" },
      { key: "tickets", label: "Tickets soporte", unit: "ud/mes", role: "feature", align: "right" },
      { key: "usage", label: "Uso mensual", unit: "h/mes", role: "feature", align: "right" },
      { key: "plan", label: "Plan", role: "feature", align: "left" },
      { key: "churn", label: "Estado", role: "target", align: "left" },
    ],
    sampleRows: [
      { id: "CLI-204", tenure: 3, tickets: 5, usage: 2.1, plan: "Mensual", churn: "Baja" },
      { id: "CLI-205", tenure: 26, tickets: 0, usage: 18.4, plan: "Anual", churn: "Activo" },
      { id: "CLI-206", tenure: 7, tickets: 3, usage: 4.5, plan: "Mensual", churn: "Baja" },
      { id: "CLI-207", tenure: 14, tickets: 1, usage: 12.0, plan: "Mensual", churn: "Activo" },
      { id: "CLI-208", tenure: 2, tickets: 4, usage: 3.2, plan: "Mensual", churn: "Baja" },
      { id: "CLI-209", tenure: 31, tickets: 2, usage: 21.5, plan: "Anual", churn: "Activo" },
    ],
    features: [
      {
        name: "Antigüedad",
        unit: "meses",
        role: "feature",
        description: "Los primeros 90 días concentran el mayor riesgo de abandono si no se consolida el hábito.",
      },
      {
        name: "Tickets de soporte",
        unit: "ud/mes",
        role: "feature",
        description: "Un repunte en incidencias recientes suele anticipar frustración y cancelación.",
      },
      {
        name: "Uso mensual",
        unit: "h/mes",
        role: "feature",
        description: "Actividad efectiva dentro de la plataforma; su caída progresiva es la señal más fuerte de riesgo.",
      },
      {
        name: "Probabilidad de baja",
        unit: "%",
        role: "target",
        description: "Estimación conjunta de un ensemble de árboles para priorizar campañas de retención.",
        conceptId: "bootstrap",
      },
    ],
    preparationTitle: "Interacciones entre variables y fuga de información",
    preparationSummary:
      "Un cliente con 3 tickets de soporte y 20 h de uso es un usuario exigente pero comprometido; el mismo volumen de tickets con 2 h de uso indica abandono inminente. Además, debemos evitar incluir variables que solo existen después de cancelar.",
    preparationBullets: [
      "Eliminar columnas de fuga temporal (ej. motivo de cancelación o última factura impagada tras el cierre).",
      "Codificar el tipo de contrato y calcular ventanas temporales anteriores a la fecha de corte.",
      "Promediar varios árboles mediante bagging/boosting para reducir la varianza del modelo individual.",
    ],
    modelTitle: "Un comité de árboles supera a una sola regla",
    modelSummary:
      "Cada árbol captura una combinación distinta de antigüedad, tickets y uso. Al agregar sus predicciones, el ensemble suaviza los bordes bruscos de un árbol único y permite estimar el peso de cada variable en la alerta final.",
    formulaLatex:
      "\\hat{p}_{\\text{RF}}(x) = \\frac{1}{B} \\sum_{b=1}^{B} T_b(x)",
    formulaCaption:
      "El promedio sobre B árboles entrenados con muestras bootstrap reduce drásticamente el sobreajuste.",
    businessMetrics: [
      {
        label: "F1 en clase Baja",
        value: "0,76",
        detail: "Equilibrio entre detectar abandonos reales y no regalar descuentos innecesarios.",
        tone: "positive",
      },
      {
        label: "Lift en top 20%",
        value: "3,4×",
        detail: "Priorizar el quintil superior concentra más del triple de bajas que elegir al azar.",
        tone: "positive",
      },
      {
        label: "Riesgo falso descuento",
        value: "18%",
        detail: "Porcentaje de cuentas alertadas que habrían renovado sin incentivo.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Simulador de riesgo de abandono",
    simulatorSubtitle:
      "Ajusta antigüedad, incidencias de soporte y uso mensual para evaluar la probabilidad de baja y qué factor pesa más.",
    productionLimits: [
      {
        title: "Predecir no es retener",
        description:
          "Identificar a quien se va a dar de baja no sirve si la acción comercial (ej. llamar o enviar un cupón) no cambia su decisión.",
      },
      {
        title: "Efecto de canibalización",
        description:
          "Ofrecer descuentos a clientes que igualmente iban a quedarse destruye margen sin mejorar la retención neta.",
      },
      {
        title: "Estacionalidad de renovaciones",
        description:
          "Los contratos anuales tienen picos concentrados en meses específicos que distorsionan las métricas agregadas.",
      },
    ],
    conceptIds: ["bootstrap", "sesgo-varianza", "precision-recall-f1", "parametro-hiperparametro"],
    relatedLabSlugs: ["random-forest", "gradient-boosting"],
    simulatorReady: true,
  },
  {
    slug: "segmentacion-clientes",
    order: 5,
    title: "Segmentación de compradores sin etiquetas",
    shortTitle: "Segmentación",
    industry: "comercio",
    industryLabel: "Comercio",
    moduleId: "no-supervisado",
    moduleLabel: "No Supervisado",
    algorithmLabel: "K-Means + PCA",
    difficulty: "Básico",
    businessQuestion:
      "Sin categorías previas, ¿qué grupos naturales de compra existen en nuestra base de clientes?",
    summary:
      "Agrupar compradores por frecuencia y gasto medio para diseñar comunicaciones, surtido y programas de fidelización diferenciados.",
    decisionContext:
      "Un comercio electrónico no tiene una etiqueta que diga 'cliente ocasional' o 'comprador recurrente'. Mediante aprendizaje no supervisado quiere descubrir perfiles consistentes que el equipo de negocio pueda interpretar y accionar.",
    sampleCaption:
      "Muestra ilustrativa de 6 perfiles agregados durante los últimos 12 meses.",
    sampleColumns: [
      { key: "id", label: "Cliente", role: "id", align: "left" },
      { key: "freq", label: "Frecuencia", unit: "compras/año", role: "feature", align: "right" },
      { key: "spend", label: "Gasto medio", unit: "€", role: "feature", align: "right" },
      { key: "recency", label: "Recencia", unit: "días", role: "feature", align: "right" },
      { key: "segment", label: "Segmento", role: "target", align: "left" },
    ],
    sampleRows: [
      { id: "SEG-11", freq: 2, spend: "34 €", recency: 145, segment: "Ocasional" },
      { id: "SEG-12", freq: 18, spend: "78 €", recency: 9, segment: "Fiel" },
      { id: "SEG-13", freq: 11, spend: "240 €", recency: 18, segment: "Alto valor" },
      { id: "SEG-14", freq: 3, spend: "42 €", recency: 98, segment: "Ocasional" },
      { id: "SEG-15", freq: 15, spend: "64 €", recency: 14, segment: "Fiel" },
      { id: "SEG-16", freq: 8, spend: "310 €", recency: 25, segment: "Alto valor" },
    ],
    features: [
      {
        name: "Frecuencia de compra",
        unit: "compras/año",
        role: "feature",
        description: "Número de pedidos completados en el último año.",
        conceptId: "distancia-euclidiana",
      },
      {
        name: "Gasto medio por pedido",
        unit: "€",
        role: "feature",
        description: "Ticket promedio; sin escalado, su rango en euros eclipsaría por completo a la frecuencia.",
        conceptId: "normalizacion",
      },
      {
        name: "Recencia",
        unit: "días",
        role: "feature",
        description: "Días transcurridos desde la última compra; ayuda a distinguir clientes activos de inactivos.",
      },
      {
        name: "Clúster asignado",
        unit: "grupo",
        role: "target",
        description: "No es una etiqueta real previa, sino el centroide más cercano descubierto por K-Means.",
        conceptId: "inercia-silueta",
      },
    ],
    preparationTitle: "Por qué escalar antes de medir distancias",
    preparationSummary:
      "Si el gasto medio va de 20 a 350 € y la frecuencia va de 1 a 20 compras, la distancia euclidiana ignora prácticamente la frecuencia. Estandarizar ambas variables devuelve el peso equilibrado a cada comportamiento.",
    preparationBullets: [
      "Estandarizar frecuencia y gasto medio (z-score) antes de ejecutar K-Means.",
      "Revisar valores atípicos extremos (ej. compras mayoristas) para no arrastrar los centroides.",
      "Validar el número de grupos K combinando el codo de inercia, la silueta y la utilidad comercial.",
    ],
    modelTitle: "Centroides interpretables y fronteras de proximidad",
    modelSummary:
      "K-Means coloca K representantes (centroides) en el espacio de clientes y asigna cada comprador al más cercano. PCA permite proyectar espacios de más variables a 2D para inspeccionar visualmente si los grupos están bien separados.",
    formulaLatex:
      "J = \\sum_{k=1}^{K} \\sum_{x_i \\in C_k} \\| x_i - \\mu_k \\|_2^2",
    formulaCaption:
      "La inercia mide cuán compactos son los grupos alrededor de su perfil medio μₖ.",
    businessMetrics: [
      {
        label: "Índice de silueta",
        value: "0,61",
        detail: "Separación clara entre grupos ocasionales, fieles y de alto valor.",
        tone: "positive",
      },
      {
        label: "Grupos accionables",
        value: "K = 3–4",
        detail: "Más de 5–6 segmentos rara vez se traducen en campañas realmente distintas.",
        tone: "neutral",
      },
      {
        label: "Sensibilidad a outliers",
        value: "Media-alta",
        detail: "Un solo pedido corporativo de 5 000 € puede distorsionar un centroide.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Simulador de asignación de segmento",
    simulatorSubtitle:
      "Mueve frecuencia de compra y gasto medio para ver a qué grupo pertenece un cliente y su distancia a cada centroide.",
    productionLimits: [
      {
        title: "Los grupos no son verdades absolutas",
        description:
          "K-Means siempre parte el espacio en K trozos, incluso cuando los datos forman una nube continua sin separaciones reales.",
      },
      {
        title: "Fronteras solo esféricas",
        description:
          "Si los segmentos tienen formas alargadas o densidades muy distintas, conviene evaluar GMM o DBSCAN.",
      },
      {
        title: "Migración entre segmentos",
        description:
          "El perfil de un cliente cambia con campañas, temporadas y antigüedad; las asignaciones deben recalcularse periódicamente.",
      },
    ],
    conceptIds: ["distancia-euclidiana", "normalizacion", "inercia-silueta", "outlier"],
    relatedLabSlugs: ["kmeans", "pca"],
    simulatorReady: true,
  },
  {
    slug: "recomendacion-contenido",
    order: 6,
    title: "Recomendador por similitud de gustos",
    shortTitle: "Recomendador",
    industry: "contenido",
    industryLabel: "Contenido",
    moduleId: "deep-learning",
    moduleLabel: "Deep Learning",
    algorithmLabel: "Embeddings + Similitud coseno",
    difficulty: "Intermedio",
    businessQuestion:
      "¿Cómo ordenamos un catálogo de títulos según la afinidad geométrica con los gustos de cada usuario?",
    summary:
      "Representar preferencias y obras como vectores en el mismo espacio para recomendar por dirección (ángulo), no por magnitud bruta.",
    decisionContext:
      "Una plataforma de películas o documentales quiere sugerir qué ver a continuación sin depender únicamente de listas de popularidad. Si tanto usuario como título viven en el mismo espacio vectorial, recomendar equivale a buscar vectores que apunten en la misma dirección.",
    sampleCaption:
      "Muestra ilustrativa de 6 títulos representados por su vector de géneros (escala 0 a 1).",
    sampleColumns: [
      { key: "title", label: "Título", role: "id", align: "left" },
      { key: "scifi", label: "Ciencia fic.", role: "feature", align: "right" },
      { key: "drama", label: "Drama", role: "feature", align: "right" },
      { key: "doc", label: "Documental", role: "feature", align: "right" },
      { key: "comedy", label: "Comedia", role: "feature", align: "right" },
      { key: "angle", label: "Perfil", role: "target", align: "left" },
    ],
    sampleRows: [
      { title: "Órbita Cero", scifi: "0,95", drama: "0,40", doc: "0,15", comedy: "0,05", angle: "Sci-Fi intenso" },
      { title: "Cartas de Invierno", scifi: "0,05", drama: "0,92", doc: "0,20", comedy: "0,15", angle: "Drama íntimo" },
      { title: "Atlas del Clima", scifi: "0,25", drama: "0,20", doc: "0,96", comedy: "0,05", angle: "Divulgación" },
      { title: "Vecinos del 4º", scifi: "0,05", drama: "0,35", doc: "0,05", comedy: "0,94", angle: "Comedia pura" },
      { title: "Archivo Lunar", scifi: "0,80", drama: "0,30", doc: "0,82", comedy: "0,05", angle: "Sci-Fi doc." },
      { title: "Crónicas de Barrio", scifi: "0,08", drama: "0,75", doc: "0,65", comedy: "0,22", angle: "Drama real" },
    ],
    features: [
      {
        name: "Dimensiones de género",
        unit: "0–1",
        role: "feature",
        description: "Coordenadas del embedding simplificado que describen el estilo de cada obra o usuario.",
        conceptId: "vector-espacio",
      },
      {
        name: "Producto punto",
        unit: "escalar",
        role: "feature",
        description: "Base algebraica para medir coincidencia entre dos vectores antes de normalizar longitudes.",
        conceptId: "producto-punto",
      },
      {
        name: "Similitud coseno",
        unit: "-1 a 1",
        role: "target",
        description: "Mide el coseno del ángulo entre el vector del usuario y el de cada título; 1 significa dirección idéntica.",
        conceptId: "similitud-coseno",
      },
    ],
    preparationTitle: "Por qué importa el ángulo y no la longitud",
    preparationSummary:
      "Un usuario que puntúa todo alto tiene un vector muy largo, aunque sus proporciones de gusto sean idénticas a otro más exigente. Normalizar cada vector a longitud 1 hace comparable la afinidad real.",
    preparationBullets: [
      "Normalizar los vectores L2 para que usuarios muy activos y usuarios nuevos comparen en la misma escala.",
      "Evitar el colapso a ceros cuando un usuario no tiene preferencias marcadas (arranque en frío).",
      "En catálogos grandes, aprender embeddings implícitos desde interacciones además de etiquetas manuales.",
    ],
    modelTitle: "Recomendación como geometría en el espacio",
    modelSummary:
      "Una vez que los títulos y el perfil del usuario comparten coordenadas, ordenar el catálogo es calcular el coseno del ángulo entre ellos y devolver los títulos con ángulo más pequeño.",
    formulaLatex:
      "\\cos(\\theta) = \\frac{u \\cdot v}{\\|u\\|\\,\\|v\\|}",
    formulaCaption:
      "Ángulo cercano a 0° significa afinidad máxima (cos θ ≈ 1); 90° indica gustos independientes.",
    businessMetrics: [
      {
        label: "Latencia de ranking",
        value: "< 12 ms",
        detail: "El cálculo vectorial escala a miles de ítems con productos punto optimizados.",
        tone: "positive",
      },
      {
        label: "Diversidad del top-5",
        value: "Controlable",
        detail: "Se puede penalizar redundancia para no mostrar cinco títulos casi idénticos.",
        tone: "neutral",
      },
      {
        label: "Problema cold start",
        value: "Alto",
        detail: "Sin historial ni géneros marcados, la similitud vectorial no tiene dirección definida.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Simulador de afinidad y ranking coseno",
    simulatorSubtitle:
      "Mueve los sliders de tus géneros favoritos y observa cómo cambian el ángulo y el ranking de títulos en tiempo real.",
    productionLimits: [
      {
        title: "Cámara de eco",
        description:
          "Maximizar únicamente similitud encierra al usuario en lo que ya consume y reduce el descubrimiento de contenido nuevo.",
      },
      {
        title: "Sesgo de popularidad y exposición",
        description:
          "Los títulos más vistos reciben más clics e interacciones, reforzando su posición frente a obras de nicho de igual calidad.",
      },
      {
        title: "Cambios temporales de humor",
        description:
          "Un único vector estático mezcla lo que una persona vio en familia, por trabajo o el fin de semana.",
      },
    ],
    conceptIds: ["vector-espacio", "producto-punto", "similitud-coseno", "maldicion-dimensionalidad"],
    relatedLabSlugs: ["embeddings", "espacio-features"],
    simulatorReady: true,
  },
  {
    slug: "demanda-energetica",
    order: 7,
    title: "Pronóstico de demanda energética diaria",
    shortTitle: "Demanda energía",
    industry: "energia",
    industryLabel: "Energía",
    moduleId: "refuerzo-series",
    moduleLabel: "Refuerzo y Series",
    algorithmLabel: "Series temporales + Suavizado",
    difficulty: "Intermedio",
    businessQuestion:
      "¿Cuántos megavatios hora (MWh) necesitaremos generar en los próximos días y con qué margen de incertidumbre?",
    summary:
      "Separar tendencia, estacionalidad semanal y efecto de la temperatura para proyectar la demanda eléctrica con bandas de confianza.",
    decisionContext:
      "Un operador eléctrico debe programar con antelación qué centrales arrancan o cuánta energía comprar en el mercado diario. Quedarse corto obliga a comprar energía cara de emergencia; pasarse desperdicia combustible y genera costes de desvío.",
    sampleCaption:
      "Muestra ilustrativa de 6 días consecutivos de consumo eléctrico regional y temperatura media.",
    sampleColumns: [
      { key: "day", label: "Fecha", role: "id", align: "left" },
      { key: "weekday", label: "Día", role: "feature", align: "left" },
      { key: "temp", label: "Temp. media", unit: "°C", role: "feature", align: "right" },
      { key: "prev", label: "Demanda t-1", unit: "MWh", role: "feature", align: "right" },
      { key: "demand", label: "Demanda real", unit: "MWh", role: "target", align: "right" },
    ],
    sampleRows: [
      { day: "2026-06-08", weekday: "Lunes", temp: "23,4", prev: 1180, demand: 1412 },
      { day: "2026-06-09", weekday: "Martes", temp: "25,1", prev: 1412, demand: 1448 },
      { day: "2026-06-10", weekday: "Miércoles", temp: "27,6", prev: 1448, demand: 1502 },
      { day: "2026-06-11", weekday: "Jueves", temp: "28,2", prev: 1502, demand: 1519 },
      { day: "2026-06-12", weekday: "Viernes", temp: "26,0", prev: 1519, demand: 1465 },
      { day: "2026-06-13", weekday: "Sábado", temp: "24,8", prev: 1465, demand: 1214 },
    ],
    features: [
      {
        name: "Estacionalidad semanal",
        unit: "ciclo 7d",
        role: "feature",
        description: "Laborables concentran actividad industrial y oficinas; fines de semana caen con regularidad.",
        conceptId: "estacionariedad-autocorrelacion",
      },
      {
        name: "Temperatura media",
        unit: "°C",
        role: "feature",
        description: "Relación en forma de U: tanto frío extremo (calefacción) como calor intenso (aire acondicionado) disparan el consumo.",
      },
      {
        name: "Horizonte de pronóstico",
        unit: "días",
        role: "feature",
        description: "A medida que miramos más lejos en el futuro, la incertidumbre acumulada ensancha la banda.",
        conceptId: "varianza-desviacion",
      },
      {
        name: "Demanda esperada",
        unit: "MWh",
        role: "target",
        description: "Pronóstico puntual acompañado de un intervalo razonable para planificar reservas.",
        conceptId: "rmse-r2",
      },
    ],
    preparationTitle: "Nunca barajes una serie temporal al azar",
    preparationSummary:
      "Usar un split aleatorio permitiría que el modelo prediga el martes conociendo el miércoles. En series temporales la validación siempre debe ser cronológica (el pasado entrena, el futuro evalúa).",
    preparationBullets: [
      "Aplicar división temporal estricta (rolling window o corte cronológico) en lugar de K-Fold aleatorio.",
      "Separar tendencia, ciclo semanal y residuo antes de estimar la amplitud del ruido.",
      "Alinear la temperatura prevista (no solo la observada) con el horizonte real de operación.",
    ],
    modelTitle: "Descomposición + suavizado para pronósticos honestos",
    modelSummary:
      "Un modelo aditivo de nivel suavizado, patrón semanal y ajuste térmico explica de forma transparente por qué mañana subirá o bajará la carga, y añade una banda de error que crece con el horizonte h.",
    formulaLatex:
      "\\hat{y}_{t+h} = L_t + S_{(t+h)\\bmod 7} + \\gamma\\,\\Delta T_{t+h}",
    formulaCaption:
      "Nivel suavizado Lₜ más estacionalidad semanal y sensibilidad térmica, con banda proporcional a √h.",
    businessMetrics: [
      {
        label: "Error medio (MAPE)",
        value: "2,8%",
        detail: "Precisión operativa en días laborables normales sin alertas extremas.",
        tone: "positive",
      },
      {
        label: "Cobertura banda 90%",
        value: "89%",
        detail: "El consumo real cae dentro del intervalo de reserva casi 9 de cada 10 días.",
        tone: "positive",
      },
      {
        label: "Festivos / olas calor",
        value: "±9,5%",
        detail: "Eventos poco frecuentes elevan el desvío frente a semanas ordinarias.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Simulador de pronóstico y banda de incertidumbre",
    simulatorSubtitle:
      "Ajusta horizonte, intensidad estacional y temperatura esperada para ver la curva proyectada y su intervalo de confianza.",
    productionLimits: [
      {
        title: "Errores en la previsión meteorológica",
        description:
          "El pronóstico energético hereda la incertidumbre del clima: si la ola de calor se adelanta 24 h, el desvío se multiplica.",
      },
      {
        title: "Días festivos móviles y puentes",
        description:
          "Un festivo entre semana rompe la estacionalidad de 7 días y exige calendarios especiales.",
      },
      {
        title: "Autoconsumo solar creciente",
        description:
          "La rápida instalación de paneles solares reduce la demanda neta al mediodía y obliga a reentrenar el perfil horario.",
      },
    ],
    conceptIds: ["estacionariedad-autocorrelacion", "rmse-r2", "varianza-desviacion", "train-val-test"],
    relatedLabSlugs: ["series-temporales", "regresion-lineal"],
    simulatorReady: true,
  },
  {
    slug: "campanas-ab-bandits",
    order: 8,
    title: "Optimización de campañas con exploración",
    shortTitle: "Campañas A/B",
    industry: "marketing",
    industryLabel: "Marketing",
    moduleId: "refuerzo-series",
    moduleLabel: "Refuerzo y Series",
    algorithmLabel: "Multi-Armed Bandits (ε-greedy / UCB)",
    difficulty: "Intermedio",
    businessQuestion:
      "¿Cómo repartimos el presupuesto entre tres anuncios sin malgastar impresiones en los peores?",
    summary:
      "Sustituir un test A/B rígido por bandidos multibrazo que aprenden sobre la marcha y desplazan tráfico hacia la variante más rentable.",
    decisionContext:
      "En un test A/B tradicional se divide el tráfico a partes iguales durante semanas aunque una creatividad esté funcionando mucho peor desde el primer día. Los Multi-Armed Bandits equilibran explorar variantes inciertas y explotar la ganadora actual.",
    sampleCaption:
      "Estado ilustrativo de una campaña tras 600 impresiones distribuidas entre tres creatividades.",
    sampleColumns: [
      { key: "variant", label: "Variante", role: "id", align: "left" },
      { key: "message", label: "Enfoque", role: "feature", align: "left" },
      { key: "impressions", label: "Impresiones", role: "feature", align: "right" },
      { key: "clicks", label: "Clics", role: "feature", align: "right" },
      { key: "ctr", label: "CTR estimado", unit: "%", role: "target", align: "right" },
    ],
    sampleRows: [
      { variant: "A", message: "Descuento directo", impressions: 145, clicks: 8, ctr: "5,5%" },
      { variant: "B", message: "Caso práctico en vídeo", impressions: 325, clicks: 31, ctr: "9,5%" },
      { variant: "C", message: "Prueba gratis 14 días", impressions: 130, clicks: 9, ctr: "6,9%" },
    ],
    features: [
      {
        name: "Impresiones por variante",
        unit: "ud",
        role: "feature",
        description: "Cuantas menos impresiones tiene un anuncio, mayor es la incertidumbre sobre su rendimiento real.",
        conceptId: "varianza-desviacion",
      },
      {
        name: "Recompensa (clic / conversión)",
        unit: "0 o 1",
        role: "feature",
        description: "Señal inmediata de éxito recibida cada vez que se muestra una variante.",
        conceptId: "politica-recompensa-gamma",
      },
      {
        name: "Reparto dinámico de tráfico",
        unit: "%",
        role: "target",
        description: "Decisión de qué anuncio mostrar a continuación para maximizar conversiones acumuladas.",
        conceptId: "exploracion-explotacion",
      },
    ],
    preparationTitle: "Explorar demasiado cuesta ventas; no explorar ciega al sistema",
    preparationSummary:
      "Si el algoritmo se queda con el primer anuncio que tuvo suerte en 5 clics, puede descartar para siempre la variante realmente ganadora. La política ε-greedy reserva un porcentaje fijo a probar, mientras UCB prioriza las variantes con más incertidumbre.",
    preparationBullets: [
      "Definir una recompensa real alineada con negocio (no solo clics si luego no convierten).",
      "Arrancar con una breve fase de calentamiento para que ninguna variante quede con 0 observaciones.",
      "Medir el arrepentimiento acumulado (regret): cuántas conversiones se perdieron frente a conocer la ganadora desde el inicio.",
    ],
    modelTitle: "Asignación adaptativa con ε-greedy y UCB",
    modelSummary:
      "UCB añade a la tasa media estimada un bono de incertidumbre que decrece a medida que probamos una variante. Así explora de forma dirigida al principio y concentra el presupuesto en la mejor opción conforme acumula evidencia.",
    formulaLatex:
      "\\text{UCB}_a(t) = \\hat{Q}_t(a) + c\\sqrt{\\frac{\\ln t}{N_t(a)}}",
    formulaCaption:
      "El primer término explota el CTR observado; el segundo premia la incertidumbre de las variantes menos vistas.",
    businessMetrics: [
      {
        label: "Ahorro vs A/B fijo",
        value: "+24%",
        detail: "Más clics esperados durante la propia campaña al retirar presupuesto de la peor variante.",
        tone: "positive",
      },
      {
        label: "Regret acumulado",
        value: "Decreciente",
        detail: "La pérdida por exploración se reduce progresivamente con cada bloque de impresiones.",
        tone: "positive",
      },
      {
        label: "Conversión diferida",
        value: "Riesgo medio",
        detail: "Si la compra ocurre días después del clic, el bandido puede sesgarse hacia mensajes llamativos.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Simulador de campaña A/B/C en vivo",
    simulatorSubtitle:
      "Alterna entre ε-greedy y UCB, lanza bloques de impresiones y observa cómo el algoritmo redistribuye el presupuesto.",
    productionLimits: [
      {
        title: "No estacionariedad (fatiga del anuncio)",
        description:
          "Una creatividad ganadora pierde eficacia tras semanas de exposición; las medias deben ponderar más lo reciente.",
      },
      {
        title: "Optimizar clics vs ingresos",
        description:
          "Un titular sensacionalista puede disparar el CTR y arruinar la conversión final o el valor medio del pedido.",
      },
      {
        title: "Dificultad para inferencia estadística clásica",
        description:
          "Al asignar tráfico de forma adaptativa, los p-values convencionales de un test A/B ya no son directamente válidos.",
      },
    ],
    conceptIds: [
      "exploracion-explotacion",
      "politica-recompensa-gamma",
      "varianza-desviacion",
      "distribucion-normal",
    ],
    relatedLabSlugs: ["bandits", "q-learning"],
    simulatorReady: true,
  },
  ...EXTENDED_CASE_STUDIES,
];

export function getCaseBySlug(slug: string): CaseStudyDefinition | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}

export function getAdjacentCases(slug: string): {
  prev?: CaseStudyDefinition;
  next?: CaseStudyDefinition;
} {
  const idx = CASE_STUDIES.findIndex((c) => c.slug === slug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? CASE_STUDIES[idx - 1] : undefined,
    next: idx < CASE_STUDIES.length - 1 ? CASE_STUDIES[idx + 1] : undefined,
  };
}
