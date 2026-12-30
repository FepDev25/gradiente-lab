import type { ClassLabel, DataPoint } from "./types";

export type ActivationId = "tanh" | "relu" | "sigmoid";

export interface MlpConfig {
  hiddenLayers: number[]; // e.g. [4], [6, 4], [8, 6, 4], or [] (perceptron)
  activation: ActivationId;
}

export interface MlpState {
  layerSizes: number[]; // [2, ...hiddenLayers, 1]
  activation: ActivationId;
  weights: number[][][]; // [layer][out][in]
  biases: number[][]; // [layer][out]
  // Adam moments
  mw: number[][][];
  vw: number[][][];
  mb: number[][];
  vb: number[][];
  epoch: number;
  losses: number[];
}

function createRng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function randNormal(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function activate(z: number, act: ActivationId): number {
  if (act === "tanh") return Math.tanh(z);
  if (act === "relu") return z > 0 ? z : 0.08 * z; // Leaky ReLU avoids dead neurons
  const c = Math.max(-20, Math.min(20, z));
  return 1 / (1 + Math.exp(-c));
}

function activateDeriv(z: number, a: number, act: ActivationId): number {
  if (act === "tanh") return 1 - a * a;
  if (act === "relu") return z > 0 ? 1 : 0.08;
  return a * (1 - a);
}

function sigmoid(z: number): number {
  const c = Math.max(-20, Math.min(20, z));
  return 1 / (1 + Math.exp(-c));
}

export function createMlp(config: MlpConfig, seed = 42): MlpState {
  const rng = createRng(seed);
  const layerSizes = [2, ...config.hiddenLayers, 1];
  const weights: number[][][] = [];
  const biases: number[][] = [];
  const mw: number[][][] = [];
  const vw: number[][][] = [];
  const mb: number[][] = [];
  const vb: number[][] = [];

  for (let l = 0; l < layerSizes.length - 1; l++) {
    const nIn = layerSizes[l];
    const nOut = layerSizes[l + 1];
    const scale =
      config.activation === "relu"
        ? Math.sqrt(2 / nIn)
        : Math.sqrt(2 / (nIn + nOut));

    const lw: number[][] = [];
    const lb: number[] = [];
    const lmw: number[][] = [];
    const lvw: number[][] = [];
    const lmb: number[] = [];
    const lvb: number[] = [];

    for (let o = 0; o < nOut; o++) {
      const row: number[] = [];
      for (let i = 0; i < nIn; i++) {
        row.push(randNormal(rng) * scale);
      }
      lw.push(row);
      lb.push(0);
      lmw.push(Array(nIn).fill(0));
      lvw.push(Array(nIn).fill(0));
      lmb.push(0);
      lvb.push(0);
    }
    weights.push(lw);
    biases.push(lb);
    mw.push(lmw);
    vw.push(lvw);
    mb.push(lmb);
    vb.push(lvb);
  }

  return {
    layerSizes,
    activation: config.activation,
    weights,
    biases,
    mw,
    vw,
    mb,
    vb,
    epoch: 0,
    losses: [],
  };
}

export function forwardMlp(
  state: MlpState,
  x: number,
  y: number
): { activations: number[][]; preActs: number[][] } {
  const activations: number[][] = [[x, y]];
  const preActs: number[][] = [[x, y]];
  const numLayers = state.weights.length;

  for (let l = 0; l < numLayers; l++) {
    const prev = activations[l];
    const lw = state.weights[l];
    const lb = state.biases[l];
    const zVec: number[] = new Array(lw.length);
    const aVec: number[] = new Array(lw.length);
    const isOutput = l === numLayers - 1;

    for (let o = 0; o < lw.length; o++) {
      let z = lb[o];
      const row = lw[o];
      for (let i = 0; i < prev.length; i++) {
        z += row[i] * prev[i];
      }
      zVec[o] = z;
      aVec[o] = isOutput ? sigmoid(z) : activate(z, state.activation);
    }
    preActs.push(zVec);
    activations.push(aVec);
  }

  return { activations, preActs };
}

export function predictMlpProb1(state: MlpState, x: number, y: number): number {
  const { activations } = forwardMlp(state, x, y);
  return activations[activations.length - 1][0];
}

export function predictMlpLabel(state: MlpState, x: number, y: number): ClassLabel {
  return predictMlpProb1(state, x, y) >= 0.5 ? 1 : 0;
}

/**
 * Returns a [0, 1] activation map value for a single hidden neuron
 * so InteractiveCanvas2D can render its learned decision region directly.
 */
export function predictNeuronProb(
  state: MlpState,
  hiddenLayerIdx: number, // 1-based index into activations (1 = first hidden layer)
  neuronIdx: number,
  x: number,
  y: number
): number {
  const { activations } = forwardMlp(state, x, y);
  const raw = activations[hiddenLayerIdx]?.[neuronIdx] ?? 0;
  if (state.activation === "sigmoid") return Math.max(0, Math.min(1, raw));
  if (state.activation === "tanh") return (raw + 1) / 2;
  return sigmoid(raw * 1.4);
}

/**
 * Runs `epochs` full-batch backpropagation steps with Adam + L2 regularization.
 * Returns a new shallow-cloned MlpState snapshot for React rendering.
 */
export function trainMlpEpochs(
  state: MlpState,
  points: DataPoint[],
  lr: number,
  l2: number,
  epochs = 1
): MlpState {
  if (points.length === 0) return state;
  const numLayers = state.weights.length;

  // Clone mutable arrays once per batch call
  const weights = state.weights.map((lw) => lw.map((r) => [...r]));
  const biases = state.biases.map((lb) => [...lb]);
  const mw = state.mw.map((lw) => lw.map((r) => [...r]));
  const vw = state.vw.map((lw) => lw.map((r) => [...r]));
  const mb = state.mb.map((lb) => [...lb]);
  const vb = state.vb.map((lb) => [...lb]);
  const losses = [...state.losses];
  let epoch = state.epoch;

  const beta1 = 0.9;
  const beta2 = 0.999;
  const eps = 1e-8;
  const n = points.length;

  const tempState: MlpState = {
    ...state,
    weights,
    biases,
    mw,
    vw,
    mb,
    vb,
    epoch,
    losses,
  };

  for (let ep = 0; ep < epochs; ep++) {
    const gradW = weights.map((lw) => lw.map((r) => r.map(() => 0)));
    const gradB = biases.map((lb) => lb.map(() => 0));
    let totalLoss = 0;

    for (let s = 0; s < n; s++) {
      const p = points[s];
      const { activations, preActs } = forwardMlp(tempState, p.x, p.y);
      const yHat = Math.max(1e-6, Math.min(1 - 1e-6, activations[numLayers][0]));
      const target = p.label;

      totalLoss += -(target * Math.log(yHat) + (1 - target) * Math.log(1 - yHat));

      // Output layer delta (BCE + sigmoid simplifies cleanly to yHat - target)
      let deltas: number[] = [yHat - target];

      for (let l = numLayers - 1; l >= 0; l--) {
        const prevAct = activations[l];
        const nOut = weights[l].length;
        const nIn = prevAct.length;

        for (let o = 0; o < nOut; o++) {
          gradB[l][o] += deltas[o];
          for (let i = 0; i < nIn; i++) {
            gradW[l][o][i] += deltas[o] * prevAct[i];
          }
        }

        if (l > 0) {
          const nextDeltas: number[] = new Array(nIn).fill(0);
          for (let i = 0; i < nIn; i++) {
            let sum = 0;
            for (let o = 0; o < nOut; o++) {
              sum += weights[l][o][i] * deltas[o];
            }
            nextDeltas[i] =
              sum *
              activateDeriv(preActs[l][i], activations[l][i], state.activation);
          }
          deltas = nextDeltas;
        }
      }
    }

    epoch++;
    const b1Pow = 1 - beta1 ** epoch;
    const b2Pow = 1 - beta2 ** epoch;
    let regLoss = 0;

    for (let l = 0; l < numLayers; l++) {
      for (let o = 0; o < weights[l].length; o++) {
        const gb = gradB[l][o] / n;
        mb[l][o] = beta1 * mb[l][o] + (1 - beta1) * gb;
        vb[l][o] = beta2 * vb[l][o] + (1 - beta2) * gb * gb;
        biases[l][o] -= (lr * (mb[l][o] / b1Pow)) / (Math.sqrt(vb[l][o] / b2Pow) + eps);

        for (let i = 0; i < weights[l][o].length; i++) {
          const wVal = weights[l][o][i];
          regLoss += l2 * wVal * wVal;
          const gw = gradW[l][o][i] / n + l2 * wVal;
          mw[l][o][i] = beta1 * mw[l][o][i] + (1 - beta1) * gw;
          vw[l][o][i] = beta2 * vw[l][o][i] + (1 - beta2) * gw * gw;
          weights[l][o][i] -=
            (lr * (mw[l][o][i] / b1Pow)) / (Math.sqrt(vw[l][o][i] / b2Pow) + eps);
        }
      }
    }

    losses.push(totalLoss / n + 0.5 * regLoss);
    if (losses.length > 260) losses.shift();
  }

  tempState.epoch = epoch;
  tempState.losses = losses;
  return tempState;
}

// ============================================================================
// PERCEPTRÓN CLÁSICO (Rosenblatt)
// ============================================================================

export type LogicGateId = "and" | "or" | "nand" | "xor";

export function getLogicGatePoints(gate: LogicGateId): DataPoint[] {
  const c = 0.55;
  const labels: Record<LogicGateId, [ClassLabel, ClassLabel, ClassLabel, ClassLabel]> = {
    and: [0, 0, 0, 1],
    or: [0, 1, 1, 1],
    nand: [1, 1, 1, 0],
    xor: [0, 1, 1, 0],
  };
  const ls = labels[gate];
  return [
    { x: -c, y: -c, label: ls[0] },
    { x: -c, y: c, label: ls[1] },
    { x: c, y: -c, label: ls[2] },
    { x: c, y: c, label: ls[3] },
  ];
}

export interface PerceptronWeights {
  w1: number;
  w2: number;
  b: number;
}

export function predictPerceptron(
  w: PerceptronWeights,
  x: number,
  y: number
): { z: number; prob: number; label: ClassLabel } {
  const z = w.w1 * x + w.w2 * y + w.b;
  const prob = 1 / (1 + Math.exp(-Math.max(-18, Math.min(18, z * 5))));
  return { z, prob, label: z >= 0 ? 1 : 0 };
}

export function stepPerceptronEpoch(
  points: DataPoint[],
  w: PerceptronWeights,
  lr: number
): { next: PerceptronWeights; errors: number; updates: number } {
  let w1 = w.w1;
  let w2 = w.w2;
  let b = w.b;
  let errors = 0;
  let updates = 0;

  for (const p of points) {
    const z = w1 * p.x + w2 * p.y + b;
    const pred: ClassLabel = z >= 0 ? 1 : 0;
    const diff = p.label - pred;
    if (diff !== 0) {
      errors++;
      updates++;
      w1 += lr * diff * p.x;
      w2 += lr * diff * p.y;
      b += lr * diff;
    }
  }

  const clampW = (v: number) => Math.max(-2.5, Math.min(2.5, v));
  return {
    next: { w1: clampW(w1), w2: clampW(w2), b: clampW(b) },
    errors,
    updates,
  };
}

// ============================================================================
// FUNCIONES DE ACTIVACIÓN Y DERIVADAS
// ============================================================================

export type ExtendedActivationId = "relu" | "leaky_relu" | "sigmoid" | "tanh" | "gelu";

export interface ActivationSpec {
  id: ExtendedActivationId;
  label: string;
  color: string;
  range: string;
  formulaLatex: string;
  derivLatex: string;
  summary: string;
  pitfall: string;
}

export const ACTIVATION_SPECS: ActivationSpec[] = [
  {
    id: "relu",
    label: "ReLU",
    color: "#2563EB",
    range: "[0, ∞)",
    formulaLatex: "f(z) = \\max(0, z)",
    derivLatex: "f'(z) = \\begin{cases}1 & z > 0 \\\\ 0 & z \\le 0\\end{cases}",
    summary: "Estándar en capas ocultas: rápida y no satura para valores positivos.",
    pitfall: "Si z permanece negativo, la derivada es 0 (neurona muerta).",
  },
  {
    id: "leaky_relu",
    label: "Leaky ReLU",
    color: "#059669",
    range: "(-∞, ∞)",
    formulaLatex: "f(z) = \\max(0.1z, z)",
    derivLatex: "f'(z) = \\begin{cases}1 & z > 0 \\\\ 0.1 & z \\le 0\\end{cases}",
    summary: "Mantiene una pequeña pendiente negativa para evitar neuronas muertas.",
    pitfall: "Añade un hiperparámetro de pendiente α que puede requerir ajuste.",
  },
  {
    id: "sigmoid",
    label: "Sigmoid",
    color: "#D97706",
    range: "(0, 1)",
    formulaLatex: "\\sigma(z) = \\frac{1}{1 + e^{-z}}",
    derivLatex: "\\sigma'(z) = \\sigma(z)(1 - \\sigma(z))",
    summary: "Convierte cualquier real en probabilidad; ideal en salidas binarias.",
    pitfall: "Derivada máxima de 0.25: se desvanece rápido en redes profundas.",
  },
  {
    id: "tanh",
    label: "Tanh",
    color: "#DC2626",
    range: "(-1, 1)",
    formulaLatex: "\\tanh(z) = \\frac{e^z - e^{-z}}{e^z + e^{-z}}",
    derivLatex: "\\tanh'(z) = 1 - \\tanh^2(z)",
    summary: "Centrada en cero, lo que facilita actualizaciones equilibradas.",
    pitfall: "También satura en extremos |z| > 2.5 con derivadas casi nulas.",
  },
  {
    id: "gelu",
    label: "GELU",
    color: "#4F46E5",
    range: "(-0.17, ∞)",
    formulaLatex: "\\text{GELU}(z) = z\\,\\Phi(z)",
    derivLatex: "f'(z) \\approx \\Phi(z) + z\\,\\phi(z)",
    summary: "Versión suave de ReLU usada ampliamente en Transformers modernos (BERT, GPT).",
    pitfall: "Ligeramente más costosa de evaluar que ReLU pura.",
  },
];

function stdNormalCdf(x: number): number {
  const c = Math.sqrt(2 / Math.PI);
  return 0.5 * (1 + Math.tanh(c * (x + 0.044715 * x * x * x)));
}

function stdNormalPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

export function evalExtendedActivation(id: ExtendedActivationId, z: number): number {
  if (id === "relu") return Math.max(0, z);
  if (id === "leaky_relu") return z >= 0 ? z : 0.1 * z;
  if (id === "sigmoid") return 1 / (1 + Math.exp(-Math.max(-24, Math.min(24, z))));
  if (id === "tanh") return Math.tanh(z);
  return z * stdNormalCdf(z);
}

export function evalExtendedDerivative(id: ExtendedActivationId, z: number): number {
  if (id === "relu") return z > 0 ? 1 : 0;
  if (id === "leaky_relu") return z > 0 ? 1 : 0.1;
  if (id === "sigmoid") {
    const s = evalExtendedActivation("sigmoid", z);
    return s * (1 - s);
  }
  if (id === "tanh") {
    const t = Math.tanh(z);
    return 1 - t * t;
  }
  // Exact derivative for tanh approximation of GELU matches smoothly
  return stdNormalCdf(z) + z * stdNormalPdf(z);
}

export function computeChainGradient(
  id: ExtendedActivationId,
  z: number,
  layers: number
): number {
  const d = Math.abs(evalExtendedDerivative(id, z));
  return Math.pow(d, Math.max(1, layers));
}

// ============================================================================
// BACKPROPAGATION EN CÁMARA LENTA (Red 2 -> 2 -> 1) + DROPOUT Y L2
// ============================================================================

export interface TinyNetWeights {
  w1: [[number, number], [number, number]];
  b1: [number, number];
  w2: [number, number];
  b2: number;
}

export function createInitialTinyNet(): TinyNetWeights {
  return {
    w1: [
      [0.85, -0.55],
      [-0.65, 0.78],
    ],
    b1: [0.15, -0.1],
    w2: [1.05, -0.9],
    b2: 0.05,
  };
}

export interface TinyBackpropTrace {
  x1: number;
  x2: number;
  yTrue: 0 | 1;
  dropoutMask: [boolean, boolean];
  z1: [number, number];
  a1: [number, number];
  z2: number;
  yHat: number;
  bceLoss: number;
  l2Loss: number;
  totalLoss: number;
  dL_dz2: number;
  dL_dw2: [number, number];
  dL_db2: number;
  dL_da1: [number, number];
  dL_dz1: [number, number];
  dL_dw1: [[number, number], [number, number]];
  dL_db1: [number, number];
  gradNorm: number;
}

export function computeTinyBackprop(
  weights: TinyNetWeights,
  x1: number,
  x2: number,
  yTrue: 0 | 1,
  l2: number,
  dropoutMask: [boolean, boolean]
): TinyBackpropTrace {
  const z1_0 = weights.w1[0][0] * x1 + weights.w1[0][1] * x2 + weights.b1[0];
  const z1_1 = weights.w1[1][0] * x1 + weights.w1[1][1] * x2 + weights.b1[1];

  const m0 = dropoutMask[0] ? 1 : 0;
  const m1 = dropoutMask[1] ? 1 : 0;
  const a1_0 = Math.tanh(z1_0) * m0;
  const a1_1 = Math.tanh(z1_1) * m1;

  const z2 = weights.w2[0] * a1_0 + weights.w2[1] * a1_1 + weights.b2;
  const yHat = 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z2))));
  const pClamped = Math.max(1e-5, Math.min(1 - 1e-5, yHat));
  const bceLoss = -(yTrue * Math.log(pClamped) + (1 - yTrue) * Math.log(1 - pClamped));

  const wSqSum =
    weights.w1[0][0] ** 2 +
    weights.w1[0][1] ** 2 +
    weights.w1[1][0] ** 2 +
    weights.w1[1][1] ** 2 +
    weights.w2[0] ** 2 +
    weights.w2[1] ** 2;
  const l2Loss = 0.5 * l2 * wSqSum;
  const totalLoss = bceLoss + l2Loss;

  // Backward (chain rule)
  const dL_dz2 = yHat - yTrue;
  const dL_dw2: [number, number] = [
    dL_dz2 * a1_0 + l2 * weights.w2[0],
    dL_dz2 * a1_1 + l2 * weights.w2[1],
  ];
  const dL_db2 = dL_dz2;

  const dL_da1: [number, number] = [dL_dz2 * weights.w2[0], dL_dz2 * weights.w2[1]];
  const dL_dz1: [number, number] = [
    dL_da1[0] * (1 - Math.tanh(z1_0) ** 2) * m0,
    dL_da1[1] * (1 - Math.tanh(z1_1) ** 2) * m1,
  ];
  const dL_dw1: [[number, number], [number, number]] = [
    [dL_dz1[0] * x1 + l2 * weights.w1[0][0], dL_dz1[0] * x2 + l2 * weights.w1[0][1]],
    [dL_dz1[1] * x1 + l2 * weights.w1[1][0], dL_dz1[1] * x2 + l2 * weights.w1[1][1]],
  ];
  const dL_db1: [number, number] = [dL_dz1[0], dL_dz1[1]];

  const gradNorm = Math.sqrt(
    dL_dw2[0] ** 2 +
      dL_dw2[1] ** 2 +
      dL_db2 ** 2 +
      dL_dw1[0][0] ** 2 +
      dL_dw1[0][1] ** 2 +
      dL_dw1[1][0] ** 2 +
      dL_dw1[1][1] ** 2 +
      dL_db1[0] ** 2 +
      dL_db1[1] ** 2
  );

  return {
    x1,
    x2,
    yTrue,
    dropoutMask,
    z1: [z1_0, z1_1],
    a1: [a1_0, a1_1],
    z2,
    yHat,
    bceLoss,
    l2Loss,
    totalLoss,
    dL_dz2,
    dL_dw2,
    dL_db2,
    dL_da1,
    dL_dz1,
    dL_dw1,
    dL_db1,
    gradNorm,
  };
}

export function applyTinyBackpropStep(
  weights: TinyNetWeights,
  trace: TinyBackpropTrace,
  lr: number
): TinyNetWeights {
  return {
    w1: [
      [
        weights.w1[0][0] - lr * trace.dL_dw1[0][0],
        weights.w1[0][1] - lr * trace.dL_dw1[0][1],
      ],
      [
        weights.w1[1][0] - lr * trace.dL_dw1[1][0],
        weights.w1[1][1] - lr * trace.dL_dw1[1][1],
      ],
    ],
    b1: [weights.b1[0] - lr * trace.dL_db1[0], weights.b1[1] - lr * trace.dL_db1[1]],
    w2: [weights.w2[0] - lr * trace.dL_dw2[0], weights.w2[1] - lr * trace.dL_dw2[1]],
    b2: weights.b2 - lr * trace.dL_db2,
  };
}
