import { createRng, randNormal, randRange, roundTo } from "./prng";

// =============================================================================
// CASO 9: FILTRO DE SPAM Y RESEÑAS (Naive Bayes Multinomial + Laplace)
// =============================================================================

export interface SpamTokenDef {
  word: string;
  spamCount: number;
  hamCount: number;
  kind: "spam" | "ham" | "unseen";
}

export const SPAM_VOCAB: SpamTokenDef[] = (() => {
  const rng = createRng(4409);
  const spamWords = [
    "gratis",
    "premio",
    "urgente",
    "enlace",
    "clic",
    "dinero",
    "cripto",
    "whatsapp",
  ];
  const hamWords = [
    "calidad",
    "envío",
    "excelente",
    "recomiendo",
    "batería",
    "material",
    "puntual",
    "útil",
  ];

  const list: SpamTokenDef[] = [];
  for (const w of spamWords) {
    list.push({
      word: w,
      spamCount: Math.round(randRange(rng, 18, 34)),
      hamCount: Math.round(randRange(rng, 0, 2)),
      kind: "spam",
    });
  }
  for (const w of hamWords) {
    list.push({
      word: w,
      spamCount: Math.round(randRange(rng, 0, 2)),
      hamCount: Math.round(randRange(rng, 17, 33)),
      kind: "ham",
    });
  }
  // Palabras trampa con conteo 0 en una clase para evidenciar el colapso cuando alpha = 0
  list.push({ word: "oferta", spamCount: 16, hamCount: 0, kind: "unseen" });
  list.push({ word: "descuento", spamCount: 12, hamCount: 0, kind: "unseen" });
  list.push({ word: "factura", spamCount: 0, hamCount: 14, kind: "unseen" });
  return list;
})();

const SPAM_DOCS = 36;
const HAM_DOCS = 44;

export interface SpamPrediction {
  alpha: number;
  logPriorOdds: number;
  totalLogOdds: number;
  probSpam: number;
  isSpam: boolean;
  collapsedByZero: boolean;
  zeroWords: string[];
  contributions: {
    word: string;
    logOdds: number;
    pSpam: number;
    pHam: number;
    hasZero: boolean;
  }[];
}

export function predictSpamNaiveBayes(
  selectedWords: string[],
  alpha = 1
): SpamPrediction {
  const V = SPAM_VOCAB.length;
  const totalSpamToks = SPAM_VOCAB.reduce((s, t) => s + t.spamCount, 0);
  const totalHamToks = SPAM_VOCAB.reduce((s, t) => s + t.hamCount, 0);
  const logPriorOdds = Math.log(SPAM_DOCS / HAM_DOCS);

  let sumLog = logPriorOdds;
  let zeroSpam = false;
  let zeroHam = false;
  const zeroWords: string[] = [];

  const contributions = selectedWords
    .map((w) => SPAM_VOCAB.find((t) => t.word === w))
    .filter((t): t is SpamTokenDef => Boolean(t))
    .map((tok) => {
      const pSpam = (tok.spamCount + alpha) / (totalSpamToks + alpha * V);
      const pHam = (tok.hamCount + alpha) / (totalHamToks + alpha * V);
      const hasZero = pSpam === 0 || pHam === 0;
      if (hasZero) zeroWords.push(tok.word);
      if (pSpam === 0) zeroSpam = true;
      if (pHam === 0) zeroHam = true;

      const logOdds =
        pSpam === 0 && pHam === 0
          ? 0
          : pSpam === 0
            ? -9
            : pHam === 0
              ? 9
              : Math.log(pSpam / pHam);
      sumLog += logOdds;

      return {
        word: tok.word,
        logOdds,
        pSpam,
        pHam,
        hasZero,
      };
    });

  let probSpam: number;
  let collapsedByZero = false;
  if (alpha === 0 && (zeroSpam || zeroHam)) {
    collapsedByZero = true;
    probSpam = zeroSpam && !zeroHam ? 0 : !zeroSpam && zeroHam ? 1 : 0.5;
  } else {
    const clamped = Math.max(-18, Math.min(18, sumLog));
    probSpam = 1 / (1 + Math.exp(-clamped));
  }

  return {
    alpha,
    logPriorOdds,
    totalLogOdds: sumLog,
    probSpam,
    isSpam: probSpam >= 0.5,
    collapsedByZero,
    zeroWords,
    contributions,
  };
}

// =============================================================================
// CASO 10: APROBACIÓN CREDITICIA (SVM RBF vs Baseline Lineal)
// =============================================================================

export interface CreditRow {
  incomeK: number; // 20–120
  debtRatio: number; // 5–65
  approved: 0 | 1;
}

export interface CreditSvmModel {
  gamma: number;
  cVal: number;
  meanIncome: number;
  stdIncome: number;
  meanDebt: number;
  stdDebt: number;
  alphas: number[]; // peso con signo y_i * a_i
  bias: number;
  dataset: CreditRow[];
  supportCount: number;
  accuracy: number;
  fpDefaultApproved: number; // denegados reales aprobados por error
}

const CREDIT_DATASET: CreditRow[] = (() => {
  const rng = createRng(4410);
  const rows: CreditRow[] = [];
  for (let i = 0; i < 84; i++) {
    const incomeK = roundTo(randRange(rng, 22, 118), 1);
    const debtRatio = roundTo(randRange(rng, 6, 64), 1);
    // Frontera curva realista: solvencia óptima centrada en ingresos altos y deuda moderada/baja
    const ni = (incomeK - 72) / 36;
    const nd = (debtRatio - 20) / 22;
    const score = 1.0 - (ni * ni * 0.72 + nd * nd * 1.15 - ni * nd * 0.35);
    const noisy = score + randNormal(rng, 0, 0.14);
    const approved: 0 | 1 = noisy > 0.12 && debtRatio < 52 && incomeK > 29 ? 1 : 0;
    rows.push({ incomeK, debtRatio, approved });
  }
  return rows;
})();

function zCredit(
  incomeK: number,
  debtRatio: number,
  meanI: number,
  stdI: number,
  meanD: number,
  stdD: number
): [number, number] {
  return [(incomeK - meanI) / stdI, (debtRatio - meanD) / stdD];
}

function rbfKernel(a: [number, number], b: [number, number], gamma: number): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  return Math.exp(-gamma * (dx * dx + dy * dy));
}

function creditStats() {
  const n = CREDIT_DATASET.length;
  const meanI = CREDIT_DATASET.reduce((s, r) => s + r.incomeK, 0) / n;
  const meanD = CREDIT_DATASET.reduce((s, r) => s + r.debtRatio, 0) / n;
  const stdI =
    Math.sqrt(
      CREDIT_DATASET.reduce((s, r) => s + (r.incomeK - meanI) ** 2, 0) / n
    ) || 1;
  const stdD =
    Math.sqrt(
      CREDIT_DATASET.reduce((s, r) => s + (r.debtRatio - meanD) ** 2, 0) / n
    ) || 1;
  return { meanI, stdI, meanD, stdD };
}

export function fitCreditSvmRbf(gamma = 1.2, cVal = 4): CreditSvmModel {
  const { meanI, stdI, meanD, stdD } = creditStats();
  const n = CREDIT_DATASET.length;
  const Z = CREDIT_DATASET.map((r) =>
    zCredit(r.incomeK, r.debtRatio, meanI, stdI, meanD, stdD)
  );
  const Y = CREDIT_DATASET.map((r) => (r.approved === 1 ? 1 : -1));

  // Precomputar matriz de Gram
  const K: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => rbfKernel(Z[i], Z[j], gamma))
  );

  // Entrenamiento SVM dual simplificado (subgradiente proyectado determinista sobre hinge loss)
  const dual = new Array<number>(n).fill(0);
  let bias = 0;
  const lr = 0.04;
  const epochs = 55;

  for (let ep = 0; ep < epochs; ep++) {
    const stepLr = lr / (1 + ep * 0.03);
    for (let i = 0; i < n; i++) {
      let fx = bias;
      for (let j = 0; j < n; j++) {
        fx += dual[j] * K[i][j];
      }
      const margin = Y[i] * fx;
      if (margin < 1) {
        dual[i] = dual[i] * (1 - stepLr * 0.02) + stepLr * Y[i] * cVal * 0.18;
        dual[i] = Math.max(-cVal, Math.min(cVal, dual[i]));
        bias += stepLr * Y[i] * 0.15;
      } else {
        dual[i] *= 1 - stepLr * 0.02;
      }
    }
  }

  let correct = 0;
  let fpDefaultApproved = 0;
  let supportCount = 0;
  for (let i = 0; i < n; i++) {
    if (Math.abs(dual[i]) > 0.08) supportCount++;
    let fx = bias;
    for (let j = 0; j < n; j++) fx += dual[j] * K[i][j];
    const pred = fx >= 0 ? 1 : 0;
    if (pred === CREDIT_DATASET[i].approved) correct++;
    if (pred === 1 && CREDIT_DATASET[i].approved === 0) fpDefaultApproved++;
  }

  return {
    gamma,
    cVal,
    meanIncome: meanI,
    stdIncome: stdI,
    meanDebt: meanD,
    stdDebt: stdD,
    alphas: dual,
    bias,
    dataset: CREDIT_DATASET,
    supportCount,
    accuracy: correct / n,
    fpDefaultApproved,
  };
}

export function predictCreditSvm(
  model: CreditSvmModel,
  incomeK: number,
  debtRatio: number
): { score: number; approved: boolean } {
  const z = zCredit(
    incomeK,
    debtRatio,
    model.meanIncome,
    model.stdIncome,
    model.meanDebt,
    model.stdDebt
  );
  let fx = model.bias;
  for (let j = 0; j < model.dataset.length; j++) {
    if (Math.abs(model.alphas[j]) < 1e-4) continue;
    const zj = zCredit(
      model.dataset[j].incomeK,
      model.dataset[j].debtRatio,
      model.meanIncome,
      model.stdIncome,
      model.meanDebt,
      model.stdDebt
    );
    fx += model.alphas[j] * rbfKernel(z, zj, model.gamma);
  }
  return { score: fx, approved: fx >= 0 };
}

export function fitCreditLinearBaseline(): {
  accuracy: number;
  fpDefaultApproved: number;
  w0: number;
  w1: number;
  b: number;
  meanIncome: number;
  stdIncome: number;
  meanDebt: number;
  stdDebt: number;
} {
  const { meanI, stdI, meanD, stdD } = creditStats();
  const n = CREDIT_DATASET.length;
  let w0 = 0;
  let w1 = 0;
  let b = 0;
  const lr = 0.08;
  for (let ep = 0; ep < 120; ep++) {
    for (const r of CREDIT_DATASET) {
      const [z0, z1] = zCredit(r.incomeK, r.debtRatio, meanI, stdI, meanD, stdD);
      const y = r.approved === 1 ? 1 : -1;
      const m = y * (w0 * z0 + w1 * z1 + b);
      if (m < 1) {
        w0 += lr * (y * z0 - 0.02 * w0);
        w1 += lr * (y * z1 - 0.02 * w1);
        b += lr * y;
      } else {
        w0 *= 1 - lr * 0.02;
        w1 *= 1 - lr * 0.02;
      }
    }
  }
  let correct = 0;
  let fpDefaultApproved = 0;
  for (const r of CREDIT_DATASET) {
    const [z0, z1] = zCredit(r.incomeK, r.debtRatio, meanI, stdI, meanD, stdD);
    const pred = w0 * z0 + w1 * z1 + b >= 0 ? 1 : 0;
    if (pred === r.approved) correct++;
    if (pred === 1 && r.approved === 0) fpDefaultApproved++;
  }
  return {
    accuracy: correct / n,
    fpDefaultApproved,
    w0,
    w1,
    b,
    meanIncome: meanI,
    stdIncome: stdI,
    meanDebt: meanD,
    stdDebt: stdD,
  };
}

// =============================================================================
// CASO 11: DETECCIÓN DE ANOMALÍAS EN SENSORES (DBSCAN)
// =============================================================================

export interface SensorReading {
  id: number;
  vibration: number; // mm/s (0.5–12)
  tempC: number; // °C (40–115)
  isTrueAnomaly: boolean;
}

export interface SensorDbscanResult {
  eps: number;
  minPts: number;
  readings: SensorReading[];
  labels: number[]; // -1 anomalía, >= 0 cluster
  coreFlags: boolean[];
  clusterCount: number;
  anomaliesDetected: number;
  tp: number;
  fp: number;
  fn: number;
  precision: number;
  recall: number;
  f1: number;
  meanVib: number;
  stdVib: number;
  meanTemp: number;
  stdTemp: number;
}

const SENSOR_DATASET: SensorReading[] = (() => {
  const rng = createRng(4411);
  const rows: SensorReading[] = [];
  let id = 1;
  // Régimen eco
  for (let i = 0; i < 46; i++) {
    rows.push({
      id: id++,
      vibration: roundTo(Math.max(0.8, randNormal(rng, 2.3, 0.55)), 2),
      tempC: roundTo(Math.max(42, randNormal(rng, 56, 4.2)), 1),
      isTrueAnomaly: false,
    });
  }
  // Régimen pico
  for (let i = 0; i < 48; i++) {
    rows.push({
      id: id++,
      vibration: roundTo(Math.max(3.8, randNormal(rng, 6.0, 0.6)), 2),
      tempC: roundTo(Math.max(66, randNormal(rng, 83, 4.8)), 1),
      isTrueAnomaly: false,
    });
  }
  // 12 anomalías reales variadas
  const anomalies: [number, number][] = [
    [9.8, 104],
    [10.4, 98],
    [8.9, 109],
    [9.2, 54],
    [8.3, 59],
    [1.6, 95],
    [2.8, 101],
    [11.1, 82],
    [4.4, 111],
    [7.4, 46],
    [10.7, 68],
    [0.9, 79],
  ];
  for (const [v, t] of anomalies) {
    rows.push({ id: id++, vibration: v, tempC: t, isTrueAnomaly: true });
  }
  return rows;
})();

export function runSensorDbscan(eps = 0.65, minPts = 4): SensorDbscanResult {
  const n = SENSOR_DATASET.length;
  const meanVib = SENSOR_DATASET.reduce((s, r) => s + r.vibration, 0) / n;
  const meanTemp = SENSOR_DATASET.reduce((s, r) => s + r.tempC, 0) / n;
  const stdVib =
    Math.sqrt(
      SENSOR_DATASET.reduce((s, r) => s + (r.vibration - meanVib) ** 2, 0) / n
    ) || 1;
  const stdTemp =
    Math.sqrt(
      SENSOR_DATASET.reduce((s, r) => s + (r.tempC - meanTemp) ** 2, 0) / n
    ) || 1;

  const Z: [number, number][] = SENSOR_DATASET.map((r) => [
    (r.vibration - meanVib) / stdVib,
    (r.tempC - meanTemp) / stdTemp,
  ]);

  const neighborsOf = (idx: number): number[] => {
    const out: number[] = [];
    for (let j = 0; j < n; j++) {
      const dx = Z[idx][0] - Z[j][0];
      const dy = Z[idx][1] - Z[j][1];
      if (Math.sqrt(dx * dx + dy * dy) <= eps) out.push(j);
    }
    return out;
  };

  const labels = new Array<number>(n).fill(-2); // -2 no visitado
  const coreFlags = new Array<boolean>(n).fill(false);
  let clusterId = 0;

  for (let i = 0; i < n; i++) {
    if (labels[i] !== -2) continue;
    const nbrs = neighborsOf(i);
    if (nbrs.length < minPts) {
      labels[i] = -1;
      continue;
    }
    coreFlags[i] = true;
    labels[i] = clusterId;
    const queue = [...nbrs];
    const inQueue = new Set(nbrs);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (labels[cur] === -1) labels[cur] = clusterId;
      if (labels[cur] !== -2) continue;
      labels[cur] = clusterId;
      const curNbrs = neighborsOf(cur);
      if (curNbrs.length >= minPts) {
        coreFlags[cur] = true;
        for (const nxt of curNbrs) {
          if (!inQueue.has(nxt)) {
            inQueue.add(nxt);
            queue.push(nxt);
          }
        }
      }
    }
    clusterId++;
  }

  let tp = 0;
  let fp = 0;
  let fn = 0;
  let anomaliesDetected = 0;
  for (let i = 0; i < n; i++) {
    const predAnom = labels[i] === -1;
    if (predAnom) anomaliesDetected++;
    if (predAnom && SENSOR_DATASET[i].isTrueAnomaly) tp++;
    else if (predAnom && !SENSOR_DATASET[i].isTrueAnomaly) fp++;
    else if (!predAnom && SENSOR_DATASET[i].isTrueAnomaly) fn++;
  }
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 =
    precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return {
    eps,
    minPts,
    readings: SENSOR_DATASET,
    labels,
    coreFlags,
    clusterCount: clusterId,
    anomaliesDetected,
    tp,
    fp,
    fn,
    precision,
    recall,
    f1,
    meanVib,
    stdVib,
    meanTemp,
    stdTemp,
  };
}

export function evaluateSensorPoint(
  model: SensorDbscanResult,
  vibration: number,
  tempC: number
): { isAnomaly: boolean; minCoreDist: number; nearestCluster: number } {
  const zv = (vibration - model.meanVib) / model.stdVib;
  const zt = (tempC - model.meanTemp) / model.stdTemp;
  let minCoreDist = Infinity;
  let nearestCluster = -1;
  for (let i = 0; i < model.readings.length; i++) {
    if (!model.coreFlags[i]) continue;
    const r = model.readings[i];
    const d = Math.sqrt(
      (zv - (r.vibration - model.meanVib) / model.stdVib) ** 2 +
        (zt - (r.tempC - model.meanTemp) / model.stdTemp) ** 2
    );
    if (d < minCoreDist) {
      minCoreDist = d;
      nearestCluster = model.labels[i];
    }
  }
  return {
    isAnomaly: minCoreDist > model.eps,
    minCoreDist,
    nearestCluster,
  };
}

// =============================================================================
// CASO 12: INSPECCIÓN VISUAL CON CNN 2D (Convolución 3×3 + ReLU + Max-Pool)
// =============================================================================

export type VisionPresetId = "sana" | "grieta-vertical" | "mancha-borde";
export type KernelId = "vertical" | "horizontal" | "laplaciano" | "suavizado";

export const VISION_KERNELS: Record<
  KernelId,
  { id: KernelId; label: string; description: string; weights: number[][] }
> = {
  vertical: {
    id: "vertical",
    label: "Borde vertical",
    description: "Se activa con grietas o rayas verticales.",
    weights: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
  },
  horizontal: {
    id: "horizontal",
    label: "Borde horizontal",
    description: "Se activa con fisuras o marcas horizontales.",
    weights: [
      [-1, -1, -1],
      [0, 0, 0],
      [1, 1, 1],
    ],
  },
  laplaciano: {
    id: "laplaciano",
    label: "Detector de puntos",
    description: "Resalta manchas o poros aislados en cualquier dirección.",
    weights: [
      [0, -1, 0],
      [-1, 4, -1],
      [0, -1, 0],
    ],
  },
  suavizado: {
    id: "suavizado",
    label: "Suavizado medio",
    description: "Promedia vecinos y atenúa detalles finos o grietas.",
    weights: [
      [0.11, 0.11, 0.11],
      [0.11, 0.11, 0.11],
      [0.11, 0.11, 0.11],
    ],
  },
};

export function createVisionPreset(id: VisionPresetId): number[][] {
  const grid = Array.from({ length: 10 }, () => new Array<number>(10).fill(0));
  if (id === "sana") {
    return grid;
  }
  if (id === "grieta-vertical") {
    for (let r = 2; r <= 7; r++) {
      grid[r][4] = 1;
      grid[r][5] = 0.85;
    }
    return grid;
  }
  // mancha-borde
  for (let r = 2; r <= 4; r++) {
    for (let c = 6; c <= 8; c++) {
      grid[r][c] = r === 3 && c === 7 ? 1 : 0.65;
    }
  }
  return grid;
}

export function runInspectionCnn(
  grid: number[][],
  kernelId: KernelId,
  applyRelu = true
): {
  featureMap: number[][]; // 8×8
  pooledMap: number[][]; // 4×4
  maxActivation: number;
  isDefective: boolean;
} {
  const k = VISION_KERNELS[kernelId].weights;
  const featureMap: number[][] = Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 8 }, (_, c) => {
      let sum = 0;
      for (let u = 0; u < 3; u++) {
        for (let v = 0; v < 3; v++) {
          sum += (grid[r + u]?.[c + v] ?? 0) * k[u][v];
        }
      }
      return applyRelu ? Math.max(0, sum) : sum;
    })
  );

  const pooledMap: number[][] = Array.from({ length: 4 }, (_, r) =>
    Array.from({ length: 4 }, (_, c) => {
      return Math.max(
        featureMap[r * 2][c * 2],
        featureMap[r * 2][c * 2 + 1],
        featureMap[r * 2 + 1][c * 2],
        featureMap[r * 2 + 1][c * 2 + 1]
      );
    })
  );

  let maxActivation = -Infinity;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (pooledMap[r][c] > maxActivation) maxActivation = pooledMap[r][c];
    }
  }

  return {
    featureMap,
    pooledMap,
    maxActivation,
    isDefective: maxActivation >= 1.2,
  };
}

// =============================================================================
// CASO 13: OPTIMIZACIÓN DE RUTAS EN ALMACÉN (Q-Learning Tabular 5×5)
// =============================================================================

export type WarehouseAction = 0 | 1 | 2 | 3; // 0:N, 1:E, 2:S, 3:O

const DR = [-1, 0, 1, 0];
const DC = [0, 1, 0, -1];
export const ACTION_ARROWS = ["↑", "→", "↓", "←"] as const;

const CONGESTED_CELLS = new Set(["1,2", "2,2", "2,1"]);

export function isWarehouseCongested(r: number, c: number): boolean {
  return CONGESTED_CELLS.has(`${r},${c}`);
}

export interface WarehouseQlResult {
  qTable: number[][][]; // 5x5x4
  values: number[][]; // 5x5 V(s)
  policy: WarehouseAction[][]; // 5x5
  path: [number, number][];
  reachedGoal: boolean;
  pathReward: number;
  pathSteps: number;
  naiveReward: number;
  episodeRewards: number[];
}

export function trainWarehouseQLearning(options: {
  episodes: number;
  gamma: number;
  epsilon?: number;
  congested?: boolean;
}): WarehouseQlResult {
  const { episodes, gamma, epsilon = 0.25, congested = true } = options;
  const rng = createRng(4413);
  const alpha = 0.35;
  const penalty = congested ? -7 : -2;

  const qTable: number[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => [0, 0, 0, 0])
  );
  const episodeRewards: number[] = [];

  for (let ep = 0; ep < episodes; ep++) {
    let r = 0;
    let c = 0;
    let total = 0;
    const epEps = Math.max(0.05, epsilon * (1 - ep / (episodes * 1.15)));

    for (let step = 0; step < 30; step++) {
      let a: WarehouseAction;
      if (rng() < epEps) {
        a = Math.floor(rng() * 4) as WarehouseAction;
      } else {
        const qs = qTable[r][c];
        let bestA = 0;
        for (let k = 1; k < 4; k++) {
          if (qs[k] > qs[bestA]) bestA = k;
        }
        a = bestA as WarehouseAction;
      }

      const nr = Math.max(0, Math.min(4, r + DR[a]));
      const nc = Math.max(0, Math.min(4, c + DC[a]));
      const isGoal = nr === 4 && nc === 4;
      const rew = isGoal
        ? 20
        : isWarehouseCongested(nr, nc)
          ? penalty
          : -1;

      const maxNext = isGoal ? 0 : Math.max(...qTable[nr][nc]);
      qTable[r][c][a] += alpha * (rew + gamma * maxNext - qTable[r][c][a]);
      total += rew;
      r = nr;
      c = nc;
      if (isGoal) break;
    }
    episodeRewards.push(total);
  }

  const values: number[][] = Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 5 }, (_, c) =>
      r === 4 && c === 4 ? 20 : Math.max(...qTable[r][c])
    )
  );
  const policy: WarehouseAction[][] = Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 5 }, (_, c) => {
      let bestA = 0;
      for (let k = 1; k < 4; k++) {
        if (qTable[r][c][k] > qTable[r][c][bestA]) bestA = k;
      }
      return bestA as WarehouseAction;
    })
  );

  // Seguir la política greedy desde (0,0)
  const path: [number, number][] = [[0, 0]];
  const visited = new Set(["0,0"]);
  let cr = 0;
  let cc = 0;
  let pathReward = 0;
  let reachedGoal = false;

  for (let s = 0; s < 20; s++) {
    const a = policy[cr][cc];
    const nr = Math.max(0, Math.min(4, cr + DR[a]));
    const nc = Math.max(0, Math.min(4, cc + DC[a]));
    const key = `${nr},${nc}`;
    const isGoal = nr === 4 && nc === 4;
    const rew = isGoal ? 20 : isWarehouseCongested(nr, nc) ? penalty : -1;
    pathReward += rew;
    path.push([nr, nc]);
    cr = nr;
    cc = nc;
    if (isGoal) {
      reachedGoal = true;
      break;
    }
    if (visited.has(key)) break;
    visited.add(key);
  }

  // Ruta miope directa (diagonal/centro atravesando (1,2) y (2,2))
  const naiveCoords: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 2],
    [2, 2],
    [3, 2],
    [3, 3],
    [4, 3],
    [4, 4],
  ];
  const naiveReward = naiveCoords.reduce((acc, [r, c]) => {
    if (r === 4 && c === 4) return acc + 20;
    return acc + (isWarehouseCongested(r, c) ? penalty : -1);
  }, 0);

  return {
    qTable,
    values,
    policy,
    path,
    reachedGoal,
    pathReward,
    pathSteps: path.length - 1,
    naiveReward,
    episodeRewards,
  };
}

// =============================================================================
// CASO 14: PRIORIZACIÓN DE TICKETS (Self-Attention Q·Kᵀ/√dₖ)
// =============================================================================

export type TicketId = "caida" | "cobro" | "negacion";

export interface SupportTicket {
  id: TicketId;
  label: string;
  text: string;
  tokens: string[];
  truePriority: "Crítica" | "Normal" | "Baja";
}

export const SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: "caida",
    label: "Caída de sistema",
    text: "Sistema caído hoy clientes sin acceso",
    tokens: ["Sistema", "caído", "hoy", "clientes", "sin", "acceso"],
    truePriority: "Crítica",
  },
  {
    id: "cobro",
    label: "Cobro duplicado",
    text: "Cobro duplicado en factura urgente hoy",
    tokens: ["Cobro", "duplicado", "en", "factura", "urgente", "hoy"],
    truePriority: "Crítica",
  },
  {
    id: "negacion",
    label: "Falsa alarma (negada)",
    text: "Consulta factura no hubo cobro duplicado",
    tokens: ["Consulta", "factura", "no", "hubo", "cobro", "duplicado"],
    truePriority: "Normal",
  },
];

// Embeddings 4D: [urgencia, negación, finanzas/técnico, contexto temporal/consulta]
const TOKEN_EMB: Record<string, [number, number, number, number]> = {
  Sistema: [0.2, 0.0, 0.9, 0.1],
  caído: [0.95, 0.0, 0.7, 0.3],
  hoy: [0.45, 0.0, 0.1, 0.9],
  clientes: [0.35, 0.0, 0.4, 0.2],
  sin: [0.3, 0.85, 0.2, 0.1],
  acceso: [0.65, 0.0, 0.8, 0.2],
  Cobro: [0.6, 0.0, 0.95, 0.1],
  cobro: [0.6, 0.0, 0.95, 0.1],
  duplicado: [0.85, 0.0, 0.8, 0.2],
  en: [0.05, 0.0, 0.05, 0.2],
  factura: [0.2, 0.0, 0.75, 0.4],
  urgente: [0.98, 0.0, 0.2, 0.8],
  Consulta: [0.05, 0.15, 0.1, 0.95],
  no: [0.1, 1.0, 0.05, 0.35],
  hubo: [0.05, 0.55, 0.05, 0.5],
};

function softmax(vals: number[]): number[] {
  const m = Math.max(...vals);
  const exps = vals.map((v) => Math.exp(v - m));
  const sum = exps.reduce((s, e) => s + e, 0) || 1;
  return exps.map((e) => e / sum);
}

export interface AttentionTicketResult {
  ticket: SupportTicket;
  weights: number[][]; // N x N
  bowScore: number; // score ingenuo sin contexto
  attentionScore: number; // score contextual con atenuación de negación
  priority: "Crítica" | "Normal" | "Baja";
  bowPriority: "Crítica" | "Normal" | "Baja";
  maxWeight: number;
}

export function runTicketAttention(
  ticketId: TicketId,
  temperature = 0.8
): AttentionTicketResult {
  const ticket =
    SUPPORT_TICKETS.find((t) => t.id === ticketId) ?? SUPPORT_TICKETS[0];
  const embs = ticket.tokens.map(
    (tok) => TOKEN_EMB[tok] ?? [0.1, 0.0, 0.1, 0.1]
  );

  // Proyección Q, K, V ligera y determinista
  const Q = embs.map((e) => [e[0] * 1.4, e[1] * 1.5, e[2] * 1.2, e[3] * 1.0]);
  const K = embs.map((e) => [e[0] * 1.3, e[1] * 1.6, e[2] * 1.3, e[3] * 0.9]);
  const scale = Math.sqrt(4) * Math.max(0.25, temperature);

  const weights = Q.map((q) => {
    const logits = K.map((k) => {
      const dot = q[0] * k[0] + q[1] * k[1] + q[2] * k[2] + q[3] * k[3];
      return dot / scale;
    });
    return softmax(logits);
  });

  // Calcular score ingenuo (Bag-of-Words): solo suma urgencia bruta
  const bowScore = Math.min(
    1,
    embs.reduce((s, e) => s + e[0], 0) / 2.2
  );
  const bowPriority =
    bowScore >= 0.6 ? "Crítica" : bowScore >= 0.35 ? "Normal" : "Baja";

  // Score contextual: pondera urgencia de cada token según cuánto atiende a negación ("no"/"hubo")
  const hasStrongNeg = ticket.tokens.some((t) => t === "no");
  const contextScores = embs.map((e, i) => {
    let negAttn = 0;
    let urgAttn = 0;
    for (let j = 0; j < embs.length; j++) {
      negAttn += weights[i][j] * embs[j][1];
      urgAttn += weights[i][j] * embs[j][0];
    }
    const damped =
      hasStrongNeg && e[0] >= 0.5
        ? (e[0] * 0.45 + urgAttn * 0.35) * Math.max(0.22, 1 - negAttn * 1.2)
        : e[0] * 0.55 + urgAttn * 0.45;
    return damped;
  });

  const attentionScore = Math.max(
    0,
    Math.min(1, contextScores.reduce((s, v) => s + v, 0) / 2.15)
  );
  const priority =
    attentionScore >= 0.58
      ? "Crítica"
      : attentionScore >= 0.25
        ? "Normal"
        : "Baja";

  let maxWeight = 0;
  for (const row of weights) {
    for (const w of row) {
      if (w > maxWeight) maxWeight = w;
    }
  }

  return {
    ticket,
    weights,
    bowScore,
    attentionScore,
    priority,
    bowPriority,
    maxWeight,
  };
}
