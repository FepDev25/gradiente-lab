import type { GuideDefinition } from "./types";

export const DEEP_GUIDES: GuideDefinition[] = [
  {
    slug: "cnn",
    readingMinutes: 6,
    subtitle:
      "Cómo los filtros convolucionales compartidos detectan bordes, texturas y formas en cualquier lugar de la imagen sin explotar el número de parámetros.",
    problemStory: [
      "Si conectaras una imagen pequeña de 100×100 píxeles en color a una sola capa densa de 1.000 neuronas, necesitarías 30 millones de pesos y además perderías toda noción de qué píxeles son vecinos. Si un gato se mueve 3 píxeles a la derecha, una red densa tendría que volver a aprenderlo desde cero.",
      "Las Redes Neuronales Convolucionales (CNN) aprovechan la geometría de las imágenes usando un filtro (kernel) diminuto —por ejemplo de 3×3— que se desliza por toda la imagen compartiendo exactamente los mismos pesos.",
      "Al multiplicar y sumar cada parche con el filtro nace un mapa de activaciones que «se ilumina» donde aparece el patrón buscado (un borde vertical, una esquina, una curva). Luego ReLU limpia valores negativos y Max Pooling resume cada zona conservando solo la señal más fuerte.",
    ],
    stepByStep: {
      intro:
        "Apliquemos un filtro detector de bordes verticales (Sobel 3×3) sobre un parche con borde y sobre un fondo plano, seguido de Max Pooling 2×2.",
      datasetSummary:
        "Kernel K = [−1,0,+1; −2,0,+2; −1,0,+1] · Parche borde = [0,0,1; 0,0,1; 0,0,1]",
      steps: [
        {
          title: "Convoluciona el filtro sobre el parche con borde vertical",
          latex:
            "\\textcolor{#059669}{S_{\\text{borde}}} = (0+0+1) + (0+0+2) + (0+0+1) = \\textcolor{#059669}{+4}",
          detail:
            "Los ceros anulan la parte izquierda del filtro y los unos activan por completo la columna derecha positiva (+1, +2, +1), dando una respuesta alta de +4.",
        },
        {
          title: "Convoluciona el mismo filtro sobre una zona uniforme (todo 1)",
          latex:
            "\\textcolor{#2563EB}{S_{\\text{plano}}} = (-1-2-1) + (0+0+0) + (1+2+1) = \\textcolor{#2563EB}{0}",
          detail:
            "Los lados negativo y positivo se cancelan exactamente: el filtro ignora el fondo uniforme y solo reacciona ante cambios bruscos.",
        },
        {
          title: "Resume con Max Pooling 2×2 sobre un mapa de salida",
          latex:
            "\\operatorname{MaxPool}\\!\\begin{pmatrix}\\textcolor{#D97706}{4} & 1\\\\0 & 2\\end{pmatrix} = \\textcolor{#D97706}{4}",
          detail:
            "Conservar el máximo de cada bloque 2×2 reduce el tamaño espacial a la mitad y hace al detector más tolerante a pequeños desplazamientos.",
        },
      ],
      conclusion:
        "Al apilar capas convolucionales, las primeras detectan bordes simples, las intermedias combinan bordes en texturas/ojos/ruedas y las profundas reconocen objetos completos en cualquier posición.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{(I * K)[i,j]} = \\sum_{u}\\sum_{v} \\textcolor{#2563EB}{I[i+u,\\,j+v]}\\,\\textcolor{#D97706}{K[u,v]}",
      parts: [
        {
          symbolLatex: "(I * K)[i,j]",
          colorHex: "#059669",
          name: "Mapa de características",
          meaning:
            "Activación resultante en la posición (i, j) tras pasar el filtro K sobre ese parche de la imagen.",
        },
        {
          symbolLatex: "I[i+u,j+v]",
          colorHex: "#2563EB",
          name: "Ventana local de píxeles",
          meaning:
            "Los píxeles vecinos que caen bajo el filtro en la posición actual.",
        },
        {
          symbolLatex: "K[u,v]",
          colorHex: "#D97706",
          name: "Pesos del filtro (kernel)",
          meaning:
            "Pequeña matriz compartida que se aprende durante backpropagation para responder a un patrón visual concreto.",
        },
      ],
      note: "El salto del filtro se llama stride (con stride = 2 reduce la resolución a la mitad) y padding añade un borde de ceros para no encoger la imagen en cada capa.",
    },
    diagramId: "cnn",
    diagramCaption:
      "El filtro vertical Sobel responde con +4 sobre un borde y con 0 sobre un fondo plano; después Max Pooling 2×2 conserva la activación máxima (4).",
    pitfalls: [
      {
        mistake:
          "Usar CNN sobre datos tabulares donde el orden de columnas es arbitrario.",
        reality:
          "La convolución asume vecindad espacial real; en una tabla normal, reordenar las columnas cambiaría sin sentido el resultado.",
      },
      {
        mistake:
          "Ignorar cómo stride y padding reducen el mapa de características.",
        reality:
          "Sin padding, varias convoluciones seguidas pueden encoger una imagen pequeña hasta dejarla en 1×1 y perder información de los bordes.",
      },
    ],
    whenNotToUse: [
      "Datos tabulares clásicos sin estructura espacial ni temporal (usa Random Forest o Gradient Boosting).",
      "Si necesitas relaciones de alcance global desde la primera capa en conjuntos enormes con alto cómputo (Vision Transformers).",
    ],
    tryInLab:
      "Vuelve al laboratorio y edita los píxeles de la imagen o los pesos del kernel 3×3. Prueba los retos «Detecta bordes verticales», «Activa ReLU sobre la convolución» y «Stride 2 + Max Pooling 2×2».",
    relatedConceptIds: [
      "convolucion-filtro",
      "producto-punto",
      "epoca-batch",
      "parametro-hiperparametro",
    ],
  },
  {
    slug: "rnn-lstm",
    readingMinutes: 6,
    subtitle:
      "Memoria en redes secuenciales: por qué una RNN simple olvida rápido y cómo las compuertas aditivas de LSTM deciden qué recordar y qué olvidar.",
    problemStory: [
      "Las frases, el audio y las series temporales llegan paso a paso: entender la última palabra suele depender de lo que se dijo al principio. Una red recurrente (RNN) resuelve esto pasando un estado oculto de memoria h_{t-1} hacia el paso siguiente.",
      "Sin embargo, la RNN simple multiplica esa memoria por una matriz en cada paso. Si el factor efectivo es menor que 1, la información inicial se encoge exponencialmente hasta volverse invisible (amnesia / vanishing gradient).",
      "LSTM (Long Short-Term Memory) agrega una cinta transportadora paralela llamada estado de celda c_t gobernada por compuertas sigmoide: la compuerta Forget decide qué parte del pasado conservar y la compuerta Input decide qué información nueva escribir.",
    ],
    stepByStep: {
      intro:
        "Comparemos cuánto sobrevive una señal tras 10 pasos en una RNN simple frente a dos decisiones de la compuerta Forget de una LSTM.",
      datasetSummary:
        "RNN simple: decaimiento w_h = 0,6 · LSTM: c_{t−1} = +1,0, candidato c̃_t = −1,0",
      steps: [
        {
          title: "Comprueba la amnesia exponencial en RNN simple (10 pasos)",
          latex:
            "h_{10} = \\textcolor{#DC2626}{0{,}6^{10}}\\,h_0 \\approx \\textcolor{#DC2626}{0{,}006}\\;h_0 \\quad (0{,}6\\%)",
          detail:
            "Tras apenas 10 palabras, menos del 1% de la señal original sobrevive. Tanto la memoria como el gradiente hacia el inicio desaparecen.",
        },
        {
          title: "LSTM ante una palabra neutra (Forget f_t = 0,95, Input i_t = 0,05)",
          latex:
            "\\textcolor{#059669}{c_t} = 0{,}95\\,(+1{,}0) + 0{,}05\\,(-1{,}0) = \\textcolor{#059669}{+0{,}90}",
          detail:
            "Con la compuerta Forget casi abierta (0,95), el recuerdo anterior cruza intacto por la autopista aditiva sin desvanecerse.",
        },
        {
          title: "LSTM ante un giro como «pero» (Forget f_t = 0,10, Input i_t = 0,90)",
          latex:
            "\\textcolor{#D97706}{c_t} = 0{,}10\\,(+1{,}0) + 0{,}90\\,(-1{,}0) = \\textcolor{#D97706}{-0{,}80}",
          detail:
            "Al detectar «pero», la red cierra Forget (0,10) para olvidar la idea previa y abre Input (0,90) para guardar el nuevo sentimiento negativo.",
        },
      ],
      conclusion:
        "Al reemplazar multiplicaciones repetidas por una suma controlada por compuertas, LSTM mantiene recuerdos útiles durante decenas de pasos y los borra justo cuando cambia el contexto.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{c_t} = \\textcolor{#2563EB}{f_t}\\odot c_{t-1} + \\textcolor{#D97706}{i_t}\\odot \\tilde{c}_t",
      parts: [
        {
          symbolLatex: "c_t",
          colorHex: "#059669",
          name: "Estado de celda (memoria larga)",
          meaning:
            "La cinta transportadora que atraviesa toda la secuencia con modificaciones aditivas suaves.",
        },
        {
          symbolLatex: "f_t",
          colorHex: "#2563EB",
          name: "Compuerta Forget (0 a 1)",
          meaning:
            "Salida sigmoide que decide qué porcentaje del recuerdo anterior c_{t−1} se conserva.",
        },
        {
          symbolLatex: "i_t",
          colorHex: "#D97706",
          name: "Compuerta Input (0 a 1)",
          meaning:
            "Controla cuánto del nuevo contenido candidato c̃_t se escribe en la memoria.",
        },
      ],
      note: "GRU es una variante más ligera que fusiona Forget e Input en una sola compuerta de actualización, logrando resultados muy cercanos con menos parámetros.",
    },
    diagramId: "rnn-lstm",
    diagramCaption:
      "La RNN simple pierde el 99,4% de la señal en 10 pasos (0,6¹⁰). La autopista aditiva LSTM conserva +0,90 ante palabras neutras y cambia selectivamente a −0,80 ante «pero».",
    pitfalls: [
      {
        mistake:
          "Usar una RNN simple esperando que recuerde dependencias lejanas.",
        reality:
          "Entre el desvanecimiento y la explosión del gradiente, la memoria práctica de una RNN vanilla dura muy pocos pasos.",
      },
      {
        mistake:
          "Ignorar que las redes recurrentes procesan la secuencia de forma estrictamente serial.",
        reality:
          "No puedes calcular el paso t hasta terminar t−1, lo que hace lento el entrenamiento en GPU frente a la paralelización total de Transformers.",
      },
    ],
    whenNotToUse: [
      "Lenguaje a gran escala o secuencias muy largas donde un Transformer aprovecha mucho mejor el paralelismo y la atención directa.",
      "Datos sin estructura secuencial ni dependencia del orden.",
    ],
    tryInLab:
      "Cierra la guía y prueba los tres retos del laboratorio: «Amnesia en RNN simple», «Cerrar la compuerta Forget» y «Olvido selectivo con «pero»» moviendo los deslizadores de decaimiento y sesgo.",
    relatedConceptIds: [
      "vanishing-gradient",
      "sigmoide-softmax",
      "regla-cadena",
      "atencion-qkv",
    ],
  },
  {
    slug: "embeddings",
    readingMinutes: 6,
    subtitle:
      "Representar palabras, usuarios o productos como vectores densos donde la cercanía angular captura similitud semántica y las restas capturan analogías.",
    problemStory: [
      "Si codificas un diccionario de 50.000 palabras usando one-hot encoding, cada palabra es un vector de 50.000 ceros y un solo 1. No solo ocupa muchísima memoria: para el modelo, «rey» está exactamente igual de lejos de «reina» que de «lavadora».",
      "Los embeddings aprenden a mapear cada símbolo a un vector corto y denso (por ejemplo, de 128 a 4.096 números reales) donde los conceptos que aparecen en contextos parecidos terminan apuntando en direcciones cercanas.",
      "Como el significado vive en la dirección del vector, la similitud coseno mide el parecido semántico mejor que la distancia recta, y operaciones simples como «rey − hombre + mujer» aterrizan muy cerca de «reina».",
    ],
    stepByStep: {
      intro:
        "Exploremos un espacio de embeddings de juguete con 2 dimensiones [realeza, género] para verificar la analogía clásica y el ángulo coseno.",
      datasetSummary:
        "rey=(0,9; 0,8) · hombre=(0,1; 0,8) · mujer=(0,1; 0,2) · reina=(0,9; 0,2) · mesa=(−0,6; 0,2)",
      steps: [
        {
          title: "Resuelve la analogía por aritmética vectorial",
          latex:
            "\\textcolor{#2563EB}{\\text{rey}} - \\text{hombre} + \\textcolor{#D97706}{\\text{mujer}} = (0{,}9 - 0{,}1 + 0{,}1,\\; 0{,}8 - 0{,}8 + 0{,}2) = \\textcolor{#059669}{(0{,}9,\\; 0{,}2) = \\text{reina}}",
          detail:
            "Restar «hombre» elimina la componente masculina y sumar «mujer» traslada el vector paralelamente hasta la esquina de «reina».",
        },
        {
          title: "Mide similitud coseno entre palabras cercanas (rey vs reina)",
          latex:
            "\\textcolor{#059669}{\\cos(\\text{rey},\\text{reina})} = \\frac{0{,}9(0{,}9) + 0{,}8(0{,}2)}{\\sqrt{1{,}45}\\,\\sqrt{0{,}85}} \\approx \\textcolor{#059669}{+0{,}87}",
          detail:
            "Ambos vectores apuntan casi en la misma dirección, por lo que su coseno se acerca a +1.",
        },
        {
          title: "Contrasta con una palabra ajena (rey vs mesa)",
          latex:
            "\\textcolor{#DC2626}{\\cos(\\text{rey},\\text{mesa})} = \\frac{0{,}9(-0{,}6) + 0{,}8(0{,}2)}{\\sqrt{1{,}45}\\,\\sqrt{0{,}40}} \\approx \\textcolor{#DC2626}{-0{,}50}",
          detail:
            "Al apuntar hacia lados opuestos del eje de realeza, el ángulo es obtuso y la similitud coseno resulta negativa (−0,50).",
        },
      ],
      conclusion:
        "Los embeddings convierten símbolos discretos en geometría continua útil para buscadores semánticos, sistemas de recomendación y entrada a redes neuronales y Transformers.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\textcolor{#059669}{\\cos(u,v)} = \\frac{\\textcolor{#2563EB}{u \\cdot v}}{\\textcolor{#D97706}{\\|u\\|\\,\\|v\\|}}",
      parts: [
        {
          symbolLatex: "\\cos(u,v)",
          colorHex: "#059669",
          name: "Similitud coseno",
          meaning:
            "Oscila entre −1 (opuestos), 0 (sin relación / ortogonales) y +1 (misma dirección exacta).",
        },
        {
          symbolLatex: "u \\cdot v",
          colorHex: "#2563EB",
          name: "Producto punto",
          meaning:
            "Suma de productos coordenada a coordenada; grande cuando ambos vectores coinciden en signo y magnitud.",
        },
        {
          symbolLatex: "\\|u\\|\\,\\|v\\|",
          colorHex: "#D97706",
          name: "Producto de normas",
          meaning:
            "Normaliza la longitud para comparar únicamente el ángulo e ignorar diferencias de frecuencia.",
        },
      ],
      note: "Los embeddings estáticos (Word2Vec, GloVe) asignan un único vector por palabra sin importar la frase; los contextuales (BERT, GPT) ajustan el vector según las palabras vecinas.",
    },
    diagramId: "embeddings",
    diagramCaption:
      "La traslación paralela hombre → rey se repite en mujer → reina. Por ángulo, rey y reina son muy similares (cos ≈ +0,87) frente a mesa (cos ≈ −0,50).",
    pitfalls: [
      {
        mistake:
          "Comparar embeddings con distancia euclidiana cuando sus longitudes varían por frecuencia.",
        reality:
          "En texto y recomendaciones, la similitud coseno (o euclidiana sobre vectores normalizados) evita confundir longitud con significado.",
      },
      {
        mistake:
          "Asumir que los embeddings son neutros u objetivos.",
        reality:
          "Reflejan directamente los patrones y sesgos sociales presentes en el corpus con el que fueron entrenados.",
      },
    ],
    whenNotToUse: [
      "Variables categóricas muy pequeñas (por ejemplo, 3 opciones) donde one-hot encoding es más simple e interpretable.",
      "Palabras con varios significados (como «banco») si solo usas un embedding estático sin contexto.",
    ],
    tryInLab:
      "Regresa al laboratorio y prueba los tres retos: «Analogía clásica de realeza», «Capitales como traslación» y «Familias por ángulo coseno» seleccionando distintas combinaciones de palabras.",
    relatedConceptIds: [
      "vector-espacio",
      "similitud-coseno",
      "producto-punto",
      "maldicion-dimensionalidad",
    ],
  },
  {
    slug: "attention-transformers",
    readingMinutes: 7,
    subtitle:
      "Cómo cada palabra consulta en paralelo a toda la oración mediante Queries, Keys y Values para desambiguar el contexto en Transformers.",
    problemStory: [
      "En la oración «El animal no cruzó la calle porque estaba cansado», ¿a quién se refiere «cansado»? Para un humano es inmediato (al animal), pero si dijera «ancha» se referiría a la calle. Una RNN tendría que arrastrar ese dato palabra por palabra.",
      "Self-Attention rompe esa cadena secuencial permitiendo que cada token mire directamente a todos los demás a la vez. Cada palabra genera tres vectores: Query (Q: qué busco), Key (K: qué ofrezco) y Value (V: qué información entrego si me eligen).",
      "El producto punto entre la Query de una palabra y la Key de las demás mide su afinidad; Softmax convierte esas puntuaciones en pesos que suman 100% y construye una nueva representación mezclando los Values. En modelos generativos como GPT se añade una máscara causal que impide mirar hacia el futuro.",
    ],
    stepByStep: {
      intro:
        "Calculemos los pesos de atención cuando la palabra «cansado» (Query q) evalúa a dos candidatas: «animal» (k₁) y «calle» (k₂), usando dimensión d_k = 4.",
      datasetSummary:
        "q·k_animal = 4,0 · q·k_calle = 0,0 · d_k = 4 (√d_k = 2)",
      steps: [
        {
          title: "Divide cada producto punto por √d_k para evitar saturar Softmax",
          latex:
            "\\textcolor{#059669}{s_{\\text{animal}}} = \\frac{4{,}0}{\\sqrt{4}} = \\textcolor{#059669}{2{,}0} \\qquad \\textcolor{#D97706}{s_{\\text{calle}}} = \\frac{0{,}0}{\\sqrt{4}} = \\textcolor{#D97706}{0{,}0}",
          detail:
            "Sin dividir por √d_k, cuando la dimensión es grande (p. ej. d_k = 64 o 128) los productos punto crecen mucho y empujan a Softmax a extremos 0/1 con gradientes diminutos.",
        },
        {
          title: "Aplica Softmax para convertir puntuaciones en porcentajes",
          latex:
            "\\textcolor{#059669}{\\alpha_{\\text{animal}}} = \\frac{e^{2}}{e^{2}+e^{0}} \\approx \\textcolor{#059669}{88{,}1\\%} \\qquad \\textcolor{#D97706}{\\alpha_{\\text{calle}}} = \\frac{1}{e^{2}+1} \\approx \\textcolor{#D97706}{11{,}9\\%}",
          detail:
            "Los pesos suman exactamente 100%: «cansado» concentra casi toda su atención en «animal».",
        },
        {
          title: "Construye la representación contextual mezclando Values",
          latex:
            "\\text{Salida} = \\textcolor{#059669}{0{,}881}\\,v_{\\text{animal}} + \\textcolor{#D97706}{0{,}119}\\,v_{\\text{calle}}",
          detail:
            "El nuevo vector de «cansado» hereda mayoritariamente la información de «animal», desambiguando el sentido dentro de la frase. Con máscara causal, las posiciones futuras reciben −∞ antes de Softmax (peso 0%).",
        },
      ],
      conclusion:
        "Al ejecutar varias cabezas de atención en paralelo (multi-head), un Transformer atiende simultáneamente sintaxis, referencias y significado global, todo en paralelo en GPU.",
    },
    formulaBreakdown: {
      mainLatex:
        "\\text{Attention}(\\textcolor{#2563EB}{Q},\\textcolor{#D97706}{K},\\textcolor{#059669}{V}) = \\operatorname{softmax}\\!\\left(\\frac{\\textcolor{#2563EB}{Q}\\,\\textcolor{#D97706}{K}^T}{\\sqrt{d_k}}\\right)\\textcolor{#059669}{V}",
      parts: [
        {
          symbolLatex: "Q",
          colorHex: "#2563EB",
          name: "Queries (Consultas)",
          meaning:
            "Lo que cada palabra actual está buscando en el resto de la secuencia.",
        },
        {
          symbolLatex: "K",
          colorHex: "#D97706",
          name: "Keys (Claves)",
          meaning:
            "Etiqueta descriptiva que ofrece cada palabra para emparejarse con las Queries.",
        },
        {
          symbolLatex: "V",
          colorHex: "#059669",
          name: "Values (Valores)",
          meaning:
            "Contenido real que se promedia usando los pesos de atención resultantes de Softmax.",
        },
        {
          symbolLatex: "\\sqrt{d_k}",
          colorHex: "#111827",
          name: "Factor de escalado",
          meaning:
            "Mantiene la varianza de los productos punto controlada antes de Softmax para estabilizar los gradientes.",
        },
      ],
      note: "Como la atención no tiene noción propia de orden, los Transformers añaden Positional Encoding (o RoPE) a los embeddings de entrada antes de la primera capa.",
    },
    diagramId: "attention-transformers",
    diagramCaption:
      "La consulta de «cansado» obtiene afinidad 2,0 con «animal» (88,1% tras Softmax) y 0,0 con «calle» (11,9%), guiando la suma ponderada de los vectores Value.",
    pitfalls: [
      {
        mistake:
          "Creer que Self-Attention por sí sola entiende el orden de las palabras.",
        reality:
          "Sin codificación posicional, «el perro mordió al hombre» y «el hombre mordió al perro» producen exactamente las mismas puntuaciones.",
      },
      {
        mistake:
          "Omitir el escalado por √d_k o subestimar el coste cuadrático O(T²).",
        reality:
          "Duplicar la longitud de la secuencia multiplica por 4 el tamaño de la matriz de atención QKᵀ.",
      },
    ],
    whenNotToUse: [
      "Datasets tabulares pequeños donde XGBoost/Random Forest son mucho más rápidos y precisos.",
      "Secuencias extremadamente largas en hardware limitado sin optimizaciones de atención dispersa o lineal.",
    ],
    tryInLab:
      "Cierra la guía y prueba los tres retos del laboratorio: «Desambigua 'cansado' → 'animal'», «Cambia a 'ancha' → 'calle'» y «Máscara causal (estilo GPT)» observando cómo cambian los arcos de atención.",
    relatedConceptIds: [
      "atencion-qkv",
      "producto-punto",
      "sigmoide-softmax",
      "vector-espacio",
    ],
  },
];
