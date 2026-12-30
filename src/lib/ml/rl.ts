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
