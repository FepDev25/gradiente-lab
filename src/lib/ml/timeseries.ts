export type TimeSeriesPresetId = "ventas" | "energia" | "tendencia";

export interface TimeSeriesDataset {
  id: TimeSeriesPresetId;
  label: string;
  description: string;
  period: number;
  train: number[];
  test: number[];
}

function createTsRng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSeries(
  len: number,
  seed: number,
  fn: (t: number) => number,
  noise: number
): number[] {
  const rng = createTsRng(seed);
  return Array.from({ length: len }, (_, t) => {
    const u1 = Math.max(1e-7, rng());
    const u2 = rng();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return Number((fn(t) + z * noise).toFixed(2));
  });
}

const ventasAll = buildSeries(
  48,
  11,
  (t) => 100 + 2.1 * t + 18 * Math.sin((2 * Math.PI * t) / 12) - 7 * Math.cos((4 * Math.PI * t) / 12),
  4.2
);

const energiaAll = buildSeries(
  48,
  23,
  (t) => 220 + 0.9 * t + 34 * Math.cos((2 * Math.PI * t) / 12),
  5.5
);

const tendenciaAll = buildSeries(
  48,
  37,
  (t) => 50 + 1.85 * t + 3 * Math.sin((2 * Math.PI * t) / 12),
  2.4
);

export const TIMESERIES_PRESETS: TimeSeriesDataset[] = [
  {
    id: "ventas",
    label: "Ventas mensuales",
    description: "Tendencia creciente clara con fuerte ciclo estacional cada 12 meses.",
    period: 12,
    train: ventasAll.slice(0, 36),
    test: ventasAll.slice(36),
  },
  {
    id: "energia",
    label: "Demanda eléctrica",
    description: "Estacionalidad muy marcada entre picos de invierno y verano.",
    period: 12,
    train: energiaAll.slice(0, 36),
    test: energiaAll.slice(36),
  },
  {
    id: "tendencia",
    label: "Tendencia suave",
    description: "Serie dominada por pendiente continua; excelente para ver d = 0 vs. d = 1.",
    period: 12,
    train: tendenciaAll.slice(0, 36),
    test: tendenciaAll.slice(36),
  },
];

export interface DecompositionResult {
  trend: (number | null)[];
  seasonal: number[];
  residual: (number | null)[];
}

export function decomposeAdditive(
  values: number[],
  period: number
): DecompositionResult {
  const n = values.length;
  const half = Math.floor(period / 2);
  const trend: (number | null)[] = Array(n).fill(null);

  for (let i = half; i < n - half; i++) {
    let sum = 0;
    for (let j = i - half; j < i + half; j++) sum += values[j];
    trend[i] = sum / period;
  }

  const seasonalSums = Array(period).fill(0);
  const seasonalCounts = Array(period).fill(0);
  for (let i = 0; i < n; i++) {
    const tr = trend[i];
    if (tr !== null) {
      const sIdx = i % period;
      seasonalSums[sIdx] += values[i] - tr;
      seasonalCounts[sIdx]++;
    }
  }
  const rawSeason = seasonalSums.map((s, idx) =>
    seasonalCounts[idx] > 0 ? s / seasonalCounts[idx] : 0
  );
  const meanSeason = rawSeason.reduce((s, v) => s + v, 0) / period;
  const centeredSeason = rawSeason.map((v) => v - meanSeason);

  const seasonal = values.map((_, i) => centeredSeason[i % period]);
  const residual = values.map((v, i) =>
    trend[i] === null ? null : v - (trend[i] as number) - seasonal[i]
  );

  return { trend, seasonal, residual };
}

export interface ForecastResult {
  forecast: number[];
  lower95: number[];
  upper95: number[];
  mae: number;
  rmse: number;
}

function evalForecastErrors(forecast: number[], actual: number[]) {
  const n = Math.min(forecast.length, actual.length);
  if (n === 0) return { mae: 0, rmse: 0 };
  let absSum = 0;
  let sqSum = 0;
  for (let i = 0; i < n; i++) {
    const err = forecast[i] - actual[i];
    absSum += Math.abs(err);
    sqSum += err * err;
  }
  return { mae: absSum / n, rmse: Math.sqrt(sqSum / n) };
}

export function forecastHoltWinters(
  train: number[],
  test: number[],
  options: { alpha: number; beta: number; gamma: number; period: number }
): ForecastResult {
  const { alpha, beta, gamma, period } = options;
  const n = train.length;
  const h = test.length;
  const m = Math.max(2, Math.min(period, Math.floor(n / 2)));

  let level = train.slice(0, m).reduce((s, v) => s + v, 0) / m;
  let trend =
    (train.slice(m, 2 * m).reduce((s, v) => s + v, 0) / m - level) / m;
  const season = Array.from({ length: m }, (_, i) => train[i] - level);

  let sqRes = 0;
  for (let t = 0; t < n; t++) {
    const sIdx = t % m;
    const pred = level + trend + season[sIdx];
    const err = train[t] - pred;
    sqRes += err * err;

    const prevLevel = level;
    level = alpha * (train[t] - season[sIdx]) + (1 - alpha) * (level + trend);
    trend = beta * (level - prevLevel) + (1 - beta) * trend;
    season[sIdx] = gamma * (train[t] - level) + (1 - gamma) * season[sIdx];
  }

  const sigma = Math.sqrt(sqRes / Math.max(1, n));
  const forecast: number[] = [];
  const lower95: number[] = [];
  const upper95: number[] = [];

  for (let step = 1; step <= h; step++) {
    const sVal = season[(n + step - 1) % m];
    const f = level + step * trend + sVal;
    const margin = 1.96 * sigma * Math.sqrt(1 + 0.1 * step);
    forecast.push(f);
    lower95.push(f - margin);
    upper95.push(f + margin);
  }

  const { mae, rmse } = evalForecastErrors(forecast, test);
  return { forecast, lower95, upper95, mae, rmse };
}

function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let maxR = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(M[r][i]) > Math.abs(M[maxR][i])) maxR = r;
    }
    [M[i], M[maxR]] = [M[maxR], M[i]];
    const piv = Math.abs(M[i][i]) < 1e-8 ? 1e-8 : M[i][i];
    for (let c = i; c <= n; c++) M[i][c] /= piv;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = M[r][i];
      for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
    }
  }
  return M.map((row) => row[n]);
}

function difference(series: number[], d: number): number[] {
  let curr = [...series];
  for (let k = 0; k < d; k++) {
    const next: number[] = [];
    for (let i = 1; i < curr.length; i++) next.push(curr[i] - curr[i - 1]);
    curr = next;
  }
  return curr;
}

export function forecastArima(
  train: number[],
  test: number[],
  options: { p: number; d: number; q: number }
): ForecastResult {
  const { p, d, q } = options;
  const h = test.length;
  const diffed = difference(train, d);
  const mean = diffed.reduce((s, v) => s + v, 0) / Math.max(1, diffed.length);
  const centered = diffed.map((v) => v - mean);

  let phi: number[] = [];
  if (p > 0 && centered.length > p + 2) {
    const A = Array.from({ length: p }, () => Array(p).fill(0));
    const b = Array(p).fill(0);
    for (let t = p; t < centered.length; t++) {
      for (let i = 0; i < p; i++) {
        b[i] += centered[t - i - 1] * centered[t];
        for (let j = 0; j < p; j++) {
          A[i][j] += centered[t - i - 1] * centered[t - j - 1];
        }
      }
    }
    for (let i = 0; i < p; i++) A[i][i] += 1e-2;
    phi = solveLinear(A, b).map((c) => Math.max(-0.92, Math.min(0.92, c)));
  }

  // Estimate residuals for MA(q) damping
  const residuals: number[] = [];
  for (let t = 0; t < centered.length; t++) {
    let pred = 0;
    for (let i = 0; i < phi.length; i++) {
      if (t - i - 1 >= 0) pred += phi[i] * centered[t - i - 1];
    }
    residuals.push(centered[t] - pred);
  }
  const sigma = Math.sqrt(
    residuals.reduce((s, r) => s + r * r, 0) / Math.max(1, residuals.length)
  );

  // Forecast on differenced scale
  const hist = [...centered];
  const resHist = [...residuals];
  const fDiff: number[] = [];
  for (let step = 0; step < h; step++) {
    let val = 0;
    for (let i = 0; i < phi.length; i++) {
      val += phi[i] * (hist[hist.length - 1 - i] ?? 0);
    }
    for (let j = 0; j < q; j++) {
      const idx = resHist.length - 1 - j;
      if (idx >= 0) val += 0.25 * (resHist[idx] ?? 0) * Math.pow(0.7, step + j);
    }
    hist.push(val);
    resHist.push(0);
    fDiff.push(val + mean);
  }

  // Integrate back d times
  let forecast = fDiff;
  if (d === 1) {
    let last = train[train.length - 1];
    forecast = fDiff.map((dv) => {
      last += dv;
      return last;
    });
  } else if (d >= 2) {
    let lastDiff = train[train.length - 1] - train[train.length - 2];
    let lastVal = train[train.length - 1];
    forecast = fDiff.map((ddv) => {
      lastDiff += ddv * 0.5;
      lastVal += lastDiff;
      return lastVal;
    });
  }

  const lower95 = forecast.map((f, i) => f - 1.96 * sigma * Math.sqrt(i + 1));
  const upper95 = forecast.map((f, i) => f + 1.96 * sigma * Math.sqrt(i + 1));
  const { mae, rmse } = evalForecastErrors(forecast, test);

  return { forecast, lower95, upper95, mae, rmse };
}
