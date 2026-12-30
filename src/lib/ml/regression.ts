export type RegressionDatasetId = "sine" | "linear" | "cubic" | "outliers" | "custom";

export interface RegPoint {
  x: number;
  y: number;
  split: "train" | "val";
}

export interface RegressionDatasetDef {
  id: RegressionDatasetId;
  label: string;
  description: string;
  trueFn?: (x: number) => number;
}

export const REGRESSION_DATASETS: RegressionDatasetDef[] = [
  {
    id: "sine",
    label: "Onda seno",
    description: "Curva suave no lineal con ruido moderado.",
    trueFn: (x) => 0.78 * Math.sin(Math.PI * x),
  },
  {
    id: "linear",
    label: "Lineal",
    description: "Tendencia recta donde grados altos sobran.",
    trueFn: (x) => 0.65 * x - 0.1,
  },
  {
    id: "cubic",
    label: "Cúbica",
    description: "Polinomio de grado 3 con dos curvaturas.",
    trueFn: (x) => 0.9 * x * x * x - 0.45 * x,
  },
  {
    id: "outliers",
    label: "Con outliers",
    description: "Tendencia suave alterada por valores extremos.",
    trueFn: (x) => 0.55 * x + 0.18 * Math.sin(Math.PI * x),
  },
  {
    id: "custom",
    label: "Dibujo libre",
    description: "Haz clic en el lienzo para añadir puntos.",
  },
];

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

export function generateRegressionData(
  id: RegressionDatasetId,
  count = 26,
  noise = 0.16,
  seed = 7
): RegPoint[] {
  if (id === "custom") return [];
  const def = REGRESSION_DATASETS.find((d) => d.id === id);
  const fn = def?.trueFn ?? ((x: number) => 0.6 * x);
  const rng = createRng(seed);
  const pts: RegPoint[] = [];

  for (let i = 0; i < count; i++) {
    const base = -0.94 + (1.88 * i) / Math.max(1, count - 1);
    const x = Math.max(-0.98, Math.min(0.98, base + (rng() - 0.5) * 0.06));
    let y = fn(x) + randNormal(rng) * noise;
    if (id === "outliers" && (i === 5 || i === 18)) {
      y += i === 5 ? 0.95 : -0.9;
    }
    y = Math.max(-1.25, Math.min(1.25, y));
    // Deterministic 70/30 split spread across the domain
    const split: "train" | "val" = i % 3 === 1 ? "val" : "train";
    pts.push({ x, y, split });
  }
  return pts;
}

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(M[r][i]) > Math.abs(M[maxRow][i])) maxRow = r;
    }
    [M[i], M[maxRow]] = [M[maxRow], M[i]];
    const pivot = Math.abs(M[i][i]) < 1e-10 ? 1e-10 : M[i][i];
    for (let c = i; c <= n; c++) M[i][c] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const factor = M[r][i];
      for (let c = i; c <= n; c++) M[r][c] -= factor * M[i][c];
    }
  }
  return M.map((row) => row[n]);
}

export interface RidgeModel {
  degree: number;
  lambda: number;
  weights: number[];
  trainMse: number;
  valMse: number;
  r2Train: number;
  predict: (x: number) => number;
}

export function fitRidgePolynomial(
  points: RegPoint[],
  degree: number,
  lambda: number
): RidgeModel {
  const train = points.filter((p) => p.split === "train");
  const val = points.filter((p) => p.split === "val");
  const source = train.length > 0 ? train : points;
  const m = degree + 1;

  if (source.length === 0) {
    return {
      degree,
      lambda,
      weights: Array(m).fill(0),
      trainMse: 0,
      valMse: 0,
      r2Train: 0,
      predict: () => 0,
    };
  }

  // Normal equations: (X^T X + lambda * I') w = X^T y (do not penalize intercept w0)
  const A: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const b: number[] = Array(m).fill(0);

  for (const p of source) {
    const phi: number[] = [1];
    for (let d = 1; d < m; d++) phi.push(phi[d - 1] * p.x);
    for (let i = 0; i < m; i++) {
      b[i] += phi[i] * p.y;
      for (let j = 0; j < m; j++) {
        A[i][j] += phi[i] * phi[j];
      }
    }
  }

  for (let i = 0; i < m; i++) {
    // Tiny diagonal jitter keeps unregularized high-degree Vandermonde matrices solvable
    A[i][i] += i === 0 ? 1e-8 : lambda * source.length + 1e-8;
  }

  const weights = solveLinearSystem(A, b);

  const predict = (x: number) => {
    let sum = 0;
    let xp = 1;
    for (let i = 0; i < weights.length; i++) {
      sum += weights[i] * xp;
      xp *= x;
    }
    return sum;
  };

  const trainMse =
    source.reduce((s, p) => s + (predict(p.x) - p.y) ** 2, 0) / source.length;
  const valMse =
    val.length > 0
      ? val.reduce((s, p) => s + (predict(p.x) - p.y) ** 2, 0) / val.length
      : trainMse;

  const meanY = source.reduce((s, p) => s + p.y, 0) / source.length;
  const ssTot = source.reduce((s, p) => s + (p.y - meanY) ** 2, 0);
  const ssRes = source.reduce((s, p) => s + (p.y - predict(p.x)) ** 2, 0);
  const r2Train = ssTot > 1e-8 ? Math.max(-9.99, 1 - ssRes / ssTot) : 1;

  return {
    degree,
    lambda,
    weights,
    trainMse,
    valMse,
    r2Train,
    predict,
  };
}

// ============================================================================
// 1. REGRESIÓN LINEAL SIMPLE (1D) Y MÚLTIPLE (2D -> PLANO 3D)
// ============================================================================

export interface Linear1DEval {
  mse: number;
  rmse: number;
  r2: number;
  gradSlope: number;
  gradIntercept: number;
}

export interface Linear1DModel {
  slope: number;
  intercept: number;
  trainMse: number;
  valMse: number;
  r2Train: number;
  predict: (x: number) => number;
}

export function evaluateLinear1D(
  points: RegPoint[],
  slope: number,
  intercept: number
): Linear1DEval {
  if (points.length === 0) {
    return { mse: 0, rmse: 0, r2: 0, gradSlope: 0, gradIntercept: 0 };
  }
  const n = points.length;
  let sumSq = 0;
  let gradM = 0;
  let gradB = 0;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let ssTot = 0;

  for (const p of points) {
    const err = slope * p.x + intercept - p.y;
    sumSq += err * err;
    gradM += 2 * err * p.x;
    gradB += 2 * err;
    ssTot += (p.y - meanY) ** 2;
  }

  const mse = sumSq / n;
  const r2 = ssTot > 1e-8 ? Math.max(-9.99, 1 - sumSq / ssTot) : 1;
  return {
    mse,
    rmse: Math.sqrt(mse),
    r2,
    gradSlope: gradM / n,
    gradIntercept: gradB / n,
  };
}

export function fitLinear1D(points: RegPoint[]): Linear1DModel {
  const train = points.filter((p) => p.split === "train");
  const val = points.filter((p) => p.split === "val");
  const source = train.length > 0 ? train : points;

  if (source.length < 2) {
    return {
      slope: 0,
      intercept: source[0]?.y ?? 0,
      trainMse: 0,
      valMse: 0,
      r2Train: 0,
      predict: () => source[0]?.y ?? 0,
    };
  }

  const n = source.length;
  const meanX = source.reduce((s, p) => s + p.x, 0) / n;
  const meanY = source.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of source) {
    const dx = p.x - meanX;
    num += dx * (p.y - meanY);
    den += dx * dx;
  }
  const slope = den > 1e-8 ? num / den : 0;
  const intercept = meanY - slope * meanX;
  const predict = (x: number) => slope * x + intercept;

  const evalTrain = evaluateLinear1D(source, slope, intercept);
  const valMse =
    val.length > 0
      ? val.reduce((s, p) => s + (predict(p.x) - p.y) ** 2, 0) / val.length
      : evalTrain.mse;

  return {
    slope,
    intercept,
    trainMse: evalTrain.mse,
    valMse,
    r2Train: evalTrain.r2,
    predict,
  };
}

export interface Point3D {
  x1: number;
  x2: number;
  y: number;
}

export type MultipleLinearPreset = "plano" | "inclinado" | "ruido";

export function generateMultipleLinearData(
  preset: MultipleLinearPreset,
  seed = 23
): Point3D[] {
  const rng = createRng(seed);
  const w0 = preset === "inclinado" ? 0.1 : -0.05;
  const w1 = preset === "inclinado" ? 0.72 : 0.48;
  const w2 = preset === "inclinado" ? -0.56 : 0.34;
  const noise = preset === "ruido" ? 0.24 : preset === "inclinado" ? 0.1 : 0.07;

  const pts: Point3D[] = [];
  for (let i = 0; i < 28; i++) {
    const x1 = -0.9 + 1.8 * rng();
    const x2 = -0.9 + 1.8 * rng();
    const y = Math.max(-1.25, Math.min(1.25, w0 + w1 * x1 + w2 * x2 + randNormal(rng) * noise));
    pts.push({ x1, x2, y });
  }
  return pts;
}

export interface MultipleLinear2DModel {
  w0: number;
  w1: number;
  w2: number;
  mse: number;
  r2: number;
  predict: (x1: number, x2: number) => number;
}

export function fitMultipleLinear2D(points: Point3D[]): MultipleLinear2DModel {
  if (points.length < 3) {
    return { w0: 0, w1: 0, w2: 0, mse: 0, r2: 0, predict: () => 0 };
  }
  const A = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const b = [0, 0, 0];

  for (const p of points) {
    const phi = [1, p.x1, p.x2];
    for (let i = 0; i < 3; i++) {
      b[i] += phi[i] * p.y;
      for (let j = 0; j < 3; j++) {
        A[i][j] += phi[i] * phi[j];
      }
    }
  }
  for (let i = 0; i < 3; i++) A[i][i] += 1e-8;
  const [w0, w1, w2] = solveLinearSystem(A, b);
  const predict = (x1: number, x2: number) => w0 + w1 * x1 + w2 * x2;

  const meanY = points.reduce((s, p) => s + p.y, 0) / points.length;
  const ssTot = points.reduce((s, p) => s + (p.y - meanY) ** 2, 0);
  const ssRes = points.reduce((s, p) => s + (p.y - predict(p.x1, p.x2)) ** 2, 0);

  return {
    w0,
    w1,
    w2,
    mse: ssRes / points.length,
    r2: ssTot > 1e-8 ? Math.max(-9.99, 1 - ssRes / ssTot) : 1,
    predict,
  };
}

// ============================================================================
// 2. REGULARIZACIÓN: RIDGE (L2), LASSO (L1) Y ELASTICNET
// ============================================================================

export type RegPresetId = "sparse" | "colineal" | "ruidoso";
export type FeatureRole = "informativa" | "correlacionada" | "ruido";

export interface FeatureDatasetMulti {
  featureNames: string[];
  featureRoles: FeatureRole[];
  trueWeights: number[];
  XTrain: number[][];
  yTrain: number[];
  XVal: number[][];
  yVal: number[];
}

function standardizeColumns(X: number[][]): number[][] {
  const n = X.length;
  const d = X[0]?.length ?? 0;
  if (n === 0 || d === 0) return X;
  const means = Array(d).fill(0);
  const stds = Array(d).fill(1);
  for (let j = 0; j < d; j++) {
    let s = 0;
    for (let i = 0; i < n; i++) s += X[i][j];
    means[j] = s / n;
    let v = 0;
    for (let i = 0; i < n; i++) v += (X[i][j] - means[j]) ** 2;
    stds[j] = Math.sqrt(v / n) || 1;
  }
  return X.map((row) => row.map((val, j) => (val - means[j]) / stds[j]));
}

export function generateRegularizationDataset(
  preset: RegPresetId,
  seed = 31
): FeatureDatasetMulti {
  const rng = createRng(seed);
  const nTrain = 38;
  const nVal = 26;
  const total = nTrain + nVal;

  let featureNames = ["Tamaño", "Ubicación", "Antigüedad", "Color puerta", "Día venta", "Ruido extra"];
  let featureRoles: FeatureRole[] = [
    "informativa",
    "informativa",
    "informativa",
    "ruido",
    "ruido",
    "ruido",
  ];
  let trueWeights = [1.05, -0.75, 0.45, 0, 0, 0];
  let noise = 0.28;

  if (preset === "colineal") {
    featureNames = ["Área (m²)", "Pies²", "Habitaciones", "Baños", "Código", "Azar"];
    featureRoles = [
      "correlacionada",
      "correlacionada",
      "informativa",
      "correlacionada",
      "ruido",
      "ruido",
    ];
    trueWeights = [0.65, 0.55, 0.42, 0.35, 0, 0];
    noise = 0.3;
  } else if (preset === "ruidoso") {
    featureNames = ["Señal A", "Señal B", "Correl. C", "Ruido D", "Ruido E", "Ruido F"];
    featureRoles = [
      "informativa",
      "informativa",
      "correlacionada",
      "ruido",
      "ruido",
      "ruido",
    ];
    trueWeights = [0.82, -0.58, 0.32, 0, 0, 0];
    noise = 0.62;
  }

  const rawX: number[][] = [];
  const yAll: number[] = [];
  for (let i = 0; i < total; i++) {
    const x0 = randNormal(rng);
    const x1 = preset === "colineal" ? 0.94 * x0 + 0.34 * randNormal(rng) : randNormal(rng);
    const x2 = randNormal(rng);
    const x3 = preset === "colineal" ? 0.88 * x2 + 0.47 * randNormal(rng) : preset === "ruidoso" ? randNormal(rng) : randNormal(rng);
    const x4 = randNormal(rng);
    const x5 = randNormal(rng);
    const row = [x0, x1, x2, x3, x4, x5];
    rawX.push(row);
    const y =
      row.reduce((s, val, j) => s + val * trueWeights[j], 0) + randNormal(rng) * noise;
    yAll.push(y);
  }

  const XStd = standardizeColumns(rawX);
  return {
    featureNames,
    featureRoles,
    trueWeights,
    XTrain: XStd.slice(0, nTrain),
    yTrain: yAll.slice(0, nTrain),
    XVal: XStd.slice(nTrain),
    yVal: yAll.slice(nTrain),
  };
}

function softThreshold(val: number, thresh: number): number {
  if (val > thresh) return val - thresh;
  if (val < -thresh) return val + thresh;
  return 0;
}

export interface ElasticNetModel {
  weights: number[];
  intercept: number;
  trainMse: number;
  valMse: number;
  activeCount: number;
  l1Norm: number;
  l2Norm: number;
}

export function fitElasticNet(
  XTrain: number[][],
  yTrain: number[],
  XVal: number[][],
  yVal: number[],
  lambda: number,
  l1Ratio: number
): ElasticNetModel {
  const n = XTrain.length;
  const d = XTrain[0]?.length ?? 0;
  if (n === 0 || d === 0) {
    return {
      weights: [],
      intercept: 0,
      trainMse: 0,
      valMse: 0,
      activeCount: 0,
      l1Norm: 0,
      l2Norm: 0,
    };
  }

  const intercept = yTrain.reduce((s, v) => s + v, 0) / n;
  const yCentered = yTrain.map((v) => v - intercept);
  const weights = Array(d).fill(0);
  const alpha = Math.max(0, Math.min(1, l1Ratio));
  const l1Pen = lambda * alpha;
  const l2Pen = lambda * (1 - alpha);

  const colSqSum = Array(d).fill(0);
  for (let j = 0; j < d; j++) {
    let s = 0;
    for (let i = 0; i < n; i++) s += XTrain[i][j] ** 2;
    colSqSum[j] = s / n;
  }

  const preds = Array(n).fill(0);
  for (let iter = 0; iter < 120; iter++) {
    for (let j = 0; j < d; j++) {
      const oldW = weights[j];
      let rho = 0;
      for (let i = 0; i < n; i++) {
        const resWithoutJ = yCentered[i] - (preds[i] - oldW * XTrain[i][j]);
        rho += XTrain[i][j] * resWithoutJ;
      }
      rho /= n;
      const denom = colSqSum[j] + l2Pen + 1e-9;
      const newW = softThreshold(rho, l1Pen) / denom;
      weights[j] = Math.abs(newW) < 1e-4 ? 0 : newW;
      const delta = weights[j] - oldW;
      if (delta !== 0) {
        for (let i = 0; i < n; i++) preds[i] += delta * XTrain[i][j];
      }
    }
  }

  const mseFor = (X: number[][], y: number[]) => {
    if (X.length === 0) return 0;
    let s = 0;
    for (let i = 0; i < X.length; i++) {
      const pred = intercept + X[i].reduce((acc, val, j) => acc + val * weights[j], 0);
      s += (pred - y[i]) ** 2;
    }
    return s / X.length;
  };

  const l1Norm = weights.reduce((s, w) => s + Math.abs(w), 0);
  const l2Norm = Math.sqrt(weights.reduce((s, w) => s + w * w, 0));
  const activeCount = weights.filter((w) => Math.abs(w) > 1e-3).length;

  return {
    weights,
    intercept,
    trainMse: mseFor(XTrain, yTrain),
    valMse: mseFor(XVal, yVal),
    activeCount,
    l1Norm,
    l2Norm,
  };
}

export interface RegularizationPath {
  lambdas: number[];
  weightsByFeature: number[][];
  trainMseSeries: number[];
  valMseSeries: number[];
  activeCountSeries: number[];
}

export function computeRegularizationPath(
  dataset: FeatureDatasetMulti,
  lambdas: number[],
  l1Ratio: number
): RegularizationPath {
  const d = dataset.featureNames.length;
  const weightsByFeature: number[][] = Array.from({ length: d }, () => []);
  const trainMseSeries: number[] = [];
  const valMseSeries: number[] = [];
  const activeCountSeries: number[] = [];

  for (const lam of lambdas) {
    const model = fitElasticNet(
      dataset.XTrain,
      dataset.yTrain,
      dataset.XVal,
      dataset.yVal,
      lam,
      l1Ratio
    );
    for (let j = 0; j < d; j++) weightsByFeature[j].push(model.weights[j]);
    trainMseSeries.push(model.trainMse);
    valMseSeries.push(model.valMse);
    activeCountSeries.push(model.activeCount);
  }

  return { lambdas, weightsByFeature, trainMseSeries, valMseSeries, activeCountSeries };
}

// ============================================================================
// 3. ÁRBOLES DE REGRESIÓN 1D (CART)
// ============================================================================

export interface RegTreeNode {
  id: number;
  depth: number;
  samples: number;
  mean: number;
  mse: number;
  threshold?: number;
  varianceReduction?: number;
  left?: RegTreeNode;
  right?: RegTreeNode;
}

export interface RegTreeSegment {
  xStart: number;
  xEnd: number;
  value: number;
  samples: number;
  depth: number;
}

export interface RegTreeModel {
  root: RegTreeNode;
  leafCount: number;
  trainMse: number;
  valMse: number;
  segments: RegTreeSegment[];
  predict: (x: number) => number;
}

function subsetMeanAndMse(pts: RegPoint[]): { mean: number; mse: number } {
  if (pts.length === 0) return { mean: 0, mse: 0 };
  const mean = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  const mse = pts.reduce((s, p) => s + (p.y - mean) ** 2, 0) / pts.length;
  return { mean, mse };
}

export function fitRegressionTree1D(
  points: RegPoint[],
  maxDepth: number,
  minSamplesLeaf: number
): RegTreeModel {
  const train = points.filter((p) => p.split === "train");
  const val = points.filter((p) => p.split === "val");
  const source = train.length > 0 ? train : points;

  let nextId = 0;
  let leafCount = 0;
  const segments: RegTreeSegment[] = [];

  function build(
    subset: RegPoint[],
    depth: number,
    xMin: number,
    xMax: number
  ): RegTreeNode {
    const { mean, mse } = subsetMeanAndMse(subset);
    const node: RegTreeNode = {
      id: nextId++,
      depth,
      samples: subset.length,
      mean,
      mse,
    };

    if (depth >= maxDepth || subset.length < minSamplesLeaf * 2 || mse < 1e-6) {
      leafCount++;
      segments.push({ xStart: xMin, xEnd: xMax, value: mean, samples: subset.length, depth });
      return node;
    }

    const sorted = [...subset].sort((a, b) => a.x - b.x);
    let bestThreshold: number | undefined;
    let bestReduction = 0;
    let bestLeft: RegPoint[] = [];
    let bestRight: RegPoint[] = [];

    for (let i = minSamplesLeaf - 1; i < sorted.length - minSamplesLeaf; i++) {
      if (Math.abs(sorted[i + 1].x - sorted[i].x) < 1e-6) continue;
      const threshold = 0.5 * (sorted[i].x + sorted[i + 1].x);
      const left = sorted.slice(0, i + 1);
      const right = sorted.slice(i + 1);
      const leftStats = subsetMeanAndMse(left);
      const rightStats = subsetMeanAndMse(right);
      const weightedMse =
        (left.length / sorted.length) * leftStats.mse +
        (right.length / sorted.length) * rightStats.mse;
      const reduction = mse - weightedMse;
      if (reduction > bestReduction) {
        bestReduction = reduction;
        bestThreshold = threshold;
        bestLeft = left;
        bestRight = right;
      }
    }

    if (bestThreshold === undefined || bestReduction <= 1e-6) {
      leafCount++;
      segments.push({ xStart: xMin, xEnd: xMax, value: mean, samples: subset.length, depth });
      return node;
    }

    node.threshold = bestThreshold;
    node.varianceReduction = bestReduction;
    node.left = build(bestLeft, depth + 1, xMin, bestThreshold);
    node.right = build(bestRight, depth + 1, bestThreshold, xMax);
    return node;
  }

  const root = build(source, 0, -1.03, 1.03);
  segments.sort((a, b) => a.xStart - b.xStart);

  const predict = (x: number) => {
    let curr = root;
    while (curr.left && curr.right && curr.threshold !== undefined) {
      curr = x <= curr.threshold ? curr.left : curr.right;
    }
    return curr.mean;
  };

  const trainMse =
    source.length > 0
      ? source.reduce((s, p) => s + (predict(p.x) - p.y) ** 2, 0) / source.length
      : 0;
  const valMse =
    val.length > 0
      ? val.reduce((s, p) => s + (predict(p.x) - p.y) ** 2, 0) / val.length
      : trainMse;

  return { root, leafCount, trainMse, valMse, segments, predict };
}

// ============================================================================
// 4. SVR — SUPPORT VECTOR REGRESSION 1D
// ============================================================================

export type SvrKernel = "linear" | "rbf";

export interface SvrOptions {
  C: number;
  epsilon: number;
  kernel: SvrKernel;
  gamma: number;
}

export interface SvrModel {
  supportIndices: number[];
  insideTubeCount: number;
  trainMse: number;
  valMse: number;
  epsLoss: number;
  trainPoints: RegPoint[];
  predict: (x: number) => number;
}

function svrKernelVal(a: number, b: number, kernel: SvrKernel, gamma: number): number {
  if (kernel === "linear") return a * b + 0.1;
  const d = a - b;
  return Math.exp(-gamma * d * d);
}

export function fitSvr1D(points: RegPoint[], options: SvrOptions): SvrModel {
  const train = points.filter((p) => p.split === "train");
  const val = points.filter((p) => p.split === "val");
  const source = train.length > 0 ? train : points;
  const n = source.length;

  if (n === 0) {
    return {
      supportIndices: [],
      insideTubeCount: 0,
      trainMse: 0,
      valMse: 0,
      epsLoss: 0,
      trainPoints: [],
      predict: () => 0,
    };
  }

  const { C, epsilon, kernel, gamma } = options;
  const K: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => svrKernelVal(source[i].x, source[j].x, kernel, gamma))
  );

  const beta = Array(n).fill(0);
  let bias = source.reduce((s, p) => s + p.y, 0) / n;
  const preds = Array(n).fill(bias);

  for (let epoch = 0; epoch < 220; epoch++) {
    for (let i = 0; i < n; i++) {
      const oldB = beta[i];
      const fWithoutI = preds[i] - oldB * K[i][i];
      const r = source[i].y - fWithoutI;
      const denom = K[i][i] + 1e-4;
      const rawNew = softThreshold(r, epsilon) / denom;
      const newB = Math.max(-C, Math.min(C, rawNew));
      const delta = newB - oldB;
      if (Math.abs(delta) > 1e-9) {
        beta[i] = newB;
        for (let k = 0; k < n; k++) preds[k] += delta * K[k][i];
      }
    }

    // Center bias using free support vectors (0 < |beta_i| < C)
    const biasCandidates: number[] = [];
    for (let i = 0; i < n; i++) {
      const f0 = preds[i] - bias;
      if (Math.abs(beta[i]) > 1e-4 && Math.abs(beta[i]) < C - 1e-4) {
        biasCandidates.push(source[i].y - f0 - (beta[i] > 0 ? epsilon : -epsilon));
      }
    }
    const newBias =
      biasCandidates.length > 0
        ? biasCandidates.reduce((s, v) => s + v, 0) / biasCandidates.length
        : source.reduce((s, p, i) => s + (p.y - (preds[i] - bias)), 0) / n;

    const shift = newBias - bias;
    if (Math.abs(shift) > 1e-9) {
      bias = newBias;
      for (let k = 0; k < n; k++) preds[k] += shift;
    }
  }

  const predict = (x: number) => {
    let sum = bias;
    for (let i = 0; i < n; i++) {
      if (beta[i] !== 0) sum += beta[i] * svrKernelVal(source[i].x, x, kernel, gamma);
    }
    return sum;
  };

  const supportIndices: number[] = [];
  let insideTubeCount = 0;
  let epsLossSum = 0;
  let trainSqSum = 0;

  for (let i = 0; i < n; i++) {
    const absErr = Math.abs(predict(source[i].x) - source[i].y);
    trainSqSum += absErr * absErr;
    epsLossSum += Math.max(0, absErr - epsilon);
    if (absErr < epsilon - 0.008) insideTubeCount++;
    if (Math.abs(beta[i]) > 1e-3 || absErr >= epsilon - 0.008) {
      supportIndices.push(i);
    }
  }

  const trainMse = trainSqSum / n;
  const valMse =
    val.length > 0
      ? val.reduce((s, p) => s + (predict(p.x) - p.y) ** 2, 0) / val.length
      : trainMse;

  return {
    supportIndices,
    insideTubeCount,
    trainMse,
    valMse,
    epsLoss: epsLossSum / n,
    trainPoints: source,
    predict,
  };
}
