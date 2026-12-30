import { createRng, randNormal, randRange, roundTo } from "./prng";

// -----------------------------------------------------------------------------
// Utilidades numéricas compartidas (sin dependencias externas, 100% puras)
// -----------------------------------------------------------------------------

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  return sum / values.length;
}

function stdDev(values: number[], avg: number): number {
  if (values.length === 0) return 1;
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    const d = values[i] - avg;
    sum += d * d;
  }
  const s = Math.sqrt(sum / values.length);
  return s < 1e-8 ? 1 : s;
}

function sigmoid(z: number): number {
  if (z >= 0) {
    const ez = Math.exp(-z);
    return 1 / (1 + ez);
  }
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

/**
 * Eliminación gaussiana con pivoteo parcial para resolver A * x = b.
 */
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxAbs = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(M[r][col]);
      if (val > maxAbs) {
        maxAbs = val;
        pivotRow = r;
      }
    }
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }

    const pivot = Math.abs(M[col][col]) < 1e-12 ? 1e-12 : M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= pivot;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) {
        M[r][j] -= factor * M[col][j];
      }
    }
  }

  return M.map((row) => row[n]);
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

// =============================================================================
// CASO 1: TASACIÓN DE VIVIENDAS (Regresión Lineal Múltiple + Ridge)
// =============================================================================

export interface HousingInput {
  area: number; // m²
  rooms: number; // ud
  distance: number; // km al centro
  age: number; // años
}

export interface HousingRow extends HousingInput {
  price: number; // €
}

export interface HousingContribution {
  key: keyof HousingInput;
  label: string;
  unit: string;
  value: number;
  meanValue: number;
  deltaEuro: number;
}

export interface HousingRidgeModel {
  lambda: number;
  intercept: number; // escala original
  weights: [number, number, number, number]; // escala original
  means: [number, number, number, number];
  stds: [number, number, number, number];
  meanPrice: number;
  mae: number;
  r2: number;
  residualStd: number;
  dataset: HousingRow[];
}

export interface HousingPrediction {
  price: number;
  low90: number;
  high90: number;
  basePrice: number;
  contributions: HousingContribution[];
}

const HOUSING_DATASET: HousingRow[] = (() => {
  const rng = createRng(4201);
  const rows: HousingRow[] = [];
  for (let i = 0; i < 120; i++) {
    const area = roundTo(randRange(rng, 35, 165), 1);
    const idealRooms = Math.round(area / 32 + randNormal(rng, 0, 0.45));
    const rooms = Math.max(1, Math.min(5, idealRooms));
    const distance = roundTo(randRange(rng, 0.5, 12), 1);
    const age = Math.round(randRange(rng, 0, 40));

    const noise = randNormal(rng, 0, 14500);
    const rawPrice =
      112000 +
      2180 * area +
      10800 * rooms -
      9400 * distance -
      1480 * age +
      noise;
    const price = Math.max(95000, Math.round(rawPrice / 100) * 100);
    rows.push({ area, rooms, distance, age, price });
  }
  return rows;
})();

export function fitHousingRidge(lambda = 1): HousingRidgeModel {
  const data = HOUSING_DATASET;
  const cols: [number[], number[], number[], number[]] = [
    data.map((r) => r.area),
    data.map((r) => r.rooms),
    data.map((r) => r.distance),
    data.map((r) => r.age),
  ];
  const y = data.map((r) => r.price);

  const means: [number, number, number, number] = [
    mean(cols[0]),
    mean(cols[1]),
    mean(cols[2]),
    mean(cols[3]),
  ];
  const stds: [number, number, number, number] = [
    stdDev(cols[0], means[0]),
    stdDev(cols[1], means[1]),
    stdDev(cols[2], means[2]),
    stdDev(cols[3], means[3]),
  ];
  const yMean = mean(y);

  const n = data.length;
  const p = 4;
  // Resolver (Z^T Z + lambda * I) * wStd = Z^T * (y - yMean)
  const XtX: number[][] = Array.from({ length: p }, () => Array(p).fill(0));
  const Xty: number[] = Array(p).fill(0);

  for (let i = 0; i < n; i++) {
    const z = [
      (cols[0][i] - means[0]) / stds[0],
      (cols[1][i] - means[1]) / stds[1],
      (cols[2][i] - means[2]) / stds[2],
      (cols[3][i] - means[3]) / stds[3],
    ];
    const yc = y[i] - yMean;
    for (let j = 0; j < p; j++) {
      Xty[j] += z[j] * yc;
      for (let k = 0; k < p; k++) {
        XtX[j][k] += z[j] * z[k];
      }
    }
  }
  for (let j = 0; j < p; j++) {
    XtX[j][j] += Math.max(0, lambda);
  }

  const wStd = solveLinearSystem(XtX, Xty);
  const weights: [number, number, number, number] = [
    wStd[0] / stds[0],
    wStd[1] / stds[1],
    wStd[2] / stds[2],
    wStd[3] / stds[3],
  ];
  const intercept =
    yMean -
    weights[0] * means[0] -
    weights[1] * means[1] -
    weights[2] * means[2] -
    weights[3] * means[3];

  let absErrSum = 0;
  let sqErrSum = 0;
  let sqTotSum = 0;
  for (let i = 0; i < n; i++) {
    const pred =
      intercept +
      weights[0] * data[i].area +
      weights[1] * data[i].rooms +
      weights[2] * data[i].distance +
      weights[3] * data[i].age;
    const err = data[i].price - pred;
    absErrSum += Math.abs(err);
    sqErrSum += err * err;
    const tot = data[i].price - yMean;
    sqTotSum += tot * tot;
  }

  const mae = absErrSum / n;
  const residualStd = Math.sqrt(sqErrSum / Math.max(1, n - p - 1));
  const r2 = sqTotSum > 0 ? 1 - sqErrSum / sqTotSum : 0;

  return {
    lambda,
    intercept,
    weights,
    means,
    stds,
    meanPrice: yMean,
    mae,
    r2,
    residualStd,
    dataset: data,
  };
}

export function predictHousing(
  model: HousingRidgeModel,
  input: HousingInput
): HousingPrediction {
  const cArea = model.weights[0] * (input.area - model.means[0]);
  const cRooms = model.weights[1] * (input.rooms - model.means[1]);
  const cDist = model.weights[2] * (input.distance - model.means[2]);
  const cAge = model.weights[3] * (input.age - model.means[3]);

  const rawPrice = model.meanPrice + cArea + cRooms + cDist + cAge;
  const price = Math.max(60000, rawPrice);
  const margin90 = 1.645 * model.residualStd;

  return {
    price,
    low90: Math.max(45000, price - margin90),
    high90: price + margin90,
    basePrice: model.meanPrice,
    contributions: [
      {
        key: "area",
        label: "Superficie útil",
        unit: "m²",
        value: input.area,
        meanValue: model.means[0],
        deltaEuro: cArea,
      },
      {
        key: "rooms",
        label: "Habitaciones",
        unit: "ud",
        value: input.rooms,
        meanValue: model.means[1],
        deltaEuro: cRooms,
      },
      {
        key: "distance",
        label: "Distancia al centro",
        unit: "km",
        value: input.distance,
        meanValue: model.means[2],
        deltaEuro: cDist,
      },
      {
        key: "age",
        label: "Antigüedad",
        unit: "años",
        value: input.age,
        meanValue: model.means[3],
        deltaEuro: cAge,
      },
    ],
  };
}

// =============================================================================
// CASO 2: DETECCIÓN DE FRAUDE (Regresión Logística Multivariada + Umbral)
// =============================================================================

export interface FraudInput {
  amount: number; // €
  hour: number; // 0–23
  distanceKm: number; // km
  isIntl: number; // 0 | 1
}

export interface FraudRow extends FraudInput {
  isFraud: 0 | 1;
}

export interface FraudLogisticModel {
  bias: number;
  weights: [number, number, number, number]; // sobre z-scores
  means: [number, number, number, number];
  stds: [number, number, number, number];
  dataset: FraudRow[];
  fraudCount: number;
  fraudRate: number;
  probs: number[];
}

export interface FraudThresholdMetrics {
  threshold: number;
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  totalCost: number;
  allApproveCost: number;
  allApproveAccuracy: number;
}

export interface FraudContribution {
  label: string;
  logOdds: number;
}

export interface FraudPrediction {
  probability: number;
  alert: boolean;
  expectedCostApprove: number;
  expectedCostBlock: number;
  contributions: FraudContribution[];
}

function nightScore(hour: number): number {
  const h = ((hour % 24) + 24) % 24;
  // Máximo entre 2:00 y 4:00 AM, mínimo hacia las 15:00
  const distFromNight = Math.min(Math.abs(h - 3), 24 - Math.abs(h - 3));
  return Math.max(0, 1 - distFromNight / 7);
}

function fraudRawFeatures(input: FraudInput): [number, number, number, number] {
  return [
    Math.log1p(Math.max(0, input.amount)),
    nightScore(input.hour),
    Math.log1p(Math.max(0, input.distanceKm)),
    input.isIntl ? 1 : 0,
  ];
}

const FRAUD_DATASET: FraudRow[] = (() => {
  const rng = createRng(4202);
  const rows: FraudRow[] = [];
  for (let i = 0; i < 500; i++) {
    // ~3% fraude real determinista con casos fronterizos realistas
    const isFraud: 0 | 1 = i < 15 ? 1 : 0;
    if (isFraud === 1) {
      const stealth = i >= 10;
      const amount = Math.round(
        Math.exp(
          randRange(
            rng,
            Math.log(stealth ? 130 : 280),
            Math.log(stealth ? 520 : 2400)
          )
        )
      );
      const hour = stealth
        ? Math.floor(randRange(rng, 10, 22)) % 24
        : Math.floor(randRange(rng, 0, 6)) % 24;
      const distanceKm = Math.round(
        Math.exp(
          randRange(
            rng,
            Math.log(stealth ? 25 : 140),
            Math.log(stealth ? 190 : 1200)
          )
        )
      );
      const isIntl = rng() < (stealth ? 0.35 : 0.72) ? 1 : 0;
      rows.push({ amount, hour, distanceKm, isIntl, isFraud: 1 });
    } else {
      const traveler = i >= 458;
      const amount = Math.max(
        5,
        Math.round(
          Math.exp(
            randRange(
              rng,
              Math.log(traveler ? 160 : 10),
              Math.log(traveler ? 780 : 260)
            )
          )
        )
      );
      const hour = traveler
        ? Math.floor(randRange(rng, 0, 24)) % 24
        : Math.min(23, Math.max(0, Math.round(randNormal(rng, 14.5, 4.2))));
      const distanceKm = Math.max(
        0,
        Math.round(
          Math.exp(
            randRange(
              rng,
              Math.log(traveler ? 75 : 1),
              Math.log(traveler ? 520 : 65)
            )
          )
        )
      );
      const isIntl = rng() < (traveler ? 0.55 : 0.06) ? 1 : 0;
      rows.push({ amount, hour, distanceKm, isIntl, isFraud: 0 });
    }
  }
  return rows;
})();

export function fitFraudLogistic(): FraudLogisticModel {
  const data = FRAUD_DATASET;
  const raw = data.map(fraudRawFeatures);
  const means: [number, number, number, number] = [0, 0, 0, 0];
  const stds: [number, number, number, number] = [1, 1, 1, 1];

  for (let j = 0; j < 4; j++) {
    const col = raw.map((r) => r[j]);
    means[j] = mean(col);
    stds[j] = stdDev(col, means[j]);
  }

  const Z = raw.map((r) => [
    (r[0] - means[0]) / stds[0],
    (r[1] - means[1]) / stds[1],
    (r[2] - means[2]) / stds[2],
    (r[3] - means[3]) / stds[3],
  ]);

  const n = data.length;
  const weights: [number, number, number, number] = [0, 0, 0, 0];
  let bias = -2.2;
  const lr = 0.25;
  const l2 = 0.015;

  for (let epoch = 0; epoch < 380; epoch++) {
    let gBias = 0;
    const gW = [0, 0, 0, 0];

    for (let i = 0; i < n; i++) {
      const z =
        bias +
        weights[0] * Z[i][0] +
        weights[1] * Z[i][1] +
        weights[2] * Z[i][2] +
        weights[3] * Z[i][3];
      const err = sigmoid(z) - data[i].isFraud;
      gBias += err;
      for (let j = 0; j < 4; j++) {
        gW[j] += err * Z[i][j];
      }
    }

    bias -= (lr * gBias) / n;
    for (let j = 0; j < 4; j++) {
      weights[j] -= lr * (gW[j] / n + l2 * weights[j]);
    }
  }

  const probs = Z.map((zRow) =>
    sigmoid(
      bias +
        weights[0] * zRow[0] +
        weights[1] * zRow[1] +
        weights[2] * zRow[2] +
        weights[3] * zRow[3]
    )
  );
  const fraudCount = data.filter((d) => d.isFraud === 1).length;

  return {
    bias,
    weights,
    means,
    stds,
    dataset: data,
    fraudCount,
    fraudRate: fraudCount / n,
    probs,
  };
}

export function evaluateFraudThreshold(
  model: FraudLogisticModel,
  threshold: number,
  fpCost = 15,
  fnCost = 650
): FraudThresholdMetrics {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;

  for (let i = 0; i < model.dataset.length; i++) {
    const actual = model.dataset[i].isFraud === 1;
    const pred = model.probs[i] >= threshold;
    if (actual && pred) tp++;
    else if (!actual && pred) fp++;
    else if (actual && !pred) fn++;
    else tn++;
  }

  const total = model.dataset.length;
  const accuracy = (tp + tn) / total;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 =
    precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return {
    threshold,
    tp,
    fp,
    fn,
    tn,
    accuracy,
    precision,
    recall,
    f1,
    totalCost: fp * fpCost + fn * fnCost,
    allApproveCost: model.fraudCount * fnCost,
    allApproveAccuracy: (total - model.fraudCount) / total,
  };
}

export function predictFraud(
  model: FraudLogisticModel,
  input: FraudInput,
  threshold: number,
  fpCost = 15,
  fnCost = 650
): FraudPrediction {
  const raw = fraudRawFeatures(input);
  const z = [
    (raw[0] - model.means[0]) / model.stds[0],
    (raw[1] - model.means[1]) / model.stds[1],
    (raw[2] - model.means[2]) / model.stds[2],
    (raw[3] - model.means[3]) / model.stds[3],
  ];

  const terms = [
    model.weights[0] * z[0],
    model.weights[1] * z[1],
    model.weights[2] * z[2],
    model.weights[3] * z[3],
  ];
  const logit = model.bias + terms[0] + terms[1] + terms[2] + terms[3];
  const probability = sigmoid(logit);

  return {
    probability,
    alert: probability >= threshold,
    expectedCostApprove: probability * fnCost,
    expectedCostBlock: (1 - probability) * fpCost,
    contributions: [
      { label: "Monto de la operación", logOdds: terms[0] },
      { label: "Franja nocturna", logOdds: terms[1] },
      { label: "Distancia habitual", logOdds: terms[2] },
      { label: "Operación internacional", logOdds: terms[3] },
    ],
  };
}

// =============================================================================
// CASO 3: TRIAJE MÉDICO (Árbol de Decisión CART multiclase por Gini)
// =============================================================================

export type TriagePriority = "Baja" | "Media" | "Alta";

export interface TriageInput {
  age: number; // años
  systolicBp: number; // mmHg
  biomarker: number; // mg/L
}

export interface TriageRow extends TriageInput {
  label: 0 | 1 | 2; // 0: Baja, 1: Media, 2: Alta
}

export interface CartNode {
  isLeaf: boolean;
  depth: number;
  samples: number;
  counts: number[];
  gini: number;
  predictedClass: number;
  featureIndex?: number;
  threshold?: number;
  left?: CartNode;
  right?: CartNode;
}

export interface ClinicalTraceStep {
  featureIndex: number;
  featureLabel: string;
  unit: string;
  threshold: number;
  patientValue: number;
  direction: "≤" | ">";
  gini: number;
  samples: number;
}

export interface ClinicalTraceResult {
  priority: TriagePriority;
  classIndex: 0 | 1 | 2;
  probabilities: [number, number, number];
  leafSamples: number;
  steps: ClinicalTraceStep[];
}

const TRIAGE_LABELS: readonly TriagePriority[] = ["Baja", "Media", "Alta"];
const TRIAGE_FEATURE_META: readonly {
  label: string;
  unit: string;
  decimals: number;
}[] = [
  { label: "Edad", unit: "años", decimals: 0 },
  { label: "Presión sistólica", unit: "mmHg", decimals: 0 },
  { label: "Biomarcador", unit: "mg/L", decimals: 1 },
];

function giniFromCounts(counts: number[], total: number): number {
  if (total === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < counts.length; i++) {
    const p = counts[i] / total;
    sumSq += p * p;
  }
  return 1 - sumSq;
}

function classCounts(labels: number[], numClasses: number): number[] {
  const counts = Array(numClasses).fill(0);
  for (let i = 0; i < labels.length; i++) counts[labels[i]]++;
  return counts;
}

function argmax(arr: number[]): number {
  let best = 0;
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > arr[best]) best = i;
  }
  return best;
}

function buildCartTree(
  X: number[][],
  y: number[],
  numClasses: number,
  options: {
    maxDepth: number;
    minLeaf: number;
    featureSubset?: number[];
    rng?: () => number;
    maxFeaturesPerSplit?: number;
  },
  depth = 0
): CartNode {
  const counts = classCounts(y, numClasses);
  const gini = giniFromCounts(counts, y.length);
  const predictedClass = argmax(counts);

  if (
    depth >= options.maxDepth ||
    gini < 1e-6 ||
    y.length < options.minLeaf * 2
  ) {
    return {
      isLeaf: true,
      depth,
      samples: y.length,
      counts,
      gini,
      predictedClass,
    };
  }

  const numFeatures = X[0].length;
  let candidateFeatures =
    options.featureSubset ?? Array.from({ length: numFeatures }, (_, i) => i);

  if (
    options.maxFeaturesPerSplit &&
    options.maxFeaturesPerSplit < candidateFeatures.length &&
    options.rng
  ) {
    const pool = [...candidateFeatures];
    candidateFeatures = [];
    for (let i = 0; i < options.maxFeaturesPerSplit; i++) {
      const idx = Math.floor(options.rng() * pool.length);
      candidateFeatures.push(pool[idx]);
      pool.splice(idx, 1);
    }
  }

  let bestGain = 0;
  let bestFeature = -1;
  let bestThreshold = 0;

  for (const fIdx of candidateFeatures) {
    const vals = [...new Set(X.map((row) => row[fIdx]))].sort((a, b) => a - b);
    if (vals.length < 2) continue;

    // Hasta 28 cortes candidatos equidistantes si hay muchos valores únicos
    const step = Math.max(1, Math.floor((vals.length - 1) / 28));
    for (let i = 0; i < vals.length - 1; i += step) {
      const threshold = (vals[i] + vals[i + 1]) / 2;
      const leftCounts = Array(numClasses).fill(0);
      const rightCounts = Array(numClasses).fill(0);
      let leftTotal = 0;
      let rightTotal = 0;

      for (let r = 0; r < X.length; r++) {
        if (X[r][fIdx] <= threshold) {
          leftCounts[y[r]]++;
          leftTotal++;
        } else {
          rightCounts[y[r]]++;
          rightTotal++;
        }
      }

      if (leftTotal < options.minLeaf || rightTotal < options.minLeaf) continue;

      const weightedGini =
        (leftTotal / y.length) * giniFromCounts(leftCounts, leftTotal) +
        (rightTotal / y.length) * giniFromCounts(rightCounts, rightTotal);
      const gain = gini - weightedGini;
      if (gain > bestGain + 1e-8) {
        bestGain = gain;
        bestFeature = fIdx;
        bestThreshold = threshold;
      }
    }
  }

  if (bestFeature === -1) {
    return {
      isLeaf: true,
      depth,
      samples: y.length,
      counts,
      gini,
      predictedClass,
    };
  }

  const leftX: number[][] = [];
  const leftY: number[] = [];
  const rightX: number[][] = [];
  const rightY: number[] = [];
  for (let i = 0; i < X.length; i++) {
    if (X[i][bestFeature] <= bestThreshold) {
      leftX.push(X[i]);
      leftY.push(y[i]);
    } else {
      rightX.push(X[i]);
      rightY.push(y[i]);
    }
  }

  return {
    isLeaf: false,
    depth,
    samples: y.length,
    counts,
    gini,
    predictedClass,
    featureIndex: bestFeature,
    threshold: bestThreshold,
    left: buildCartTree(leftX, leftY, numClasses, options, depth + 1),
    right: buildCartTree(rightX, rightY, numClasses, options, depth + 1),
  };
}

const TRIAGE_DATASET: TriageRow[] = (() => {
  const rng = createRng(4203);
  const rows: TriageRow[] = [];
  for (let i = 0; i < 240; i++) {
    const age = Math.round(randRange(rng, 18, 88));
    const systolicBp = Math.round(
      Math.max(95, Math.min(190, 108 + 0.42 * age + randNormal(rng, 0, 16)))
    );
    const biomarker = roundTo(
      Math.max(0.5, Math.min(22, randRange(rng, 0.8, 17.5))),
      1
    );

    const score =
      biomarker * 0.65 +
      (age > 60 ? 2.4 : age > 45 ? 1.0 : 0) +
      (systolicBp >= 150 ? 2.2 : systolicBp >= 134 ? 1.0 : 0) +
      randNormal(rng, 0, 1.05);

    const label: 0 | 1 | 2 = score >= 9.2 ? 2 : score >= 5.2 ? 1 : 0;
    rows.push({ age, systolicBp, biomarker, label });
  }
  return rows;
})();

export function trainClinicalTree(
  maxDepth = 3,
  minLeaf = 8
): { tree: CartNode; trainAccuracy: number; valAccuracy: number } {
  const trainRows = TRIAGE_DATASET.slice(0, 180);
  const valRows = TRIAGE_DATASET.slice(180);
  const tree = buildCartTree(
    trainRows.map((r) => [r.age, r.systolicBp, r.biomarker]),
    trainRows.map((r) => r.label),
    3,
    { maxDepth, minLeaf }
  );

  const evalAcc = (rows: TriageRow[]) => {
    let ok = 0;
    for (const r of rows) {
      const res = traceClinicalTree(tree, r);
      if (res.classIndex === r.label) ok++;
    }
    return ok / rows.length;
  };

  return {
    tree,
    trainAccuracy: evalAcc(trainRows),
    valAccuracy: evalAcc(valRows),
  };
}

export function traceClinicalTree(
  tree: CartNode,
  input: TriageInput
): ClinicalTraceResult {
  const vec = [input.age, input.systolicBp, input.biomarker];
  const steps: ClinicalTraceStep[] = [];
  let node = tree;

  while (!node.isLeaf && node.featureIndex !== undefined && node.threshold !== undefined) {
    const fIdx = node.featureIndex;
    const meta = TRIAGE_FEATURE_META[fIdx];
    const patientValue = vec[fIdx];
    const goLeft = patientValue <= node.threshold;
    steps.push({
      featureIndex: fIdx,
      featureLabel: meta.label,
      unit: meta.unit,
      threshold: roundTo(node.threshold, meta.decimals),
      patientValue,
      direction: goLeft ? "≤" : ">",
      gini: node.gini,
      samples: node.samples,
    });
    node = (goLeft ? node.left : node.right) ?? node;
    if (node.isLeaf) break;
  }

  const total = Math.max(1, node.samples);
  const probs: [number, number, number] = [
    (node.counts[0] ?? 0) / total,
    (node.counts[1] ?? 0) / total,
    (node.counts[2] ?? 0) / total,
  ];
  const cls = node.predictedClass as 0 | 1 | 2;

  return {
    priority: TRIAGE_LABELS[cls],
    classIndex: cls,
    probabilities: probs,
    leafSamples: node.samples,
    steps,
  };
}

// =============================================================================
// CASO 4: RIESGO DE ABANDONO / CHURN (Random Forest de 15 árboles)
// =============================================================================

export interface ChurnInput {
  tenureMonths: number; // 1–36
  supportTickets: number; // 0–8
  monthlyUsageHours: number; // 0.5–28
  isAnnualPlan: number; // 0 | 1
}

export interface ChurnRow extends ChurnInput {
  churned: 0 | 1;
}

export interface ChurnForestModel {
  trees: CartNode[];
  medians: ChurnInput;
  baseProbability: number;
  accuracy: number;
  dataset: ChurnRow[];
}

export interface ChurnFactorImpact {
  label: string;
  deltaProb: number; // positivo aumenta riesgo de baja
}

export interface ChurnPrediction {
  probability: number;
  treeVotes: number;
  totalTrees: number;
  riskTier: "Bajo" | "Moderado" | "Alto";
  factorImpacts: ChurnFactorImpact[];
}

const CHURN_DATASET: ChurnRow[] = (() => {
  const rng = createRng(4204);
  const rows: ChurnRow[] = [];
  for (let i = 0; i < 260; i++) {
    const isAnnualPlan = rng() < 0.38 ? 1 : 0;
    const tenureMonths = Math.round(
      isAnnualPlan ? randRange(rng, 6, 36) : randRange(rng, 1, 24)
    );
    const supportTickets = Math.min(8, Math.max(0, Math.round(randRange(rng, 0, 7))));
    const monthlyUsageHours = roundTo(randRange(rng, 0.5, 28), 1);

    // Interacción no lineal: tickets altos + poco uso disparan el riesgo
    const frictionInteraction =
      supportTickets >= 3 && monthlyUsageHours < 8 ? 1.85 : 0;
    const earlyHabitRisk = tenureMonths <= 4 ? 1.15 : tenureMonths >= 18 ? -0.9 : 0;
    const usageSignal = monthlyUsageHours < 5 ? 1.35 : monthlyUsageHours > 14 ? -1.15 : -0.15;
    const logit =
      -0.35 +
      0.32 * supportTickets +
      frictionInteraction +
      earlyHabitRisk +
      usageSignal +
      (isAnnualPlan ? -1.15 : 0.45) +
      randNormal(rng, 0, 0.85);
    const churned: 0 | 1 = sigmoid(logit) >= 0.5 ? 1 : 0;

    rows.push({
      tenureMonths,
      supportTickets,
      monthlyUsageHours,
      isAnnualPlan,
      churned,
    });
  }
  return rows;
})();

function evalTreeBinaryProb(node: CartNode, vec: number[]): number {
  let curr = node;
  while (!curr.isLeaf && curr.featureIndex !== undefined && curr.threshold !== undefined) {
    curr =
      (vec[curr.featureIndex] <= curr.threshold ? curr.left : curr.right) ??
      curr;
  }
  return (curr.counts[1] ?? 0) / Math.max(1, curr.samples);
}

export function trainChurnForest(numTrees = 15): ChurnForestModel {
  const rng = createRng(4242);
  const data = CHURN_DATASET;
  const X = data.map((r) => [
    r.tenureMonths,
    r.supportTickets,
    r.monthlyUsageHours,
    r.isAnnualPlan,
  ]);
  const y = data.map((r) => r.churned);

  const trees: CartNode[] = [];
  for (let t = 0; t < numTrees; t++) {
    const bootX: number[][] = [];
    const bootY: number[] = [];
    for (let i = 0; i < data.length; i++) {
      const idx = Math.floor(rng() * data.length);
      bootX.push(X[idx]);
      bootY.push(y[idx]);
    }
    trees.push(
      buildCartTree(bootX, bootY, 2, {
        maxDepth: 4,
        minLeaf: 7,
        maxFeaturesPerSplit: 2,
        rng,
      })
    );
  }

  const medians: ChurnInput = {
    tenureMonths: Math.round(median(data.map((r) => r.tenureMonths))),
    supportTickets: Math.round(median(data.map((r) => r.supportTickets))),
    monthlyUsageHours: roundTo(median(data.map((r) => r.monthlyUsageHours)), 1),
    isAnnualPlan: 0,
  };

  const baseProbability = forestRawProb(trees, medians);
  let correct = 0;
  for (let i = 0; i < data.length; i++) {
    const p = forestRawProb(trees, data[i]);
    if ((p >= 0.5 ? 1 : 0) === data[i].churned) correct++;
  }

  return {
    trees,
    medians,
    baseProbability,
    accuracy: correct / data.length,
    dataset: data,
  };
}

function forestRawProb(trees: CartNode[], input: ChurnInput): number {
  const vec = [
    input.tenureMonths,
    input.supportTickets,
    input.monthlyUsageHours,
    input.isAnnualPlan,
  ];
  let sum = 0;
  for (let i = 0; i < trees.length; i++) sum += evalTreeBinaryProb(trees[i], vec);
  return sum / trees.length;
}

export function predictChurn(
  forest: ChurnForestModel,
  input: ChurnInput
): ChurnPrediction {
  const vec = [
    input.tenureMonths,
    input.supportTickets,
    input.monthlyUsageHours,
    input.isAnnualPlan,
  ];

  let probSum = 0;
  let votes = 0;
  for (let i = 0; i < forest.trees.length; i++) {
    const p = evalTreeBinaryProb(forest.trees[i], vec);
    probSum += p;
    if (p >= 0.5) votes++;
  }
  const probability = probSum / forest.trees.length;

  // Impacto marginal de cada variable frente a la mediana del dataset
  const ref = forest.medians;
  const probOnlyTenure = forestRawProb(forest.trees, {
    ...ref,
    tenureMonths: input.tenureMonths,
  });
  const probOnlyTickets = forestRawProb(forest.trees, {
    ...ref,
    supportTickets: input.supportTickets,
  });
  const probOnlyUsage = forestRawProb(forest.trees, {
    ...ref,
    monthlyUsageHours: input.monthlyUsageHours,
  });
  const probOnlyPlan = forestRawProb(forest.trees, {
    ...ref,
    isAnnualPlan: input.isAnnualPlan,
  });

  const riskTier: "Bajo" | "Moderado" | "Alto" =
    probability >= 0.62 ? "Alto" : probability >= 0.34 ? "Moderado" : "Bajo";

  return {
    probability,
    treeVotes: votes,
    totalTrees: forest.trees.length,
    riskTier,
    factorImpacts: [
      {
        label: "Antigüedad",
        deltaProb: probOnlyTenure - forest.baseProbability,
      },
      {
        label: "Tickets de soporte",
        deltaProb: probOnlyTickets - forest.baseProbability,
      },
      {
        label: "Uso mensual",
        deltaProb: probOnlyUsage - forest.baseProbability,
      },
      {
        label: "Tipo de plan",
        deltaProb: probOnlyPlan - forest.baseProbability,
      },
    ],
  };
}
