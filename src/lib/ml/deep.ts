// ============================================================================
// CNN 2D Convolution & Max Pooling
// ============================================================================

export type CnnImageId = "cross" | "digit7" | "circle" | "diagonal" | "custom";
export type KernelPresetId = "sobel-x" | "sobel-y" | "laplacian" | "sharpen" | "blur";

export type Matrix2D = number[][];

export const CNN_IMAGES: Array<{ id: CnnImageId; label: string }> = [
  { id: "digit7", label: "Dígito 7" },
  { id: "cross", label: "Cruz" },
  { id: "circle", label: "Anillo" },
  { id: "diagonal", label: "Diagonal" },
  { id: "custom", label: "Dibujo libre" },
];

export const KERNEL_PRESETS: Array<{
  id: KernelPresetId;
  label: string;
  desc: string;
  kernel: Matrix2D;
}> = [
  {
    id: "sobel-x",
    label: "Sobel X",
    desc: "Detecta bordes verticales.",
    kernel: [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1],
    ],
  },
  {
    id: "sobel-y",
    label: "Sobel Y",
    desc: "Detecta bordes horizontales.",
    kernel: [
      [-1, -2, -1],
      [0, 0, 0],
      [1, 2, 1],
    ],
  },
  {
    id: "laplacian",
    label: "Contornos",
    desc: "Resalta bordes en todas las direcciones.",
    kernel: [
      [0, -1, 0],
      [-1, 4, -1],
      [0, -1, 0],
    ],
  },
  {
    id: "sharpen",
    label: "Enfoque",
    desc: "Refuerza el píxel central frente a sus vecinos.",
    kernel: [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ],
  },
  {
    id: "blur",
    label: "Suavizado",
    desc: "Promedia la vecindad 3×3.",
    kernel: [
      [0.11, 0.11, 0.11],
      [0.11, 0.11, 0.11],
      [0.11, 0.11, 0.11],
    ],
  },
];

export function createCnnImage(id: CnnImageId): Matrix2D {
  const size = 12;
  const grid: Matrix2D = Array.from({ length: size }, () => Array(size).fill(0));
  if (id === "custom") return grid;

  if (id === "cross") {
    for (let i = 2; i <= 9; i++) {
      grid[i][5] = 1;
      grid[i][6] = 1;
      grid[5][i] = 1;
      grid[6][i] = 1;
    }
    return grid;
  }

  if (id === "digit7") {
    for (let c = 2; c <= 9; c++) {
      grid[2][c] = 1;
      grid[3][c] = c >= 7 ? 1 : 0.85;
    }
    for (let r = 3; r <= 10; r++) {
      const c = Math.round(9 - ((r - 3) / 7) * 4.2);
      grid[r][c] = 1;
      if (c + 1 < size) grid[r][c + 1] = 0.7;
    }
    return grid;
  }

  if (id === "circle") {
    const center = 5.5;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const d = Math.hypot(r - center, c - center);
        if (d >= 2.8 && d <= 4.35) grid[r][c] = 1;
        else if (d >= 2.3 && d <= 4.8) grid[r][c] = 0.35;
      }
    }
    return grid;
  }

  // diagonal
  for (let i = 1; i < size - 1; i++) {
    grid[i][i] = 1;
    if (i + 1 < size) grid[i][i + 1] = 0.65;
    if (i - 1 >= 0) grid[i][i - 1] = 0.3;
  }
  return grid;
}

export interface ConvolutionResult {
  output: Matrix2D;
  outSize: number;
  minVal: number;
  maxVal: number;
}

export function convolve2D(
  image: Matrix2D,
  kernel: Matrix2D,
  options: { padding: 0 | 1; stride: 1 | 2; relu: boolean }
): ConvolutionResult {
  const n = image.length;
  const k = 3;
  const { padding, stride, relu } = options;
  const outSize = Math.floor((n - k + 2 * padding) / stride) + 1;
  const output: Matrix2D = [];
  let minVal = Infinity;
  let maxVal = -Infinity;

  for (let or = 0; or < outSize; or++) {
    const row: number[] = [];
    for (let oc = 0; oc < outSize; oc++) {
      let sum = 0;
      const startR = or * stride - padding;
      const startC = oc * stride - padding;
      for (let kr = 0; kr < k; kr++) {
        for (let kc = 0; kc < k; kc++) {
          const ir = startR + kr;
          const ic = startC + kc;
          const px = ir >= 0 && ir < n && ic >= 0 && ic < n ? image[ir][ic] : 0;
          sum += px * kernel[kr][kc];
        }
      }
      const val = relu ? Math.max(0, sum) : sum;
      row.push(val);
      if (val < minVal) minVal = val;
      if (val > maxVal) maxVal = val;
    }
    output.push(row);
  }

  return {
    output,
    outSize,
    minVal: Number.isFinite(minVal) ? minVal : 0,
    maxVal: Number.isFinite(maxVal) ? maxVal : 1,
  };
}

export function maxPool2x2(map: Matrix2D): Matrix2D {
  const rows = Math.floor(map.length / 2);
  const cols = Math.floor((map[0]?.length ?? 0) / 2);
  const pooled: Matrix2D = [];
  for (let r = 0; r < rows; r++) {
    const row: number[] = [];
    for (let c = 0; c < cols; c++) {
      const m = Math.max(
        map[r * 2][c * 2],
        map[r * 2][c * 2 + 1],
        map[r * 2 + 1][c * 2],
        map[r * 2 + 1][c * 2 + 1]
      );
      row.push(m);
    }
    pooled.push(row);
  }
  return pooled;
}

export function getPatchProducts(
  image: Matrix2D,
  kernel: Matrix2D,
  outRow: number,
  outCol: number,
  padding: 0 | 1,
  stride: 1 | 2
): {
  pixels: Matrix2D;
  products: Matrix2D;
  rawSum: number;
  startR: number;
  startC: number;
} {
  const n = image.length;
  const startR = outRow * stride - padding;
  const startC = outCol * stride - padding;
  const pixels: Matrix2D = [];
  const products: Matrix2D = [];
  let rawSum = 0;
  for (let kr = 0; kr < 3; kr++) {
    const pRow: number[] = [];
    const prodRow: number[] = [];
    for (let kc = 0; kc < 3; kc++) {
      const ir = startR + kr;
      const ic = startC + kc;
      const px = ir >= 0 && ir < n && ic >= 0 && ic < n ? image[ir][ic] : 0;
      const prod = px * kernel[kr][kc];
      pRow.push(px);
      prodRow.push(prod);
      rawSum += prod;
    }
    pixels.push(pRow);
    products.push(prodRow);
  }
  return { pixels, products, rawSum, startR, startC };
}

// ============================================================================
// Self-Attention / Transformer (Multi-Head scaled dot-product)
// ============================================================================

export type AttentionSentenceId = "cansado" | "ancha" | "red" | "medico";
export type AttentionHeadId = 0 | 1 | "avg";

export interface AttentionSentence {
  id: AttentionSentenceId;
  label: string;
  tokens: string[];
  /** Pedagogical focus token index selected by default */
  defaultQueryIdx: number;
  note: string;
  /** Semantic scores per token [entity_anim, entity_place, action, adj_anim, adj_place, connector] */
  embeddings: number[][];
}

export const ATTENTION_SENTENCES: AttentionSentence[] = [
  {
    id: "cansado",
    label: "El animal… cansado",
    tokens: ["El", "animal", "no", "cruzó", "la", "calle", "porque", "estaba", "muy", "cansado"],
    defaultQueryIdx: 9,
    note: "La concordancia y el atributo 'cansado' apuntan principalmente a 'animal' (ser animado).",
    embeddings: [
      [0.2, 0.0, 0.0, 0.0, 0.0, 0.1], // El
      [1.8, 0.1, 0.1, 1.3, 0.0, 0.0], // animal
      [0.0, 0.0, 0.7, 0.0, 0.0, 0.6], // no
      [0.5, 0.4, 1.7, 0.1, 0.1, 0.0], // cruzó
      [0.0, 0.2, 0.0, 0.0, 0.0, 0.1], // la
      [0.1, 1.7, 0.2, 0.0, 1.2, 0.0], // calle
      [0.1, 0.1, 0.4, 0.2, 0.2, 1.6], // porque
      [0.3, 0.2, 1.0, 0.5, 0.5, 0.7], // estaba
      [0.0, 0.0, 0.2, 0.6, 0.6, 0.5], // muy
      [1.4, 0.0, 0.2, 1.9, 0.0, 0.1], // cansado
    ],
  },
  {
    id: "ancha",
    label: "El animal… ancha",
    tokens: ["El", "animal", "no", "cruzó", "la", "calle", "porque", "estaba", "muy", "ancha"],
    defaultQueryIdx: 9,
    note: "Basta cambiar una sola palabra: 'ancha' ahora atiende con fuerza a 'calle' (lugar/objeto).",
    embeddings: [
      [0.2, 0.0, 0.0, 0.0, 0.0, 0.1], // El
      [1.8, 0.1, 0.1, 1.1, 0.0, 0.0], // animal
      [0.0, 0.0, 0.7, 0.0, 0.0, 0.6], // no
      [0.5, 0.4, 1.7, 0.1, 0.1, 0.0], // cruzó
      [0.0, 0.2, 0.0, 0.0, 0.0, 0.1], // la
      [0.1, 1.8, 0.2, 0.0, 1.6, 0.0], // calle
      [0.1, 0.1, 0.4, 0.2, 0.2, 1.6], // porque
      [0.3, 0.2, 1.0, 0.5, 0.5, 0.7], // estaba
      [0.0, 0.0, 0.2, 0.6, 0.6, 0.5], // muy
      [0.0, 1.5, 0.2, 0.0, 1.9, 0.1], // ancha
    ],
  },
  {
    id: "red",
    label: "La red aprende…",
    tokens: ["La", "red", "aprende", "pesos", "cuando", "baja", "el", "error"],
    defaultQueryIdx: 2,
    note: "En 'aprende', la atención se reparte entre su sujeto ('red'), su objeto ('pesos') y la señal ('error').",
    embeddings: [
      [0.2, 0.0, 0.0, 0.0, 0.0, 0.1], // La
      [1.7, 0.2, 0.6, 0.9, 0.0, 0.0], // red
      [1.1, 0.4, 1.7, 0.9, 0.3, 0.2], // aprende
      [0.6, 1.4, 0.9, 1.1, 0.2, 0.0], // pesos
      [0.0, 0.1, 0.6, 0.0, 0.1, 1.6], // cuando
      [0.2, 0.3, 1.5, 0.3, 1.1, 0.4], // baja
      [0.0, 0.2, 0.0, 0.0, 0.0, 0.1], // el
      [0.2, 1.3, 0.8, 0.6, 1.6, 0.0], // error
    ],
  },
  {
    id: "medico",
    label: "El médico… fiebre",
    tokens: ["El", "médico", "atendió", "al", "paciente", "que", "tenía", "fiebre"],
    defaultQueryIdx: 7,
    note: "El síntoma 'fiebre' enlaza principalmente con 'paciente' (quien lo padece) y 'tenía'.",
    embeddings: [
      [0.2, 0.0, 0.0, 0.0, 0.0, 0.1], // El
      [1.5, 0.1, 0.7, 0.3, 0.0, 0.0], // médico
      [0.9, 0.5, 1.7, 0.2, 0.1, 0.0], // atendió
      [0.0, 0.2, 0.0, 0.0, 0.0, 0.2], // al
      [0.8, 1.7, 0.4, 0.4, 1.4, 0.0], // paciente
      [0.1, 0.2, 0.2, 0.1, 0.1, 1.6], // que
      [0.3, 0.6, 1.2, 0.3, 0.9, 0.5], // tenía
      [0.1, 1.5, 0.5, 0.2, 1.9, 0.1], // fiebre
    ],
  },
];

function softmax(scores: number[]): number[] {
  const finite = scores.filter((s) => Number.isFinite(s));
  const maxVal = finite.length > 0 ? Math.max(...finite) : 0;
  const exps = scores.map((s) => (Number.isFinite(s) ? Math.exp(s - maxVal) : 0));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

function computeSingleHead(
  sentence: AttentionSentence,
  head: 0 | 1,
  temperature: number,
  causalMask: boolean
): number[][] {
  const { embeddings } = sentence;
  const n = embeddings.length;
  const scale = Math.sqrt(6) * Math.max(0.15, temperature);
  const weights: number[][] = [];

  for (let i = 0; i < n; i++) {
    const q = embeddings[i];
    const rowScores: number[] = [];
    for (let j = 0; j < n; j++) {
      if (causalMask && j > i) {
        rowScores.push(-Infinity);
        continue;
      }
      const k = embeddings[j];
      let score = 0;
      if (head === 0) {
        // Head 0: Semantic & coreference attention (weighted dot product)
        const w = [1.0, 1.1, 0.4, 1.4, 1.4, 0.2];
        for (let d = 0; d < 6; d++) score += q[d] * k[d] * w[d];
        // Slight penalty for pure self-attention so links remain illustrative
        if (i === j) score -= 0.9;
      } else {
        // Head 1: Local syntactic / positional window + verb focus
        const dist = Math.abs(i - j);
        const posScore = Math.max(-1.2, 1.8 - dist * 0.72);
        const synDot = (q[2] * k[2] + q[5] * k[5]) * 0.55;
        score = posScore + synDot;
      }
      rowScores.push(score / (scale * 0.55));
    }
    weights.push(softmax(rowScores));
  }

  return weights;
}

export function computeSelfAttention(
  sentenceId: AttentionSentenceId,
  options: { head: AttentionHeadId; temperature: number; causalMask: boolean }
): { sentence: AttentionSentence; matrix: number[][] } {
  const sentence =
    ATTENTION_SENTENCES.find((s) => s.id === sentenceId) ?? ATTENTION_SENTENCES[0];

  if (options.head === 0 || options.head === 1) {
    return {
      sentence,
      matrix: computeSingleHead(sentence, options.head, options.temperature, options.causalMask),
    };
  }

  const h0 = computeSingleHead(sentence, 0, options.temperature, options.causalMask);
  const h1 = computeSingleHead(sentence, 1, options.temperature, options.causalMask);
  const avg = h0.map((row, i) => row.map((v, j) => 0.5 * (v + h1[i][j])));
  return { sentence, matrix: avg };
}

// ============================================================================
// RNN VS. LSTM (Memoria secuencial y compuertas)
// ============================================================================

export type SequencePresetId = "memoria-larga" | "sentimiento" | "cambio-tema";

export interface SequencePreset {
  id: SequencePresetId;
  label: string;
  description: string;
  tokens: string[];
  keyTokenIdx: number;
  signals: number[];
  forgetHints: number[];
}

export const SEQUENCE_PRESETS: SequencePreset[] = [
  {
    id: "memoria-larga",
    label: "Memoria larga",
    description:
      "El dato clave aparece al principio («Madrid») y se necesita al final para elegir el artículo correcto.",
    tokens: ["Madrid", "tiene", "museos", "parques", "y", "plazas", "que", "son", "muy", "visitados"],
    keyTokenIdx: 0,
    signals: [1.0, 0.05, 0.05, 0.05, 0.02, 0.05, 0.02, 0.02, 0.05, 0.08],
    forgetHints: [0.0, 0.4, 0.45, 0.45, 0.5, 0.45, 0.5, 0.5, 0.45, 0.4],
  },
  {
    id: "sentimiento",
    label: "Negación",
    description:
      "Una palabra de negación («no») temprana invierte el significado de toda la reseña final.",
    tokens: ["La", "película", "no", "fue", "aburrida", "en", "ningún", "momento", "sino", "excelente"],
    keyTokenIdx: 2,
    signals: [0.05, 0.1, 1.0, 0.05, -0.4, 0.02, 0.25, 0.05, 0.1, 0.65],
    forgetHints: [0.0, 0.0, 0.0, 0.4, 0.45, 0.5, 0.5, 0.5, 0.2, 0.3],
  },
  {
    id: "cambio-tema",
    label: "Cambio de tema",
    description:
      "La conjunción «pero» indica que la celda LSTM debe olvidar parcialmente el contexto previo.",
    tokens: ["El", "hotel", "era", "muy", "viejo", "pero", "el", "servicio", "fue", "impecable"],
    keyTokenIdx: 5,
    signals: [0.05, 0.2, 0.05, 0.1, -0.8, 0.9, 0.1, 0.35, 0.05, 0.9],
    forgetHints: [0.0, 0.2, 0.2, 0.2, 0.2, -2.6, 0.3, 0.4, 0.4, 0.3],
  },
];

export interface RnnLstmStep {
  step: number;
  token: string;
  rnnH: number;
  rnnRetention: number;
  forgetGate: number;
  inputGate: number;
  candidateC: number;
  cellC: number;
  outputGate: number;
  lstmH: number;
  lstmRetention: number;
}

function sigm(z: number) {
  return 1 / (1 + Math.exp(-Math.max(-18, Math.min(18, z))));
}

export function simulateRnnVsLstm(
  presetId: SequencePresetId,
  options: { rnnDecay: number; forgetBias: number }
): RnnLstmStep[] {
  const preset =
    SEQUENCE_PRESETS.find((p) => p.id === presetId) ?? SEQUENCE_PRESETS[0];
  const steps: RnnLstmStep[] = [];

  let rnnH = 0;
  let cellC = 0;
  let rnnRet = 0;
  let lstmRet = 0;

  for (let t = 0; t < preset.tokens.length; t++) {
    const x = preset.signals[t] ?? 0;
    const fHint = preset.forgetHints[t] ?? 0;

    // Simple RNN
    rnnH = Math.tanh(x + options.rnnDecay * rnnH);
    if (t === preset.keyTokenIdx) rnnRet = 1;
    else if (t > preset.keyTokenIdx) rnnRet *= options.rnnDecay * 0.92;

    // LSTM gates
    const isKey = t === preset.keyTokenIdx;
    const forgetGate = sigm(options.forgetBias + fHint + (t < preset.keyTokenIdx ? -0.4 : 1.0));
    const inputGate = sigm((isKey ? 2.4 : Math.abs(x) * 1.4 - 1.2));
    const candidateC = Math.tanh(x * 1.2);
    cellC = Math.max(-1.6, Math.min(1.6, forgetGate * cellC + inputGate * candidateC));
    const outputGate = sigm(0.8 + Math.abs(x) * 0.9);
    const lstmH = outputGate * Math.tanh(cellC);

    if (isKey) lstmRet = 1;
    else if (t > preset.keyTokenIdx) lstmRet *= forgetGate;

    steps.push({
      step: t,
      token: preset.tokens[t],
      rnnH,
      rnnRetention: rnnRet * 100,
      forgetGate,
      inputGate,
      candidateC,
      cellC,
      outputGate,
      lstmH,
      lstmRetention: lstmRet * 100,
    });
  }

  return steps;
}

// ============================================================================
// EMBEDDINGS VECTORIALES (Analogías y similitud coseno)
// ============================================================================

export type EmbeddingCategory = "realeza" | "geografia" | "tecnologia" | "animales";

export interface WordEmbedding {
  id: string;
  word: string;
  category: EmbeddingCategory;
  /** [realeza/poder, género(+masc/-fem), geografía/región, tecnología/animal] */
  vec: [number, number, number, number];
  x: number;
  y: number;
}

export const WORD_EMBEDDINGS: WordEmbedding[] = [
  // Realeza
  { id: "rey", word: "Rey", category: "realeza", vec: [0.95, 0.9, 0.05, 0.0], x: -0.58, y: 0.72 },
  { id: "reina", word: "Reina", category: "realeza", vec: [0.95, -0.9, 0.05, 0.0], x: -0.22, y: 0.72 },
  { id: "hombre", word: "Hombre", category: "realeza", vec: [0.1, 0.92, 0.0, 0.0], x: -0.62, y: 0.34 },
  { id: "mujer", word: "Mujer", category: "realeza", vec: [0.1, -0.92, 0.0, 0.0], x: -0.24, y: 0.34 },
  { id: "principe", word: "Príncipe", category: "realeza", vec: [0.76, 0.85, 0.05, 0.0], x: -0.74, y: 0.54 },
  { id: "princesa", word: "Princesa", category: "realeza", vec: [0.76, -0.85, 0.05, 0.0], x: -0.06, y: 0.54 },
  // Geografía
  { id: "paris", word: "París", category: "geografia", vec: [0.72, 0.0, 0.92, 0.0], x: 0.32, y: 0.68 },
  { id: "francia", word: "Francia", category: "geografia", vec: [0.05, 0.0, 0.95, 0.0], x: 0.32, y: 0.32 },
  { id: "madrid", word: "Madrid", category: "geografia", vec: [0.72, 0.12, 0.82, -0.05], x: 0.64, y: 0.64 },
  { id: "espana", word: "España", category: "geografia", vec: [0.05, 0.12, 0.85, -0.05], x: 0.64, y: 0.28 },
  { id: "tokio", word: "Tokio", category: "geografia", vec: [0.72, -0.15, 0.72, 0.28], x: 0.84, y: 0.48 },
  { id: "japon", word: "Japón", category: "geografia", vec: [0.05, -0.15, 0.75, 0.28], x: 0.84, y: 0.12 },
  // Tecnología
  { id: "algoritmo", word: "Algoritmo", category: "tecnologia", vec: [0.1, 0.0, -0.25, 0.94], x: 0.42, y: -0.58 },
  { id: "modelo", word: "Modelo", category: "tecnologia", vec: [0.15, 0.05, -0.2, 0.88], x: 0.66, y: -0.44 },
  { id: "datos", word: "Datos", category: "tecnologia", vec: [0.0, -0.05, -0.15, 0.82], x: 0.26, y: -0.78 },
  // Animales
  { id: "perro", word: "Perro", category: "animales", vec: [0.45, 0.2, -0.82, -0.2], x: -0.64, y: -0.34 },
  { id: "gato", word: "Gato", category: "animales", vec: [0.45, -0.25, -0.84, -0.15], x: -0.28, y: -0.34 },
  { id: "cachorro", word: "Cachorro", category: "animales", vec: [0.05, 0.2, -0.88, -0.22], x: -0.64, y: -0.68 },
  { id: "gatito", word: "Gatito", category: "animales", vec: [0.05, -0.25, -0.9, -0.17], x: -0.28, y: -0.68 },
];

export const ANALOGY_PRESETS = [
  { id: "realeza", label: "Rey − Hombre + Mujer", a: "rey", b: "hombre", c: "mujer" },
  { id: "europa", label: "París − Francia + España", a: "paris", b: "francia", c: "espana" },
  { id: "asia", label: "París − Francia + Japón", a: "paris", b: "francia", c: "japon" },
  { id: "mascotas", label: "Perro − Cachorro + Gatito", a: "perro", b: "cachorro", c: "gatito" },
];

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 1e-8 ? dot / denom : 0;
}

export function findNearestWords(
  vec: number[],
  excludeIds: string[],
  topK = 4
): Array<{ item: WordEmbedding; similarity: number }> {
  const skip = new Set(excludeIds);
  return WORD_EMBEDDINGS.filter((w) => !skip.has(w.id))
    .map((item) => ({ item, similarity: cosineSimilarity(vec, item.vec) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);
}

export function solveWordAnalogy(aId: string, bId: string, cId: string) {
  const A = WORD_EMBEDDINGS.find((w) => w.id === aId) ?? WORD_EMBEDDINGS[0];
  const B = WORD_EMBEDDINGS.find((w) => w.id === bId) ?? WORD_EMBEDDINGS[2];
  const C = WORD_EMBEDDINGS.find((w) => w.id === cId) ?? WORD_EMBEDDINGS[3];
  const targetVec = A.vec.map((v, i) => v - B.vec[i] + C.vec[i]);
  const target2D = {
    x: Math.max(-0.95, Math.min(0.95, A.x - B.x + C.x)),
    y: Math.max(-0.95, Math.min(0.95, A.y - B.y + C.y)),
  };
  return {
    A,
    B,
    C,
    targetVec,
    target2D,
    results: findNearestWords(targetVec, [A.id, B.id, C.id], 3),
  };
}
