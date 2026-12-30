import { createRng, randNormal, roundTo } from "./prng";
import {
  assignClusters,
  computeInertia,
  initCentroids,
  updateCentroids,
  type Centroid,
  type Point2D,
} from "@/lib/ml/kmeans";
import { cosineSimilarity } from "@/lib/ml/deep";
import { decomposeAdditive, forecastHoltWinters } from "@/lib/ml/timeseries";

// =============================================================================
// CASO 5: SEGMENTACIÓN DE CLIENTES (K-Means estandarizado vs sin escalar)
// =============================================================================

export interface CustomerRow {
  id: number;
  frequency: number; // compras/año (1–24)
  avgSpend: number; // € (20–340)
}

export interface ClusterSummary {
  clusterId: number;
  label: string;
  description: string;
  color: string;
  count: number;
  centroidFreq: number;
  centroidSpend: number;
  centroidZ: [number, number];
}

export interface SegmentationModel {
  k: 3 | 4;
  customers: CustomerRow[];
  assignments: number[];
  summaries: ClusterSummary[];
  meanFreq: number;
  stdFreq: number;
  meanSpend: number;
  stdSpend: number;
  inertia: number;
}

export interface CustomerClassification {
  clusterId: number;
  label: string;
  description: string;
  color: string;
  distances: {
    clusterId: number;
    label: string;
    color: string;
    distanceZ: number;
  }[];
}

const SEG_COLORS = ["#2563EB", "#059669", "#D97706", "#7C3AED"] as const;

const CUSTOMERS_DATASET: CustomerRow[] = (() => {
  const rng = createRng(4305);
  const rows: CustomerRow[] = [];
  const groups = [
    { n: 40, fMean: 3.2, fStd: 1.2, sMean: 46, sStd: 14 }, // Ocasionales
    { n: 42, fMean: 16.5, fStd: 2.6, sMean: 76, sStd: 18 }, // Fieles frecuentes
    { n: 24, fMean: 6.2, fStd: 1.8, sMean: 235, sStd: 34 }, // Alto valor
    { n: 14, fMean: 19.2, fStd: 2.2, sMean: 278, sStd: 28 }, // VIP recurrentes
  ];

  let id = 1;
  for (const g of groups) {
    for (let i = 0; i < g.n; i++) {
      rows.push({
        id: id++,
        frequency: roundTo(Math.max(1, Math.min(24, randNormal(rng, g.fMean, g.fStd))), 1),
        avgSpend: Math.round(Math.max(20, Math.min(340, randNormal(rng, g.sMean, g.sStd)))),
      });
    }
  }
  return rows;
})();

function avg(arr: number[]): number {
  return arr.reduce((s, v) => s + v, 0) / Math.max(1, arr.length);
}

function sd(arr: number[], m: number): number {
  const v = arr.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, arr.length);
  return Math.max(1e-6, Math.sqrt(v));
}

function semanticClusterLabel(
  freq: number,
  spend: number,
  k: 3 | 4
): { label: string; description: string } {
  if (k === 3) {
    if (spend >= 180) {
      return {
        label: "Alto valor",
        description: "Ticket elevado; conviene atención personalizada y acceso anticipado.",
      };
    }
    if (freq >= 10) {
      return {
        label: "Fiel frecuente",
        description: "Compra con regularidad y ticket medio; ideal para programas de puntos.",
      };
    }
    return {
      label: "Ocasional",
      description: "Baja frecuencia y ticket contenido; apto para campañas de activación.",
    };
  }

  if (spend >= 190 && freq >= 12) {
    return {
      label: "VIP recurrente",
      description: "Alta frecuencia y gasto elevado; prioridad en retención y lanzamientos.",
    };
  }
  if (spend >= 170) {
    return {
      label: "Alto ticket",
      description: "Pocas compras al año pero importes altos; cuidar la postventa.",
    };
  }
  if (freq >= 10) {
    return {
      label: "Fiel semanal",
      description: "Cliente constante de gasto moderado; buen candidato a suscripción.",
    };
  }
  return {
    label: "Ocasional",
    description: "Compras esporádicas; enfocar recordatorios estacionales sin exceso.",
  };
}

export function fitCustomerSegmentation(k: 3 | 4): SegmentationModel {
  const data = CUSTOMERS_DATASET;
  const freqs = data.map((d) => d.frequency);
  const spends = data.map((d) => d.avgSpend);
  const meanFreq = avg(freqs);
  const stdFreq = sd(freqs, meanFreq);
  const meanSpend = avg(spends);
  const stdSpend = sd(spends, meanSpend);

  const zPoints: Point2D[] = data.map((d) => ({
    x: (d.frequency - meanFreq) / stdFreq,
    y: (d.avgSpend - meanSpend) / stdSpend,
  }));

  let centroids: Centroid[] = initCentroids(zPoints, k, "kmeans++", 4350 + k);
  let assignments = assignClusters(zPoints, centroids);

  for (let iter = 0; iter < 20; iter++) {
    const { next, maxShift } = updateCentroids(zPoints, assignments, centroids);
    centroids = next;
    assignments = assignClusters(zPoints, centroids);
    if (maxShift < 1e-4) break;
  }

  const inertia = computeInertia(zPoints, assignments, centroids);

  // Construimos resúmenes ordenados por (gasto * 0.5 + frecuencia) para estabilidad visual
  const rawSummaries = centroids.map((c, rawIdx) => {
    const count = assignments.filter((a) => a === rawIdx).length;
    const cFreq = c.x * stdFreq + meanFreq;
    const cSpend = c.y * stdSpend + meanSpend;
    const meta = semanticClusterLabel(cFreq, cSpend, k);
    return {
      rawIdx,
      count,
      centroidFreq: cFreq,
      centroidSpend: cSpend,
      centroidZ: [c.x, c.y] as [number, number],
      label: meta.label,
      description: meta.description,
      sortKey: cSpend / 340 + cFreq / 24,
    };
  });

  rawSummaries.sort((a, b) => a.sortKey - b.sortKey);

  const remap = new Map<number, number>();
  const summaries: ClusterSummary[] = rawSummaries.map((s, idx) => {
    remap.set(s.rawIdx, idx);
    return {
      clusterId: idx,
      label: s.label,
      description: s.description,
      color: SEG_COLORS[idx % SEG_COLORS.length],
      count: s.count,
      centroidFreq: roundTo(s.centroidFreq, 1),
      centroidSpend: Math.round(s.centroidSpend),
      centroidZ: s.centroidZ,
    };
  });

  const remappedAssignments = assignments.map((a) => remap.get(a) ?? 0);

  return {
    k,
    customers: data,
    assignments: remappedAssignments,
    summaries,
    meanFreq,
    stdFreq,
    meanSpend,
    stdSpend,
    inertia,
  };
}

export function clusterWithoutScaling(k = 3): {
  customers: CustomerRow[];
  assignments: number[];
} {
  const data = CUSTOMERS_DATASET;
  const rawPts: Point2D[] = data.map((d) => ({ x: d.frequency, y: d.avgSpend }));
  let centroids = initCentroids(rawPts, k, "kmeans++", 4359);
  let assignments = assignClusters(rawPts, centroids);
  for (let iter = 0; iter < 15; iter++) {
    const { next, maxShift } = updateCentroids(rawPts, assignments, centroids);
    centroids = next;
    assignments = assignClusters(rawPts, centroids);
    if (maxShift < 1e-3) break;
  }
  return { customers: data, assignments };
}

export function classifyCustomer(
  model: SegmentationModel,
  frequency: number,
  avgSpend: number
): CustomerClassification {
  const zx = (frequency - model.meanFreq) / model.stdFreq;
  const zy = (avgSpend - model.meanSpend) / model.stdSpend;

  const distances = model.summaries.map((s) => {
    const dx = zx - s.centroidZ[0];
    const dy = zy - s.centroidZ[1];
    return {
      clusterId: s.clusterId,
      label: s.label,
      color: s.color,
      distanceZ: Math.sqrt(dx * dx + dy * dy),
    };
  });

  distances.sort((a, b) => a.distanceZ - b.distanceZ);
  const winner = model.summaries[distances[0].clusterId];

  return {
    clusterId: winner.clusterId,
    label: winner.label,
    description: winner.description,
    color: winner.color,
    distances,
  };
}

// =============================================================================
// CASO 6: RECOMENDADOR DE CONTENIDO (Embeddings 4D + Similitud Coseno)
// =============================================================================

export interface ContentItem {
  id: string;
  title: string;
  genreTag: string;
  duration: string;
  summary: string;
  vec: [number, number, number, number]; // [scifi, drama, documental, comedia]
}

export interface RankedContentItem extends ContentItem {
  similarity: number;
  angleDeg: number;
  proj2D: [number, number]; // [ficción vs documental, drama vs comedia/scifi]
}

export const CONTENT_CATALOG: ContentItem[] = [
  {
    id: "orbita-cero",
    title: "Órbita Cero",
    genreTag: "Ciencia ficción",
    duration: "128 min",
    summary: "Una tripulación investiga una señal repetida tras la cara oculta de la Luna.",
    vec: [0.95, 0.4, 0.15, 0.05],
  },
  {
    id: "cartas-invierno",
    title: "Cartas de Invierno",
    genreTag: "Drama",
    duration: "112 min",
    summary: "Dos hermanos reconstruyen la memoria familiar tras hallar un baúl de cartas.",
    vec: [0.05, 0.94, 0.22, 0.12],
  },
  {
    id: "atlas-clima",
    title: "Atlas del Clima",
    genreTag: "Documental",
    duration: "84 min",
    summary: "Cómo las corrientes oceánicas modelan la vida de las ciudades costeras.",
    vec: [0.2, 0.18, 0.96, 0.05],
  },
  {
    id: "vecinos-4",
    title: "Vecinos del 4º",
    genreTag: "Comedia",
    duration: "96 min",
    summary: "Enredos cotidianos en un edificio cuya junta de vecinos se descontrola.",
    vec: [0.05, 0.32, 0.06, 0.95],
  },
  {
    id: "archivo-lunar",
    title: "Archivo Lunar",
    genreTag: "Sci-Fi · Doc.",
    duration: "92 min",
    summary: "Historia real y ficción especulativa sobre la colonización espacial.",
    vec: [0.84, 0.25, 0.85, 0.05],
  },
  {
    id: "cronicas-barrio",
    title: "Crónicas de Barrio",
    genreTag: "Drama · Doc.",
    duration: "105 min",
    summary: "Retrato cercano de pequeños comercios que sobreviven a la transformación urbana.",
    vec: [0.08, 0.78, 0.74, 0.18],
  },
  {
    id: "codigo-risas",
    title: "Código de Risas",
    genreTag: "Comedia · Sci-Fi",
    duration: "98 min",
    summary: "Un asistente doméstico demasiado literal revoluciona la rutina de una pareja.",
    vec: [0.76, 0.2, 0.08, 0.86],
  },
  {
    id: "la-sobremesa",
    title: "La Sobremesa",
    genreTag: "Comedia · Drama",
    duration: "104 min",
    summary: "Una cena de aniversario destapa secretos familiares en clave de humor.",
    vec: [0.05, 0.72, 0.1, 0.82],
  },
  {
    id: "horizontes-energia",
    title: "Horizontes de Energía",
    genreTag: "Documental",
    duration: "76 min",
    summary: "Ingenieros y comunidades rurales construyen microrredes eléctricas autónomas.",
    vec: [0.35, 0.15, 0.92, 0.08],
  },
  {
    id: "estacion-sur",
    title: "Estación Sur",
    genreTag: "Drama · Sci-Fi",
    duration: "121 min",
    summary: "Un tren nocturno conecta dos ciudades afectadas por anomalías del tiempo.",
    vec: [0.82, 0.84, 0.12, 0.08],
  },
  {
    id: "turistas-accidente",
    title: "Turistas por Accidente",
    genreTag: "Comedia",
    duration: "91 min",
    summary: "Un intercambio de maletas convierte un viaje de trabajo en una ruta absurda.",
    vec: [0.12, 0.24, 0.18, 0.93],
  },
  {
    id: "ciencia-cocina",
    title: "Ciencia en la Cocina",
    genreTag: "Doc. · Comedia",
    duration: "68 min",
    summary: "Física cotidiana y humor para explicar por qué cada receta funciona.",
    vec: [0.22, 0.12, 0.86, 0.68],
  },
];

function project4Dto2D(v: [number, number, number, number]): [number, number] {
  // Normalizamos L2 para proyectar dirección en el círculo unitario
  const norm = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3]);
  if (norm < 1e-8) return [0, 0];
  const n = [v[0] / norm, v[1] / norm, v[2] / norm, v[3] / norm];
  // Eje X: Documental/Realidad (+) vs Ciencia ficción/Ficción (-)
  // Eje Y: Comedia (+) vs Drama (-)
  const x = (n[2] - n[0]) * 0.95 + (n[3] - n[1]) * 0.18;
  const y = (n[3] - n[1]) * 0.95 + (n[0] - n[2]) * 0.12;
  const len2D = Math.sqrt(x * x + y * y);
  if (len2D > 1) return [x / len2D, y / len2D];
  return [x, y];
}

export function rankContentByCosine(
  userPrefs: [number, number, number, number]
): {
  ranked: RankedContentItem[];
  userProj2D: [number, number];
  userNorm: number;
} {
  const userNorm = Math.sqrt(
    userPrefs[0] ** 2 + userPrefs[1] ** 2 + userPrefs[2] ** 2 + userPrefs[3] ** 2
  );

  const ranked: RankedContentItem[] = CONTENT_CATALOG.map((item) => {
    const sim = userNorm < 1e-6 ? 0 : cosineSimilarity(userPrefs, item.vec);
    const clamped = Math.max(-1, Math.min(1, sim));
    const angleDeg = (Math.acos(clamped) * 180) / Math.PI;
    return {
      ...item,
      similarity: clamped,
      angleDeg,
      proj2D: project4Dto2D(item.vec),
    };
  });

  ranked.sort((a, b) => b.similarity - a.similarity);

  return {
    ranked,
    userProj2D: project4Dto2D(userPrefs),
    userNorm,
  };
}

// =============================================================================
// CASO 7: PRONÓSTICO DE DEMANDA ENERGÉTICA (Holt-Winters + ajuste térmico)
// =============================================================================

export interface EnergyPoint {
  dayIndex: number; // 1..28+
  label: string;
  weekday: string;
  value: number;
  lower90?: number;
  upper90?: number;
  isForecast: boolean;
}

export interface EnergyForecastOutput {
  history: EnergyPoint[];
  forecast: EnergyPoint[];
  avgForecastMwh: number;
  peakForecastMwh: number;
  baseLevelMwh: number;
  thermalDeltaMwh: number;
  seasonalAmpMwh: number;
  uncertaintyEndMwh: number;
}

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;

const ENERGY_HISTORY_28D: number[] = (() => {
  const rng = createRng(4307);
  // Patrón semanal realista (MWh/día)
  const weeklyOffsets = [45, 78, 95, 88, 52, -165, -193];
  const vals: number[] = [];
  for (let d = 0; d < 28; d++) {
    const trend = 1380 + d * 2.1;
    const seasonal = weeklyOffsets[d % 7];
    const noise = randNormal(rng, 0, 22);
    vals.push(Math.round(trend + seasonal + noise));
  }
  return vals;
})();

export function getEnergyHistory28D(): EnergyPoint[] {
  return ENERGY_HISTORY_28D.map((v, i) => ({
    dayIndex: i + 1,
    label: `D${i + 1}`,
    weekday: WEEKDAYS[i % 7],
    value: v,
    isForecast: false,
  }));
}

export function forecastEnergyDemand(options: {
  horizonDays: number;
  seasonalityScale: number;
  expectedTempC: number;
}): EnergyForecastOutput {
  const { horizonDays, seasonalityScale, expectedTempC } = options;
  const train = ENERGY_HISTORY_28D;
  const decomp = decomposeAdditive(train, 7);

  // Construimos un array dummy de longitud horizonDays para reutilizar forecastHoltWinters
  const dummyFuture = Array(horizonDays).fill(train[train.length - 1]);
  const hw = forecastHoltWinters(train, dummyFuture, {
    alpha: 0.35,
    beta: 0.12,
    gamma: 0.3,
    period: 7,
  });

  // Efecto térmico en U centrado en 20 °C (mínimo consumo)
  const tempDiff = expectedTempC - 20;
  const thermalDeltaMwh = Math.min(290, 0.95 * tempDiff * tempDiff);

  const seasonalPattern = decomp.seasonal.slice(0, 7);
  const seasonalMean = avg(seasonalPattern);
  const baseLevelMwh = Math.round(avg(train.slice(-7)));
  const seasonalAmpMwh = Math.round(
    (Math.max(...seasonalPattern) - Math.min(...seasonalPattern)) *
      0.5 *
      seasonalityScale
  );

  const forecast: EnergyPoint[] = [];
  for (let h = 0; h < horizonDays; h++) {
    const dayIdx = train.length + h;
    const rawHw = hw.forecast[h];
    // Ajustamos suavemente la amplitud estacional y sumamos el ajuste térmico
    const rawSeason = seasonalPattern[dayIdx % 7] - seasonalMean;
    const adjusted =
      rawHw + rawSeason * (seasonalityScale - 1) + thermalDeltaMwh;
    const val = Math.round(adjusted);
    const bandHalfWidth = Math.round(
      (28 + 14 * Math.sqrt(h + 1)) * (1 + Math.abs(tempDiff) / 40)
    );

    forecast.push({
      dayIndex: dayIdx + 1,
      label: `D${dayIdx + 1}`,
      weekday: WEEKDAYS[dayIdx % 7],
      value: val,
      lower90: Math.max(850, val - bandHalfWidth),
      upper90: val + bandHalfWidth,
      isForecast: true,
    });
  }

  const values = forecast.map((f) => f.value);
  const lastPoint = forecast[forecast.length - 1];

  return {
    history: getEnergyHistory28D().slice(-14), // últimos 14 días para lectura clara
    forecast,
    avgForecastMwh: Math.round(avg(values)),
    peakForecastMwh: Math.max(...values),
    baseLevelMwh,
    thermalDeltaMwh: Math.round(thermalDeltaMwh),
    seasonalAmpMwh,
    uncertaintyEndMwh:
      lastPoint && lastPoint.upper90 !== undefined
        ? lastPoint.upper90 - lastPoint.value
        : 0,
  };
}

// =============================================================================
// CASO 8: CAMPAÑAS A/B CON MULTI-ARMED BANDITS (ε-greedy y UCB1)
// =============================================================================

export type BanditCampaignScenarioId = "claro" | "renido" | "trampa";
export type BanditPolicy = "epsilon-greedy" | "ucb1";

export interface BanditScenarioMeta {
  id: BanditCampaignScenarioId;
  label: string;
  description: string;
  trueCtrs: [number, number, number];
}

export const BANDIT_CAMPAIGN_SCENARIOS: BanditScenarioMeta[] = [
  {
    id: "claro",
    label: "Ganador claro",
    description: "El vídeo práctico supera claramente a las otras dos creatividades.",
    trueCtrs: [0.05, 0.115, 0.068],
  },
  {
    id: "renido",
    label: "Variantes reñidas",
    description: "Diferencias pequeñas que obligan a explorar más antes de decidir.",
    trueCtrs: [0.072, 0.088, 0.081],
  },
  {
    id: "trampa",
    label: "Anuncio trampa",
    description: "La variante C es mejor a largo plazo, aunque puede arrancar fría.",
    trueCtrs: [0.075, 0.058, 0.105],
  },
];

export const BANDIT_VARIANTS = [
  { id: "A", name: "Descuento directo", color: "#2563EB" },
  { id: "B", name: "Caso práctico en vídeo", color: "#059669" },
  { id: "C", name: "Prueba gratis 14 días", color: "#D97706" },
] as const;

export interface BanditCampaignState {
  step: number;
  seedState: number;
  pulls: [number, number, number];
  clicks: [number, number, number];
  totalClicks: number;
  abBaselineClicks: number;
  cumulativeRegret: number;
  regretHistory: { step: number; regret: number }[];
  lastChosen: number | null;
}

export function createInitialBanditState(seed = 4308): BanditCampaignState {
  return {
    step: 0,
    seedState: seed,
    pulls: [0, 0, 0],
    clicks: [0, 0, 0],
    totalClicks: 0,
    abBaselineClicks: 0,
    cumulativeRegret: 0,
    regretHistory: [],
    lastChosen: null,
  };
}

export function computeUcbScores(
  state: BanditCampaignState,
  ucbC: number
): [number, number, number] {
  const t = Math.max(1, state.step);
  return [0, 1, 2].map((arm) => {
    const n = state.pulls[arm];
    if (n === 0) return Infinity;
    const avgReward = state.clicks[arm] / n;
    return avgReward + ucbC * Math.sqrt(Math.log(t) / n);
  }) as [number, number, number];
}

export function stepBanditCampaign(
  prev: BanditCampaignState,
  options: {
    strategy: BanditPolicy;
    epsilon: number;
    ucbC: number;
    steps: number;
    trueCtrs: [number, number, number];
  }
): BanditCampaignState {
  const { strategy, epsilon, ucbC, steps, trueCtrs } = options;
  const bestCtr = Math.max(...trueCtrs);

  let step = prev.step;
  let seedState = prev.seedState;
  const pulls: [number, number, number] = [...prev.pulls];
  const clicks: [number, number, number] = [...prev.clicks];
  let totalClicks = prev.totalClicks;
  let abBaselineClicks = prev.abBaselineClicks;
  let cumulativeRegret = prev.cumulativeRegret;
  const regretHistory = [...prev.regretHistory];
  let lastChosen = prev.lastChosen;

  for (let s = 0; s < steps; s++) {
    step++;
    seedState = (seedState + 1013904223) >>> 0;
    const rng = createRng(seedState);

    let chosen = 0;
    if (step <= 3) {
      // Calentamiento inicial: 1 impresión por variante
      chosen = step - 1;
    } else if (strategy === "epsilon-greedy") {
      if (rng() < epsilon) {
        chosen = Math.floor(rng() * 3);
      } else {
        let bestEst = -1;
        for (let a = 0; a < 3; a++) {
          const est = pulls[a] > 0 ? clicks[a] / pulls[a] : 0;
          if (est > bestEst) {
            bestEst = est;
            chosen = a;
          }
        }
      }
    } else {
      // UCB1
      let bestScore = -1;
      for (let a = 0; a < 3; a++) {
        const est = clicks[a] / pulls[a];
        const score = est + ucbC * Math.sqrt(Math.log(step) / pulls[a]);
        if (score > bestScore) {
          bestScore = score;
          chosen = a;
        }
      }
    }

    const reward = rng() < trueCtrs[chosen] ? 1 : 0;
    pulls[chosen]++;
    clicks[chosen] += reward;
    totalClicks += reward;
    lastChosen = chosen;

    // Referencia A/B fijo (rotación exacta 33/33/33)
    const abArm = (step - 1) % 3;
    const abReward = rng() < trueCtrs[abArm] ? 1 : 0;
    abBaselineClicks += abReward;

    cumulativeRegret += bestCtr - trueCtrs[chosen];

    if (step % 10 === 0 || steps <= 25 || s === steps - 1) {
      regretHistory.push({
        step,
        regret: roundTo(cumulativeRegret, 2),
      });
    }
  }

  return {
    step,
    seedState,
    pulls,
    clicks,
    totalClicks,
    abBaselineClicks,
    cumulativeRegret: roundTo(cumulativeRegret, 2),
    regretHistory: regretHistory.slice(-100),
    lastChosen,
  };
}
