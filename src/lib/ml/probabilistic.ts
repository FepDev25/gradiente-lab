import type { ClassLabel, DataPoint } from "./types";

function sigmoid(z: number): number {
  const c = Math.max(-24, Math.min(24, z));
  return 1 / (1 + Math.exp(-c));
}

// ============================================================================
// Logistic Regression (linear or quadratic feature map)
// ============================================================================

export interface LogisticOptions {
  lr: number;
  iterations: number;
  l2: number;
  polyDegree: 1 | 2;
}

export interface LogisticModel {
  weights: number[];
  polyDegree: 1 | 2;
  losses: number[];
  predictLogit: (x: number, y: number) => number;
  predictProb1: (x: number, y: number) => number;
  predictLabel: (x: number, y: number, threshold?: number) => ClassLabel;
}

function featureMap(x: number, y: number, degree: 1 | 2): number[] {
  if (degree === 1) return [1, x, y];
  return [1, x, y, x * x, y * y, x * y];
}

export function trainLogisticRegression(
  points: DataPoint[],
  options: LogisticOptions
): LogisticModel {
  const dim = options.polyDegree === 1 ? 3 : 6;
  const w = new Array(dim).fill(0);
  const losses: number[] = [];

  if (points.length > 0) {
    const n = points.length;
    const feats = points.map((p) => featureMap(p.x, p.y, options.polyDegree));

    for (let it = 0; it < options.iterations; it++) {
      const grad = new Array(dim).fill(0);
      let loss = 0;

      for (let i = 0; i < n; i++) {
        const phi = feats[i];
        let z = 0;
        for (let j = 0; j < dim; j++) z += w[j] * phi[j];
        const p = Math.max(1e-6, Math.min(1 - 1e-6, sigmoid(z)));
        const y = points[i].label;
        const err = p - y;
        for (let j = 0; j < dim; j++) grad[j] += err * phi[j];
        loss += -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
      }

      let reg = 0;
      for (let j = 0; j < dim; j++) {
        const penalty = j === 0 ? 0 : options.l2 * w[j];
        w[j] -= options.lr * (grad[j] / n + penalty);
        if (j > 0) reg += 0.5 * options.l2 * w[j] * w[j];
      }
      losses.push(loss / n + reg);
    }
  }

  const predictLogit = (x: number, y: number) => {
    const phi = featureMap(x, y, options.polyDegree);
    let z = 0;
    for (let j = 0; j < dim; j++) z += w[j] * phi[j];
    return z;
  };

  const predictProb1 = (x: number, y: number) => sigmoid(predictLogit(x, y));

  return {
    weights: w,
    polyDegree: options.polyDegree,
    losses,
    predictLogit,
    predictProb1,
    predictLabel: (x, y, threshold = 0.5) =>
      predictProb1(x, y) >= threshold ? 1 : 0,
  };
}

// ============================================================================
// Gaussian Naive Bayes
// ============================================================================

export interface ClassGaussian {
  count: number;
  prior: number;
  meanX: number;
  meanY: number;
  varX: number;
  varY: number;
}

export interface NaiveBayesModel {
  class0: ClassGaussian;
  class1: ClassGaussian;
  predictProb1: (x: number, y: number) => number;
  predictLabel: (x: number, y: number) => ClassLabel;
}

function fitGaussian(pts: DataPoint[], total: number, smoothing: number): ClassGaussian {
  const count = pts.length;
  if (count === 0) {
    return { count: 0, prior: 0.5, meanX: 0, meanY: 0, varX: 0.25, varY: 0.25 };
  }
  const mx = pts.reduce((s, p) => s + p.x, 0) / count;
  const my = pts.reduce((s, p) => s + p.y, 0) / count;
  const vx = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0) / count + smoothing;
  const vy = pts.reduce((s, p) => s + (p.y - my) ** 2, 0) / count + smoothing;
  return {
    count,
    prior: count / Math.max(1, total),
    meanX: mx,
    meanY: my,
    varX: vx,
    varY: vy,
  };
}

function logGaussianPdf(val: number, mean: number, variance: number): number {
  return -0.5 * Math.log(2 * Math.PI * variance) - ((val - mean) ** 2) / (2 * variance);
}

export function trainGaussianNaiveBayes(
  points: DataPoint[],
  varSmoothing = 0.01
): NaiveBayesModel {
  const p0 = points.filter((p) => p.label === 0);
  const p1 = points.filter((p) => p.label === 1);
  const total = points.length;

  const class0 = fitGaussian(p0, total, varSmoothing);
  const class1 = fitGaussian(p1, total, varSmoothing);

  const predictProb1 = (x: number, y: number) => {
    if (class0.count === 0 && class1.count === 0) return 0.5;
    if (class0.count === 0) return 0.99;
    if (class1.count === 0) return 0.01;

    const lp0 =
      Math.log(Math.max(1e-6, class0.prior)) +
      logGaussianPdf(x, class0.meanX, class0.varX) +
      logGaussianPdf(y, class0.meanY, class0.varY);
    const lp1 =
      Math.log(Math.max(1e-6, class1.prior)) +
      logGaussianPdf(x, class1.meanX, class1.varX) +
      logGaussianPdf(y, class1.meanY, class1.varY);

    return sigmoid(lp1 - lp0);
  };

  return {
    class0,
    class1,
    predictProb1,
    predictLabel: (x, y) => (predictProb1(x, y) >= 0.5 ? 1 : 0),
  };
}
