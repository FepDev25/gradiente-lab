export type CellType = "empty" | "wall" | "goal" | "trap" | "start";
export type Action = 0 | 1 | 2 | 3; // 0: up, 1: right, 2: down, 3: left
export type GridMapId = "classic" | "cliff" | "two-paths";

export type Grid = CellType[][];
export type QTable = number[][][]; // [row][col][action]

export const GRID_SIZE = 6;
export const ACTION_DELTAS: Array<[number, number]> = [
  [-1, 0], // ↑
  [0, 1],  // →
  [1, 0],  // ↓
  [0, -1], // ←
];
export const ACTION_ARROWS = ["↑", "→", "↓", "←"] as const;

export const GRID_MAPS: Array<{ id: GridMapId; label: string; desc: string }> = [
  {
    id: "classic",
    label: "Laberinto",
    desc: "Muros y trampas con una ruta óptima clara hacia la meta.",
  },
  {
    id: "cliff",
    label: "Acantilado",
    desc: "Camino corto bordeando trampas vs. rodeo más seguro.",
  },
  {
    id: "two-paths",
    label: "Doble ruta",
    desc: "Compara un atajo arriesgado con un corredor amplio.",
  },
];

export function createGrid(id: GridMapId): Grid {
  const g: Grid = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => "empty" as CellType)
  );

  if (id === "classic") {
    g[5][0] = "start";
    g[0][5] = "goal";
    g[3][1] = "wall";
    g[3][2] = "wall";
    g[1][2] = "wall";
    g[1][3] = "wall";
    g[4][4] = "wall";
    g[2][4] = "trap";
    g[4][2] = "trap";
    return g;
  }

  if (id === "cliff") {
    g[5][0] = "start";
    g[5][5] = "goal";
    g[5][1] = "trap";
    g[5][2] = "trap";
    g[5][3] = "trap";
    g[5][4] = "trap";
    g[2][2] = "wall";
    g[2][3] = "wall";
    return g;
  }

  // two-paths
  g[5][0] = "start";
  g[0][5] = "goal";
  g[2][1] = "wall";
  g[2][2] = "wall";
  g[3][4] = "wall";
  g[2][4] = "wall";
  g[3][2] = "trap";
  g[1][4] = "trap";
  return g;
}

export function createEmptyQTable(): QTable {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => [0, 0, 0, 0])
  );
}

export function cloneQTable(q: QTable): QTable {
  return q.map((row) => row.map((cell) => [...cell]));
}

export function findStart(grid: Grid): [number, number] {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === "start") return [r, c];
    }
  }
  return [GRID_SIZE - 1, 0];
}

export function getBestAction(values: number[]): Action {
  let best = 0;
  for (let a = 1; a < 4; a++) {
    if (values[a] > values[best]) best = a;
  }
  return best as Action;
}

export function getMaxQ(values: number[]): number {
  return Math.max(values[0], values[1], values[2], values[3]);
}

export interface EpisodeResult {
  qTable: QTable;
  totalReward: number;
  steps: number;
  reachedGoal: boolean;
  path: Array<[number, number]>;
}

export function runQEpisode(
  grid: Grid,
  qTable: QTable,
  options: { alpha: number; gamma: number; epsilon: number },
  seed: number
): EpisodeResult {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const nextQ = cloneQTable(qTable);
  let [r, c] = findStart(grid);
  const path: Array<[number, number]> = [[r, c]];
  let totalReward = 0;
  let reachedGoal = false;
  const maxSteps = 75;
  let step = 0;

  for (step = 0; step < maxSteps; step++) {
    let action: Action;
    if (rand() < options.epsilon) {
      action = Math.floor(rand() * 4) as Action;
    } else {
      const qs = nextQ[r][c];
      const maxVal = getMaxQ(qs);
      // Tie-break uniformly among equal best actions
      const bests: Action[] = [];
      for (let a = 0; a < 4; a++) {
        if (Math.abs(qs[a] - maxVal) < 1e-6) bests.push(a as Action);
      }
      action = bests[Math.floor(rand() * bests.length)] ?? 0;
    }

    const [dr, dc] = ACTION_DELTAS[action];
    let nr = r + dr;
    let nc = c + dc;

    if (
      nr < 0 ||
      nr >= GRID_SIZE ||
      nc < 0 ||
      nc >= GRID_SIZE ||
      grid[nr][nc] === "wall"
    ) {
      nr = r;
      nc = c;
    }

    const cell = grid[nr][nc];
    let reward = -0.4;
    let done = false;
    if (cell === "goal") {
      reward = 10;
      done = true;
      reachedGoal = true;
    } else if (cell === "trap") {
      reward = -10;
      done = true;
    }

    const bestNext = done ? 0 : getMaxQ(nextQ[nr][nc]);
    const oldVal = nextQ[r][c][action];
    nextQ[r][c][action] =
      oldVal + options.alpha * (reward + options.gamma * bestNext - oldVal);

    totalReward += reward;
    r = nr;
    c = nc;
    path.push([r, c]);
    if (done) break;
  }

  return {
    qTable: nextQ,
    totalReward,
    steps: step + 1,
    reachedGoal,
    path,
  };
}

// ============================================================================
// MULTI-ARMED BANDITS (ε-greedy, UCB1, Thompson Sampling)
// ============================================================================

export type BanditStrategy = "epsilon-greedy" | "ucb1" | "thompson";
export type BanditScenarioId = "claro" | "parejo" | "trampa";

export const BANDIT_SCENARIOS: Array<{
  id: BanditScenarioId;
  label: string;
  description: string;
  trueMeans: number[];
}> = [
  {
    id: "claro",
    label: "Ganador claro",
    description: "El brazo 3 paga claramente más que el resto (0.80).",
    trueMeans: [0.22, 0.45, 0.8, 0.35],
  },
  {
    id: "parejo",
    label: "Brazos parejos",
    description: "Las probabilidades están cerca y cuesta más distinguir el óptimo.",
    trueMeans: [0.52, 0.62, 0.48, 0.55],
  },
  {
    id: "trampa",
    label: "Trampa inicial",
    description: "Un brazo mediocre puede tener suerte al inicio y engañar a ε = 0.",
    trueMeans: [0.55, 0.25, 0.82, 0.3],
  },
];

export interface BanditArmStats {
  arm: number;
  trueMean: number;
  pulls: number;
  estimatedMean: number;
  totalReward: number;
  ucbBonus: number;
}

export interface BanditSimResult {
  strategy: BanditStrategy;
  arms: BanditArmStats[];
  totalReward: number;
  totalRegret: number;
  optimalRate: number;
  regretCurve: number[];
  avgRewardCurve: number[];
}

function createBanditRng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleNormal(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// Beta approximation via normal/Wilson-like sampling for lightweight deterministic Thompson
function sampleBetaApprox(alpha: number, beta: number, rng: () => number): number {
  const mean = alpha / (alpha + beta);
  const variance = (alpha * beta) / ((alpha + beta) ** 2 * (alpha + beta + 1));
  return Math.max(0.001, Math.min(0.999, mean + sampleNormal(rng) * Math.sqrt(variance)));
}

export function runBanditSimulation(options: {
  trueMeans: number[];
  strategy: BanditStrategy;
  epsilon: number;
  ucbC: number;
  steps: number;
  seed?: number;
}): BanditSimResult {
  const { trueMeans, strategy, epsilon, ucbC, steps } = options;
  const k = trueMeans.length;
  const bestMean = Math.max(...trueMeans);
  const bestArm = trueMeans.indexOf(bestMean);
  const rng = createBanditRng(options.seed ?? 101);

  const pulls = Array(k).fill(0);
  const rewards = Array(k).fill(0);
  let totalReward = 0;
  let totalRegret = 0;
  let optimalPulls = 0;
  const regretCurve: number[] = [];
  const avgRewardCurve: number[] = [];

  for (let t = 1; t <= steps; t++) {
    let chosen = 0;

    if (strategy === "epsilon-greedy") {
      if (t === 1) chosen = 0;
      else if (rng() < epsilon) chosen = Math.floor(rng() * k);
      else {
        let bestVal = -Infinity;
        for (let a = 0; a < k; a++) {
          const est = pulls[a] > 0 ? rewards[a] / pulls[a] : 0;
          if (est > bestVal) {
            bestVal = est;
            chosen = a;
          }
        }
      }
    } else if (strategy === "ucb1") {
      const unpulled = pulls.findIndex((p) => p === 0);
      if (unpulled >= 0) chosen = unpulled;
      else {
        let bestVal = -Infinity;
        for (let a = 0; a < k; a++) {
          const est = rewards[a] / pulls[a];
          const bonus = ucbC * Math.sqrt((2 * Math.log(t)) / pulls[a]);
          if (est + bonus > bestVal) {
            bestVal = est + bonus;
            chosen = a;
          }
        }
      }
    } else {
      let bestSample = -Infinity;
      for (let a = 0; a < k; a++) {
        const s = sampleBetaApprox(rewards[a] + 1, pulls[a] - rewards[a] + 1, rng);
        if (s > bestSample) {
          bestSample = s;
          chosen = a;
        }
      }
    }

    const r = rng() < trueMeans[chosen] ? 1 : 0;
    pulls[chosen]++;
    rewards[chosen] += r;
    totalReward += r;
    totalRegret += bestMean - trueMeans[chosen];
    if (chosen === bestArm) optimalPulls++;

    regretCurve.push(totalRegret);
    avgRewardCurve.push(totalReward / t);
  }

  const arms: BanditArmStats[] = trueMeans.map((tm, arm) => ({
    arm,
    trueMean: tm,
    pulls: pulls[arm],
    estimatedMean: pulls[arm] > 0 ? rewards[arm] / pulls[arm] : 0,
    totalReward: rewards[arm],
    ucbBonus:
      pulls[arm] > 0 ? ucbC * Math.sqrt((2 * Math.log(Math.max(2, steps))) / pulls[arm]) : 1,
  }));

  return {
    strategy,
    arms,
    totalReward,
    totalRegret,
    optimalRate: optimalPulls / Math.max(1, steps),
    regretCurve,
    avgRewardCurve,
  };
}
