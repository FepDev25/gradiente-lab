import type { ConceptDefinition } from "./concepts";

export type ConceptDeepDiveData = Pick<
  ConceptDefinition,
  | "deepDive"
  | "workedExample"
  | "commonMistakes"
  | "visualTakeaway"
  | "prerequisites"
>;

export const CONCEPT_DEEP_DIVES: Record<string, ConceptDeepDiveData> = {
  // 1. Datos y Geometría (7)
  "dato-feature": {
    deepDive: [
      "Un algoritmo de aprendizaje automático no ve fotos, casas ni pacientes: únicamente procesa tablas de números. Traducir un fenómeno del mundo real a una fila (muestra o dato) compuesta por columnas medibles (características o features) es el primer paso de cualquier proyecto de IA.",
      "Separar con claridad las características de la etiqueta (el valor objetivo que queremos predecir) evita el error más grave en la práctica: darle al modelo, sin querer, la respuesta dentro de las entradas (fuga de datos).",
    ],
    workedExample: {
      title: "Representar una vivienda en una tabla de entrenamiento",
      setup:
        "Queremos estimar el precio de venta de una vivienda a partir de sus metros cuadrados, habitaciones y antigüedad.",
      steps: [
        {
          label: "1. Aislar las características (entrada x)",
          latex:
            "\\mathbf{x} = [\\color{#2563EB}85,\\; \\color{#2563EB}3,\\; \\color{#2563EB}12]",
          explanation:
            "Cada columna mide una propiedad concreta disponible antes de la venta: 85 m², 3 habitaciones y 12 años de antigüedad.",
        },
        {
          label: "2. Separar la etiqueta (objetivo y)",
          latex: "y = \\color{#059669}\\$145{,}000",
          explanation:
            "La etiqueta no entra como columna predictiva; se reserva para medir cuánto acierta o falla el modelo al predecir.",
        },
        {
          label: "3. Apilar múltiples filas en una matriz",
          latex:
            "\\text{Tabla} = 1\\text{ fila (dato)} \\times \\color{#2563EB}3\\text{ columnas (features)} \\longrightarrow \\color{#059669}1\\text{ etiqueta}",
          explanation:
            "Si reunimos 500 viviendas, tendremos 500 datos y 3 características: una matriz de entradas de tamaño 500 × 3.",
        },
      ],
      result:
        "Un dato completo combina las 3 características de entrada [85, 3, 12] con la etiqueta objetivo $145,000, manteniendo siempre separadas ambas partes.",
    },
    commonMistakes: [
      "Confundir el número de datos (filas) con el número de características (columnas): 500 casas con 3 atributos son 500 muestras, no 500 features.",
      "Incluir información que solo se conoce después del hecho (como el impuesto pagado tras la venta) como característica para predecir el precio.",
      "Usar códigos numéricos arbitrarios (ej. barrio = 1, 2, 3) como si representaran un orden o magnitud matemática real.",
    ],
    visualTakeaway:
      "Cada fila es un ejemplo del mundo real; cada columna es una pista numérica para predecir la respuesta.",
  },

  "vector-espacio": {
    deepDive: [
      "Cuando agrupas las características de un dato en una lista ordenada, obtienes un vector. Esa simple notación permite aplicar toda la geometría clásica: posiciones, desplazamientos, longitudes y ángulos.",
      "Aunque nuestra intuición visual termina en 3 dimensiones, el álgebra funciona igual en 50 o 1,500 dimensiones. Cuando dos imágenes o dos frases comparten significado, sus vectores acaban situados en la misma vecindad del espacio.",
    ],
    workedExample: {
      title: "Desplazamiento y longitud entre dos puntos 2D",
      setup:
        "Supón dos clientes descritos por [visitas/mes, gasto en decenas USD]: a = (2, 3) y b = (5, 7).",
      steps: [
        {
          label: "1. Ubicar ambos puntos como vectores",
          latex:
            "\\color{#2563EB}\\mathbf{a} = (2, 3), \\qquad \\color{#D97706}\\mathbf{b} = (5, 7)",
          explanation:
            "El primer número corresponde al eje horizontal y el segundo al vertical; cambiar el orden cambiaría el punto.",
        },
        {
          label: "2. Calcular el vector de desplazamiento",
          latex:
            "\\mathbf{b} - \\mathbf{a} = (\\color{#D97706}5 - \\color{#2563EB}2,\\; \\color{#D97706}7 - \\color{#2563EB}3) = (\\color{#059669}3,\\; \\color{#059669}4)",
          explanation:
            "Para ir de a hasta b avanzas 3 unidades en el primer eje y 4 unidades en el segundo.",
        },
        {
          label: "3. Medir la norma (longitud) del desplazamiento",
          latex:
            "\\|\\mathbf{b} - \\mathbf{a}\\| = \\sqrt{\\color{#059669}3^2 + \\color{#059669}4^2} = \\sqrt{25} = \\color{#059669}5",
          explanation:
            "La magnitud del vector resume en un solo número qué tan separados están ambos clientes.",
        },
      ],
      result:
        "El vector diferencia (3, 4) tiene longitud 5, la misma regla algebraica que se extiende sin cambios a cientos de dimensiones.",
    },
    commonMistakes: [
      "Creer que un vector es únicamente una flecha desde el origen y olvidar que también representa una coordenada o un cambio entre dos puntos.",
      "Intercambiar el orden de las coordenadas (3, 4) vs (4, 3): representan características y ubicaciones distintas.",
      "Comparar vectores creados con distintas características o distintos órdenes de columnas.",
    ],
    visualTakeaway:
      "Un vector convierte una lista de números en una dirección y una posición dentro de un mapa geométrico.",
    prerequisites: ["dato-feature"],
  },

  "distancia-euclidiana": {
    deepDive: [
      "Muchos algoritmos clásicos —como KNN, K-Means o DBSCAN— necesitan decidir qué ejemplos son parecidos. La distancia euclidiana (norma L2) traslada directamente nuestra noción cotidiana de línea recta al espacio de datos.",
      "Un rasgo clave de esta fórmula es que eleva cada diferencia al cuadrado antes de sumar. Por eso, una discrepancia grande en una sola característica pesa mucho más que varias discrepancias pequeñas repartidas en otros ejes.",
    ],
    workedExample: {
      title: "Medir la línea recta entre [1, 1] y [4, 5]",
      setup:
        "Calculamos la distancia euclidiana entre el punto a = (1, 1) y el punto b = (4, 5).",
      steps: [
        {
          label: "1. Restar coordenada a coordenada",
          latex:
            "\\Delta x = \\color{#D97706}4 - \\color{#2563EB}1 = 3, \\qquad \\Delta y = \\color{#D97706}5 - \\color{#2563EB}1 = 4",
          explanation:
            "Obtenemos los dos catetos del triángulo rectángulo que une ambos puntos.",
        },
        {
          label: "2. Elevar al cuadrado y sumar",
          latex: "3^2 + 4^2 = 9 + 16 = 25",
          explanation:
            "Elevar al cuadrado elimina los signos negativos y amplifica las diferencias grandes.",
        },
        {
          label: "3. Aplicar la raíz cuadrada",
          latex:
            "d_2(\\color{#2563EB}\\mathbf{a}, \\color{#D97706}\\mathbf{b}) = \\sqrt{25} = \\color{#059669}5",
          explanation:
            "La raíz devuelve la medida a la misma escala original que los ejes.",
        },
      ],
      result:
        "La distancia euclidiana entre (1, 1) y (4, 5) es exactamente 5: la longitud de la diagonal más corta entre ambos puntos.",
    },
    commonMistakes: [
      "Olvidar la raíz cuadrada al final y confundir la distancia (5) con la distancia al cuadrado (25).",
      "Aplicarla sobre variables sin normalizar: un eje medido en dólares anulará por completo un eje medido en años.",
      "Suponer que la distancia euclidiana funciona igual de bien con miles de dimensiones, donde todos los puntos tienden a verse igual de lejanos.",
    ],
    visualTakeaway:
      "La distancia euclidiana es la regla tensada en línea recta entre dos puntos.",
    prerequisites: ["vector-espacio"],
  },

  "distancia-manhattan": {
    deepDive: [
      "No siempre conviene permitir atajos diagonales ni elevar errores al cuadrado. La distancia de Manhattan (norma L1) suma únicamente los valores absolutos de las diferencias en cada eje, como un taxi que recorre una cuadrícula urbana.",
      "Como cada diferencia crece de forma lineal y no cuadrática, Manhattan es menos sensible a valores extremos en una sola dimensión y suele comportarse mejor que la distancia euclidiana en espacios de alta dimensión.",
    ],
    workedExample: {
      title: "Comparar Manhattan (L1) frente a Euclidiana (L2) en [1, 1] y [4, 5]",
      setup:
        "Usamos exactamente los mismos puntos a = (1, 1) y b = (4, 5) para observar la diferencia entre ambas métricas.",
      steps: [
        {
          label: "1. Tomar diferencias absolutas por eje",
          latex:
            "|\\color{#D97706}4 - \\color{#2563EB}1| = 3, \\qquad |\\color{#D97706}5 - \\color{#2563EB}1| = 4",
          explanation:
            "El valor absoluto convierte cualquier resta negativa en positiva sin elevarla al cuadrado.",
        },
        {
          label: "2. Sumar ambos desplazamientos",
          latex:
            "d_1(\\color{#2563EB}\\mathbf{a}, \\color{#D97706}\\mathbf{b}) = 3 + 4 = \\color{#059669}7",
          explanation:
            "Representa caminar 3 cuadras horizontales y luego 4 verticales.",
        },
        {
          label: "3. Contrastar con la línea recta (L2)",
          latex:
            "d_1 = \\color{#059669}7 \\quad > \\quad d_2 = \\color{#2563EB}5 \\quad (\\text{diferencia} = \\color{#DC2626}2)",
          explanation:
            "Salvo cuando ambos puntos comparten un eje, Manhattan siempre es mayor que la distancia euclidiana.",
        },
      ],
      result:
        "Entre (1, 1) y (4, 5), Manhattan mide 7 frente a 5 en Euclidiana: un recorrido 40% más largo por no tomar la diagonal.",
    },
    commonMistakes: [
      "Sumar las restas sin valor absoluto: las diferencias positivas y negativas se cancelarían entre sí.",
      "Pensar que L1 solo sirve para mapas de ciudades; es muy útil en datos tabulares, texto y regularización Lasso.",
      "Comparar numéricamente un valor L1 con un valor L2 sin recordar que miden geometrías distintas (rombos vs. círculos).",
    ],
    visualTakeaway:
      "Manhattan mide el camino por cuadras sin diagonales: más sobrio ante saltos extremos en un solo eje.",
    prerequisites: ["vector-espacio", "distancia-euclidiana"],
  },

  "similitud-coseno": {
    deepDive: [
      "En búsqueda semántica y embeddings de texto, la magnitud de un vector suele reflejar la longitud del documento o la frecuencia de palabras, no su tema. La similitud coseno descarta el tamaño y pregunta únicamente si dos vectores apuntan hacia el mismo sitio.",
      "Al dividir el producto punto entre el producto de las dos longitudes, el resultado queda acotado entre -1 y 1: no importa si un documento tiene 20 palabras y otro 2,000, ambos pueden tener similitud cercana a 1.",
    ],
    workedExample: {
      title: "Medir la alineación entre a = [3, 4] y b = [4, 3]",
      setup:
        "Imaginamos dos documentos con conteos de dos temas distintos: a = (3, 4) y b = (4, 3).",
      steps: [
        {
          label: "1. Producto punto (numerador)",
          latex:
            "\\color{#2563EB}3 \\cdot \\color{#D97706}4 + \\color{#2563EB}4 \\cdot \\color{#D97706}3 = 12 + 12 = \\color{#059669}24",
          explanation:
            "Multiplicamos cada par de coordenadas y sumamos los resultados.",
        },
        {
          label: "2. Normas de cada vector (denominador)",
          latex:
            "\\|\\color{#2563EB}\\mathbf{a}\\| = \\sqrt{3^2 + 4^2} = 5, \\qquad \\|\\color{#D97706}\\mathbf{b}\\| = \\sqrt{4^2 + 3^2} = 5",
          explanation:
            "Cada vector tiene longitud 5; el producto de ambas normas es 5 × 5 = 25.",
        },
        {
          label: "3. Dividir para obtener el coseno",
          latex:
            "\\cos(\\theta) = \\frac{24}{5 \\cdot 5} = \\frac{24}{25} = \\color{#059669}0.96",
          explanation:
            "Un coseno de 0.96 equivale a un ángulo de apenas 16.3° entre ambas direcciones.",
        },
      ],
      result:
        "Con similitud coseno 0.96, ambos vectores apuntan casi en la misma dirección; si multiplicáramos b por 10, la similitud seguiría siendo 0.96.",
    },
    commonMistakes: [
      "Confundir similitud coseno (1 = idénticos) con distancia coseno (1 − similitud, donde 0 = idénticos).",
      "Olvidar que el vector nulo (0, 0) no tiene dirección definida, por lo que no se puede dividir por su norma.",
      "Usar coseno cuando la magnitud sí importa (por ejemplo, comparar la dosis de un medicamento o el monto de una compra).",
    ],
    visualTakeaway:
      "La similitud coseno ignora qué tan largas son las flechas y solo mide si señalan el mismo rumbo.",
    prerequisites: ["vector-espacio", "producto-punto", "distancia-euclidiana"],
  },

  normalizacion: {
    deepDive: [
      "Los algoritmos basados en distancias, productos punto o gradientes asumen que un cambio de +1 en una columna tiene un peso parecido a +1 en otra. Si mezclas metros con kilómetros o edades con salarios, la columna con números más grandes domina el cálculo sin ser más informativa.",
      "La estandarización Z-score transforma cada columna restando su media y dividiendo por su desviación estándar. Así, todas quedan expresadas en cuántas desviaciones estándar se aleja cada observación de su promedio.",
    ],
    workedExample: {
      title: "Estandarizar (Z-score) las edades [20, 30, 40]",
      setup:
        "Queremos reescalar tres edades para que tengan media 0 y desviación estándar 1.",
      steps: [
        {
          label: "1. Calcular la media (μ)",
          latex:
            "\\mu = \\frac{\\color{#2563EB}20 + \\color{#2563EB}30 + \\color{#2563EB}40}{3} = \\frac{90}{3} = \\color{#059669}30",
          explanation:
            "El centro del grupo se encuentra exactamente en 30 años.",
        },
        {
          label: "2. Calcular la desviación estándar (σ)",
          latex:
            "\\sigma = \\sqrt{\\frac{(20-30)^2 + (30-30)^2 + (40-30)^2}{3}} = \\sqrt{\\frac{200}{3}} \\approx \\color{#D97706}8.16",
          explanation:
            "En promedio cuadrático, los valores se desvían unos 8.16 años del centro.",
        },
        {
          label: "3. Transformar cada edad a Z-score",
          latex:
            "z_{20} = \\frac{-10}{8.16} \\approx \\color{#059669}-1.22, \\quad z_{30} = \\color{#059669}0, \\quad z_{40} = \\frac{+10}{8.16} \\approx \\color{#059669}+1.22",
          explanation:
            "Ahora la edad media vale 0 y las edades extremas quedan simétricas a ±1.22 desviaciones.",
        },
      ],
      result:
        "Las edades [20, 30, 40] pasan a [-1.22, 0, +1.22], una escala adimensional comparable directamente con cualquier otra variable estandarizada.",
    },
    commonMistakes: [
      "Calcular la media y desviación con todo el dataset (incluido test) antes de dividirlo: eso introduce fuga de datos hacia la evaluación.",
      "Creer que los árboles de decisión o Random Forest necesitan normalización (sus cortes por umbral no dependen de la escala).",
      "Confundir Z-score (media 0, desviación 1, sin límites fijos) con escalado Min-Max (comprime al rango [0, 1]).",
    ],
    visualTakeaway:
      "Estandarizar traduce todas las columnas al mismo idioma: cuántas desviaciones se alejan del promedio.",
    prerequisites: ["dato-feature", "varianza-desviacion", "distancia-euclidiana"],
  },

  outlier: {
    deepDive: [
      "Un valor atípico (outlier) es una observación que se desvía drásticamente de la mayoría. En un conjunto de datos reales puede tener dos orígenes opuestos: un error que debe corregirse (un sensor descalibrado) o la señal más valiosa del problema (un fraude o una falla crítica).",
      "Su impacto matemático depende del estimador o algoritmo que elijas. La media y el error cuadrático sienten un tirón enorme hacia el extremo, mientras que la mediana y las métricas robustas apenas se mueven.",
    ],
    workedExample: {
      title: "Cómo un solo salario extremo distorsiona la media frente a la mediana",
      setup:
        "En una startup pequeña los salarios (en miles de USD) son [30, 32, 31, 29] y se incorpora un salario extremo de 300.",
      steps: [
        {
          label: "1. Media sin el valor atípico (4 personas)",
          latex:
            "\\mu_{\\text{sin}} = \\frac{\\color{#2563EB}30 + 32 + 31 + 29}{4} = \\frac{122}{4} = \\color{#059669}30.5",
          explanation:
            "Todos los valores giran alrededor de 30.5 mil USD, un resumen fiel del grupo.",
        },
        {
          label: "2. Media con el valor atípico (5 personas)",
          latex:
            "\\mu_{\\text{con}} = \\frac{122 + \\color{#DC2626}300}{5} = \\frac{422}{5} = \\color{#DC2626}84.4",
          explanation:
            "Un único dato eleva la media en 53.9 mil USD: ningún empleado del grupo gana algo cercano a 84.4.",
        },
        {
          label: "3. Mediana con los datos ordenados",
          latex:
            "[29,\\; 30,\\; \\color{#059669}31,\\; 32,\\; \\color{#DC2626}300] \\implies \\text{Mediana} = \\color{#059669}31",
          explanation:
            "Al tomar el valor central de la lista ordenada, la mediana pasa apenas de 30.5 a 31.",
        },
      ],
      result:
        "Un solo outlier multiplica la media por 2.76 (de 30.5 a 84.4), mientras que la mediana solo cambia en 0.5.",
    },
    commonMistakes: [
      "Borrar automáticamente todos los outliers sin averiguar si son errores de captura o eventos reales críticos (como fraudes).",
      "Reportar solo el promedio en distribuciones muy asimétricas donde la mediana describe mucho mejor el caso típico.",
      "Entrenar con MSE o K-Means sobre datos con extremos sin analizar si conviene MAE, Huber o DBSCAN.",
    ],
    visualTakeaway:
      "Un solo valor extremo puede arrastrar el promedio fuera de la nube de datos; la mediana permanece en su sitio.",
    prerequisites: ["dato-feature", "varianza-desviacion"],
  },

  // 2. Cálculo y Optimización (5)
  "derivada-pendiente": {
    deepDive: [
      "Para saber si conviene subir o bajar un parámetro en un modelo, necesitamos medir cómo responde la salida ante un ajuste mínimo. Eso es exactamente la derivada: la pendiente instantánea de una curva en un punto concreto.",
      "Una derivada positiva nos avisa que aumentar la entrada hará crecer la función; una negativa, que la hará bajar; y una derivada igual a cero marca un punto llano donde podría encontrarse un valle o una cima.",
    ],
    workedExample: {
      title: "Pendiente exacta y aproximación numérica de f(x) = x² en x = 3",
      setup:
        "Evaluamos la inclinación de la parábola f(x) = x² justo en el punto x = 3.",
      steps: [
        {
          label: "1. Derivar la función simbólicamente",
          latex:
            "f(x) = x^2 \\implies f'(x) = 2x \\implies f'(\\color{#2563EB}3) = 2 \\cdot \\color{#2563EB}3 = \\color{#059669}6",
          explanation:
            "En x = 3 la curva sube con pendiente 6: si x crece un poquito, f(x) crece unas 6 veces ese paso.",
        },
        {
          label: "2. Comprobar con un paso pequeño h = 0.1",
          latex:
            "f(3 + 0.1) = 3.1^2 = 9.61, \\qquad f(3) = 9",
          explanation:
            "Calculamos cuánto subió la función al desplazarnos apenas 0.1 a la derecha.",
        },
        {
          label: "3. Dividir el cambio vertical entre el horizontal",
          latex:
            "\\frac{9.61 - 9}{0.1} = \\frac{0.61}{0.1} = \\color{#D97706}6.1 \\approx \\color{#059669}6",
          explanation:
            "A medida que h se hace más pequeño (ej. 0.01 da 6.01), la razón se acerca exactamente a 6.",
        },
      ],
      result:
        "La pendiente instantánea en x = 3 es 6; el signo positivo confirma que avanzar hacia la derecha aumenta el valor de f(x).",
    },
    commonMistakes: [
      "Confundir el valor de la función (altura f(3) = 9) con su derivada (inclinación f'(3) = 6).",
      "Creer que una pendiente igual a 0 garantiza siempre un mínimo: también puede ser un máximo o un punto silla.",
      "Interpretar la pendiente como exacta para pasos grandes (en x², moverte h = 1 da cambio 7, no 6).",
    ],
    visualTakeaway:
      "La derivada te dice en qué sentido y con qué inclinación se mueve el suelo justo bajo tus pies.",
    prerequisites: ["vector-espacio"],
  },

  gradiente: {
    deepDive: [
      "Una red neuronal o una regresión no tiene un solo parámetro, sino decenas, miles o millones. El gradiente generaliza la derivada: reúne la derivada parcial respecto a cada parámetro en un único vector.",
      "Como ese vector apunta en la dirección en que el error crece más rápido, el algoritmo simplemente da un paso en el sentido opuesto (−∇L). Repetir esa operación es el motor central del descenso de gradiente.",
    ],
    workedExample: {
      title: "Un paso de descenso de gradiente en L(θ) = (θ − 2)²",
      setup:
        "Partimos de θ₀ = 5 con tasa de aprendizaje α = 0.2. Sabemos que el mínimo real está en θ = 2.",
      steps: [
        {
          label: "1. Pérdida y gradiente inicial",
          latex:
            "L(\\color{#2563EB}5) = (5 - 2)^2 = \\color{#DC2626}9, \\qquad \\nabla L(\\color{#2563EB}5) = 2(5 - 2) = \\color{#D97706}6",
          explanation:
            "Como el gradiente es positivo (+6), subir θ empeoraría el error; debemos ir hacia la izquierda.",
        },
        {
          label: "2. Actualizar θ en contra del gradiente",
          latex:
            "\\theta_1 = \\color{#2563EB}5 - 0.2 \\cdot \\color{#D97706}6 = 5 - 1.2 = \\color{#059669}3.8",
          explanation:
            "Multiplicamos el gradiente por la tasa α = 0.2 para dar un paso controlado hacia θ = 2.",
        },
        {
          label: "3. Comprobar la nueva pérdida",
          latex:
            "L(\\color{#059669}3.8) = (3.8 - 2)^2 = 1.8^2 = \\color{#059669}3.24 \\;\\; (< \\color{#DC2626}9)",
          explanation:
            "En una sola iteración el error cae de 9 a 3.24: una reducción del 64%.",
        },
      ],
      result:
        "El parámetro avanza de 5 a 3.8 y la pérdida cae de 9 a 3.24 siguiendo únicamente la dirección opuesta al gradiente.",
    },
    commonMistakes: [
      "Sumar el gradiente en lugar de restarlo: eso realiza ascenso de gradiente y maximiza el error en vez de minimizarlo.",
      "Olvidar que el gradiente solo conoce la pendiente local: no ve si hay un valle más profundo al otro lado de una colina.",
      "Pensar que un gradiente cercano a cero significa siempre precisión perfecta (puede ser una meseta o un mínimo local).",
    ],
    visualTakeaway:
      "El gradiente es la brújula que señala cuesta arriba; para reducir el error, caminas en la dirección contraria.",
    prerequisites: ["derivada-pendiente", "funcion-perdida"],
  },

  "learning-rate": {
    deepDive: [
      "El gradiente te indica hacia dónde dar el paso, pero no cuánto avanzar. La tasa de aprendizaje (α) escala la magnitud de cada actualización de los parámetros.",
      "Es uno de los hiperparámetros más delicados del aprendizaje automático: demasiado pequeña exige miles de iteraciones lentas; demasiado grande provoca rebotes violentos sobre el valle y puede hacer explotar la pérdida.",
    ],
    workedExample: {
      title: "Comparar α = 0.1 (estable) vs. α = 1.2 (divergente) en L(θ) = θ²",
      setup:
        "Desde θ₀ = 4, la pérdida es L(4) = 16 y el gradiente es ∇L(4) = 2·4 = 8. El mínimo está en θ = 0.",
      steps: [
        {
          label: "1. Paso prudente (α = 0.1)",
          latex:
            "\\theta_1 = \\color{#2563EB}4 - \\color{#059669}0.1 \\cdot 8 = \\color{#059669}3.2 \\implies L(3.2) = \\color{#059669}10.24",
          explanation:
            "El parámetro se acerca al mínimo y la pérdida baja de 16 a 10.24 sin sobresaltos.",
        },
        {
          label: "2. Paso excesivo (α = 1.2)",
          latex:
            "\\theta_1 = \\color{#2563EB}4 - \\color{#DC2626}1.2 \\cdot 8 = \\color{#DC2626}-5.6 \\implies L(-5.6) = \\color{#DC2626}31.36",
          explanation:
            "El salto cruza por encima de θ = 0 y aterriza aún más lejos al otro lado: el error casi se duplica.",
        },
      ],
      result:
        "Con el mismo gradiente, α = 0.1 reduce la pérdida de 16 a 10.24, mientras que α = 1.2 la dispara de 16 a 31.36.",
    },
    commonMistakes: [
      "Asumir que una tasa de aprendizaje más alta siempre entrena mejor y más rápido.",
      "Dejar una tasa tan diminuta que el entrenamiento se estanca por falta de iteraciones antes de llegar al valle.",
      "No ajustar α cuando cambias el tamaño del batch, la normalización o el tipo de optimizador.",
    ],
    visualTakeaway:
      "La tasa de aprendizaje controla el largo de tu zancada: demasiado corta te atrasa, demasiado larga te saca del valle.",
    prerequisites: ["gradiente"],
  },

  "funcion-perdida": {
    deepDive: [
      "Entrenar un modelo equivale a definir primero qué significa equivocarse y luego buscar parámetros que minimicen ese número. La función de pérdida traduce cada error de predicción en una penalización escalar diferenciable.",
      "Elegir la pérdida define la personalidad del modelo. El error cuadrático medio (MSE) castiga con severidad los errores grandes porque los eleva al cuadrado; el error absoluto medio (MAE) los trata de forma lineal y resiste mejor los outliers.",
    ],
    workedExample: {
      title: "Calcular MSE frente a MAE con un solo error atípico",
      setup:
        "Un modelo de regresión comete 4 errores (y − ŷ) = [1, −1, 1, 10]: tres aciertos cercanos y un fallo grande.",
      steps: [
        {
          label: "1. Error Absoluto Medio (MAE)",
          latex:
            "\\text{MAE} = \\frac{|1| + |-1| + |1| + |\\color{#DC2626}10|}{4} = \\frac{13}{4} = \\color{#059669}3.25",
          explanation:
            "Cada unidad de error pesa igual. El outlier aporta 10 de los 13 puntos totales (76.9%).",
        },
        {
          label: "2. Error Cuadrático Medio (MSE)",
          latex:
            "\\text{MSE} = \\frac{1^2 + (-1)^2 + 1^2 + \\color{#DC2626}10^2}{4} = \\frac{103}{4} = \\color{#DC2626}25.75",
          explanation:
            "Al elevar al cuadrado, el error de 10 se convierte en 100: domina el 97.1% de toda la pérdida.",
        },
      ],
      result:
        "Sobre los mismos 4 errores, MAE vale 3.25 y MSE vale 25.75: el optimizador con MSE dedicará casi todo su esfuerzo a perseguir el único caso extremo.",
    },
    commonMistakes: [
      "Usar MSE para clasificación binaria en lugar de entropía cruzada (log-loss), lo que ralentiza el aprendizaje.",
      "Comparar numéricamente MSE y MAE como si tuvieran las mismas unidades (MSE está en unidades al cuadrado).",
      "Creer que una pérdida de 0 en entrenamiento es siempre el mejor objetivo posible (suele señalar memorización).",
    ],
    visualTakeaway:
      "La función de pérdida decide qué errores duelen más y qué debe priorizar el algoritmo al corregirse.",
    prerequisites: ["dato-feature", "outlier"],
  },

  "minimo-local-global": {
    deepDive: [
      "Cuando dibujas la pérdida en función de los parámetros obtienes un paisaje con elevaciones y depresiones. En problemas convexos (como la regresión lineal con MSE) existe un único valle: todo descenso bien ajustado encuentra la mejor solución.",
      "En modelos no lineales complejos —como las redes neuronales profundas— el paisaje tiene muchos valles locales y zonas casi planas (puntos silla). El descenso de gradiente solo ve el terreno inmediato, así que puede detenerse en un punto con pendiente 0 sin haber alcanzado el fondo absoluto.",
    ],
    workedExample: {
      title: "Por qué el descenso puede detenerse antes del valle global",
      setup:
        "Imagina un paisaje 1D con tres puntos de pendiente cero: un valle local en x = −1.5 (L = 2.4), una colina en x = 0 (L = 4.0) y el valle global en x = 1.5 (L = 0.8).",
      steps: [
        {
          label: "1. Iniciar a la izquierda de la colina (x = −0.5)",
          latex:
            "x_0 = \\color{#2563EB}-0.5 \\implies \\nabla L(-0.5) > 0 \\;\\; (\\text{sube hacia la derecha})",
          explanation:
            "Como la colina está en x = 0, el gradiente local empuja al optimizador hacia la izquierda.",
        },
        {
          label: "2. Detenerse en el valle local",
          latex:
            "x = \\color{#D97706}-1.5 \\implies \\nabla L(-1.5) = 0, \\quad L(-1.5) = \\color{#D97706}2.4",
          explanation:
            "Al llegar a pendiente 0, el algoritmo concluye que ya no puede bajar más por pasos locales.",
        },
        {
          label: "3. Comparar con el mínimo global",
          latex:
            "L_{\\text{local}} = \\color{#D97706}2.4 \\quad \\text{vs.} \\quad L_{\\text{global}} = \\color{#059669}0.8 \\quad (\\text{brecha} = \\color{#DC2626}1.6)",
          explanation:
            "En x = 1.5 existía una solución con un error 3 veces menor, oculta al otro lado de la colina.",
        },
      ],
      result:
        "Iniciar en x = −0.5 lleva a un mínimo local con pérdida 2.4 y deja sin aprovechar un ahorro de 1.6 frente al mínimo global (0.8).",
    },
    commonMistakes: [
      "Asumir que todo algoritmo de optimización encuentra siempre el óptimo global garantizado.",
      "Pensar que un solo valor inicial basta en problemas no convexos (por eso se usan reinicios aleatorios, momentum o Adam).",
      "Confundir un mínimo local con una solución inútil: en redes grandes muchos mínimos locales ofrecen un desempeño muy cercano al global.",
    ],
    visualTakeaway:
      "Con visión solo local, bajar la pendiente más cercana no garantiza haber llegado al punto más bajo del mapa.",
    prerequisites: ["derivada-pendiente", "gradiente", "learning-rate"],
  },

  // 3. Mecánica de Aprendizaje (6)
  "parametro-hiperparametro": {
    deepDive: [
      "Cuando ajustas un algoritmo existen dos tipos de perillas muy distintas. Los parámetros son los números internos que el propio algoritmo calcula a partir de los datos durante el entrenamiento (como la pendiente de una recta o los pesos de una red neuronal).",
      "Los hiperparámetros, en cambio, los decides tú antes de empezar a entrenar: definen las reglas del juego (qué tan rápido aprende, cuántos vecinos consultar o qué tan profundo puede crecer un árbol). Confundirlos lleva a ajustar a mano lo que debería aprenderse, o a dejar fijas decisiones que requieren validación.",
    ],
    workedExample: {
      title: "Separar parámetros aprendidos e hiperparámetros en una recta",
      setup:
        "Queremos ajustar el modelo lineal ŷ = w·x + b sobre los tres puntos (1, 3), (2, 5) y (3, 7).",
      steps: [
        {
          label: "1. Fijar hiperparámetros antes de entrenar",
          latex:
            "\\alpha = \\color{#D97706}0.05, \\qquad \\text{épocas} = \\color{#D97706}200",
          explanation:
            "La tasa de aprendizaje y el número de iteraciones controlan cómo entrena el optimizador; no se deducen de la ecuación de la recta.",
        },
        {
          label: "2. Aprender parámetros desde los datos",
          latex:
            "\\hat{y} = \\color{#2563EB}w\\,x + \\color{#2563EB}b \\longrightarrow w = \\color{#059669}2, \\quad b = \\color{#059669}1",
          explanation:
            "El entrenamiento ajusta w y b hasta que el error cae a cero sobre los puntos observados.",
        },
        {
          label: "3. Comprobar la predicción con los parámetros aprendidos",
          latex:
            "2(1)+1=\\color{#059669}3, \\quad 2(2)+1=\\color{#059669}5, \\quad 2(3)+1=\\color{#059669}7",
          explanation:
            "En otros algoritmos ocurre igual: en KNN el valor K es hiperparámetro, mientras que las coordenadas guardadas definen el modelo.",
        },
      ],
      result:
        "Tú eliges hiperparámetros como α = 0.05 (o K en KNN); el algoritmo descubre parámetros como w = 2 y b = 1 directamente desde los datos.",
    },
    commonMistakes: [
      "Ajustar hiperparámetros mirando el conjunto de test en lugar del conjunto de validación.",
      "Llamar «parámetro» a K en KNN o a la profundidad máxima de un árbol: esas son decisiones externas de diseño.",
      "Suponer que los valores por defecto de los hiperparámetros en una librería son óptimos para cualquier dataset.",
    ],
    visualTakeaway:
      "Los parámetros los aprende el modelo leyendo datos; los hiperparámetros los configuras tú antes de empezar.",
    prerequisites: ["dato-feature", "learning-rate"],
  },

  "train-val-test": {
    deepDive: [
      "El objetivo real de un modelo no es repetir bien los datos que ya vio, sino acertar en casos futuros que nunca ha observado. Si mides el desempeño sobre el mismo conjunto de entrenamiento, un modelo que simplemente memorizó la tabla parecerá perfecto.",
      "Por eso se dividen los datos en tres cajones estrictos: entrenamiento (train) para aprender parámetros, validación (val) para comparar modelos y ajustar hiperparámetros, y prueba (test) guardado bajo llave para el veredicto final.",
    ],
    workedExample: {
      title: "Elegir entre dos modelos con 1,000 datos divididos 700 / 150 / 150",
      setup:
        "Entrenamos un Modelo A y un Modelo B con las 700 muestras de train y los comparamos sobre las 150 de validación.",
      steps: [
        {
          label: "1. Evaluar en train y validación",
          latex:
            "\\text{Modelo A: } \\color{#2563EB}99\\%\\text{ train} \\;|\\; \\color{#DC2626}78\\%\\text{ val} \\qquad \\text{Modelo B: } \\color{#2563EB}89\\%\\text{ train} \\;|\\; \\color{#059669}86\\%\\text{ val}",
          explanation:
            "El Modelo A memoriza (brecha de 21 puntos), mientras el Modelo B mantiene casi el mismo rendimiento fuera de train (brecha de 3 puntos).",
        },
        {
          label: "2. Seleccionar el ganador usando validación",
          latex:
            "\\color{#059669}86\\% > \\color{#DC2626}78\\% \\implies \\text{elegir Modelo B}",
          explanation:
            "Descartamos el Modelo A aunque tenga mejor puntuación en entrenamiento.",
        },
        {
          label: "3. Abrir el conjunto de test una sola vez",
          latex:
            "\\text{Test (150 datos nuevos): Modelo B} = \\color{#059669}85\\%",
          explanation:
            "Como el test nunca influyó en decisiones previas, 85% es una estimación honesta de cómo rendirá en producción.",
        },
      ],
      result:
        "El Modelo B gana claramente en datos no vistos (86% en validación, 85% en test) pese a rendir 10 puntos menos que A en entrenamiento.",
    },
    commonMistakes: [
      "Repetir decenas de experimentos mirando el conjunto de test: así también se sobreajusta al test sin darse cuenta.",
      "Mezclar registros de la misma persona o fechas futuras en train al azar (fuga de datos en series temporales o datos agrupados).",
      "Escalar o imputar valores faltantes antes de hacer la división train/val/test.",
    ],
    visualTakeaway:
      "Train es estudiar, validación son los simulacros y test es el examen final que solo se abre una vez.",
    prerequisites: ["dato-feature", "parametro-hiperparametro"],
  },

  "overfitting-underfitting": {
    deepDive: [
      "Todo modelo enfrenta dos extremos fallidos. En el underfitting (subajuste) es demasiado rígido para captar la forma real de los datos: falla tanto en los ejemplos de estudio como en los nuevos.",
      "En el overfitting (sobreajuste) tiene tanta flexibilidad que empieza a trazar curvas artificiales para encajar incluso el ruido aleatorio de cada punto. En entrenamiento parece infalible, pero al llegar un dato nuevo se equivoca con gravedad.",
    ],
    workedExample: {
      title: "Tres grados de polinomio frente al error de train y validación",
      setup:
        "Ajustamos tres polinomios distintos a un conjunto de datos con tendencia cúbica y un poco de ruido.",
      steps: [
        {
          label: "1. Grado 1 (una recta — underfitting)",
          latex:
            "\\text{Error train} = \\color{#DC2626}18\\%, \\qquad \\text{Error val} = \\color{#DC2626}19\\%",
          explanation:
            "Ambos errores son altos y parecidos: la recta no tiene suficiente flexibilidad para seguir la curva real.",
        },
        {
          label: "2. Grado 3 (equilibrio ideal)",
          latex:
            "\\text{Error train} = \\color{#059669}4\\%, \\qquad \\text{Error val} = \\color{#059669}5\\%",
          explanation:
            "El modelo captura la tendencia real e ignora el ruido: ambos errores son bajos y muy cercanos.",
        },
        {
          label: "3. Grado 12 (curva en zigzag — overfitting)",
          latex:
            "\\text{Error train} = \\color{#2563EB}0.2\\%, \\qquad \\text{Error val} = \\color{#DC2626}31\\% \\quad (\\text{brecha } \\color{#DC2626}30.8\\text{ pts})",
          explanation:
            "El error de entrenamiento cae casi a cero, pero la curva oscila bruscamente entre puntos y falla en validación.",
        },
      ],
      result:
        "El grado 3 (5% en validación) supera tanto al grado 1 rígido (19%) como al grado 12 sobreajustado (31%).",
    },
    commonMistakes: [
      "Celebrar un error de entrenamiento cercano a 0% antes de revisar cómo se comporta en validación.",
      "Añadir más capas o grado polinómico para arreglar un problema que en realidad es de overfitting (eso lo empeora).",
      "Intentar corregir underfitting recolectando más datos del mismo tipo en lugar de dar más capacidad o mejores características.",
    ],
    visualTakeaway:
      "Un buen modelo aprende la melodía de los datos; el sobreajuste memoriza también la estática de la grabación.",
    prerequisites: ["train-val-test", "funcion-perdida"],
  },

  "sesgo-varianza": {
    deepDive: [
      "El error esperado de un modelo en datos nuevos se descompone en sesgo (error sistemático por asumir una forma demasiado simple), varianza (cuánto cambia el modelo si cambian los datos de entrenamiento) y ruido irreducible.",
      "Al aumentar la complejidad de un modelo el sesgo suele bajar, pero la varianza sube. El arte del ajuste —y la razón de ser de los ensembles como Random Forest o Boosting— consiste en encontrar el equilibrio donde la suma de ambos es mínima.",
    ],
    workedExample: {
      title: "Comparar sesgo y varianza de dos modelos frente al valor real y = 10",
      setup:
        "Reentrenamos dos modelos 3 veces con muestras distintas y observamos sus predicciones para el mismo caso real y = 10.",
      steps: [
        {
          label: "1. Modelo A: predicciones [6.1, 5.9, 6.0]",
          latex:
            "\\text{Media} = 6.0, \\quad \\text{Sesgo} = 6.0 - 10 = \\color{#DC2626}-4.0, \\quad \\text{Var} = \\frac{0.02}{3} \\approx \\color{#059669}0.007",
          explanation:
            "Es muy estable (casi no varía entre muestras), pero siempre falla lejos del blanco: alto sesgo y baja varianza.",
        },
        {
          label: "2. Modelo B: predicciones [4, 15, 11]",
          latex:
            "\\text{Media} = 10.0, \\quad \\text{Sesgo} = 10.0 - 10 = \\color{#059669}0, \\quad \\text{Var} = \\frac{36+25+1}{3} = \\color{#DC2626}20.67",
          explanation:
            "En promedio acierta el centro, pero cada entrenamiento individual dispara lejos en otra dirección: bajo sesgo y alta varianza.",
        },
      ],
      result:
        "El Modelo A peca por simplificar demasiado (sesgo² = 16.0); el Modelo B peca por inestabilidad extrema (varianza = 20.67).",
    },
    commonMistakes: [
      "Confundir el sesgo estadístico (bias del modelo) con el sesgo social o de discriminación en los datos: ambos importan, pero no son lo mismo.",
      "Creer que un modelo con sesgo cero siempre es mejor: si su varianza es enorme, cada predicción individual fallará bastante.",
      "Olvidar que el ruido irreducible de los datos pone un suelo que ningún algoritmo puede eliminar.",
    ],
    visualTakeaway:
      "Alto sesgo es disparar siempre al mismo lado lejos del centro; alta varianza es acertar en promedio pero desperdigado por toda la diana.",
    prerequisites: ["overfitting-underfitting", "varianza-desviacion"],
  },

  "frontera-decision": {
    deepDive: [
      "Un clasificador asigna una puntuación o probabilidad a cada punto del espacio. La frontera de decisión es el conjunto exacto de coordenadas donde ambas clases empatan: un paso a un lado cambia la etiqueta predicha.",
      "Visualizar esa frontera revela la geometría real del algoritmo: modelos lineales como regresión logística solo dibujan rectas o planos; árboles de decisión crean cajas ortogonales; KNN y SVM con kernel RBF trazan contornos curvos.",
    ],
    workedExample: {
      title: "Evaluar puntos frente a la frontera lineal 2x₁ − x₂ − 1 = 0",
      setup:
        "Nuestro clasificador lineal asigna Clase A si z > 0, Clase B si z < 0, y queda indeciso sobre la frontera z = 0.",
      steps: [
        {
          label: "1. Evaluar el punto (2, 1)",
          latex:
            "z(2,1) = 2(2) - 1 - 1 = \\color{#2563EB}+2 > 0 \\implies \\text{Clase A}",
          explanation:
            "El signo positivo indica que cae del lado azul de la recta.",
        },
        {
          label: "2. Evaluar el punto (0, 3)",
          latex:
            "z(0,3) = 2(0) - 3 - 1 = \\color{#D97706}-4 < 0 \\implies \\text{Clase B}",
          explanation:
            "El signo negativo lo ubica claramente en la región ámbar, más lejos de la frontera que (2, 1).",
        },
        {
          label: "3. Evaluar el punto (1, 1)",
          latex:
            "z(1,1) = 2(1) - 1 - 1 = \\color{#059669}0 \\implies \\text{sobre la frontera}",
          explanation:
            "Aquí el modelo tiene máxima incertidumbre: equivale a una probabilidad de 50% / 50% en regresión logística.",
        },
      ],
      result:
        "La frontera es la recta x₂ = 2x₁ − 1: (2, 1) cae en Clase A (+2), (0, 3) en Clase B (−4) y (1, 1) justo en el empate (0).",
    },
    commonMistakes: [
      "Creer que un punto apenas del otro lado de la frontera tiene la misma confianza que uno muy alejado de ella.",
      "Pensar que todos los algoritmos pueden curvar su frontera: un modelo puramente lineal jamás separará un círculo rodeado por un anillo.",
      "Confundir una frontera muy retorcida (que rodea cada punto) con un modelo más inteligente: suele ser señal de overfitting.",
    ],
    visualTakeaway:
      "La frontera de decisión es la línea de empate donde el clasificador cambia de opinión.",
    prerequisites: ["vector-espacio", "overfitting-underfitting"],
  },

  regularizacion: {
    deepDive: [
      "Cuando un modelo dispone de demasiadas características o grados de libertad, puede usar pesos gigantes que se cancelan entre sí para memorizar cada pequeño desvío de entrenamiento. La regularización frena ese exceso sumando una multa proporcional al tamaño de los pesos dentro de la función de pérdida.",
      "La regularización L2 (Ridge) suma los cuadrados de los pesos y prefiere repartir el esfuerzo en valores pequeños y suaves. La regularización L1 (Lasso) suma los valores absolutos y suele llevar los pesos menos útiles exactamente a cero, actuando como selector automático de variables.",
    ],
    workedExample: {
      title: "Penalización L1 vs. L2 comparando w⁽¹⁾ = [0.5, 0.5] y w⁽²⁾ = [1.0, 0.0]",
      setup:
        "Con fuerza de regularización λ = 1, comparamos un vector repartido frente a uno concentrado en una sola característica.",
      steps: [
        {
          label: "1. Penalización L1 (suma de valores absolutos)",
          latex:
            "L_1(\\mathbf{w}^{(1)}) = |0.5|+|0.5| = \\color{#2563EB}1.0, \\qquad L_1(\\mathbf{w}^{(2)}) = |1.0|+|0.0| = \\color{#D97706}1.0",
          explanation:
            "L1 cobra exactamente la misma multa a ambos: por eso no teme poner un peso en cero si eso ayuda a simplificar el modelo.",
        },
        {
          label: "2. Penalización L2 (suma de cuadrados)",
          latex:
            "L_2(\\mathbf{w}^{(1)}) = 0.5^2+0.5^2 = \\color{#059669}0.50, \\qquad L_2(\\mathbf{w}^{(2)}) = 1.0^2+0.0^2 = \\color{#DC2626}1.00",
          explanation:
            "L2 penaliza el doble el peso concentrado [1.0, 0.0], empujando al optimizador hacia pesos pequeños y distribuidos.",
        },
      ],
      result:
        "Para λ = 1, L1 trata por igual a [0.5, 0.5] y [1.0, 0.0] (1.0 vs. 1.0), mientras que L2 favorece claramente al vector repartido (0.50 vs. 1.00).",
    },
    commonMistakes: [
      "Aplicar regularización L1 o L2 sin estandarizar antes las características: la penalización castigaría más a las variables medidas en unidades pequeñas.",
      "Regularizar el término de sesgo/intercepto (b), desplazando innecesariamente la predicción promedio.",
      "Subir λ demasiado alto: reduce la varianza pero puede empujar todos los pesos cerca de 0 y provocar underfitting.",
    ],
    visualTakeaway:
      "Regularizar es cobrar un impuesto por usar pesos grandes: L2 los achica todos; L1 apaga los que sobran.",
    prerequisites: ["funcion-perdida", "overfitting-underfitting", "normalizacion"],
  },

  // 4. Probabilidad y Estadística (3)
  "distribucion-normal": {
    deepDive: [
      "Cuando muchos factores pequeños e independientes se suman —errores de medición, alturas, ruido de sensores— el resultado suele agruparse en una campana simétrica conocida como distribución normal o gaussiana.",
      "Solo necesita dos números para describirse por completo: la media (μ) fija el centro de la campana y la desviación estándar (σ) controla su anchura. Esa sencillez permite calcular probabilidades y detectar valores inusuales en segundos.",
    ],
    workedExample: {
      title: "Ubicar calificaciones en una normal con μ = 70 y σ = 10",
      setup:
        "Las notas de un examen siguen aproximadamente una campana normal centrada en 70 puntos con desviación estándar de 10.",
      steps: [
        {
          label: "1. Intervalo de ±1 desviación estándar (~68%)",
          latex:
            "70 \\pm 1 \\cdot 10 = [\\color{#2563EB}60,\\; \\color{#2563EB}80] \\quad (\\approx \\color{#059669}68\\%\\text{ de la clase})",
          explanation:
            "Cerca de dos de cada tres estudiantes obtienen entre 60 y 80 puntos.",
        },
        {
          label: "2. Intervalo de ±2 desviaciones estándar (~95%)",
          latex:
            "70 \\pm 2 \\cdot 10 = [\\color{#D97706}50,\\; \\color{#D97706}90] \\quad (\\approx \\color{#059669}95\\%\\text{ de la clase})",
          explanation:
            "Solo alrededor del 5% queda por debajo de 50 o por encima de 90.",
        },
        {
          label: "3. Evaluar una nota sobresaliente de 95",
          latex:
            "z = \\frac{\\color{#2563EB}95 - 70}{10} = \\color{#059669}+2.5\\sigma",
          explanation:
            "Estar a +2.5 desviaciones por encima de la media es un evento raro: supera a más del 99% del grupo.",
        },
      ],
      result:
        "Con μ = 70 y σ = 10, el 68% cae en [60, 80], el 95% en [50, 90] y un 95 equivale a z = +2.5σ.",
    },
    commonMistakes: [
      "Asumir que todos los datos reales siguen una campana normal (ingresos, clics o tiempos de espera suelen tener colas largas muy asimétricas).",
      "Confundir la desviación estándar (σ) con la varianza (σ²) al aplicar la regla 68–95–99.7.",
      "Pensar que la curva gaussiana toca exactamente cero en sus extremos: en realidad se acerca indefinidamente sin llegar nunca a 0.",
    ],
    visualTakeaway:
      "En una campana normal, dos números bastan: μ te dice dónde está el centro y σ qué tan ancha es la montaña.",
    prerequisites: ["varianza-desviacion"],
  },

  "varianza-desviacion": {
    deepDive: [
      "El promedio por sí solo oculta cuánta variabilidad hay en un grupo: dos conjuntos pueden tener media 7 y ser completamente distintos (uno apretado alrededor de 7 y otro saltando entre 0 y 14). La varianza mide esa dispersión promediando las distancias al cuadrado respecto a la media.",
      "Como elevar al cuadrado cambia las unidades (por ejemplo, de euros a euros²), la desviación estándar simplemente saca la raíz cuadrada de la varianza para devolver la dispersión a una escala fácil de interpretar.",
    ],
    workedExample: {
      title: "Calcular varianza y desviación estándar de [4, 6, 8, 10]",
      setup:
        "Medimos qué tan dispersas están 4 observaciones alrededor de su centro.",
      steps: [
        {
          label: "1. Obtener la media (μ)",
          latex:
            "\\mu = \\frac{\\color{#2563EB}4 + \\color{#2563EB}6 + \\color{#2563EB}8 + \\color{#2563EB}10}{4} = \\frac{28}{4} = \\color{#059669}7",
          explanation:
            "El punto de equilibrio de los cuatro valores es 7.",
        },
        {
          label: "2. Elevar cada desviación al cuadrado y sumar",
          latex:
            "(4-7)^2 + (6-7)^2 + (8-7)^2 + (10-7)^2 = 9 + 1 + 1 + 9 = \\color{#D97706}20",
          explanation:
            "Sin elevar al cuadrado, las desviaciones negativas (−3, −1) y positivas (+1, +3) sumarían cero.",
        },
        {
          label: "3. Dividir por n y extraer raíz cuadrada",
          latex:
            "\\sigma^2 = \\frac{20}{4} = \\color{#D97706}5, \\qquad \\sigma = \\sqrt{5} \\approx \\color{#059669}2.24",
          explanation:
            "La varianza poblacional vale 5 (unidades²) y la desviación estándar vale ~2.24 en las unidades originales.",
        },
      ],
      result:
        "Para [4, 6, 8, 10] la media es 7, la varianza es 5 y la desviación estándar típica respecto al centro es 2.24.",
    },
    commonMistakes: [
      "Sumar las diferencias sin elevarlas al cuadrado: la suma de (xᵢ − μ) siempre es exactamente 0.",
      "Confundir la varianza poblacional (divide por n) con la muestral (divide por n − 1, corrección de Bessel).",
      "Comparar desviaciones estándar entre variables con distintas unidades o escalas sin normalizarlas antes.",
    ],
    visualTakeaway:
      "La varianza mide dispersión en unidades al cuadrado; la desviación estándar le saca la raíz para que vuelvas a leerla en la escala real.",
    prerequisites: ["dato-feature"],
  },

  "entropia-gini": {
    deepDive: [
      "Cuando un árbol de decisión busca qué pregunta hacer para dividir un grupo de datos, necesita una medida objetiva de «mezcla» o impureza. Un nodo completamente puro (solo puntos de una clase) tiene impureza 0; uno dividido 50% / 50% tiene la impureza máxima.",
      "Tanto la impureza de Gini como la entropía de Shannon alcanzan su mínimo en 0 y su máximo cuando todas las clases son igual de frecuentes. Gini es ligeramente más rápida de calcular porque evita logaritmos; la entropía se interpreta en bits de incertidumbre.",
    ],
    workedExample: {
      title: "Gini y Entropía de un nodo con 3 puntos azules y 1 ámbar",
      setup:
        "Evaluamos la impureza de un grupo de 4 observaciones donde 3 pertenecen a la Clase A y 1 a la Clase B.",
      steps: [
        {
          label: "1. Calcular proporciones por clase",
          latex:
            "p_A = \\frac{\\color{#2563EB}3}{4} = \\color{#2563EB}0.75, \\qquad p_B = \\frac{\\color{#D97706}1}{4} = \\color{#D97706}0.25",
          explanation:
            "Las probabilidades siempre suman 1 (0.75 + 0.25 = 1.0).",
        },
        {
          label: "2. Impureza de Gini",
          latex:
            "\\text{Gini} = 1 - (\\color{#2563EB}0.75^2 + \\color{#D97706}0.25^2) = 1 - (0.5625 + 0.0625) = \\color{#059669}0.375",
          explanation:
            "En binario Gini va de 0 (puro) a 0.50 (empate 50/50); 0.375 indica una mezcla moderada.",
        },
        {
          label: "3. Entropía de Shannon (en bits)",
          latex:
            "H = -\\bigl(\\color{#2563EB}0.75\\log_2(0.75) + \\color{#D97706}0.25\\log_2(0.25)\\bigr) \\approx 0.311 + 0.500 = \\color{#059669}0.811\\text{ bits}",
          explanation:
            "En binario la entropía máxima es 1.0 bit; aquí la mayoría azul reduce algo la incertidumbre a 0.811 bits.",
        },
      ],
      result:
        "Un nodo 3 vs. 1 tiene Gini = 0.375 y Entropía ≈ 0.811 bits; un corte útil buscará reducir estos valores acercando los hijos a 0.",
    },
    commonMistakes: [
      "Confundir el rango máximo de ambas métricas en clasificación binaria: Gini llega a 0.5 y Entropía llega a 1.0 bit.",
      "Pensar que la elección entre Gini y entropía cambia radicalmente el árbol: en la práctica suelen producir divisiones casi idénticas.",
      "Evaluar la impureza en un nodo hijo sin ponderar cuántos datos cayeron en él al calcular la ganancia de información.",
    ],
    visualTakeaway:
      "Gini y entropía valen 0 cuando el grupo es puro y alcanzan su techo cuando las clases están totalmente mezcladas.",
    prerequisites: ["dato-feature", "frontera-decision"],
  },

  // 5. Métricas de Evaluación (3)
  "matriz-confusion": {
    deepDive: [
      "En problemas con clases desbalanceadas —como fraude bancario o enfermedades poco comunes— el porcentaje global de acierto (accuracy) resulta engañoso: un modelo perezoso que siempre responde «todo normal» puede parecer brillante y ser completamente inútil.",
      "La matriz de confusión desglosa el comportamiento en cuatro casillas exactas: aciertos positivos (TP), aciertos negativos (TN), falsas alarmas (FP) y casos reales pasados por alto (FN). Así sabes en qué dirección falla tu modelo antes de ponerlo en marcha.",
    ],
    workedExample: {
      title: "Por qué 99% de accuracy engaña con 990 sanos y 10 enfermos",
      setup:
        "Evaluamos un modelo trivial (dice siempre «sano») frente a un modelo útil sobre 1,000 pacientes con solo 10 casos positivos reales.",
      steps: [
        {
          label: "1. Modelo trivial (predice siempre sano)",
          latex:
            "\\text{TP}=\\color{#DC2626}0,\\; \\text{FN}=\\color{#DC2626}10,\\; \\text{FP}=0,\\; \\text{TN}=990 \\implies \\text{Acc}=\\frac{990}{1000}=\\color{#D97706}99.0\\%",
          explanation:
            "Logra un 99% de exactitud aparente, pero deja pasar los 10 enfermos reales (0% detectados).",
        },
        {
          label: "2. Modelo útil (detecta 8 de 10 enfermos)",
          latex:
            "\\text{TP}=\\color{#059669}8,\\; \\text{FN}=\\color{#DC2626}2,\\; \\text{FP}=\\color{#D97706}20,\\; \\text{TN}=970 \\implies \\text{Acc}=\\frac{978}{1000}=\\color{#2563EB}97.8\\%",
          explanation:
            "Aunque genera 20 falsas alarmas y su accuracy baja ligeramente a 97.8%, sí identifica el 80% de los casos positivos.",
        },
      ],
      result:
        "La matriz de confusión expone que un accuracy de 99.0% puede esconder un modelo inútil (TP = 0), mientras que 97.8% detecta 8 de cada 10 enfermos.",
    },
    commonMistakes: [
      "Guiarse únicamente por el accuracy cuando una clase representa menos del 5–10% de los datos.",
      "Confundir Falso Positivo (falsa alarma, error tipo I) con Falso Negativo (caso perdido, error tipo II).",
      "No ponderar el costo real de cada error: una falsa alarma suele resolverse con un segundo examen, pero un enfermo no detectado puede ser crítico.",
    ],
    visualTakeaway:
      "La matriz de confusión abre el porcentaje de acierto y te muestra si fallas por alarmas falsas o por casos ignorados.",
    prerequisites: ["frontera-decision", "train-val-test"],
  },

  "precision-recall-f1": {
    deepDive: [
      "A partir de la matriz de confusión surgen dos preguntas complementarias. Precision pregunta: de todas las veces que el modelo encendió la alarma, ¿cuántas eran realmente positivas? Recall pregunta: de todos los positivos reales que existían, ¿cuántos logró atrapar?",
      "Subir una suele bajar la otra al mover el umbral de decisión. La métrica F1 los combina mediante la media armónica, que castiga con dureza cuando una de las dos se desploma.",
    ],
    workedExample: {
      title: "Calcular Precision, Recall y F1 sobre el modelo médico útil",
      setup:
        "Tomamos la matriz del modelo útil: TP = 8, FP = 20, FN = 2 (y TN = 970, que no entra en estas tres fórmulas).",
      steps: [
        {
          label: "1. Precision (pureza de las alertas)",
          latex:
            "P = \\frac{\\color{#059669}8}{\\color{#059669}8 + \\color{#D97706}20} = \\frac{8}{28} \\approx \\color{#D97706}28.6\\%",
          explanation:
            "De las 28 personas marcadas como positivas, 8 lo eran de verdad y 20 fueron falsas alarmas.",
        },
        {
          label: "2. Recall (cobertura de positivos reales)",
          latex:
            "R = \\frac{\\color{#059669}8}{\\color{#059669}8 + \\color{#DC2626}2} = \\frac{8}{10} = \\color{#059669}80.0\\%",
          explanation:
            "El modelo detectó 8 de los 10 enfermos reales y solo dejó pasar 2.",
        },
        {
          label: "3. F1-Score (media armónica)",
          latex:
            "F_1 = \\frac{2\\,\\text{TP}}{2\\,\\text{TP} + \\text{FP} + \\text{FN}} = \\frac{16}{16 + 20 + 2} = \\frac{16}{38} = \\frac{8}{19} \\approx \\color{#2563EB}42.1\\%",
          explanation:
            "El promedio aritmético daría 54.3%, pero la media armónica baja a 42.1% porque castiga el desequilibrio entre 28.6% y 80.0%.",
        },
      ],
      result:
        "Con Precision = 28.6% y Recall = 80.0%, el F1 vale 42.1%: refleja fielmente que el modelo atrapa casi todos los casos, aunque a costa de varias falsas alarmas.",
    },
    commonMistakes: [
      "Optimizar solo Recall (basta con predecir «positivo» para todos y sacar 100%, aunque Precision se hunda).",
      "Optimizar solo Precision (basta con marcar únicamente un caso segurísimo y sacar 100%, perdiendo casi todos los demás).",
      "Promediar Precision y Recall con la media normal en lugar de la armónica (F1).",
    ],
    visualTakeaway:
      "Precision evita falsas alarmas; Recall evita dejar escapar positivos; F1 exige que ambas funcionen a la vez.",
    prerequisites: ["matriz-confusion"],
  },

  "roc-auc": {
    deepDive: [
      "Un clasificador probabilístico no solo entrega 0 o 1, sino una puntuación continua (por ejemplo, probabilidad de fraude). Mover el umbral de corte cambia el equilibrio entre verdaderos positivos (TPR / Recall) y falsas alarmas (FPR).",
      "La curva ROC recorre todos los umbrales posibles de 0 a 1, y el área bajo la curva (AUC) resume toda esa capacidad en un solo número entre 0 y 1: representa exactamente la probabilidad de que el modelo otorgue mayor puntuación a un ejemplo positivo al azar que a un negativo al azar.",
    ],
    workedExample: {
      title: "Calcular el AUC exacto contando pares bien ordenados",
      setup:
        "Tenemos 2 ejemplos positivos con puntuaciones [0.9, 0.6] y 2 negativos con puntuaciones [0.7, 0.2].",
      steps: [
        {
          label: "1. Formar todos los pares (positivo, negativo)",
          latex:
            "(\\color{#2563EB}0.9,\\, \\color{#D97706}0.7),\\quad (\\color{#2563EB}0.9,\\, \\color{#D97706}0.2),\\quad (\\color{#2563EB}0.6,\\, \\color{#D97706}0.7),\\quad (\\color{#2563EB}0.6,\\, \\color{#D97706}0.2)",
          explanation:
            "Con 2 positivos y 2 negativos existen 2 × 2 = 4 comparaciones posibles.",
        },
        {
          label: "2. Verificar en cuántos gana el positivo",
          latex:
            "0.9>0.7\\;(\\color{#059669}\\checkmark),\\quad 0.9>0.2\\;(\\color{#059669}\\checkmark),\\quad 0.6<0.7\\;(\\color{#DC2626}\\times),\\quad 0.6>0.2\\;(\\color{#059669}\\checkmark)",
          explanation:
            "El modelo ordena bien 3 de los 4 pares; solo invierte el par (0.6, 0.7).",
        },
        {
          label: "3. Dividir pares correctos entre total",
          latex:
            "\\text{AUC} = \\frac{\\color{#059669}3}{4} = \\color{#059669}0.75",
          explanation:
            "A diferencia del azar (AUC = 0.50), este modelo separa claramente la mayoría de las comparaciones.",
        },
      ],
      result:
        "Con 3 de 4 pares correctamente ordenados, el AUC es exactamente 0.75, independientemente del umbral final que elijas.",
    },
    commonMistakes: [
      "Creer que un AUC alto (ej. 0.95) garantiza buenas probabilidades calibradas: AUC solo mide el ordenamiento, no si las probabilidades coinciden con frecuencias reales.",
      "Pensar que AUC = 0.50 significa «50% útil»; equivale a lanzar una moneda al aire sin aprender nada.",
      "Confiar ciegamente en ROC-AUC cuando hay un desbalance extremo (ej. 0.1% positivos): en esos casos suele convenir revisar también la curva Precision–Recall.",
    ],
    visualTakeaway:
      "AUC mide qué tan bien ordena el modelo a los positivos por encima de los negativos sin casarse con un umbral fijo.",
    prerequisites: ["matriz-confusion", "precision-recall-f1"],
  },

  // 6. Conceptos transversales y métricas adicionales (8)
  "producto-punto": {
    deepDive: [
      "El producto punto es el puente entre el álgebra y la geometría en casi toda la inteligencia artificial. Cada vez que una regresión pondera variables, una neurona suma entradas por pesos o un Transformer compara una consulta con una clave, la operación subyacente es un producto punto.",
      "A diferencia de la similitud coseno, el producto punto sí conserva las longitudes: crece tanto cuando dos flechas se alinean como cuando cualquiera de ellas se hace más grande. Por eso funciona como una proyección con escala.",
    ],
    workedExample: {
      title: "Multiplicar entradas por pesos y detectar perpendicularidad",
      setup:
        "Evaluamos el dato a = (3, 1) con un vector de pesos w = (2, −1) y lo contrastamos con el vector perpendicular v = (−1, 3).",
      steps: [
        {
          label: "1. Producto punto entre a y w",
          latex:
            "\\color{#2563EB}\\mathbf{a} \\cdot \\color{#D97706}\\mathbf{w} = (\\color{#2563EB}3)(\\color{#D97706}2) + (\\color{#2563EB}1)(\\color{#D97706}-1) = 6 - 1 = \\color{#059669}+5",
          explanation:
            "El signo positivo (+5) indica que el dato apunta en general hacia el lado favorable definido por los pesos w.",
        },
        {
          label: "2. Producto punto con el vector perpendicular v = (−1, 3)",
          latex:
            "\\color{#2563EB}\\mathbf{a} \\cdot \\mathbf{v} = (\\color{#2563EB}3)(-1) + (\\color{#2563EB}1)(3) = -3 + 3 = \\color{#059669}0",
          explanation:
            "Un resultado igual a cero demuestra geométricamente que ambos vectores forman un ángulo exacto de 90°.",
        },
      ],
      result:
        "El producto punto da +5 con w (alineación positiva) y 0 con v (ortogonalidad perfecta); si los vectores tienen distinto tamaño, ese número también refleja su magnitud.",
    },
    commonMistakes: [
      "Confundir el producto punto (devuelve un único número escalar) con la multiplicación elemento a elemento (devuelve otro vector).",
      "Olvidar que dos vectores solo pueden combinarse con producto punto si tienen exactamente la misma dimensión.",
      "Interpretar un producto punto muy grande como alineación perfecta sin dividir por las normas (podría deberse solo a vectores enormes).",
    ],
    visualTakeaway:
      "El producto punto mide cuánto de un vector empuja en la misma dirección que el otro, incluyendo su tamaño.",
    prerequisites: ["vector-espacio"],
  },

  "covarianza-correlacion": {
    deepDive: [
      "La varianza describe cómo se dispersa una sola columna; la covarianza y la correlación describen cómo bailan juntas dos columnas. Cuando ambas crecen al mismo tiempo (como metros cuadrados y precio), su covarianza es positiva; cuando una sube y la otra baja, es negativa.",
      "El problema práctico de la covarianza es que depende de las unidades (multiplicar una columna por 100 multiplica la covarianza por 100). La correlación de Pearson corrige esto dividiendo por ambas desviaciones estándar, acotando el resultado entre −1 y +1.",
    ],
    workedExample: {
      title: "Calcular covarianza y correlación r de tres pares perfectos",
      setup:
        "Analizamos los puntos (1, 2), (2, 4) y (3, 6), donde y siempre es exactamente el doble de x.",
      steps: [
        {
          label: "1. Medias de cada eje",
          latex:
            "\\mu_x = \\frac{\\color{#2563EB}1+2+3}{3} = 2, \\qquad \\mu_y = \\frac{\\color{#D97706}2+4+6}{3} = 4",
          explanation:
            "Las desviaciones respecto a sus medias son (−1, −2), (0, 0) y (+1, +2).",
        },
        {
          label: "2. Covarianza (promedio del producto de desviaciones)",
          latex:
            "\\operatorname{Cov}(x,y) = \\frac{(-1)(-2) + 0\\cdot 0 + (1)(2)}{3} = \\frac{4}{3} \\approx \\color{#059669}+1.33",
          explanation:
            "Como los signos coinciden siempre, todos los productos son positivos.",
        },
        {
          label: "3. Normalizar por ambas desviaciones estándar",
          latex:
            "\\sigma_x = \\sqrt{\\tfrac{2}{3}},\\; \\sigma_y = \\sqrt{\\tfrac{8}{3}} \\implies r = \\frac{4/3}{\\sqrt{16/9}} = \\frac{4/3}{4/3} = \\color{#059669}+1.00",
          explanation:
            "Dividir por σₓ·σᵧ elimina las unidades y confirma una relación lineal positiva perfecta.",
        },
      ],
      result:
        "La covarianza es +1.33 y la correlación de Pearson es exactamente +1.00: las dos variables crecen en perfecta proporción lineal.",
    },
    commonMistakes: [
      "Concluir que correlación implica causalidad: dos variables pueden subir juntas por una tercera causa común.",
      "Interpretar r = 0 como «no hay ninguna relación»: Pearson solo detecta relaciones lineales, no curvas como y = x².",
      "Confundir la covarianza (sin techo fijo, sensible a unidades) con la correlación (siempre en [−1, 1]).",
    ],
    visualTakeaway:
      "La covarianza te dice si dos variables caminan juntas; la correlación te dice qué tan fiel es esa línea sin importar las unidades.",
    prerequisites: ["varianza-desviacion"],
  },

  "probabilidad-bayes": {
    deepDive: [
      "Razonar bajo incertidumbre requiere mezclar dos fuentes de información: qué tan común es un evento antes de ver pistas (probabilidad a priori) y qué tan probable es observar esa pista si el evento fuera cierto (verosimilitud).",
      "El teorema de Bayes une ambas piezas de forma exacta y evita la falacia de ignorar la tasa base. Es el fundamento matemático de clasificadores como Naive Bayes y de todo el enfoque probabilístico en aprendizaje automático.",
    ],
    workedExample: {
      title: "Actualizar la probabilidad de spam al leer la palabra «oferta»",
      setup:
        "El 20% de los correos recibidos es spam. La palabra «oferta» aparece en el 80% del spam y en el 10% de los correos normales.",
      steps: [
        {
          label: "1. Probabilidad total de ver «oferta»",
          latex:
            "P(\\text{oferta}) = \\color{#DC2626}0.20 \\cdot 0.80 + \\color{#2563EB}0.80 \\cdot 0.10 = 0.16 + 0.08 = \\color{#D97706}0.24",
          explanation:
            "Sumamos la proporción de correos con «oferta» que provienen de spam (16%) y de correo normal (8%).",
        },
        {
          label: "2. Aplicar el teorema de Bayes (posterior)",
          latex:
            "P(\\text{Spam} \\mid \\text{oferta}) = \\frac{0.16}{\\color{#D97706}0.24} = \\frac{2}{3} \\approx \\color{#059669}66.7\\%",
          explanation:
            "No es 80%, porque los correos normales son mayoría (80% del total) y también aportan varios casos con la palabra.",
        },
      ],
      result:
        "Ver la palabra «oferta» eleva la sospecha de spam desde el 20% inicial hasta el 66.7% (y no al 80%, por efecto de la tasa base).",
    },
    commonMistakes: [
      "Confundir P(A | B) con P(B | A): saber que el 80% del spam dice «oferta» no significa que el 80% de los correos con «oferta» sean spam.",
      "Ignorar la probabilidad a priori (tasa base) cuando una clase es muy rara.",
      "Suponer que «Naive» en Naive Bayes significa inútil; asume independencia entre rasgos y aun así funciona muy bien en texto y datos rápidos.",
    ],
    visualTakeaway:
      "Bayes pondera la nueva pista contra qué tan común era el fenómeno antes de observarla.",
    prerequisites: ["dato-feature"],
  },

  "entropia-cruzada": {
    deepDive: [
      "Cuando un clasificador predice probabilidades (como 0.05 o 0.90), el error cuadrático MSE no es la mejor guía porque aplana los gradientes cerca de los extremos. La entropía cruzada (log-loss) mide exactamente la sorpresa de la etiqueta real bajo la probabilidad predicha.",
      "Su ventaja decisiva es la asimetría logarítmica: acertar con 90% casi no cuesta nada, pero equivocarse con 95% de seguridad genera una penalización enorme que empuja con fuerza al gradiente para corregir el modelo.",
    ],
    workedExample: {
      title: "Comparar el castigo de −ln(p) para una etiqueta real y = 1",
      setup:
        "El ejemplo verdadero pertenece a la clase 1. Evaluamos tres predicciones distintas: segura correcta (0.90), indecisa (0.50) y segura equivocada (0.05).",
      steps: [
        {
          label: "1. Predicción acertada y segura (p = 0.90)",
          latex:
            "L(\\color{#059669}0.90) = -\\ln(0.90) \\approx \\color{#059669}0.105",
          explanation:
            "Casi no hay penalización: el modelo confió en la clase correcta.",
        },
        {
          label: "2. Predicción indecisa (p = 0.50)",
          latex:
            "L(\\color{#D97706}0.50) = -\\ln(0.50) \\approx \\color{#D97706}0.693",
          explanation:
            "Adivinar al azar produce una pérdida moderada (~6.6 veces mayor que 0.90).",
        },
        {
          label: "3. Predicción equivocada con alta confianza (p = 0.05)",
          latex:
            "L(\\color{#DC2626}0.05) = -\\ln(0.05) \\approx \\color{#DC2626}2.996 \\quad (\\approx 28\\times\\text{ mayor})",
          explanation:
            "Estar muy equivocado y muy seguro dispara el error hasta casi 3.0 en un solo ejemplo.",
        },
      ],
      result:
        "Con la misma etiqueta real y = 1, pasar de p = 0.90 a p = 0.05 multiplica la pérdida por más de 28 veces (de 0.105 a 2.996).",
    },
    commonMistakes: [
      "Alimentar log(p) directamente con probabilidades exactas 0 o 1 sin acotar (epsilon): −ln(0) es infinito y produce valores NaN.",
      "Confundir la entropía cruzada (pérdida de entrenamiento) con la entropía de Shannon usada en árboles de decisión.",
      "Olvidar que en clasificación binaria los valores de log-loss de un modelo al azar rondan 0.693 (no 0.50).",
    ],
    visualTakeaway:
      "La entropía cruzada perdona la duda prudente, pero castiga sin piedad la equivocación arrogante.",
    prerequisites: ["funcion-perdida", "sigmoide-softmax"],
  },

  "sigmoide-softmax": {
    deepDive: [
      "Las combinaciones lineales w·x + b producen números reales sin límite (logits): pueden valer −15, +2 o +40. Para interpretar esos resultados como probabilidades hace falta una función que los comprima limpiamente entre 0 y 1.",
      "Sigmoide resuelve el caso de dos clases produciendo una sola probabilidad p. Softmax extiende esa misma idea a 3 o más clases: aplica exponenciales para asegurar valores positivos y luego divide por la suma total para garantizar que todas las clases sumen exactamente 100%.",
    ],
    workedExample: {
      title: "Convertir logits [2.0, 1.0, 0.0] en probabilidades con Softmax",
      setup:
        "Un clasificador de 3 clases entrega puntuaciones crudas z = [2.0, 1.0, 0.0] antes de normalizar.",
      steps: [
        {
          label: "1. Exponenciar cada logit",
          latex:
            "e^{\\color{#2563EB}2.0} \\approx 7.39,\\quad e^{\\color{#D97706}1.0} \\approx 2.72,\\quad e^{0.0} = 1.00",
          explanation:
            "La exponencial convierte cualquier número negativo o positivo en una cantidad estrictamente positiva.",
        },
        {
          label: "2. Sumar y dividir (normalización)",
          latex:
            "\\Sigma = 11.11 \\implies \\left[\\frac{7.39}{11.11},\\; \\frac{2.72}{11.11},\\; \\frac{1.00}{11.11}\\right] = [\\color{#2563EB}66.5\\%,\\; \\color{#D97706}24.5\\%,\\; \\color{#059669}9.0\\%]",
          explanation:
            "Las tres probabilidades suman exactamente 100% y amplifican la ventaja de la clase con mayor logit.",
        },
        {
          label: "3. Caso binario equivalente (Sigmoide en z = 2)",
          latex:
            "\\sigma(\\color{#2563EB}2) = \\frac{1}{1 + e^{-2}} \\approx \\color{#059669}88.1\\%",
          explanation:
            "Cuando solo hay 2 clases, Softmax(zₐ, zᵦ) produce exactamente el mismo número que Sigmoide(zₐ − zᵦ).",
        },
      ],
      result:
        "Los logits [2.0, 1.0, 0.0] se transforman en [66.5%, 24.5%, 9.0%], una distribución de probabilidad lista para entropía cruzada o interpretación directa.",
    },
    commonMistakes: [
      "Sumar un mismo número a todos los logits pensando que cambiará Softmax: desplazar todos los z por +c cancela eᶜ arriba y abajo.",
      "Interpretar una salida Softmax alta (ej. 95%) como certeza real fuera de los datos de entrenamiento (suele sobreestimar confianza).",
      "Usar Softmax en problemas multietiqueta donde varias clases pueden ser verdaderas a la vez (allí corresponde Sigmoide independiente por clase).",
    ],
    visualTakeaway:
      "Sigmoide y Softmax traducen puntuaciones crudas en un reparto de probabilidades que siempre suma 100%.",
    prerequisites: ["producto-punto", "frontera-decision"],
  },

  "validacion-cruzada": {
    deepDive: [
      "Cuando un dataset es pequeño o mediano, evaluar con una sola división train/val puede engañarte: si los ejemplos difíciles cayeron todos en validación por azar, descartarás un buen modelo; si cayeron los fáciles, te llevarás una falsa alegría.",
      "La validación cruzada K-Fold resuelve esa lotería dividiendo el entrenamiento en K bloques iguales. Se entrena K veces rotando qué bloque actúa como validación, y se reporta tanto el promedio como la desviación estándar entre los K resultados.",
    ],
    workedExample: {
      title: "Evaluar 500 datos con validación cruzada K = 5",
      setup:
        "Dividimos 500 observaciones en 5 pliegues de 100. En cada ronda, 400 entrenan y 100 validan.",
      steps: [
        {
          label: "1. Registrar los 5 puntajes de validación",
          latex:
            "[\\color{#2563EB}84\\%,\\; \\color{#2563EB}88\\%,\\; \\color{#2563EB}82\\%,\\; \\color{#2563EB}86\\%,\\; \\color{#2563EB}85\\%]",
          explanation:
            "Cada dato del conjunto tuvo exactamente una oportunidad de ser evaluado como dato nuevo.",
        },
        {
          label: "2. Calcular el promedio final",
          latex:
            "\\mu = \\frac{84 + 88 + 82 + 86 + 85}{5} = \\frac{425}{5} = \\color{#059669}85.0\\%",
          explanation:
            "Esta media reduce drásticamente la suerte de un corte particular.",
        },
        {
          label: "3. Medir la estabilidad (desviación estándar)",
          latex:
            "\\sigma = \\sqrt{\\frac{(-1)^2 + 3^2 + (-3)^2 + 1^2 + 0^2}{5}} = \\sqrt{\\frac{20}{5}} = \\color{#D97706}2.0\\%",
          explanation:
            "Una desviación pequeña (±2.0%) confirma que el modelo rinde de manera consistente en todo el dataset.",
        },
      ],
      result:
        "En lugar de depender de un único corte (que pudo dar 82% o 88%), reportamos un desempeño fiable de 85.0% ± 2.0%.",
    },
    commonMistakes: [
      "Aplicar K-Fold aleatorio a series temporales: eso entrena con datos del futuro para predecir el pasado (debe usarse corte temporal progresivo).",
      "Normalizar o seleccionar características fuera del bucle K-Fold antes de dividir los pliegues.",
      "Multiplicar el uso de K-Fold como reemplazo de un conjunto de test final cuando además ajustaste muchos hiperparámetros.",
    ],
    visualTakeaway:
      "K-Fold evita juzgar a un modelo por una sola foto y en cambio lo evalúa en K ángulos distintos.",
    prerequisites: ["train-val-test", "overfitting-underfitting"],
  },

  "rmse-r2": {
    deepDive: [
      "En problemas de regresión no existe una matriz de confusión: predecimos números continuos como precios, temperaturas o demanda. RMSE devuelve el error cuadrático a las unidades originales del objetivo, facilitando saber si fallar en promedio por 15 dólares es aceptable o grave.",
      "R² complementa a RMSE con una escala relativa: compara el error de nuestro modelo contra el error de una línea base muy tonta que siempre predice el promedio ȳ. Si R² vale 0.90, el modelo reduce en un 90% el error cuadrático respecto a ese promedio.",
    ],
    workedExample: {
      title: "Calcular RMSE y R² sobre tres valores reales [2, 4, 6]",
      setup:
        "Las etiquetas reales son y = [2, 4, 6] (promedio ȳ = 4) y el modelo predice ŷ = [2.5, 3.5, 6.0].",
      steps: [
        {
          label: "1. Suma de errores cuadráticos del modelo (SS_res)",
          latex:
            "\\text{SS}_{\\text{res}} = (2-2.5)^2 + (4-3.5)^2 + (6-6.0)^2 = 0.25 + 0.25 + 0 = \\color{#DC2626}0.50",
          explanation:
            "Mide cuánto fallan nuestras predicciones frente a la realidad.",
        },
        {
          label: "2. Error cuadrático raíz (RMSE)",
          latex:
            "\\text{RMSE} = \\sqrt{\\frac{\\color{#DC2626}0.50}{3}} \\approx \\color{#D97706}0.41",
          explanation:
            "El error típico se expresa en la misma unidad que y (~0.41 unidades).",
        },
        {
          label: "3. Comparar contra la media (SS_tot y R²)",
          latex:
            "\\text{SS}_{\\text{tot}} = (2-4)^2+(4-4)^2+(6-4)^2 = \\color{#2563EB}8.0 \\implies R^2 = 1 - \\frac{\\color{#DC2626}0.50}{\\color{#2563EB}8.0} = \\color{#059669}0.9375",
          explanation:
            "El modelo elimina el 93.75% de la variación cuadrática que quedaría sin explicar al usar solo el promedio.",
        },
      ],
      result:
        "El ajuste logra RMSE ≈ 0.41 y R² = 0.9375 (93.8% de la varianza explicada respecto a predecir siempre 4).",
    },
    commonMistakes: [
      "Pensar que R² nunca puede ser negativo: en datos de test o con un modelo muy malo, R² < 0 simplemente indica que predice peor que la media.",
      "Confiar en un R² alto sin revisar residuos ni RMSE: un ajuste puede explicar 95% de varianza y aun así equivocarse por una cantidad inaceptable para el negocio.",
      "Comparar R² de entrenamiento al añadir variables irrelevantes (R² siempre sube o se mantiene; para comparar usa R² ajustado o validación).",
    ],
    visualTakeaway:
      "RMSE te dice de qué tamaño es el fallo en tus unidades; R² te dice cuánto mejoras respecto a adivinar siempre el promedio.",
    prerequisites: ["funcion-perdida", "varianza-desviacion"],
  },

  "inercia-silueta": {
    deepDive: [
      "En aprendizaje no supervisado no hay etiquetas correctas contra las cuales medir acierto. Para evaluar si K-Means o Clustering Jerárquico encontraron grupos con sentido, necesitamos métricas geométricas de cohesión (qué tan apretado es cada grupo) y separación (qué tan lejos están los distintos grupos entre sí).",
      "La inercia solo mide cohesión: al añadir más clústeres siempre baja hasta llegar a 0 (un punto por clúster), por eso se busca un «codo». El coeficiente de silueta equilibra cohesión y separación en un número entre −1 y +1 que sí permite comparar distintos valores de K.",
    ],
    workedExample: {
      title: "Calcular el coeficiente de silueta para un punto bueno y uno mal asignado",
      setup:
        "Para cada punto i comparamos su distancia media a su propio clúster (a) y al clúster vecino más cercano (b).",
      steps: [
        {
          label: "1. Punto bien ubicado (a = 1.0, b = 4.0)",
          latex:
            "s = \\frac{\\color{#2563EB}4.0 - \\color{#059669}1.0}{\\max(1.0,\\, 4.0)} = \\frac{3.0}{4.0} = \\color{#059669}+0.75",
          explanation:
            "Está 4 veces más cerca de sus compañeros que del grupo vecino: asignación sólida.",
        },
        {
          label: "2. Punto mal asignado (a = 3.0, b = 1.5)",
          latex:
            "s = \\frac{\\color{#2563EB}1.5 - \\color{#DC2626}3.0}{\\max(3.0,\\, 1.5)} = \\frac{-1.5}{3.0} = \\color{#DC2626}-0.50",
          explanation:
            "El signo negativo delata que este punto vive más cerca del otro clúster que del suyo propio.",
        },
      ],
      result:
        "La silueta promedia estos valores: cerca de +1 revela grupos compactos y bien separados; valores cerca de 0 o negativos advierten solapamiento o mal número de clústeres.",
    },
    commonMistakes: [
      "Elegir el K con la inercia más baja: la inercia siempre prefiere el mayor K posible hasta poner cada punto en su propio grupo.",
      "Confiar ciegamente en la silueta para formas no convexas (como anillos o lunas detectados por DBSCAN), donde favorece injustamente grupos esféricos.",
      "Calcular la silueta sobre datos sin normalizar cuando las escalas de los ejes son muy distintas.",
    ],
    visualTakeaway:
      "La silueta mide si cada punto está mucho más cómodo con sus propios vecinos que con el grupo de al lado.",
    prerequisites: ["distancia-euclidiana"],
  },

  // 7. Conceptos puente para Ensembles, SVM y No Supervisado (3)
  bootstrap: {
    deepDive: [
      "Entrenar un solo árbol de decisión es arriesgado: si cambias unos pocos puntos de la tabla, el árbol entero puede tomar otra ruta y dar predicciones distintas (alta varianza). Para estabilizarlo necesitaríamos muchos datasets distintos, pero en la práctica solo tenemos uno.",
      "El bootstrap simula esos datasets alternativos extrayendo N ejemplos al azar con reemplazo desde el mismo conjunto original. Algunos puntos se repiten y otros nunca salen en esa ronda: esas muestras Out-of-Bag (OOB) ofrecen además una evaluación sin gastar datos extra.",
    ],
    workedExample: {
      title: "Muestra bootstrap de N = 5 datos y regla del 36.8% OOB",
      setup:
        "Partimos del conjunto original [A, B, C, D, E] y realizamos 5 extracciones devolviendo cada elemento a la bolsa tras sacarlo.",
      steps: [
        {
          label: "1. Una extracción bootstrap concreta",
          latex:
            "[\\color{#2563EB}A,\\; \\color{#2563EB}C,\\; \\color{#2563EB}C,\\; \\color{#2563EB}E,\\; \\color{#2563EB}A] \\quad|\\quad \\text{OOB} = \\{\\color{#D97706}B,\\; \\color{#D97706}D\\}",
          explanation:
            "A y C se repiten dos veces; B y D nunca fueron elegidos y actúan como mini-validación (Out-of-Bag) para ese modelo.",
        },
        {
          label: "2. Probabilidad de que un dato quede fuera con N = 5",
          latex:
            "P(\\text{OOB}) = \\left(1 - \\frac{1}{5}\\right)^5 = 0.8^5 \\approx \\color{#D97706}32.8\\%",
          explanation:
            "En cada una de las 5 tiradas tiene un 80% de probabilidad de no ser elegido.",
        },
        {
          label: "3. Límite cuando N es grande",
          latex:
            "\\lim_{N \\to \\infty} \\left(1 - \\frac{1}{N}\\right)^N = e^{-1} \\approx \\color{#059669}36.8\\% \\;\\;(\\color{#2563EB}63.2\\%\\text{ únicos})",
          explanation:
            "Sin importar si tienes 200 o 200,000 filas, cada muestra bootstrap deja fuera aproximadamente un tercio de los datos.",
        },
      ],
      result:
        "Cada muestra bootstrap conserva ~63.2% de ejemplos únicos y reserva ~36.8% Out-of-Bag, dando diversidad entre árboles y validación incorporada.",
    },
    commonMistakes: [
      "Hacer muestreo sin reemplazo del mismo tamaño N: eso simplemente devolvería el mismo dataset barajado, sin crear diversidad.",
      "Pensar que bootstrap crea información nueva real: solo remuestrea la incertidumbre ya presente en tu dataset.",
      "Confiar en que OOB reemplaza siempre a una validación temporal en series de tiempo (el reemplazo mezcla pasado y futuro).",
    ],
    visualTakeaway:
      "El bootstrap fabrica múltiples versiones ligeramente distintas del mismo dataset para que un comité de modelos se autocorrija.",
    prerequisites: ["train-val-test", "sesgo-varianza"],
  },

  "kernel-trick": {
    deepDive: [
      "Muchos problemas reales no pueden separarse con una línea recta: por ejemplo, puntos de una clase rodeando a otra en forma de anillo. Si inventas una nueva característica (como z = x² o x₁² + x₂²), de pronto un plano recto sí logra cortarlos limpiamente.",
      "El problema es que generar millones de combinaciones polinómicas (o infinitas, en el caso del kernel RBF) volvería el cálculo imposible. El truco del kernel aprovecha que SVM solo necesita productos punto entre pares de puntos: la función kernel devuelve exactamente ese producto punto en el espacio elevado sin construir jamás el vector gigante.",
    ],
    workedExample: {
      title: "Separar 1D con z = x² y comprobar el atajo K(2, 1) = (xy + 1)²",
      setup:
        "Primero elevamos Clase A {−1, 0, +1} y Clase B {−2, +2} con φ(x) = (x, x²); luego verificamos que el kernel polinómico coincide con el producto punto expandido.",
      steps: [
        {
          label: "1. Elevar las clases de 1D a 2D",
          latex:
            "\\color{#2563EB}A: (-1,1),(0,0),(1,1) \\qquad \\color{#D97706}B: (-2,4),(2,4) \\implies z = \\color{#059669}2.5",
          explanation:
            "En 1D las dos clases estaban intercaladas; al añadir z = x², la recta horizontal z = 2.5 las separa por completo.",
        },
        {
          label: "2. Calcular el kernel directamente en 1D",
          latex:
            "K(\\color{#2563EB}2,\\, \\color{#D97706}1) = (\\color{#2563EB}2 \\cdot \\color{#D97706}1 + 1)^2 = 3^2 = \\color{#059669}9",
          explanation:
            "Una multiplicación, una suma y un cuadrado —sin transformar ningún vector.",
        },
        {
          label: "3. Comprobar el producto punto en el espacio 3D expandido",
          latex:
            "\\phi(2)\\cdot\\phi(1) = (4,\\, 2\\sqrt{2},\\, 1) \\cdot (1,\\, \\sqrt{2},\\, 1) = 4 + 4 + 1 = \\color{#059669}9",
          explanation:
            "El resultado es idéntico (9) pero evitando construir y multiplicar explícitamente los vectores de mayor dimensión.",
        },
      ],
      result:
        "El atajo K(2, 1) = 9 entrega exactamente el mismo número que proyectar y multiplicar en 3D, abriendo la puerta incluso a espacios de dimensión infinita como RBF.",
    },
    commonMistakes: [
      "Creer que un kernel es un algoritmo completo: en realidad es una función de similitud usada dentro de algoritmos basados en productos punto (SVM, SVR, Kernel PCA).",
      "Elegir un parámetro γ demasiado alto en el kernel RBF: genera burbujas minúsculas alrededor de cada punto y produce overfitting severo.",
      "Usar kernels RBF o polinómicos sin normalizar las características: una variable grande dominará el exponente o el producto punto.",
    ],
    visualTakeaway:
      "El truco del kernel calcula la respuesta de una dimensión superior sin tener que viajar nunca a ella.",
    prerequisites: ["vector-espacio", "producto-punto", "frontera-decision"],
  },

  "maldicion-dimensionalidad": {
    deepDive: [
      "Nuestra intuición geométrica nace en 2 y 3 dimensiones, pero en Machine Learning es habitual trabajar con 50, 500 o miles de columnas. Al añadir dimensiones el volumen crece de forma exponencial, mientras que la cantidad de datos disponibles suele mantenerse fija.",
      "La consecuencia práctica golpea a algoritmos basados en vecindarios y distancias (KNN, K-Means, DBSCAN): para reunir una fracción pequeña de los datos tienes que abarcar casi todo el largo de cada eje. Por eso casi todos los puntos terminan luciendo igualmente lejanos y cerca del borde.",
    ],
    workedExample: {
      title: "Cuánto eje debes abarcar para capturar solo el 10% del volumen",
      setup:
        "En un hipercubo unitario de dimensión d, un subcubo interior de lado l ocupa volumen lᵈ. Despejamos l = 0.10^(1/d) para atrapar el 10% del espacio.",
      steps: [
        {
          label: "1. En 1D y 2D (intuición habitual)",
          latex:
            "d=1:\\; l = 0.10^1 = \\color{#059669}10.0\\%, \\qquad d=2:\\; l = 0.10^{1/2} \\approx \\color{#059669}31.6\\%",
          explanation:
            "En una recta o un plano, un vecindario con el 10% de los datos sigue siendo genuinamente local.",
        },
        {
          label: "2. En 10 dimensiones",
          latex:
            "d=10:\\; l = 0.10^{1/10} \\approx \\color{#D97706}79.4\\%\\text{ de cada eje}",
          explanation:
            "¡Para capturar apenas el 10% del volumen hay que extenderse casi al 80% de cada variable!",
        },
        {
          label: "3. En 50 dimensiones",
          latex:
            "d=50:\\; l = 0.10^{1/50} \\approx \\color{#DC2626}95.5\\%\\text{ de cada eje}",
          explanation:
            "Ya no existe nada verdaderamente «local»: tus vecinos más cercanos están casi al extremo opuesto del espacio.",
        },
      ],
      result:
        "Al pasar de 1D a 50D, capturar el mismo 10% del volumen exige cubrir del 10.0% al 95.5% de cada eje, explicando por qué KNN se degrada y PCA/embeddings son tan valiosos.",
    },
    commonMistakes: [
      "Suponer que añadir más columnas siempre mejora un modelo: las características irrelevantes o redundantes diluyen las distancias y añaden ruido.",
      "Usar KNN con distancia euclidiana directamente sobre cientos de variables sin selección de features ni reducción de dimensionalidad.",
      "Creer que los embeddings o imágenes con miles de píxeles escapan siempre a este problema: funcionan porque los datos reales viven en subespacios mucho más pequeños (variedades).",
    ],
    visualTakeaway:
      "En alta dimensión el espacio se vuelve tan inmenso que incluso tus vecinos más cercanos te quedan lejos.",
    prerequisites: ["vector-espacio", "distancia-euclidiana"],
  },

  // 8. Redes, Secuencias y Agentes (8)
  "regla-cadena": {
    deepDive: [
      "Una red neuronal encadena sumas ponderadas y activaciones una tras otra: la entrada alimenta a la capa 1, cuya salida alimenta a la capa 2, y así hasta llegar a la función de pérdida. Para ajustar un peso profundo necesitamos saber cuánto se mueve la pérdida cuando movemos ese peso.",
      "La regla de la cadena descompone esa derivada gigante en multiplicaciones locales sencillas. En lugar de recalcular toda la red para cada parámetro, backpropagation reutiliza las derivadas ya obtenidas en las capas posteriores.",
    ],
    workedExample: {
      title: "Derivar L(w) = (3w − 2)² en w = 2 por pasos locales",
      setup:
        "Dividimos la función compuesta en dos eslabones simples: u = 3w − 2 y L = u².",
      steps: [
        {
          label: "1. Paso hacia adelante (evaluar u en w = 2)",
          latex:
            "u = 3(\\color{#2563EB}2) - 2 = \\color{#D97706}4 \\implies L = 4^2 = 16",
          explanation:
            "Primero guardamos el valor intermedio u = 4 porque lo necesitaremos al retroceder.",
        },
        {
          label: "2. Derivadas locales de cada eslabón",
          latex:
            "\\frac{\\partial L}{\\partial u} = 2u = 2(\\color{#D97706}4) = \\color{#DC2626}8, \\qquad \\frac{\\partial u}{\\partial w} = \\color{#2563EB}3",
          explanation:
            "Si u sube 1, L sube 8; y si w sube 1, u sube 3.",
        },
        {
          label: "3. Multiplicar siguiendo la cadena hacia atrás",
          latex:
            "\\frac{\\partial L}{\\partial w} = \\color{#DC2626}8 \\cdot \\color{#2563EB}3 = \\color{#059669}24",
          explanation:
            "Al multiplicar ambas sensibilidades obtenemos el efecto exacto de w sobre L sin expandir la expresión.",
        },
      ],
      result:
        "En w = 2 la sensibilidad total es 24 (comprobable expandiendo 9w² − 12w + 4 → 18(2) − 12 = 24).",
    },
    commonMistakes: [
      "Sumar las derivadas locales en lugar de multiplicarlas cuando una función está compuesta dentro de otra.",
      "Olvidar guardar los valores intermedios del paso forward (u), necesarios para evaluar las derivadas en el paso backward.",
      "Creer que backpropagation es un optimizador distinto al descenso de gradiente: en realidad solo calcula los gradientes con eficiencia.",
    ],
    visualTakeaway:
      "La regla de la cadena multiplica los efectos locales en reversa para repartir la responsabilidad del error.",
    prerequisites: ["derivada-pendiente", "gradiente"],
  },

  "epoca-batch": {
    deepDive: [
      "Al entrenar con miles o millones de datos surgen dos preguntas operativas: cuántos ejemplos procesar antes de dar un paso con los pesos (batch size) y cuántas veces recorrer todo el conjunto (épocas).",
      "Actualizar con un solo ejemplo (SGD puro) permite moverse rápido pero en zigzag; usar todo el dataset a la vez (Batch completo) da pasos exactos pero consume demasiada memoria. El mini-batch (ej. 32, 50 o 64 muestras) combina la estabilidad del promedio con la velocidad del paralelismo.",
    ],
    workedExample: {
      title: "Contar pasos y actualizaciones con N = 1,000, batch = 50 y 3 épocas",
      setup:
        "Entrenamos una red neuronal sobre 1,000 muestras usando mini-batches de 50 ejemplos durante 3 épocas completas.",
      steps: [
        {
          label: "1. Pasos (iteraciones) por cada época",
          latex:
            "\\text{pasos/época} = \\frac{\\color{#2563EB}1{,}000}{\\color{#D97706}50} = \\color{#059669}20",
          explanation:
            "El optimizador recorre los 1,000 datos en 20 grupos de 50 muestras.",
        },
        {
          label: "2. Actualizaciones totales en 3 épocas",
          latex:
            "20\\text{ pasos/época} \\times \\color{#2563EB}3\\text{ épocas} = \\color{#059669}60\\text{ actualizaciones}",
          explanation:
            "En total, los pesos se ajustan 60 veces a lo largo del entrenamiento.",
        },
        {
          label: "3. Comparar con los dos extremos",
          latex:
            "\\text{Batch completo: } 3 \\quad|\\quad \\text{Mini-batch (50): } \\color{#059669}60 \\quad|\\quad \\text{SGD (1): } 3{,}000",
          explanation:
            "El mini-batch equilibra la lentitud de 3 pasos con el ruido y coste secuencial de 3,000 pasos.",
        },
      ],
      result:
        "Con 1,000 datos, batch = 50 y 3 épocas realizas 20 iteraciones por época y 60 actualizaciones totales de pesos.",
    },
    commonMistakes: [
      "Confundir época (una pasada por todo el dataset) con iteración o paso (un único mini-batch).",
      "No barajar los datos al inicio de cada época, haciendo que el modelo aprenda el orden en que aparecen las clases.",
      "Pensar que aumentar las épocas indefinidamente mejora el modelo: más épocas acaban provocando overfitting en validación.",
    ],
    visualTakeaway:
      "Una época es leer el libro entero; el batch es cuántas páginas lees antes de actualizar tus apuntes.",
    prerequisites: ["gradiente", "learning-rate"],
  },

  "vanishing-gradient": {
    deepDive: [
      "Debido a la regla de la cadena, el gradiente que llega a las capas tempranas de una red profunda (o a las primeras palabras de una secuencia RNN) es el producto de muchas derivadas locales sucesivas.",
      "Si cada activación aplasta su derivada por debajo de 1 —por ejemplo, la derivada máxima de Sigmoide es apenas 0.25—, ese producto cae exponencialmente hacia cero. Las últimas capas aprenden con normalidad mientras las primeras quedan congeladas.",
    ],
    workedExample: {
      title: "Multiplicar derivadas a través de 6 capas: Sigmoide vs. ReLU",
      setup:
        "Suponemos una red de 6 capas donde cada neurona aporta su derivada máxima (0.25 en Sigmoide y 1.0 en la rama positiva de ReLU).",
      steps: [
        {
          label: "1. Con activación Sigmoide (peor caso óptimo = 0.25)",
          latex:
            "(\\color{#DC2626}0.25)^6 = \\frac{1}{4{,}096} \\approx \\color{#DC2626}0.00024 \\quad (0.024\\%)",
          explanation:
            "Incluso en el mejor punto posible de la sigmoide, menos de una milésima del gradiente alcanza la entrada.",
        },
        {
          label: "2. Con activación ReLU (rama activa = 1.0)",
          latex:
            "(\\color{#059669}1.0)^6 = \\color{#059669}1.0 \\quad (100\\%)",
          explanation:
            "Mientras la neurona esté activa, ReLU deja pasar el gradiente intacto sin encogerlo capa tras capa.",
        },
      ],
      result:
        "Tras solo 6 capas, Sigmoide reduce la señal de aprendizaje a 0.00024, mientras que ReLU preserva el 100% del gradiente en sus unidades activas.",
    },
    commonMistakes: [
      "Pensar que añadir más capas siempre mejora el rendimiento sin cambiar activaciones, normalización o conexiones residuales.",
      "Confundir desvanecimiento (gradiente → 0, la red deja de aprender) con explosión del gradiente (gradiente → ∞, valores NaN).",
      "Creer que el problema ocurre solo en redes muy profundas de visión: una RNN simple lo sufre incluso con frases de 15–20 palabras.",
    ],
    visualTakeaway:
      "Multiplicar números menores que 1 varias veces apaga el eco del error antes de llegar al inicio de la red.",
    prerequisites: ["regla-cadena", "sigmoide-softmax"],
  },

  "convolucion-filtro": {
    deepDive: [
      "En una imagen de 100×100 píxeles en color (30,000 números), una capa totalmente conectada necesitaría millones de pesos solo en la primera capa y además olvidaría la posición espacial de los píxeles vecinos.",
      "La convolución 2D resuelve ambas limitaciones usando una pequeña ventana de pesos compartidos (por ejemplo 3×3) que se desliza por toda la imagen. En cada posición calcula un producto punto local, generando un mapa de activación que se enciende donde aparece el patrón buscado.",
    ],
    workedExample: {
      title: "Detectar un borde vertical con un filtro Sobel simple 3×3",
      setup:
        "Aplicamos el filtro K = [[−1, 0, 1], [−1, 0, 1], [−1, 0, 1]] sobre un parche con borde vertical y sobre un parche uniforme.",
      steps: [
        {
          label: "1. Parche con transición clara → oscura",
          latex:
            "3 \\cdot \\bigl(\\color{#2563EB}10(-1) + 10(0) + \\color{#D97706}0(1)\\bigr) = 3(-10) = \\color{#059669}-30",
          explanation:
            "El valor de magnitud alta (|−30|) indica claramente un cambio brusco vertical entre la izquierda y la derecha.",
        },
        {
          label: "2. Parche uniforme (todo 10)",
          latex:
            "3 \\cdot \\bigl(10(-1) + 10(0) + 10(1)\\bigr) = 3(0) = \\color{#D97706}0",
          explanation:
            "Las contribuciones izquierda (−10) y derecha (+10) se cancelan por completo: no hay borde aquí.",
        },
      ],
      result:
        "El mismo filtro de solo 9 pesos responde con −30 sobre el borde vertical y con 0 sobre la zona plana en cualquier parte de la imagen.",
    },
    commonMistakes: [
      "Pensar que los filtros de una CNN se diseñan siempre a mano: en entrenamiento real la red aprende los valores de cada kernel por backpropagation.",
      "Olvidar que sin padding una imagen 4×4 filtrada con un kernel 3×3 se reduce a 2×2 (fórmula: N − K + 1).",
      "Confundir el tamaño del filtro (3×3) con el número de filtros (ej. 32 mapas de activación distintos en paralelo).",
    ],
    visualTakeaway:
      "Una convolución es una lupa numérica de 9 pesos que recorre la imagen encendiéndose donde encuentra su patrón.",
    prerequisites: ["producto-punto", "vector-espacio"],
  },

  "atencion-qkv": {
    deepDive: [
      "Las redes recurrentes leen una frase palabra por palabra y comprimen todo el pasado en un único vector de memoria, lo que dificulta conectar palabras muy separadas. La auto-atención (self-attention) permite que cualquier palabra consulte directamente a todas las demás en un solo paso paralelo.",
      "Para lograrlo, cada token proyecta tres vectores: Query (lo que busca), Key (la etiqueta que ofrece para ser encontrado) y Value (la información que comparte si resulta elegido). Los productos punto Q·K escalados por √dₖ pasan por Softmax para decidir el peso exacto de cada Value.",
    ],
    workedExample: {
      title: "Calcular pesos de atención para q = (1, 0) frente a dos claves k₁ y k₂",
      setup:
        "Suponemos dimensión dₖ = 4 (por lo que √dₖ = 2), una consulta q = (1, 0) y dos claves k₁ = (2, 0) y k₂ = (0, 2).",
      steps: [
        {
          label: "1. Producto punto escalado por √dₖ",
          latex:
            "s_1 = \\frac{\\color{#2563EB}q \\cdot k_1}{2} = \\frac{2}{2} = \\color{#059669}1.0, \\qquad s_2 = \\frac{\\color{#2563EB}q \\cdot k_2}{2} = \\frac{0}{2} = \\color{#D97706}0.0",
          explanation:
            "Dividir por √dₖ evita que los productos punto crezcan demasiado y saturen la función Softmax.",
        },
        {
          label: "2. Convertir puntajes a pesos con Softmax",
          latex:
            "\\alpha_1 = \\frac{e^{1.0}}{e^{1.0} + e^{0.0}} \\approx \\color{#059669}73.1\\%, \\qquad \\alpha_2 = \\frac{e^{0.0}}{e^{1.0} + e^{0.0}} \\approx \\color{#D97706}26.9\\%",
          explanation:
            "La consulta incorpora 73.1% del Value del primer token y 26.9% del segundo, sumando exactamente 100%.",
        },
      ],
      result:
        "Por estar alineada con q, la clave k₁ recibe 73.1% de la atención frente a 26.9% para k₂; el vector de salida será la suma ponderada 0.731·v₁ + 0.269·v₂.",
    },
    commonMistakes: [
      "Omitir la división por √dₖ: en dimensiones grandes (ej. 64 o 128) los puntajes extremos anulan el gradiente de Softmax.",
      "Pensar que los pesos de atención son fijos para una palabra: cambian completamente según el contexto de cada oración.",
      "Olvidar la máscara causal en modelos generativos (tipo GPT), que bloquea que una palabra mire tokens futuros.",
    ],
    visualTakeaway:
      "Atención es una consulta suave: compara tu pregunta (Q) con todas las etiquetas (K) y mezcla los contenidos (V) más relevantes.",
    prerequisites: ["producto-punto", "sigmoide-softmax", "similitud-coseno"],
  },

  "exploracion-explotacion": {
    deepDive: [
      "En aprendizaje por refuerzo nadie le entrega al agente la respuesta correcta por adelantado: solo descubre qué tan buena es una opción cuando se atreve a probarla. Eso crea una tensión permanente entre aprovechar lo que ya funciona (explotar) e investigar alternativas desconocidas (explorar).",
      "La estrategia ε-greedy resuelve el dilema de forma transparente: la mayoría de las veces (1 − ε) elige la mejor acción conocida, y una pequeña fracción del tiempo (ε) elige al azar para seguir descubriendo.",
    ],
    workedExample: {
      title: "Reparto de probabilidades ε-greedy con 3 brazos y ε = 0.20",
      setup:
        "Las recompensas estimadas actuales son A = 0.40, B = 0.72 (mejor) y C = 0.55. Configuramos ε = 0.20 (20% exploración).",
      steps: [
        {
          label: "1. Repartir el 20% de exploración entre los 3 brazos",
          latex:
            "\\frac{\\varepsilon}{K} = \\frac{\\color{#D97706}0.20}{3} \\approx \\color{#D97706}6.7\\%\\text{ por brazo}",
          explanation:
            "Incluso A y C conservan un 6.7% de probabilidad de ser probados para actualizar su estimación.",
        },
        {
          label: "2. Sumar el 80% de explotación al mejor brazo (B)",
          latex:
            "P(\\color{#059669}B) = \\color{#059669}80.0\\% + \\color{#D97706}6.7\\% = \\color{#059669}86.7\\%",
          explanation:
            "El brazo B domina las decisiones, pero no monopoliza el 100% de los intentos.",
        },
      ],
      result:
        "Con ε = 0.20, el brazo B se elige 86.7% de las veces mientras A y C se prueban 6.7% cada uno (suma 100%).",
    },
    commonMistakes: [
      "Fijar ε = 0% desde el principio: el agente se casa con la primera opción que dio suerte y nunca descubre la óptima.",
      "Mantener ε muy alto al final del aprendizaje: sigue perdiendo recompensa eligiendo acciones claramente malas.",
      "Creer que explorar solo sirve al inicio: si el entorno cambia con el tiempo, siempre hace falta algo de exploración.",
    ],
    visualTakeaway:
      "Explotar cobra lo que ya sabes; explorar invierte en descubrir si existe una opción todavía mejor.",
    prerequisites: ["parametro-hiperparametro"],
  },

  "politica-recompensa-gamma": {
    deepDive: [
      "Un agente en un entorno secuencial (como un laberinto o un juego) sigue una política: la regla que le indica qué acción tomar en cada estado. La recompensa inmediata le da una señal paso a paso, pero muchas decisiones valiosas sacrifican ganancia hoy para cobrar mucho más después.",
      "El factor de descuento γ (entre 0 y 1) cuantifica cuánto vale una recompensa futura en términos presentes. Además de modelar impaciencia, garantiza matemáticamente que la suma total de recompensas no se dispare a infinito en episodios largos.",
    ],
    workedExample: {
      title: "Valorar las recompensas [+1, +1, +10] con γ = 0.5 vs. γ = 0.9",
      setup:
        "Un agente recibe +1 ahora, +1 en el siguiente paso y +10 al alcanzar la meta dos pasos después.",
      steps: [
        {
          label: "1. Agente impaciente (γ = 0.5)",
          latex:
            "G = 1 + \\color{#D97706}0.5(1) + \\color{#D97706}0.5^2(10) = 1 + 0.5 + 2.5 = \\color{#D97706}4.0",
          explanation:
            "Apenas dos pasos en el futuro, la meta de +10 pierde el 75% de su valor percibido.",
        },
        {
          label: "2. Agente visionario (γ = 0.9)",
          latex:
            "G = 1 + \\color{#059669}0.9(1) + \\color{#059669}0.9^2(10) = 1 + 0.9 + 8.1 = \\color{#059669}10.0",
          explanation:
            "La meta distante conserva el 81% de su peso y guía con claridad la política del agente.",
        },
      ],
      result:
        "Sobre exactamente las mismas recompensas [+1, +1, +10], pasar de γ = 0.5 a γ = 0.9 eleva el retorno valorado de 4.0 a 10.0.",
    },
    commonMistakes: [
      "Usar γ = 0 esperando planificación: eso convierte al agente en totalmente miope y solo busca el premio inmediato.",
      "Confundir la política (qué acción elegir) con la función de valor Q(s, a) (qué tan buena se estima cada acción).",
      "Diseñar recompensas mal alineadas que premian atajos inesperados en lugar de la meta real.",
    ],
    visualTakeaway:
      "El factor γ decide qué tan lejos en el futuro logra ver el agente al valorar una meta.",
    prerequisites: ["exploracion-explotacion", "learning-rate"],
  },

  "estacionariedad-autocorrelacion": {
    deepDive: [
      "Casi todos los modelos clásicos suponen que cada fila es independiente de las demás. En series temporales ese supuesto se rompe: la venta de hoy está estrechamente ligada a la de ayer (autocorrelación) y suele mostrar tendencias o ciclos estacionales.",
      "Una serie estacionaria mantiene su media, varianza y estructura de correlación constantes a lo largo del tiempo. Para lograrlo antes de ajustar modelos como ARIMA, se aplica diferenciación: en vez de modelar el valor absoluto, modelamos el cambio de un paso al siguiente.",
    ],
    workedExample: {
      title: "Convertir una serie con tendencia en estacionaria diferenciándola",
      setup:
        "Observamos 4 días consecutivos de demanda creciente: y = [10, 12, 14, 16].",
      steps: [
        {
          label: "1. Detectar la no estacionariedad original",
          latex:
            "y = [\\color{#DC2626}10,\\; 12,\\; 14,\\; 16] \\quad (\\text{sube } +2\\text{ cada día})",
          explanation:
            "La media se desplaza hacia arriba constantemente: el promedio de los dos primeros días (11) no coincide con el de los dos últimos (15).",
        },
        {
          label: "2. Aplicar primera diferenciación (Δyₜ = yₜ − yₜ₋₁)",
          latex:
            "\\Delta y = [12-10,\\; 14-12,\\; 16-14] = [\\color{#059669}2,\\; \\color{#059669}2,\\; \\color{#059669}2]",
          explanation:
            "Ahora la serie transformada tiene media constante (2) y varianza constante (0): es estacionaria.",
        },
      ],
      result:
        "La diferenciación elimina la tendencia lineal y transforma [10, 12, 14, 16] en [2, 2, 2], lista para pronosticar con modelos AR/MA.",
    },
    commonMistakes: [
      "Usar train_test_split aleatorio sobre una serie temporal, filtrando datos del futuro hacia el entrenamiento.",
      "Confundir autocorrelación (una serie consigo misma retrasada k pasos) con correlación entre dos variables distintas.",
      "Diferenciar demasiadas veces una serie ya estacionaria, introduciendo varianza innecesaria y ruido.",
    ],
    visualTakeaway:
      "Si una serie no para de subir o cambiar de ritmo, modela los saltos (Δy) en vez del nivel absoluto.",
    prerequisites: ["varianza-desviacion", "covarianza-correlacion"],
  },
};
