import type { Point2D } from "./kmeans";

// ============================================================================
// DBSCAN
// ============================================================================

export type DbscanRole = "core" | "border" | "noise";

export interface DbscanResult {
  clusterIds: number[]; // -1 = noise, 0..k-1 = clusters
  roles: DbscanRole[];
  clusterCount: number;
  coreCount: number;
  borderCount: number;
  noiseCount: number;
}

export function runDbscan(
  points: Point2D[],
  eps: number,
  minPts: number
): DbscanResult {
  const n = points.length;
  const clusterIds = new Array<number>(n).fill(-1);
  const visited = new Array<boolean>(n).fill(false);
  const roles = new Array<DbscanRole>(n).fill("noise");
  const eps2 = eps * eps;

  const regionQuery = (idx: number): number[] => {
    const p = points[idx];
    const neighbors: number[] = [];
    for (let j = 0; j < n; j++) {
      const dx = points[j].x - p.x;
      const dy = points[j].y - p.y;
      if (dx * dx + dy * dy <= eps2) neighbors.push(j);
    }
    return neighbors;
  };

  let nextCluster = 0;

  for (let i = 0; i < n; i++) {
    if (visited[i]) continue;
    visited[i] = true;
    const neighbors = regionQuery(i);

    if (neighbors.length < minPts) {
      roles[i] = "noise";
      continue;
    }

    const cid = nextCluster++;
    clusterIds[i] = cid;
    roles[i] = "core";

    const queue = [...neighbors];
    const inQueue = new Set(queue);

    for (let q = 0; q < queue.length; q++) {
      const nb = queue[q];
      if (!visited[nb]) {
        visited[nb] = true;
        const nbNeighbors = regionQuery(nb);
        if (nbNeighbors.length >= minPts) {
          roles[nb] = "core";
          for (const extra of nbNeighbors) {
            if (!inQueue.has(extra)) {
              inQueue.add(extra);
              queue.push(extra);
            }
          }
        }
      }
      if (clusterIds[nb] === -1) {
        clusterIds[nb] = cid;
        if (roles[nb] !== "core") roles[nb] = "border";
      }
    }
  }

  let coreCount = 0;
  let borderCount = 0;
  let noiseCount = 0;
  for (const r of roles) {
    if (r === "core") coreCount++;
    else if (r === "border") borderCount++;
    else noiseCount++;
  }

  return {
    clusterIds,
    roles,
    clusterCount: nextCluster,
    coreCount,
    borderCount,
    noiseCount,
  };
}

// ============================================================================
// PCA 2D
// ============================================================================

export type PcaDatasetId = "correlated" | "diagonal" | "circular" | "clusters" | "custom";

export const PCA_DATASETS: Array<{
  id: PcaDatasetId;
  label: string;
  description: string;
}> = [
  { id: "correlated", label: "Correlacionados", description: "Elipse estirada con clara dirección dominante." },
  { id: "diagonal", label: "Diagonal inversa", description: "Correlación negativa entre x₁ y x₂." },
  { id: "circular", label: "Circular", description: "Varianza similar en todas las direcciones." },
  { id: "clusters", label: "Dos grupos", description: "La dirección que separa ambos grupos domina PC1." },
  { id: "custom", label: "Dibujo libre", description: "Haz clic para añadir puntos y ver rotar PC1." },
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

function clamp(v: number): number {
  return Math.max(-0.92, Math.min(0.92, v));
}

export function generatePcaData(id: PcaDatasetId, seed = 15): Point2D[] {
  if (id === "custom") return [];
  const rng = createRng(seed);
  const pts: Point2D[] = [];

  if (id === "correlated") {
    const angle = 0.58;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    for (let i = 0; i < 64; i++) {
      const u = randNormal(rng) * 0.44;
      const v = randNormal(rng) * 0.12;
      pts.push({ x: clamp(u * ca - v * sa), y: clamp(u * sa + v * ca) });
    }
    return pts;
  }

  if (id === "diagonal") {
    const angle = -0.9;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    for (let i = 0; i < 64; i++) {
      const u = randNormal(rng) * 0.42;
      const v = randNormal(rng) * 0.14;
      pts.push({ x: clamp(u * ca - v * sa), y: clamp(u * sa + v * ca) });
    }
    return pts;
  }

  if (id === "circular") {
    for (let i = 0; i < 64; i++) {
      pts.push({
        x: clamp(randNormal(rng) * 0.28),
        y: clamp(randNormal(rng) * 0.28),
      });
    }
    return pts;
  }

  // two clusters
  for (let i = 0; i < 32; i++) {
    pts.push({
      x: clamp(-0.42 + randNormal(rng) * 0.13),
      y: clamp(-0.28 + randNormal(rng) * 0.13),
    });
    pts.push({
      x: clamp(0.42 + randNormal(rng) * 0.13),
      y: clamp(0.28 + randNormal(rng) * 0.13),
    });
  }
  return pts;
}

export interface PcaResult {
  mean: Point2D;
  centered: Point2D[];
  cov: [[number, number], [number, number]];
  pc1: { x: number; y: number; eigenvalue: number; ratio: number; angleDeg: number };
  pc2: { x: number; y: number; eigenvalue: number; ratio: number; angleDeg: number };
  totalVariance: number;
}

export function computePca2D(points: Point2D[]): PcaResult {
  if (points.length < 2) {
    return {
      mean: { x: 0, y: 0 },
      centered: points,
      cov: [
        [0, 0],
        [0, 0],
      ],
      pc1: { x: 1, y: 0, eigenvalue: 0, ratio: 0.5, angleDeg: 0 },
      pc2: { x: 0, y: 1, eigenvalue: 0, ratio: 0.5, angleDeg: 90 },
      totalVariance: 0,
    };
  }

  const n = points.length;
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  const centered = points.map((p) => ({ x: p.x - mx, y: p.y - my }));

  let cxx = 0;
  let cyy = 0;
  let cxy = 0;
  for (const p of centered) {
    cxx += p.x * p.x;
    cyy += p.y * p.y;
    cxy += p.x * p.y;
  }
  const denom = Math.max(1, n - 1);
  cxx /= denom;
  cyy /= denom;
  cxy /= denom;

  // Exact eigenvalues of symmetric 2x2 matrix
  const trace = cxx + cyy;
  const diff = cxx - cyy;
  const disc = Math.sqrt(diff * diff + 4 * cxy * cxy);
  const l1 = Math.max(0, 0.5 * (trace + disc));
  const l2 = Math.max(0, 0.5 * (trace - disc));
  const totalVar = Math.max(1e-8, l1 + l2);

  let vx = 1;
  let vy = 0;
  if (Math.abs(cxy) > 1e-8) {
    vx = l1 - cyy;
    vy = cxy;
  } else if (cyy > cxx) {
    vx = 0;
    vy = 1;
  }
  const norm = Math.hypot(vx, vy) || 1;
  vx /= norm;
  vy /= norm;

  // Keep PC1 angle neatly in [-90, 90]
  if (vx < 0 || (Math.abs(vx) < 1e-6 && vy < 0)) {
    vx = -vx;
    vy = -vy;
  }

  const angleDeg = (Math.atan2(vy, vx) * 180) / Math.PI;
  const pc2x = -vy;
  const pc2y = vx;

  return {
    mean: { x: mx, y: my },
    centered,
    cov: [
      [cxx, cxy],
      [cxy, cyy],
    ],
    pc1: { x: vx, y: vy, eigenvalue: l1, ratio: l1 / totalVar, angleDeg },
    pc2: { x: pc2x, y: pc2y, eigenvalue: l2, ratio: l2 / totalVar, angleDeg: angleDeg + 90 },
    totalVariance: l1 + l2,
  };
}

export function projectionStats(
  centered: Point2D[],
  angleDeg: number
): { capturedVar: number; reconMse: number; projected: Point2D[] } {
  if (centered.length < 2) {
    return { capturedVar: 0, reconMse: 0, projected: [] };
  }
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const projected: Point2D[] = [];
  let sumT2 = 0;
  let sumErr2 = 0;

  for (const p of centered) {
    const t = p.x * ux + p.y * uy;
    const px = t * ux;
    const py = t * uy;
    projected.push({ x: px, y: py });
    sumT2 += t * t;
    sumErr2 += (p.x - px) ** 2 + (p.y - py) ** 2;
  }

  return {
    capturedVar: sumT2 / (centered.length - 1),
    reconMse: sumErr2 / centered.length,
    projected,
  };
}
