import { fitRidgePolynomial, type RegPoint } from "./regression";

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

// ============================================================================
// 1. ESPACIO DE CARACTERÍSTICAS (Feature Space & Scaling)
// ============================================================================

export type FeatureDatasetId = "clientes" | "viviendas" | "sensores";
export type ScalingMethod = "raw" | "minmax" | "zscore";
export type FeatureMetric = "euclidean" | "manhattan";

export interface FeaturePoint {
  id: number;
  label: 0 | 1;
  x: number;
  y: number;
  name: string;
}

export interface FeatureAxisMeta {
  label: string;
  unit: string;
  shortLabel: string;
  decimals: number;
}

export interface FeatureDatasetDef {
  id: FeatureDatasetId;
  label: string;
  description: string;
  classALabel: string;
  classBLabel: string;
  xMeta: FeatureAxisMeta;
  yMeta: FeatureAxisMeta;
  points: FeaturePoint[];
  defaultTargetId: number;
}

export const FEATURE_DATASETS: FeatureDatasetDef[] = [
  {
    id: "clientes",
    label: "Clientes",
    description:
      "El ingreso anual en dólares es miles de veces mayor que la edad en años.",
    classALabel: "Estándar",
    classBLabel: "VIP",
    xMeta: { label: "Ingreso anual", unit: "USD", shortLabel: "Ingreso", decimals: 0 },
    yMeta: { label: "Edad", unit: "años", shortLabel: "Edad", decimals: 0 },
    defaultTargetId: 5,
    points: [
      { id: 0, label: 0, x: 24000, y: 23, name: "C-01" },
      { id: 1, label: 0, x: 28500, y: 27, name: "C-02" },
      { id: 2, label: 0, x: 31000, y: 22, name: "C-03" },
      { id: 3, label: 0, x: 46000, y: 25, name: "C-04" },
      { id: 4, label: 0, x: 47200, y: 29, name: "C-05" },
      { id: 5, label: 0, x: 48000, y: 58, name: "Consulta" },
      { id: 6, label: 0, x: 49100, y: 24, name: "C-07" },
      { id: 7, label: 1, x: 52500, y: 56, name: "C-08" },
      { id: 8, label: 1, x: 54800, y: 61, name: "C-09" },
      { id: 9, label: 1, x: 64000, y: 54, name: "C-10" },
      { id: 10, label: 1, x: 82000, y: 46, name: "C-11" },
      { id: 11, label: 1, x: 96000, y: 52, name: "C-12" },
      { id: 12, label: 1, x: 118000, y: 63, name: "C-13" },
      { id: 13, label: 0, x: 36500, y: 34, name: "C-14" },
      { id: 14, label: 1, x: 74000, y: 49, name: "C-15" },
      { id: 15, label: 1, x: 105000, y: 41, name: "C-16" },
    ],
  },
  {
    id: "viviendas",
    label: "Viviendas",
    description:
      "La superficie en m² domina sobre el número de habitaciones (1 a 6).",
    classALabel: "Económica",
    classBLabel: "Premium",
    xMeta: { label: "Superficie", unit: "m²", shortLabel: "Área", decimals: 0 },
    yMeta: { label: "Habitaciones", unit: "hab.", shortLabel: "Hab.", decimals: 0 },
    defaultTargetId: 6,
    points: [
      { id: 0, label: 0, x: 42, y: 1, name: "V-01" },
      { id: 1, label: 0, x: 54, y: 2, name: "V-02" },
      { id: 2, label: 0, x: 68, y: 2, name: "V-03" },
      { id: 3, label: 0, x: 96, y: 2, name: "V-04" },
      { id: 4, label: 0, x: 98, y: 1, name: "V-05" },
      { id: 5, label: 0, x: 99, y: 2, name: "V-06" },
      { id: 6, label: 1, x: 100, y: 5, name: "Consulta" },
      { id: 7, label: 1, x: 108, y: 5, name: "V-08" },
      { id: 8, label: 1, x: 115, y: 4, name: "V-09" },
      { id: 9, label: 1, x: 142, y: 5, name: "V-10" },
      { id: 10, label: 1, x: 168, y: 6, name: "V-11" },
      { id: 11, label: 1, x: 195, y: 5, name: "V-12" },
      { id: 12, label: 0, x: 76, y: 2, name: "V-13" },
      { id: 13, label: 0, x: 84, y: 3, name: "V-14" },
      { id: 14, label: 1, x: 128, y: 4, name: "V-15" },
      { id: 15, label: 1, x: 215, y: 6, name: "V-16" },
    ],
  },
  {
    id: "sensores",
    label: "Sensores",
    description:
      "La presión atmosférica (Pa) comprime la variación térmica (°C) al medir distancias.",
    classALabel: "Normal",
    classBLabel: "Alerta",
    xMeta: { label: "Presión", unit: "Pa", shortLabel: "Presión", decimals: 0 },
    yMeta: { label: "Temperatura", unit: "°C", shortLabel: "Temp.", decimals: 1 },
    defaultTargetId: 5,
    points: [
      { id: 0, label: 0, x: 96800, y: 18.2, name: "S-01" },
      { id: 1, label: 0, x: 97400, y: 20.4, name: "S-02" },
      { id: 2, label: 0, x: 98500, y: 19.6, name: "S-03" },
      { id: 3, label: 0, x: 99800, y: 21.0, name: "S-04" },
      { id: 4, label: 0, x: 100050, y: 19.5, name: "S-05" },
      { id: 5, label: 1, x: 100100, y: 41.2, name: "Consulta" },
      { id: 6, label: 1, x: 100450, y: 39.8, name: "S-07" },
      { id: 7, label: 1, x: 101200, y: 42.5, name: "S-08" },
      { id: 8, label: 1, x: 102400, y: 38.4, name: "S-09" },
      { id: 9, label: 1, x: 103600, y: 43.1, name: "S-10" },
      { id: 10, label: 0, x: 99100, y: 22.8, name: "S-11" },
      { id: 11, label: 0, x: 100900, y: 23.4, name: "S-12" },
      { id: 12, label: 1, x: 101800, y: 37.9, name: "S-13" },
      { id: 13, label: 0, x: 97900, y: 21.7, name: "S-14" },
      { id: 14, label: 1, x: 104400, y: 40.6, name: "S-15" },
    ],
  },
];

export interface AxisStats {
  min: number;
  max: number;
  mean: number;
  std: number;
  span: number;
}

export interface ScaledFeatureResult {
  points: FeaturePoint[];
  statsX: AxisStats;
  statsY: AxisStats;
  rawStatsX: AxisStats;
  rawStatsY: AxisStats;
  spanRatio: number;
}

function calcAxisStats(values: number[]): AxisStats {
  if (values.length === 0) {
    return { min: 0, max: 1, mean: 0, std: 1, span: 1 };
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance =
    values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
  const std = Math.sqrt(variance) || 1;
  const span = max - min || 1;
  return { min, max, mean, std, span };
}

export function scaleFeaturePoints(
  points: FeaturePoint[],
  method: ScalingMethod
): ScaledFeatureResult {
  const rawStatsX = calcAxisStats(points.map((p) => p.x));
  const rawStatsY = calcAxisStats(points.map((p) => p.y));

  const transformed = points.map((p) => {
    if (method === "raw") return { ...p };
    if (method === "minmax") {
      return {
        ...p,
        x: (p.x - rawStatsX.min) / rawStatsX.span,
        y: (p.y - rawStatsY.min) / rawStatsY.span,
      };
    }
    return {
      ...p,
      x: (p.x - rawStatsX.mean) / rawStatsX.std,
      y: (p.y - rawStatsY.mean) / rawStatsY.std,
    };
  });

  const statsX = calcAxisStats(transformed.map((p) => p.x));
  const statsY = calcAxisStats(transformed.map((p) => p.y));
  const spanRatio = Math.max(
    statsX.span / Math.max(1e-8, statsY.span),
    statsY.span / Math.max(1e-8, statsX.span)
  );

  return {
    points: transformed,
    statsX,
    statsY,
    rawStatsX,
    rawStatsY,
    spanRatio,
  };
}

export interface NeighborDistance {
  point: FeaturePoint;
  distance: number;
  dxShare: number;
  dyShare: number;
}

export function computePointDistances(
  points: FeaturePoint[],
  targetId: number,
  metric: FeatureMetric
): NeighborDistance[] {
  const target = points.find((p) => p.id === targetId);
  if (!target) return [];

  return points
    .filter((p) => p.id !== targetId)
    .map((point) => {
      const dx = Math.abs(point.x - target.x);
      const dy = Math.abs(point.y - target.y);
      if (metric === "manhattan") {
        const total = dx + dy;
        return {
          point,
          distance: total,
          dxShare: total > 1e-12 ? dx / total : 0.5,
          dyShare: total > 1e-12 ? dy / total : 0.5,
        };
      }
      const total = Math.hypot(dx, dy);
      const sqSum = dx * dx + dy * dy;
      return {
        point,
        distance: total,
        dxShare: sqSum > 1e-12 ? (dx * dx) / sqSum : 0.5,
        dyShare: sqSum > 1e-12 ? (dy * dy) / sqSum : 0.5,
      };
    })
    .sort((a, b) => a.distance - b.distance);
}

// ============================================================================
// 2. FUNCIONES DE PÉRDIDA (MSE, MAE, Huber, Cross-Entropy)
// ============================================================================

export type LossDatasetId = "outlier" | "lineal" | "ruido";

export interface LossPoint {
  x: number;
  y: number;
  isOutlier?: boolean;
}

export interface LossDatasetDef {
  id: LossDatasetId;
  label: string;
  description: string;
  points: LossPoint[];
}

export const LOSS_DATASETS: LossDatasetDef[] = [
  {
    id: "outlier",
    label: "Con outlier",
    description: "Un solo punto extremo pone a prueba MSE frente a MAE y Huber.",
    points: [
      { x: -0.82, y: -0.58 },
      { x: -0.62, y: -0.44 },
      { x: -0.42, y: -0.25 },
      { x: -0.22, y: -0.14 },
      { x: 0.0, y: 0.03 },
      { x: 0.2, y: 0.16 },
      { x: 0.4, y: 0.28 },
      { x: 0.62, y: 0.42 },
      { x: 0.84, y: 0.62 },
      { x: 0.72, y: -0.68, isOutlier: true },
    ],
  },
  {
    id: "lineal",
    label: "Lineal limpio",
    description: "Cuando no hay valores extremos, MSE y MAE coinciden casi igual.",
    points: [
      { x: -0.85, y: -0.6 },
      { x: -0.64, y: -0.45 },
      { x: -0.45, y: -0.29 },
      { x: -0.24, y: -0.16 },
      { x: -0.02, y: 0.02 },
      { x: 0.18, y: 0.15 },
      { x: 0.38, y: 0.31 },
      { x: 0.58, y: 0.43 },
      { x: 0.78, y: 0.57 },
      { x: 0.9, y: 0.66 },
    ],
  },
  {
    id: "ruido",
    label: "Ruido moderado",
    description: "Dispersión simétrica alrededor de una tendencia creciente.",
    points: [
      { x: -0.84, y: -0.72 },
      { x: -0.66, y: -0.34 },
      { x: -0.48, y: -0.48 },
      { x: -0.26, y: -0.02 },
      { x: -0.06, y: -0.2 },
      { x: 0.14, y: 0.25 },
      { x: 0.34, y: 0.11 },
      { x: 0.52, y: 0.49 },
      { x: 0.7, y: 0.33 },
      { x: 0.88, y: 0.72 },
    ],
  },
];

export function huberLossSingle(error: number, delta: number): number {
  const abs = Math.abs(error);
  if (abs <= delta) return 0.5 * error * error;
  return delta * (abs - 0.5 * delta);
}

export function huberGradSingle(error: number, delta: number): number {
  if (Math.abs(error) <= delta) return error;
  return delta * Math.sign(error);
}

export interface RegressionLossEval {
  mse: number;
  mae: number;
  huber: number;
  residuals: number[];
  gradMseSlope: number;
  gradMaeSlope: number;
}

export function evaluateRegressionLosses(
  points: LossPoint[],
  slope: number,
  intercept: number,
  huberDelta: number
): RegressionLossEval {
  if (points.length === 0) {
    return { mse: 0, mae: 0, huber: 0, residuals: [], gradMseSlope: 0, gradMaeSlope: 0 };
  }
  let sumSq = 0;
  let sumAbs = 0;
  let sumHuber = 0;
  let gradMse = 0;
  let gradMae = 0;
  const residuals: number[] = [];

  for (const p of points) {
    const err = slope * p.x + intercept - p.y;
    residuals.push(err);
    sumSq += err * err;
    sumAbs += Math.abs(err);
    sumHuber += huberLossSingle(err, huberDelta);
    gradMse += 2 * err * p.x;
    gradMae += Math.sign(err) * p.x;
  }

  const n = points.length;
  return {
    mse: sumSq / n,
    mae: sumAbs / n,
    huber: sumHuber / n,
    residuals,
    gradMseSlope: gradMse / n,
    gradMaeSlope: gradMae / n,
  };
}

export interface LinearFit {
  slope: number;
  intercept: number;
}

export function fitOptimalMseLine(points: LossPoint[]): LinearFit {
  if (points.length < 2) return { slope: 0, intercept: 0 };
  const n = points.length;
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    num += dx * (p.y - meanY);
    den += dx * dx;
  }
  const slope = den > 1e-8 ? num / den : 0;
  return { slope, intercept: meanY - slope * meanX };
}

export function fitOptimalMaeLine(points: LossPoint[]): LinearFit {
  if (points.length < 2) return { slope: 0, intercept: 0 };
  let { slope, intercept } = fitOptimalMseLine(points);
  // Deterministic subgradient descent with decaying step for L1 optimum
  const n = points.length;
  for (let iter = 0; iter < 500; iter++) {
    const lr = 0.08 / Math.sqrt(iter + 1);
    let gSlope = 0;
    let gInt = 0;
    for (const p of points) {
      const err = slope * p.x + intercept - p.y;
      const s = err > 1e-5 ? 1 : err < -1e-5 ? -1 : 0;
      gSlope += s * p.x;
      gInt += s;
    }
    slope -= (lr * gSlope) / n;
    intercept -= (lr * gInt) / n;
  }
  return { slope, intercept };
}

export function lossErrorCurve(errorValues: number[], huberDelta: number) {
  return errorValues.map((e) => ({
    e,
    mse: e * e,
    mae: Math.abs(e),
    huber: huberLossSingle(e, huberDelta),
    dMse: 2 * e,
    dMae: Math.abs(e) < 1e-6 ? 0 : Math.sign(e),
    dHuber: huberGradSingle(e, huberDelta),
  }));
}

export function binaryCrossEntropy(yTrue: 0 | 1, prob: number): number {
  const p = Math.max(1e-4, Math.min(1 - 1e-4, prob));
  return yTrue === 1 ? -Math.log(p) : -Math.log(1 - p);
}

export function bceGradient(yTrue: 0 | 1, prob: number): number {
  const p = Math.max(1e-4, Math.min(1 - 1e-4, prob));
  return yTrue === 1 ? -1 / p : 1 / (1 - p);
}

// ============================================================================
// 3. BIAS VS. VARIANCE (Descomposición del Error)
// ============================================================================

export type TrueFunctionId = "seno" | "cuadratica" | "escalon";

export interface TrueFunctionDef {
  id: TrueFunctionId;
  label: string;
  description: string;
  fn: (x: number) => number;
}

export const TRUE_FUNCTIONS: TrueFunctionDef[] = [
  {
    id: "seno",
    label: "Onda seno",
    description: "Curva suave con una cresta y un valle; exige grado ≥ 3.",
    fn: (x) => 0.78 * Math.sin(Math.PI * x),
  },
  {
    id: "cuadratica",
    label: "Cuadrática",
    description: "Parábola simple; el grado 2 es el punto dulce exacto.",
    fn: (x) => 0.9 * x * x - 0.35,
  },
  {
    id: "escalon",
    label: "Escalón suave",
    description: "Transición sigmoide en el centro difícil para grados bajos.",
    fn: (x) => Math.tanh(4.5 * x) * 0.72,
  },
];

export interface BiasVarianceParams {
  fnId: TrueFunctionId;
  degree: number;
  sampleSize: number;
  noise: number;
  numModels?: number;
  seed?: number;
}

export interface BiasVarianceResult {
  xs: number[];
  trueYs: number[];
  modelCurves: number[][];
  meanCurve: number[];
  biasSq: number;
  variance: number;
  irreducibleNoise: number;
  totalError: number;
  trainMse: number;
  sampleTrainPoints: RegPoint[];
}

function getTrueFn(id: TrueFunctionId): (x: number) => number {
  return TRUE_FUNCTIONS.find((f) => f.id === id)?.fn ?? TRUE_FUNCTIONS[0].fn;
}

export function runBiasVarianceExperiment({
  fnId,
  degree,
  sampleSize,
  noise,
  numModels = 14,
  seed = 17,
}: BiasVarianceParams): BiasVarianceResult {
  const fn = getTrueFn(fnId);
  const gridCount = 56;
  const xs: number[] = Array.from(
    { length: gridCount },
    (_, i) => -0.92 + (1.84 * i) / (gridCount - 1)
  );
  const trueYs = xs.map(fn);

  const rng = createRng(seed);
  const modelCurves: number[][] = [];
  let sumTrainMse = 0;
  let sampleTrainPoints: RegPoint[] = [];

  for (let m = 0; m < numModels; m++) {
    const pts: RegPoint[] = [];
    for (let i = 0; i < sampleSize; i++) {
      const x = -0.94 + 1.88 * rng();
      const y = fn(x) + randNormal(rng) * noise;
      pts.push({ x, y, split: "train" });
    }
    if (m === 0) sampleTrainPoints = pts;
    // Slight ridge stabilizer prevents singular blow-up on tiny samples at degree 9-10
    const model = fitRidgePolynomial(pts, degree, degree >= 8 ? 5e-5 : 1e-6);
    sumTrainMse += model.trainMse;
    modelCurves.push(
      xs.map((x) => {
        const val = model.predict(x);
        return Math.max(-2.2, Math.min(2.2, Number.isFinite(val) ? val : 0));
      })
    );
  }

  const meanCurve = xs.map((_, idx) => {
    let s = 0;
    for (let m = 0; m < numModels; m++) s += modelCurves[m][idx];
    return s / numModels;
  });

  let biasSqSum = 0;
  let varSum = 0;
  for (let idx = 0; idx < gridCount; idx++) {
    const diff = meanCurve[idx] - trueYs[idx];
    biasSqSum += diff * diff;
    let v = 0;
    for (let m = 0; m < numModels; m++) {
      const d = modelCurves[m][idx] - meanCurve[idx];
      v += d * d;
    }
    varSum += v / numModels;
  }

  const biasSq = biasSqSum / gridCount;
  const variance = varSum / gridCount;
  const irreducibleNoise = noise * noise;

  return {
    xs,
    trueYs,
    modelCurves,
    meanCurve,
    biasSq,
    variance,
    irreducibleNoise,
    totalError: biasSq + variance + irreducibleNoise,
    trainMse: sumTrainMse / numModels,
    sampleTrainPoints,
  };
}

export interface ComplexitySweepResult {
  degrees: number[];
  biasSqSeries: number[];
  varianceSeries: number[];
  totalErrorSeries: number[];
  trainMseSeries: number[];
}

export function computeComplexitySweep({
  fnId,
  sampleSize,
  noise,
  numModels = 14,
  seed = 17,
  maxDegree = 10,
}: Omit<BiasVarianceParams, "degree"> & { maxDegree?: number }): ComplexitySweepResult {
  const degrees: number[] = [];
  const biasSqSeries: number[] = [];
  const varianceSeries: number[] = [];
  const totalErrorSeries: number[] = [];
  const trainMseSeries: number[] = [];

  for (let d = 1; d <= maxDegree; d++) {
    const res = runBiasVarianceExperiment({
      fnId,
      degree: d,
      sampleSize,
      noise,
      numModels,
      seed,
    });
    degrees.push(d);
    biasSqSeries.push(res.biasSq);
    varianceSeries.push(res.variance);
    totalErrorSeries.push(Math.min(1.5, res.totalError));
    trainMseSeries.push(res.trainMse);
  }

  return { degrees, biasSqSeries, varianceSeries, totalErrorSeries, trainMseSeries };
}

// ============================================================================
// 4. VALIDACIÓN Y MÉTRICAS (ROC-AUC, F1, Matriz de Confusión)
// ============================================================================

export type EvalScenarioId = "separado" | "solapado" | "desbalanceado" | "aleatorio";

export interface EvalSample {
  score: number;
  actual: 0 | 1;
}

export interface EvalScenarioDef {
  id: EvalScenarioId;
  label: string;
  description: string;
  classALabel: string;
  classBLabel: string;
}

export const EVAL_SCENARIOS: EvalScenarioDef[] = [
  {
    id: "separado",
    label: "Bien separadas",
    description: "El modelo distingue con claridad casi todas las muestras.",
    classALabel: "Negativo (A)",
    classBLabel: "Positivo (B)",
  },
  {
    id: "solapado",
    label: "Solapamiento realista",
    description: "Zona intermedia donde Precision y Recall compiten al mover el umbral.",
    classALabel: "Negativo (A)",
    classBLabel: "Positivo (B)",
  },
  {
    id: "desbalanceado",
    label: "Desbalanceado 90/10",
    description: "Solo 10 % son positivos; la exactitud puede engañar con facilidad.",
    classALabel: "Sano (A)",
    classBLabel: "Enfermo (B)",
  },
  {
    id: "aleatorio",
    label: "Modelo aleatorio",
    description: "Puntuaciones sin señal real; equivalente a lanzar una moneda.",
    classALabel: "Negativo (A)",
    classBLabel: "Positivo (B)",
  },
];

export function generateEvalSamples(id: EvalScenarioId, seed = 42): EvalSample[] {
  const rng = createRng(seed);
  const clamp01 = (v: number) => Math.max(0.01, Math.min(0.99, v));

  let negCount = 120;
  let posCount = 120;
  let negMean = 0.25;
  let negStd = 0.14;
  let posMean = 0.75;
  let posStd = 0.14;

  if (id === "solapado") {
    negMean = 0.36;
    negStd = 0.17;
    posMean = 0.64;
    posStd = 0.17;
  } else if (id === "desbalanceado") {
    negCount = 216;
    posCount = 24;
    negMean = 0.34;
    negStd = 0.16;
    posMean = 0.66;
    posStd = 0.16;
  } else if (id === "aleatorio") {
    negMean = 0.5;
    negStd = 0.2;
    posMean = 0.51;
    posStd = 0.2;
  }

  const samples: EvalSample[] = [];
  for (let i = 0; i < negCount; i++) {
    samples.push({ score: clamp01(negMean + randNormal(rng) * negStd), actual: 0 });
  }
  for (let i = 0; i < posCount; i++) {
    samples.push({ score: clamp01(posMean + randNormal(rng) * posStd), actual: 1 });
  }
  return samples;
}

export interface ConfusionMetrics {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
  specificity: number;
  fpr: number;
  f1: number;
}

export function computeConfusionMetrics(
  samples: EvalSample[],
  threshold: number
): ConfusionMetrics {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  for (const s of samples) {
    const pred = s.score >= threshold ? 1 : 0;
    if (s.actual === 1 && pred === 1) tp++;
    else if (s.actual === 0 && pred === 1) fp++;
    else if (s.actual === 0 && pred === 0) tn++;
    else fn++;
  }

  const total = Math.max(1, samples.length);
  const accuracy = (tp + tn) / total;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const specificity = tn + fp > 0 ? tn / (tn + fp) : 0;
  const fpr = 1 - specificity;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return { tp, fp, tn, fn, accuracy, precision, recall, specificity, fpr, f1 };
}

export interface RocPoint {
  fpr: number;
  tpr: number;
  threshold: number;
}

export function computeRocCurve(samples: EvalSample[]): {
  points: RocPoint[];
  auc: number;
} {
  const steps = 60;
  const points: RocPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const threshold = 1 - i / steps;
    const m = computeConfusionMetrics(samples, threshold);
    points.push({ fpr: m.fpr, tpr: m.recall, threshold });
  }

  let auc = 0;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    auc += (curr.fpr - prev.fpr) * (curr.tpr + prev.tpr) * 0.5;
  }

  return { points, auc: Math.max(0, Math.min(1, auc)) };
}

export interface HistogramBin {
  start: number;
  end: number;
  mid: number;
  negCount: number;
  posCount: number;
  negDensity: number;
  posDensity: number;
}

export function computeScoreHistograms(
  samples: EvalSample[],
  bins = 20
): HistogramBin[] {
  const negTotal = Math.max(1, samples.filter((s) => s.actual === 0).length);
  const posTotal = Math.max(1, samples.filter((s) => s.actual === 1).length);

  const out: HistogramBin[] = Array.from({ length: bins }, (_, i) => ({
    start: i / bins,
    end: (i + 1) / bins,
    mid: (i + 0.5) / bins,
    negCount: 0,
    posCount: 0,
    negDensity: 0,
    posDensity: 0,
  }));

  for (const s of samples) {
    const idx = Math.min(bins - 1, Math.max(0, Math.floor(s.score * bins)));
    if (s.actual === 0) out[idx].negCount++;
    else out[idx].posCount++;
  }

  for (const b of out) {
    b.negDensity = b.negCount / negTotal;
    b.posDensity = b.posCount / posTotal;
  }
  return out;
}
