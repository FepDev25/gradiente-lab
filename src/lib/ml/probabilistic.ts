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

// ============================================================================
// Linear & Quadratic Discriminant Analysis (LDA / QDA)
// ============================================================================

export interface CovarianceEllipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  angleRad: number;
}

export interface DiscriminantModel {
  mode: "lda" | "qda";
  ellipse0: CovarianceEllipse;
  ellipse1: CovarianceEllipse;
  predictProb1: (x: number, y: number) => number;
  predictLabel: (x: number, y: number) => ClassLabel;
}

interface Cov2D {
  xx: number;
  xy: number;
  yy: number;
}

function meanAndCov(pts: DataPoint[]): { mx: number; my: number; cov: Cov2D } {
  const n = pts.length;
  if (n === 0) {
    return { mx: 0, my: 0, cov: { xx: 0.2, xy: 0, yy: 0.2 } };
  }
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let xx = 0;
  let xy = 0;
  let yy = 0;
  for (const p of pts) {
    const dx = p.x - mx;
    const dy = p.y - my;
    xx += dx * dx;
    xy += dx * dy;
    yy += dy * dy;
  }
  const denom = Math.max(1, n - 1);
  return {
    mx,
    my,
    cov: { xx: xx / denom, xy: xy / denom, yy: yy / denom },
  };
}

function covToEllipse(cx: number, cy: number, cov: Cov2D): CovarianceEllipse {
  const tr = cov.xx + cov.yy;
  const det = cov.xx * cov.yy - cov.xy * cov.xy;
  const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
  const l1 = Math.max(1e-4, tr / 2 + disc);
  const l2 = Math.max(1e-4, tr / 2 - disc);
  const angleRad = 0.5 * Math.atan2(2 * cov.xy, cov.xx - cov.yy);
  return {
    cx,
    cy,
    rx: Math.sqrt(l1),
    ry: Math.sqrt(l2),
    angleRad,
  };
}

function logMvGaussian2D(
  x: number,
  y: number,
  mx: number,
  my: number,
  cov: Cov2D
): number {
  const det = Math.max(1e-8, cov.xx * cov.yy - cov.xy * cov.xy);
  const invXx = cov.yy / det;
  const invXy = -cov.xy / det;
  const invYy = cov.xx / det;
  const dx = x - mx;
  const dy = y - my;
  const maha = dx * dx * invXx + 2 * dx * dy * invXy + dy * dy * invYy;
  return -0.5 * (Math.log(det) + maha);
}

export function trainDiscriminantAnalysis(
  points: DataPoint[],
  mode: "lda" | "qda",
  reg = 0.02
): DiscriminantModel {
  const p0 = points.filter((p) => p.label === 0);
  const p1 = points.filter((p) => p.label === 1);
  const total = Math.max(1, points.length);
  const prior0 = Math.max(1e-6, p0.length / total);
  const prior1 = Math.max(1e-6, p1.length / total);

  const s0 = meanAndCov(p0);
  const s1 = meanAndCov(p1);

  const pooled: Cov2D = {
    xx: (p0.length * s0.cov.xx + p1.length * s1.cov.xx) / total + reg,
    xy: (p0.length * s0.cov.xy + p1.length * s1.cov.xy) / total,
    yy: (p0.length * s0.cov.yy + p1.length * s1.cov.yy) / total + reg,
  };

  const cov0: Cov2D =
    mode === "lda"
      ? pooled
      : { xx: s0.cov.xx + reg, xy: s0.cov.xy, yy: s0.cov.yy + reg };
  const cov1: Cov2D =
    mode === "lda"
      ? pooled
      : { xx: s1.cov.xx + reg, xy: s1.cov.xy, yy: s1.cov.yy + reg };

  const predictProb1 = (x: number, y: number) => {
    if (p0.length === 0 && p1.length === 0) return 0.5;
    if (p0.length === 0) return 0.99;
    if (p1.length === 0) return 0.01;
    const lp0 = Math.log(prior0) + logMvGaussian2D(x, y, s0.mx, s0.my, cov0);
    const lp1 = Math.log(prior1) + logMvGaussian2D(x, y, s1.mx, s1.my, cov1);
    return sigmoid(lp1 - lp0);
  };

  return {
    mode,
    ellipse0: covToEllipse(s0.mx, s0.my, cov0),
    ellipse1: covToEllipse(s1.mx, s1.my, cov1),
    predictProb1,
    predictLabel: (x, y) => (predictProb1(x, y) >= 0.5 ? 1 : 0),
  };
}
