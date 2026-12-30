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
    prerequisites: ["vector-espacio", "distancia-euclidiana"],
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
};
