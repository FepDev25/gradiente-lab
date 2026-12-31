import type { CaseStudyDefinition } from "./types";

export const EXTENDED_CASE_STUDIES: CaseStudyDefinition[] = [
  {
    slug: "filtro-spam-resenas",
    order: 9,
    title: "Filtro de spam y moderación de reseñas",
    shortTitle: "Filtro spam",
    industry: "contenido",
    industryLabel: "Contenido",
    moduleId: "clasificacion",
    moduleLabel: "Clasificación",
    algorithmLabel: "Naive Bayes + Suavizado de Laplace",
    difficulty: "Básico",
    businessQuestion:
      "¿Cómo decidir en milisegundos si una reseña o correo es spam usando la frecuencia de sus palabras?",
    summary:
      "Construye un filtro probabilístico interpretable donde cada palabra suma o resta evidencia en log-odds, y protege el modelo ante palabras nuevas con Laplace.",
    decisionContext:
      "Un marketplace recibe miles de reseñas diarias. Entre opiniones útiles de compradores reales se cuelan anuncios de enlaces fraudulentos y promociones automáticas. El equipo necesita un filtro rapidísimo y fácil de auditar para que soporte pueda explicar por qué un mensaje acabó en revisión.",
    sampleCaption:
      "Muestra ilustrativa de 6 mensajes etiquetados en el histórico de moderación (valores sintéticos reproducibles).",
    sampleColumns: [
      { key: "id", label: "Ref.", role: "id", align: "left" },
      { key: "excerpt", label: "Palabras clave detectadas", role: "feature", align: "left" },
      { key: "tokens", label: "Tokens", unit: "ud", role: "feature", align: "right" },
      { key: "links", label: "Enlaces", unit: "ud", role: "feature", align: "right" },
      { key: "label", label: "Clase real", role: "target", align: "left" },
    ],
    sampleRows: [
      { id: "MSG-201", excerpt: "gratis, premio, enlace, urgente", tokens: 4, links: 2, label: "Spam" },
      { id: "MSG-202", excerpt: "envío, calidad, excelente, recomiendo", tokens: 4, links: 0, label: "Legítima" },
      { id: "MSG-203", excerpt: "oferta, clic, dinero, garantía", tokens: 4, links: 1, label: "Spam" },
      { id: "MSG-204", excerpt: "batería, durable, tamaño, precio", tokens: 4, links: 0, label: "Legítima" },
      { id: "MSG-205", excerpt: "cripto, descuento, rápido, whatsapp", tokens: 4, links: 1, label: "Spam" },
      { id: "MSG-206", excerpt: "material, atención, puntual, útil", tokens: 4, links: 0, label: "Legítima" },
    ],
    features: [
      {
        name: "Frecuencia de palabras",
        unit: "conteo",
        role: "feature",
        description:
          "Cada palabra aporta una verosimilitud estimada sobre cuántos mensajes spam vs. legítimos la contienen.",
        conceptId: "probabilidad-bayes",
      },
      {
        name: "Suavizado de Laplace (α)",
        unit: "pseudoconteo",
        role: "feature",
        description:
          "Suma α a cada conteo de palabra para evitar probabilidades exactamente cero ante vocabulario inédito.",
        conceptId: "regularizacion",
      },
      {
        name: "Clase de moderación",
        unit: "Spam / Legítima",
        role: "target",
        description:
          "Etiqueta binaria para bloquear, enviar a revisión o publicar directamente la reseña.",
        conceptId: "matriz-confusion",
      },
    ],
    preparationTitle: "El problema de la palabra nunca vista (probabilidad cero)",
    preparationSummary:
      "Si una reseña real contiene una palabra promocional o nueva que nunca apareció en la clase legítima durante el entrenamiento, Naive Bayes sin suavizado multiplica por 0 y anula toda la evidencia restante.",
    preparationBullets: [
      "Normalizar a minúsculas, quitar signos y unificar variantes básicas antes de contar tokens.",
      "Aplicar suavizado de Laplace (α > 0) para garantizar verosimilitudes estrictamente positivas.",
      "Operar en logaritmos (log-odds) para evitar underflow numérico al multiplicar decenas de palabras.",
    ],
    modelTitle: "Evidencia aditiva palabra por palabra en log-odds",
    modelSummary:
      "Aunque el supuesto de independencia condicional («naive») es simplificado, en texto funciona sorprendentemente bien: cada token aporta un voto positivo hacia spam o negativo hacia reseña genuina.",
    formulaLatex:
      "\\log\\frac{P(S\\mid x)}{P(L\\mid x)} = \\log\\frac{P(S)}{P(L)} + \\sum_{w \\in x} \\log\\frac{c(w,S) + \\alpha}{N_S + \\alpha V} - \\log\\frac{c(w,L) + \\alpha}{N_L + \\alpha V}",
    formulaCaption:
      "Si la suma supera 0, la probabilidad de spam excede el 50%. El término α impide divisiones o logaritmos de cero.",
    businessMetrics: [
      {
        label: "Precisión en bloqueos",
        value: "94%",
        detail: "Casi todas las reseñas retenidas automáticamente eran realmente spam.",
        tone: "positive",
      },
      {
        label: "Falsos positivos",
        value: "1,8%",
        detail: "Opiniones legítimas retenidas por contener palabras como «oferta» o «envío».",
        tone: "warning",
      },
      {
        label: "Latencia por mensaje",
        value: "< 1 ms",
        detail: "Solo requiere consultas a una tabla de frecuencias y sumas de logaritmos.",
        tone: "positive",
      },
    ],
    simulatorTitle: "Laboratorio de evidencias palabra a palabra",
    simulatorSubtitle:
      "Activa o desactiva palabras en una reseña, incluyendo términos raros no vistos, y mueve α para ver cómo Laplace evita que una sola palabra colapse la decisión.",
    productionLimits: [
      {
        title: "Ofuscación y spam adversario",
        description:
          "Los spammers sustituyen letras («gr@tis», «d1nero») o separan caracteres para esquivar el diccionario exacto de tokens.",
      },
      {
        title: "Ignora el orden y la negación",
        description:
          "Para Bag-of-Words, «no es un fraude» contiene la palabra «fraude» igual que una acusación directa.",
      },
      {
        title: "Vocabulario en evolución constante",
        description:
          "Nuevas estafas y modas obligan a reentrenar periódicamente las tablas de conteo y vigilar la tasa de falsas alarmas.",
      },
    ],
    conceptIds: [
      "probabilidad-bayes",
      "regularizacion",
      "matriz-confusion",
      "precision-recall-f1",
    ],
    relatedLabSlugs: ["naive-bayes", "metricas-evaluacion"],
    simulatorReady: true,
  },
  {
    slug: "scoring-credito-svm",
    order: 10,
    title: "Aprobación crediticia no lineal",
    shortTitle: "Crédito SVM",
    industry: "finanzas",
    industryLabel: "Finanzas",
    moduleId: "clasificacion",
    moduleLabel: "Clasificación",
    algorithmLabel: "SVM con Kernel RBF",
    difficulty: "Intermedio",
    businessQuestion:
      "¿Cuándo una recta no basta para separar solicitantes solventes de clientes con riesgo de impago?",
    summary:
      "Aplica un kernel RBF para trazar una frontera curva de margen máximo entre ingresos y ratio de deuda, controlando C y γ para evitar sobreajuste.",
    decisionContext:
      "Un banco digital evalúa solicitudes de microcrédito usando ingresos anuales y porcentaje de endeudamiento. La experiencia histórica muestra que no todos los ingresos medios son igual de seguros: tanto los ingresos muy bajos con deuda alta como ciertos perfiles con deuda volátil rompen una regla lineal simple.",
    sampleCaption:
      "Muestra ilustrativa de 6 solicitudes históricas de crédito (valores sintéticos reproducibles).",
    sampleColumns: [
      { key: "id", label: "Solicitud", role: "id", align: "left" },
      { key: "income", label: "Ingresos", unit: "k€/año", role: "feature", align: "right" },
      { key: "debt", label: "Ratio deuda", unit: "%", role: "feature", align: "right" },
      { key: "status", label: "Resultado", role: "target", align: "left" },
    ],
    sampleRows: [
      { id: "CR-301", income: 68, debt: 18, status: "Aprobado" },
      { id: "CR-302", income: 34, debt: 49, status: "Denegado" },
      { id: "CR-303", income: 92, debt: 24, status: "Aprobado" },
      { id: "CR-304", income: 44, debt: 31, status: "Aprobado" },
      { id: "CR-305", income: 88, debt: 58, status: "Denegado" },
      { id: "CR-306", income: 28, debt: 22, status: "Denegado" },
    ],
    features: [
      {
        name: "Ingresos anuales",
        unit: "k€/año",
        role: "feature",
        description:
          "Capacidad bruta de pago; su rango (20–120) difiere en escala del ratio de deuda y debe estandarizarse.",
        conceptId: "normalizacion",
      },
      {
        name: "Ratio deuda / ingreso",
        unit: "%",
        role: "feature",
        description:
          "Porcentaje mensual comprometido en cuotas previas. Interactúa de forma no lineal con los ingresos.",
        conceptId: "frontera-decision",
      },
      {
        name: "Decisión de crédito",
        unit: "Aprobado / Denegado",
        role: "target",
        description:
          "Clasificación basada en el comportamiento histórico de reembolso del préstamo.",
        conceptId: "kernel-trick",
      },
    ],
    preparationTitle: "Las distancias del kernel RBF colapsan sin escalado",
    preparationSummary:
      "El kernel gaussiano mide distancias euclidianas al cuadrado. Si mezclas euros (20 000–120 000) con porcentajes (5–65), la frontera ignora por completo el endeudamiento.",
    preparationBullets: [
      "Estandarizar ingresos y ratio de deuda (media 0, desviación 1) antes de evaluar exp(−γ||z − zᵢ||²).",
      "Separar solicitantes de entrenamiento y validación para calibrar C y γ sin memorizar ruido.",
      "Revisar específicamente los casos frontera (vectores soporte), donde un error cuesta capital real.",
    ],
    modelTitle: "Una frontera curva de máximo margen apoyada en casos límite",
    modelSummary:
      "La SVM con kernel RBF proyecta implícitamente los solicitantes a un espacio de mayor dimensión. Solo los puntos más cercanos al límite (vectores soporte) definen la decisión.",
    formulaLatex:
      "K(\\mathbf{z}, \\mathbf{z}_i) = \\exp\\!\\left(-\\gamma\\,\\|\\mathbf{z} - \\mathbf{z}_i\\|^2\\right)",
    formulaCaption:
      "γ controla cuán local es la influencia de cada vector soporte; C penaliza aceptar errores dentro del margen.",
    businessMetrics: [
      {
        label: "Exactitud RBF",
        value: "91%",
        detail: "Supera claramente a una frontera lineal cuando el riesgo forma una curva.",
        tone: "positive",
      },
      {
        label: "Morosos aprobados",
        value: "−42%",
        detail: "Reducción estimada de falsos aprobados frente a un corte lineal rígido.",
        tone: "positive",
      },
      {
        label: "Riesgo de sobreajuste",
        value: "Alto si γ≫1",
        detail: "Valores extremos de γ crean islas artificiales alrededor de cada dato.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Mapa de decisión crediticia SVM RBF",
    simulatorSubtitle:
      "Evalúa un solicitante cambiando ingresos y deuda, y observa cómo γ y C moldean la frontera curva entre aprobados y denegados.",
    productionLimits: [
      {
        title: "Explicabilidad regulada",
        description:
          "En crédito bancario las leyes exigen justificar por qué se rechaza una solicitud; una SVM RBF es menos directa de auditar que una regla lineal.",
      },
      {
        title: "No entrega probabilidades calibradas de serie",
        description:
          "El margen f(x) mide distancia al hiperplano, no probabilidad real de impago; requiere calibración posterior (Platt scaling).",
      },
      {
        title: "Sesgos históricos y equidad",
        description:
          "Si el histórico contiene discriminación indirecta, el margen máximo puede perpetuarla con apariencia matemática neutra.",
      },
    ],
    conceptIds: [
      "kernel-trick",
      "frontera-decision",
      "normalizacion",
      "regularizacion",
    ],
    relatedLabSlugs: ["svm", "metricas-evaluacion"],
    simulatorReady: true,
  },
  {
    slug: "anomalias-sensores",
    order: 11,
    title: "Detección de fallos en sensores industriales",
    shortTitle: "Sensores DBSCAN",
    industry: "industria",
    industryLabel: "Industria",
    moduleId: "no-supervisado",
    moduleLabel: "No Supervisado",
    algorithmLabel: "DBSCAN · Detección de Anomalías",
    difficulty: "Intermedio",
    businessQuestion:
      "¿Cómo aislar lecturas anómalas en turbinas que operan en dos regímenes normales distintos?",
    summary:
      "Agrupa los modos de operación normales por densidad con DBSCAN y señala automáticamente como anomalía todo punto aislado fuera de ε.",
    decisionContext:
      "Una planta industrial monitoriza la vibración y temperatura de turbinas cada minuto. La máquina trabaja tanto en modo eco (baja carga) como en modo pico (alta carga), formando dos islas normales. Un umbral fijo global dispararía falsas alarmas en el régimen de alta potencia o ignoraría averías sutiles.",
    sampleCaption:
      "Muestra ilustrativa de 6 lecturas de telemetría de turbina (valores sintéticos reproducibles).",
    sampleColumns: [
      { key: "id", label: "Lectura", role: "id", align: "left" },
      { key: "vib", label: "Vibración", unit: "mm/s", role: "feature", align: "right" },
      { key: "temp", label: "Temperatura", unit: "°C", role: "feature", align: "right" },
      { key: "regime", label: "Estado real", role: "target", align: "left" },
    ],
    sampleRows: [
      { id: "TUR-401", vib: 2.1, temp: 54, regime: "Normal (eco)" },
      { id: "TUR-402", vib: 2.4, temp: 58, regime: "Normal (eco)" },
      { id: "TUR-403", vib: 5.8, temp: 81, regime: "Normal (pico)" },
      { id: "TUR-404", vib: 6.1, temp: 84, regime: "Normal (pico)" },
      { id: "TUR-405", vib: 9.7, temp: 103, regime: "Anomalía" },
      { id: "TUR-406", vib: 8.6, temp: 56, regime: "Anomalía" },
    ],
    features: [
      {
        name: "Vibración RMS",
        unit: "mm/s",
        role: "feature",
        description:
          "Energía mecánica de oscilación; picos anómalos suelen anticipar desalineación o desgaste en rodamientos.",
        conceptId: "distancia-euclidiana",
      },
      {
        name: "Temperatura de carcasa",
        unit: "°C",
        role: "feature",
        description:
          "Escala térmica muy distinta a la vibración (40–115 frente a 0,5–12); exige estandarizar antes de medir el radio ε.",
        conceptId: "normalizacion",
      },
      {
        name: "Etiqueta de alerta",
        unit: "Normal / Anomalía",
        role: "target",
        description:
          "DBSCAN descubre las anomalías sin necesitar etiquetas previas: todo punto sin suficientes vecinos en su radio ε.",
        conceptId: "outlier",
      },
    ],
    preparationTitle: "Un radio ε circular falla si los ejes no están estandarizados",
    preparationSummary:
      "En unidades crudas, 5 °C equivalen numéricamente a 5 mm/s de vibración, aunque en términos físicos 5 mm/s sea un salto catastrófico y 5 °C una variación rutinaria.",
    preparationBullets: [
      "Estandarizar vibración y temperatura en z-score para que el radio ε sea una esfera equitativa.",
      "Evaluar con cuidado los valores mínimos de minPts para no considerar ruido una esquina sana.",
      "Validar alertas históricas comparando recall (averías captadas) frente a saturación del equipo técnico.",
    ],
    modelTitle: "Regiones densas = operación sana; aislamiento = alerta",
    modelSummary:
      "A diferencia de K-Means, DBSCAN no obliga a meter las lecturas atípicas dentro de un cluster ni exige conocer cuántos regímenes hay. Cualquier punto sin minPts vecinos dentro de ε queda marcado como ruido (−1).",
    formulaLatex:
      "|N_\\varepsilon(p)| = |\\{q \\in D : d_z(p, q) \\le \\varepsilon\\}| < \\text{minPts} \\;\\Rightarrow\\; \\text{anomalía}",
    formulaCaption:
      "Un punto aislado (sin densidad local suficiente ni conexión a un núcleo) se etiqueta automáticamente para inspección.",
    businessMetrics: [
      {
        label: "Fallos anticipados",
        value: "11 / 12",
        detail: "Con ε calibrado detecta tanto sobrecalentamientos como vibraciones aisladas.",
        tone: "positive",
      },
      {
        label: "Falsas alarmas",
        value: "Bajas",
        detail: "Al respetar ambos clústeres normales, evita parar la máquina en modo pico.",
        tone: "positive",
      },
      {
        label: "Sensibilidad a ε",
        value: "Crítica",
        detail: "Si ε es demasiado grande absorbe los fallos; si es muy pequeño genera spam.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Calibrador de radio ε y sonda de turbina",
    simulatorSubtitle:
      "Ajusta el radio de vecindad ε y minPts en vivo, y mueve una nueva lectura de sensor para comprobar si cae dentro de un régimen normal o dispara alerta.",
    productionLimits: [
      {
        title: "Densidades distintas entre regímenes",
        description:
          "Un único ε puede funcionar mal si el modo eco es muy compacto y el modo pico es mucho más disperso.",
      },
      {
        title: "Anomalías colectivas o de tendencia lenta",
        description:
          "Un fallo que deriva gradualmente día tras día puede parecer denso si se reentrena sobre datos ya degradados.",
      },
      {
        title: "Maldición dimensional en decenas de sensores",
        description:
          "Con 40+ sensores simultáneos las distancias se vuelven similares; conviene reducir dimensión con PCA antes de DBSCAN.",
      },
    ],
    conceptIds: [
      "outlier",
      "distancia-euclidiana",
      "normalizacion",
      "precision-recall-f1",
    ],
    relatedLabSlugs: ["dbscan", "pca"],
    simulatorReady: true,
  },
  {
    slug: "control-calidad-vision",
    order: 12,
    title: "Inspección visual de defectos en fábrica",
    shortTitle: "Visión CNN",
    industry: "industria",
    industryLabel: "Industria",
    moduleId: "deep-learning",
    moduleLabel: "Deep Learning",
    algorithmLabel: "CNN · Convolución 2D y Max-Pooling",
    difficulty: "Intermedio",
    businessQuestion:
      "¿Cómo localiza un filtro convolucional una grieta en una pieza sin depender de su posición exacta?",
    summary:
      "Aplica kernels reales 3×3 sobre una matriz 10×10 editable, pasa la señal por ReLU y Max-Pooling 2×2 y decide automáticamente si la pieza pasa control de calidad.",
    decisionContext:
      "Una línea de ensamblaje fotografía miles de placas metálicas por hora. Las grietas verticales y las manchas pueden aparecer en cualquier zona del encuadre. Un modelo tabular plano necesitaría un peso distinto por cada píxel; una CNN comparte el mismo filtro por toda la imagen.",
    sampleCaption:
      "Representación simplificada de 4 capturas de inspección en escala de grises (0 = fondo uniforme, 1 = defecto oscuro).",
    sampleColumns: [
      { key: "id", label: "Pieza", role: "id", align: "left" },
      { key: "pattern", label: "Patrón observado", role: "feature", align: "left" },
      { key: "kernel", label: "Filtro sensible", role: "feature", align: "left" },
      { key: "verdict", label: "Decisión", role: "target", align: "left" },
    ],
    sampleRows: [
      { id: "PZ-501", pattern: "Superficie lisa uniforme", kernel: "Todos bajos", verdict: "Apta" },
      { id: "PZ-502", pattern: "Grieta vertical de 6 px", kernel: "Borde vertical", verdict: "Defectuosa" },
      { id: "PZ-503", pattern: "Mancha oscura en esquina", kernel: "Laplaciano", verdict: "Defectuosa" },
      { id: "PZ-504", pattern: "Gradiente suave de luz", kernel: "Suavizado", verdict: "Apta" },
    ],
    features: [
      {
        name: "Matriz de intensidad",
        unit: "0,0 – 1,0",
        role: "feature",
        description:
          "Cada celda guarda el brillo normalizado del píxel. Los cambios bruscos entre vecinos delatan grietas.",
        conceptId: "dato-feature",
      },
      {
        name: "Kernel convolucional 3×3",
        unit: "pesos",
        role: "feature",
        description:
          "Plantilla pequeña que se desliza por toda la pieza calculando productos punto locales.",
        conceptId: "convolucion-filtro",
      },
      {
        name: "Veredicto de inspección",
        unit: "Apta / Defectuosa",
        role: "target",
        description:
          "Se dispara alerta de rechazo cuando la activación máxima tras pooling supera el umbral configurado.",
        conceptId: "matriz-confusion",
      },
    ],
    preparationTitle: "Por qué el brillo uniforme y los bordes arruinan un clasificador plano",
    preparationSummary:
      "Si una grieta se mueve dos píxeles a la derecha, un vector aplanado parece un ejemplo distinto. La convolución y el pooling logran invariancia espacial local.",
    preparationBullets: [
      "Normalizar intensidades a [0, 1] y controlar la iluminación del túnel de cámara.",
      "Aplicar ReLU tras la convolución para conservar solo las respuestas positivas del detector.",
      "Usar Max-Pooling 2×2 para resumir regiones y ganar tolerancia a pequeños desplazamientos.",
    ],
    modelTitle: "De píxeles crudos a mapas de activación de defectos",
    modelSummary:
      "Un mismo filtro 3×3 recorre la imagen 10×10 generando un mapa de características 8×8. El máximo global tras el bloque Max-Pooling 4×4 indica si ese tipo de defecto está presente en algún punto de la pieza.",
    formulaLatex:
      "(I * K)(i,j) = \\sum_{u=0}^{2}\\sum_{v=0}^{2} I(i+u,\\, j+v)\\,K(u,v)",
    formulaCaption:
      "Cada celda del mapa 8×8 mide cuánto coincide esa ventana local 3×3 de la pieza con el patrón del kernel K.",
    businessMetrics: [
      {
        label: "Inspecciones / hora",
        value: "12 000",
        detail: "El filtro compartido procesa imágenes completas en paralelo en GPU o CPU.",
        tone: "positive",
      },
      {
        label: "Invariancia espacial",
        value: "Alta",
        detail: "Detecta la misma grieta aparezca en el centro o junto al borde.",
        tone: "positive",
      },
      {
        label: "Sensibilidad a luz",
        value: "Moderada",
        detail: "Cambios fuertes de exposición pueden activar detectores de borde falsos.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Inyector de defectos y selector de kernels 3×3",
    simulatorSubtitle:
      "Haz clic en la pieza 10×10 para pintar o borrar defectos, cambia el filtro convolucional y observa en directo el mapa 8×8 y el Max-Pooling 4×4.",
    productionLimits: [
      {
        title: "Cambios de cámara o iluminación",
        description:
          "Un reflejo nuevo o un polvo en la lente puede imitar una grieta real si no se entrena con aumento de datos.",
      },
      {
        title: "Defectos raros sin ejemplos",
        description:
          "Las CNN supervisadas necesitan suficientes muestras de cada clase de fallo; si aparece un defecto inédito puede colarse.",
      },
      {
        title: "Sobreajuste en lotes pequeños",
        description:
          "Con pocas piezas fotografiadas, una red profunda memoriza el fondo de la cinta en vez del defecto real.",
      },
    ],
    conceptIds: [
      "convolucion-filtro",
      "dato-feature",
      "matriz-confusion",
      "overfitting-underfitting",
    ],
    relatedLabSlugs: ["cnn", "funciones-activacion"],
    simulatorReady: true,
  },
  {
    slug: "rutas-almacen-rl",
    order: 13,
    title: "Optimización de recogida en almacén",
    shortTitle: "Rutas RL",
    industry: "logistica",
    industryLabel: "Logística",
    moduleId: "refuerzo-series",
    moduleLabel: "Refuerzo y Series",
    algorithmLabel: "Q-Learning Tabular",
    difficulty: "Avanzado",
    businessQuestion:
      "¿Cómo aprende un robot a esquivar pasillos congestionados cuando solo recibe recompensas por paso?",
    summary:
      "Entrena un agente Q-Learning en un almacén 5×5 con zonas de atasco y compara su política aprendida frente a una ruta miope en línea recta.",
    decisionContext:
      "Un robot autónomo debe trasladar pedidos desde la estación de entrada (0,0) hasta la zona de empaquetado (4,4). El camino diagonal más corto atraviesa pasillos saturados con retrasos fuertes. Sin programar reglas manuales de desvío, el agente descubre la ruta óptima por ensayo y error.",
    sampleCaption:
      "Estructura de recompensas del entorno de almacén 5×5 usado por el agente Q-Learning.",
    sampleColumns: [
      { key: "cell", label: "Tipo de celda", role: "feature", align: "left" },
      { key: "coords", label: "Coordenadas", role: "id", align: "left" },
      { key: "reward", label: "Recompensa", unit: "pts", role: "target", align: "right" },
    ],
    sampleRows: [
      { cell: "Salida (inicio)", coords: "(0, 0)", reward: "0" },
      { cell: "Pasillo libre", coords: "Resto", reward: "−1" },
      { cell: "Pasillo congestionado", coords: "(1,2), (2,2), (2,1)", reward: "−7" },
      { cell: "Zona de empaquetado", coords: "(4, 4)", reward: "+20" },
    ],
    features: [
      {
        name: "Estado (fila, col)",
        unit: "25 celdas",
        role: "feature",
        description:
          "Posición actual del robot en la cuadrícula del almacén. Cada estado guarda un valor Q para N, S, E y O.",
        conceptId: "parametro-hiperparametro",
      },
      {
        name: "Factor de descuento (γ)",
        unit: "0,40 – 0,98",
        role: "feature",
        description:
          "Determina cuánto importan las recompensas futuras (meta +20) frente al coste inmediato de dar un rodeo.",
        conceptId: "politica-recompensa-gamma",
      },
      {
        name: "Política óptima π(s)",
        unit: "acción",
        role: "target",
        description:
          "Acción con mayor valor Q aprendido en cada celda para maximizar la recompensa acumulada total.",
        conceptId: "exploracion-explotacion",
      },
    ],
    preparationTitle: "Diseño de recompensas: un fallo aquí produce robots perezosos o temerarios",
    preparationSummary:
      "Si el castigo por paso es 0, el robot puede vagar sin prisa. Si el castigo por atasco es menor que dar un rodeo de dos pasos, seguirá cruzando la zona congestionada.",
    preparationBullets: [
      "Asignar un pequeño coste negativo (−1) por movimiento para fomentar rutas cortas.",
      "Garantizar exploración inicial (ε-greedy) para que el agente descubra desvíos antes de fijar política.",
      "Alinear γ con el horizonte del problema: γ demasiado bajo impide propagar el valor de la meta hasta (0,0).",
    ],
    modelTitle: "Actualización de Bellman paso a paso por experiencia",
    modelSummary:
      "Cada transición actualiza la estimación Q(s,a) acercándola a la recompensa inmediata más el mejor valor futuro alcanzable desde s'. Con suficientes episodios, el valor de la meta se propaga hacia atrás formando un mapa de calor.",
    formulaLatex:
      "Q(s,a) \\leftarrow Q(s,a) + \\alpha\\Big[r + \\gamma \\max_{a'} Q(s',a') - Q(s,a)\\Big]",
    formulaCaption:
      "α controla la velocidad de actualización y γ pondera cuánto vale alcanzar antes el empaquetado final.",
    businessMetrics: [
      {
        label: "Ahorro vs ruta miope",
        value: "+8 a +12 pts",
        detail: "El rodeo por pasillos libres evita los atascos penalizados con −7.",
        tone: "positive",
      },
      {
        label: "Episodios para converger",
        value: "~80–120",
        detail: "En 5×5 tabular converge rápido si ε permite explorar ambas mitades.",
        tone: "positive",
      },
      {
        label: "Escalabilidad tabular",
        value: "Limitada",
        detail: "Con miles de pasillos y robots se sustituye la tabla por redes (DQN/PPO).",
        tone: "warning",
      },
    ],
    simulatorTitle: "Entrenador Q-Learning de almacén 5×5",
    simulatorSubtitle:
      "Ajusta episodios, descuento γ y congestión de pasillos para ver cómo emergen el mapa de valores V(s), las flechas de política y la ruta aprendida.",
    productionLimits: [
      {
        title: "Entornos dinámicos y no estacionarios",
        description:
          "Si los atascos cambian de pasillo cada hora, una tabla entrenada ayer se queda obsoleta hasta reexplorar.",
      },
      {
        title: "Explorar en el mundo físico cuesta dinero",
        description:
          "No puedes dejar que un robot real choque mientras aprende; se entrena primero en simulación (sim-to-real).",
      },
      {
        title: "Reward hacking",
        description:
          "Si se premia mal una acción intermedia (ej. mover cajas sin entregarlas), el agente explotará el atajo en vez de completar pedidos.",
      },
    ],
    conceptIds: [
      "politica-recompensa-gamma",
      "exploracion-explotacion",
      "learning-rate",
      "parametro-hiperparametro",
    ],
    relatedLabSlugs: ["q-learning", "bandits"],
    simulatorReady: true,
  },
  {
    slug: "resumen-atencion-soporte",
    order: 14,
    title: "Priorización de tickets con Self-Attention",
    shortTitle: "Atención tickets",
    industry: "comercio",
    industryLabel: "Comercio",
    moduleId: "deep-learning",
    moduleLabel: "Deep Learning",
    algorithmLabel: "Self-Attention / Transformers",
    difficulty: "Avanzado",
    businessQuestion:
      "¿Cómo distingue un modelo entre «pago rechazado» y «no hubo cobro duplicado» antes de escalar un ticket?",
    summary:
      "Inspecciona en vivo los pesos de atención entre tokens (Query–Key–Value) y comprueba cómo la temperatura T afila o suaviza el contexto.",
    decisionContext:
      "El equipo de soporte recibe cientos de incidencias por hora. Un clasificador simple que solo cuenta palabras clave escala falsamente tickets que contienen «cobro» o «urgente» aunque estén negados o ya resueltos. El mecanismo de auto-atención conecta cada palabra con el resto de la frase.",
    sampleCaption:
      "Tres incidencias reales de ejemplo que ponen a prueba el contexto y la negación.",
    sampleColumns: [
      { key: "id", label: "Ticket", role: "id", align: "left" },
      { key: "text", label: "Mensaje del cliente", role: "feature", align: "left" },
      { key: "priority", label: "Prioridad real", role: "target", align: "left" },
    ],
    sampleRows: [
      { id: "TK-601", text: "Sistema caído hoy clientes sin acceso", priority: "Crítica" },
      { id: "TK-602", text: "Cobro duplicado en factura urgente hoy", priority: "Crítica" },
      { id: "TK-603", text: "Consulta factura no hubo cobro duplicado", priority: "Normal" },
    ],
    features: [
      {
        name: "Embeddings de token",
        unit: "vector 4D",
        role: "feature",
        description:
          "Cada palabra se representa como un vector numérico compacto que codifica urgencia, negación y categoría.",
        conceptId: "vector-espacio",
      },
      {
        name: "Pesos de atención αᵢⱼ",
        unit: "0% – 100%",
        role: "feature",
        description:
          "Resultado de softmax sobre los productos punto Q·Kᵀ / √dₖ; indican qué palabras miran a cuáles.",
        conceptId: "atencion-qkv",
      },
      {
        name: "Prioridad del ticket",
        unit: "Crítica / Normal / Baja",
        role: "target",
        description:
          "Cola de atención asignada tras combinar los valores V ponderados por contexto.",
        conceptId: "sigmoide-softmax",
      },
    ],
    preparationTitle: "Las palabras clave aisladas pierden la negación",
    preparationSummary:
      "Contar palabras urgentes marca «no hubo cobro duplicado» como incidencia crítica. En cambio, la auto-atención permite que la palabra «no» modifique directamente el peso de «cobro» y «duplicado».",
    preparationBullets: [
      "Tokenizar preservando negaciones y adverbios temporales («no», «sin», «hoy», «mañana»).",
      "Escalar el producto punto por √dₖ antes de softmax para evitar gradientes saturados.",
      "Ajustar la temperatura T para inspeccionar si la atención se concentra en un token o se reparte.",
    ],
    modelTitle: "Cada palabra pregunta al resto de la frase qué significa aquí",
    modelSummary:
      "Query (Q) representa qué contexto busca una palabra, Key (K) describe qué ofrece cada otra palabra y Value (V) transporta la información contextual. El resultado final suma los vectores V según los pesos softmax.",
    formulaLatex:
      "\\text{Attention}(Q,K,V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}\\cdot T}\\right)V",
    formulaCaption:
      "Una temperatura T < 1 concentra la atención en la palabra clave dominante; T > 1 suaviza la distribución.",
    businessMetrics: [
      {
        label: "Falsos escalados",
        value: "−58%",
        detail: "Detecta frases negadas o dudas informativas que contienen términos fuertes.",
        tone: "positive",
      },
      {
        label: "SLA en tickets críticos",
        value: "< 15 min",
        detail: "Los incidentes reales de caída o cobro suben de inmediato a la cola prioritaria.",
        tone: "positive",
      },
      {
        label: "Coste computacional",
        value: "O(n²)",
        detail: "Crece cuadráticamente con la longitud del ticket en atención completa.",
        tone: "warning",
      },
    ],
    simulatorTitle: "Inspector interactivo de pesos Self-Attention",
    simulatorSubtitle:
      "Elige un ticket, haz clic en cualquier palabra para ver a qué tokens atiende más y regula la temperatura T para observar cómo cambia softmax.",
    productionLimits: [
      {
        title: "Coste cuadrático en hilos largos",
        description:
          "En conversaciones de correo de miles de palabras, la matriz completa n×n exige truncado o atención eficiente.",
      },
      {
        title: "La atención no siempre es explicación fiel",
        description:
          "Un peso alto en un token muestra correlación interna, pero no siempre equivale a causalidad exclusiva en la predicción final.",
      },
      {
        title: "Jerga específica y privacidad",
        description:
          "Tickets reales incluyen números de tarjeta o DNI que deben anonimizarse antes de entrar en un Transformer.",
      },
    ],
    conceptIds: [
      "atencion-qkv",
      "producto-punto",
      "sigmoide-softmax",
      "vector-espacio",
    ],
    relatedLabSlugs: ["attention-transformers", "embeddings"],
    simulatorReady: true,
  },
];
