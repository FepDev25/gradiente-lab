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
