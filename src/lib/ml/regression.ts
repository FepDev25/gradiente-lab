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
