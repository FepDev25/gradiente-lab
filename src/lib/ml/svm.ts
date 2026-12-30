import type { ClassLabel, DataPoint } from "./types";

export type SvmKernel = "linear" | "rbf" | "poly";

export interface SvmOptions {
  kernel: SvmKernel;
  c: number;
  gamma: number;
  degree: number;
}

export interface SvmModel {
  options: SvmOptions;
  points: DataPoint[];
  alphas: number[];
  b: number;
  supportIndices: number[];
  predictMargin: (x: number, y: number) => number;
  predictProb1: (x: number, y: number) => number;
  predictLabel: (x: number, y: number) => ClassLabel;
}

function kernelValue(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  options: SvmOptions
): number {
  if (options.kernel === "linear") {
    return ax * bx + ay * by;
  }
  if (options.kernel === "poly") {
    return Math.pow(ax * bx + ay * by + 1, options.degree);
  }
  const dx = ax - bx;
  const dy = ay - by;
  return Math.exp(-options.gamma * (dx * dx + dy * dy));
}

function sigmoid(z: number): number {
  const c = Math.max(-20, Math.min(20, z));
  return 1 / (1 + Math.exp(-c));
}

/**
 * Simplified deterministic SMO solver for 2D binary Kernel SVM.
 * Maps Class 0 -> y = -1, Class 1 -> y = +1.
 */
export function trainSvm(points: DataPoint[], options: SvmOptions): SvmModel {
  const n = points.length;
  const hasBothClasses =
    points.some((p) => p.label === 0) && points.some((p) => p.label === 1);

  if (n < 2 || !hasBothClasses) {
    const onlyClass1 = points.length > 0 && points[0].label === 1;
    const val = onlyClass1 ? 1 : -1;
    return {
      options,
      points,
      alphas: Array(n).fill(0),
      b: val,
      supportIndices: [],
      predictMargin: () => val,
      predictProb1: () => (onlyClass1 ? 0.85 : 0.15),
      predictLabel: () => (onlyClass1 ? 1 : 0),
    };
  }

  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = points[i].label === 1 ? 1 : -1;

  // Precompute Gram matrix K (n x n)
  const K = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    const pi = points[i];
    for (let j = i; j < n; j++) {
      const pj = points[j];
      const kv = kernelValue(pi.x, pi.y, pj.x, pj.y, options);
      K[i * n + j] = kv;
      K[j * n + i] = kv;
    }
  }

  const alphas = new Float64Array(n);
  let b = 0;
  const C = options.c;
  const tol = 1e-3;
  const maxPasses = 10;
  const maxTotalIters = 750;

  // Deterministic pseudo-random selector for partner index j
  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const marginAtIndex = (i: number) => {
    let sum = b;
    const row = i * n;
    for (let k = 0; k < n; k++) {
      if (alphas[k] > 0) sum += alphas[k] * y[k] * K[row + k];
    }
    return sum;
  };

  let passes = 0;
  let totalIters = 0;
  while (passes < maxPasses && totalIters < maxTotalIters) {
    let changed = 0;
    for (let i = 0; i < n; i++) {
      totalIters++;
      const Ei = marginAtIndex(i) - y[i];
      if ((y[i] * Ei < -tol && alphas[i] < C) || (y[i] * Ei > tol && alphas[i] > 0)) {
        // Choose partner j != i
        let j = Math.floor(nextRand() * (n - 1));
        if (j >= i) j++;
        const Ej = marginAtIndex(j) - y[j];

        const aiOld = alphas[i];
        const ajOld = alphas[j];

        let L = 0;
        let H = C;
        if (y[i] !== y[j]) {
          L = Math.max(0, ajOld - aiOld);
          H = Math.min(C, C + ajOld - aiOld);
        } else {
          L = Math.max(0, aiOld + ajOld - C);
          H = Math.min(C, aiOld + ajOld);
        }
        if (Math.abs(L - H) < 1e-8) continue;

        const eta = 2 * K[i * n + j] - K[i * n + i] - K[j * n + j];
        if (eta >= -1e-8) continue;

        let aj = ajOld - (y[j] * (Ei - Ej)) / eta;
        if (aj > H) aj = H;
        else if (aj < L) aj = L;

        if (Math.abs(aj - ajOld) < 1e-5) continue;
        const ai = aiOld + y[i] * y[j] * (ajOld - aj);

        const b1 =
          b -
          Ei -
          y[i] * (ai - aiOld) * K[i * n + i] -
          y[j] * (aj - ajOld) * K[i * n + j];
        const b2 =
          b -
          Ej -
          y[i] * (ai - aiOld) * K[i * n + j] -
          y[j] * (aj - ajOld) * K[j * n + j];

        if (ai > 0 && ai < C) b = b1;
        else if (aj > 0 && aj < C) b = b2;
        else b = 0.5 * (b1 + b2);

        alphas[i] = ai;
        alphas[j] = aj;
        changed++;
      }
    }
    passes = changed === 0 ? passes + 1 : 0;
  }

  const supportIndices: number[] = [];
  for (let i = 0; i < n; i++) {
    if (alphas[i] > 1e-3) supportIndices.push(i);
  }

  const predictMargin = (x: number, yCoord: number) => {
    let sum = b;
    for (let s = 0; s < supportIndices.length; s++) {
      const idx = supportIndices[s];
      const p = points[idx];
      sum += alphas[idx] * y[idx] * kernelValue(x, yCoord, p.x, p.y, options);
    }
    return sum;
  };

  return {
    options,
    points,
    alphas: Array.from(alphas),
    b,
    supportIndices,
    predictMargin,
    predictProb1: (x, yCoord) => sigmoid(2.2 * predictMargin(x, yCoord)),
    predictLabel: (x, yCoord) => (predictMargin(x, yCoord) >= 0 ? 1 : 0),
  };
}
