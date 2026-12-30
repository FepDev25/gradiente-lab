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

// ============================================================================
// CLUSTERING JERÁRQUICO AGLOMERATIVO
// ============================================================================

export type LinkageType = "single" | "complete" | "average";
export type HierMetric = "euclidean" | "manhattan";
export type HierDatasetId = "grupos" | "cadenas" | "anillos";

export interface DendrogramNode {
  id: number;
  left?: DendrogramNode;
  right?: DendrogramNode;
  height: number;
  pointIndices: number[];
}

export interface HierarchicalResult {
  root: DendrogramNode;
  maxHeight: number;
  leafOrder: number[];
}

export function generateHierarchicalData(id: HierDatasetId, seed = 19): Point2D[] {
  const rng = createRng(seed);
  const pts: Point2D[] = [];

  if (id === "grupos") {
    const centers = [
      [-0.55, 0.45],
      [0.52, 0.42],
      [-0.08, -0.52],
    ];
    for (let c = 0; c < centers.length; c++) {
      for (let i = 0; i < 8; i++) {
        pts.push({
          x: clamp(centers[c][0] + randNormal(rng) * 0.14),
          y: clamp(centers[c][1] + randNormal(rng) * 0.14),
        });
      }
    }
    return pts;
  }

  if (id === "cadenas") {
    for (let i = 0; i < 12; i++) {
      const t = (i / 11) * Math.PI;
      pts.push({
        x: clamp(Math.cos(t) * 0.52 - 0.16 + randNormal(rng) * 0.03),
        y: clamp(Math.sin(t) * 0.52 - 0.08 + randNormal(rng) * 0.03),
      });
    }
    for (let i = 0; i < 12; i++) {
      const t = (i / 11) * Math.PI;
      pts.push({
        x: clamp(0.18 - Math.cos(t) * 0.52 + randNormal(rng) * 0.03),
        y: clamp(0.14 - Math.sin(t) * 0.52 + randNormal(rng) * 0.03),
      });
    }
    return pts;
  }

  // anillos
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    pts.push({
      x: clamp(Math.cos(a) * 0.24 + randNormal(rng) * 0.02),
      y: clamp(Math.sin(a) * 0.24 + randNormal(rng) * 0.02),
    });
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    pts.push({
      x: clamp(Math.cos(a) * 0.72 + randNormal(rng) * 0.03),
      y: clamp(Math.sin(a) * 0.72 + randNormal(rng) * 0.03),
    });
  }
  return pts;
}

function pairDist(a: Point2D, b: Point2D, metric: HierMetric): number {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  return metric === "manhattan" ? dx + dy : Math.hypot(dx, dy);
}

export function runHierarchicalClustering(
  points: Point2D[],
  linkage: LinkageType,
  metric: HierMetric
): HierarchicalResult {
  const n = points.length;
  if (n === 0) {
    return {
      root: { id: 0, height: 0, pointIndices: [] },
      maxHeight: 1,
      leafOrder: [],
    };
  }

  let nextId = 0;
  let clusters: DendrogramNode[] = points.map((_, idx) => ({
    id: nextId++,
    height: 0,
    pointIndices: [idx],
  }));

  const clusterDist = (a: DendrogramNode, b: DendrogramNode): number => {
    if (linkage === "single") {
      let minD = Infinity;
      for (const i of a.pointIndices) {
        for (const j of b.pointIndices) {
          const d = pairDist(points[i], points[j], metric);
          if (d < minD) minD = d;
        }
      }
      return minD;
    }
    if (linkage === "complete") {
      let maxD = -Infinity;
      for (const i of a.pointIndices) {
        for (const j of b.pointIndices) {
          const d = pairDist(points[i], points[j], metric);
          if (d > maxD) maxD = d;
        }
      }
      return maxD;
    }
    let sum = 0;
    for (const i of a.pointIndices) {
      for (const j of b.pointIndices) {
        sum += pairDist(points[i], points[j], metric);
      }
    }
    return sum / (a.pointIndices.length * b.pointIndices.length);
  };

  while (clusters.length > 1) {
    let bestI = 0;
    let bestJ = 1;
    let bestD = Infinity;
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        const d = clusterDist(clusters[i], clusters[j]);
        if (d < bestD) {
          bestD = d;
          bestI = i;
          bestJ = j;
        }
      }
    }
    const left = clusters[bestI];
    const right = clusters[bestJ];
    const merged: DendrogramNode = {
      id: nextId++,
      left,
      right,
      height: Math.max(bestD, left.height, right.height),
      pointIndices: [...left.pointIndices, ...right.pointIndices],
    };
    clusters = clusters.filter((_, idx) => idx !== bestI && idx !== bestJ);
    clusters.push(merged);
  }

  const root = clusters[0];
  const leafOrder: number[] = [];
  const collectLeaves = (node: DendrogramNode) => {
    if (!node.left && !node.right) {
      if (node.pointIndices.length > 0) leafOrder.push(node.pointIndices[0]);
      return;
    }
    if (node.left) collectLeaves(node.left);
    if (node.right) collectLeaves(node.right);
  };
  collectLeaves(root);

  return {
    root,
    maxHeight: Math.max(0.2, root.height),
    leafOrder,
  };
}

export function cutDendrogram(
  root: DendrogramNode,
  cutHeight: number,
  totalPoints: number
): { clusterIds: number[]; clusterCount: number; clusterSizes: number[] } {
  const clusterIds = new Array<number>(totalPoints).fill(0);
  const clusterSizes: number[] = [];
  let nextCluster = 0;

  const visit = (node: DendrogramNode) => {
    if (node.height <= cutHeight || !node.left || !node.right) {
      const cid = nextCluster++;
      for (const idx of node.pointIndices) clusterIds[idx] = cid;
      clusterSizes.push(node.pointIndices.length);
      return;
    }
    visit(node.left);
    visit(node.right);
  };

  if (totalPoints > 0) visit(root);
  return {
    clusterIds,
    clusterCount: nextCluster,
    clusterSizes: clusterSizes.sort((a, b) => b - a),
  };
}

export function heightForK(root: DendrogramNode, targetK: number): number {
  const mergeHeights: number[] = [];
  const collect = (node: DendrogramNode) => {
    if (!node.left || !node.right) return;
    mergeHeights.push(node.height);
    collect(node.left);
    collect(node.right);
  };
  collect(root);
  mergeHeights.sort((a, b) => b - a);
  if (mergeHeights.length === 0) return 0;
  const k = Math.max(1, Math.min(mergeHeights.length + 1, targetK));
  if (k === 1) return mergeHeights[0] + 0.02;
  const upper = mergeHeights[k - 2] ?? mergeHeights[0];
  const lower = mergeHeights[k - 1] ?? 0;
  return 0.5 * (upper + lower);
}

// ============================================================================
// GAUSSIAN MIXTURE MODELS (GMM con EM)
// ============================================================================

export type GmmDatasetId = "elipses" | "solapados" | "desiguales";

export interface GmmComponent {
  weight: number;
  meanX: number;
  meanY: number;
  covXX: number;
  covXY: number;
  covYY: number;
  rx: number;
  ry: number;
  angleRad: number;
}

export interface GmmIteration {
  step: number;
  components: GmmComponent[];
  responsibilities: number[][];
  logLikelihood: number;
}

export function generateGmmData(id: GmmDatasetId, seed = 29): Point2D[] {
  const rng = createRng(seed);
  const pts: Point2D[] = [];

  if (id === "elipses") {
    const specs = [
      { cx: -0.35, cy: 0.25, sx: 0.3, sy: 0.07, ang: 0.65, count: 30 },
      { cx: 0.32, cy: 0.2, sx: 0.28, sy: 0.08, ang: -0.7, count: 30 },
      { cx: 0.0, cy: -0.45, sx: 0.36, sy: 0.09, ang: 0.12, count: 30 },
    ];
    for (const sp of specs) {
      const ca = Math.cos(sp.ang);
      const sa = Math.sin(sp.ang);
      for (let i = 0; i < sp.count; i++) {
        const u = randNormal(rng) * sp.sx;
        const v = randNormal(rng) * sp.sy;
        pts.push({
          x: clamp(sp.cx + u * ca - v * sa),
          y: clamp(sp.cy + u * sa + v * ca),
        });
      }
    }
    return pts;
  }

  if (id === "solapados") {
    const specs = [
      { cx: -0.22, cy: 0.14, sx: 0.26, sy: 0.22, count: 32 },
      { cx: 0.24, cy: 0.1, sx: 0.26, sy: 0.22, count: 32 },
      { cx: 0.0, cy: -0.26, sx: 0.28, sy: 0.2, count: 26 },
    ];
    for (const sp of specs) {
      for (let i = 0; i < sp.count; i++) {
        pts.push({
          x: clamp(sp.cx + randNormal(rng) * sp.sx),
          y: clamp(sp.cy + randNormal(rng) * sp.sy),
        });
      }
    }
    return pts;
  }

  // desiguales
  for (let i = 0; i < 48; i++) {
    pts.push({
      x: clamp(-0.32 + randNormal(rng) * 0.3),
      y: clamp(0.18 + randNormal(rng) * 0.28),
    });
  }
  for (let i = 0; i < 22; i++) {
    pts.push({
      x: clamp(0.5 + randNormal(rng) * 0.11),
      y: clamp(0.32 + randNormal(rng) * 0.1),
    });
  }
  for (let i = 0; i < 20; i++) {
    pts.push({
      x: clamp(0.28 + randNormal(rng) * 0.14),
      y: clamp(-0.48 + randNormal(rng) * 0.11),
    });
  }
  return pts;
}

function covEllipseProps(xx: number, xy: number, yy: number) {
  const tr = xx + yy;
  const det = xx * yy - xy * xy;
  const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
  const l1 = Math.max(1e-4, tr / 2 + disc);
  const l2 = Math.max(1e-4, tr / 2 - disc);
  return {
    rx: Math.sqrt(l1),
    ry: Math.sqrt(l2),
    angleRad: 0.5 * Math.atan2(2 * xy, xx - yy),
  };
}

function gmmPdf2D(p: Point2D, c: GmmComponent): number {
  const det = Math.max(1e-8, c.covXX * c.covYY - c.covXY * c.covXY);
  const dx = p.x - c.meanX;
  const dy = p.y - c.meanY;
  const maha =
    (dx * dx * c.covYY - 2 * dx * dy * c.covXY + dy * dy * c.covXX) / det;
  const norm = 1 / (2 * Math.PI * Math.sqrt(det));
  return Math.max(1e-18, norm * Math.exp(-0.5 * Math.min(80, maha)));
}

export function runGmmEm(
  points: Point2D[],
  k: number,
  maxIter = 18,
  seed = 29
): GmmIteration[] {
  const n = points.length;
  if (n === 0) return [];
  const rng = createRng(seed);
  const reg = 0.008;

  // Deterministic spread initialization
  let components: GmmComponent[] = Array.from({ length: k }, (_, cIdx) => {
    const idx = Math.floor(((cIdx + 0.5) / k) * n);
    const base = points[idx] ?? { x: (rng() - 0.5) * 0.8, y: (rng() - 0.5) * 0.8 };
    const e = covEllipseProps(0.14, 0, 0.14);
    return {
      weight: 1 / k,
      meanX: base.x + (cIdx - (k - 1) / 2) * 0.06,
      meanY: base.y,
      covXX: 0.14,
      covXY: 0,
      covYY: 0.14,
      ...e,
    };
  });

  const evalE = (comps: GmmComponent[]) => {
    const resp: number[][] = [];
    let ll = 0;
    for (let i = 0; i < n; i++) {
      const nums = comps.map((c) => c.weight * gmmPdf2D(points[i], c));
      const sum = Math.max(1e-18, nums.reduce((s, v) => s + v, 0));
      ll += Math.log(sum);
      resp.push(nums.map((v) => v / sum));
    }
    return { resp, ll };
  };

  const history: GmmIteration[] = [];
  for (let step = 0; step <= maxIter; step++) {
    const { resp, ll } = evalE(components);
    history.push({
      step,
      components: components.map((c) => ({ ...c })),
      responsibilities: resp,
      logLikelihood: ll,
    });

    if (step === maxIter) break;

    // M-step
    components = Array.from({ length: k }, (_, c) => {
      let nk = 0;
      let mx = 0;
      let my = 0;
      for (let i = 0; i < n; i++) {
        const r = resp[i][c];
        nk += r;
        mx += r * points[i].x;
        my += r * points[i].y;
      }
      const safeNk = Math.max(1e-6, nk);
      mx /= safeNk;
      my /= safeNk;

      let xx = 0;
      let xy = 0;
      let yy = 0;
      for (let i = 0; i < n; i++) {
        const r = resp[i][c];
        const dx = points[i].x - mx;
        const dy = points[i].y - my;
        xx += r * dx * dx;
        xy += r * dx * dy;
        yy += r * dy * dy;
      }
      xx = xx / safeNk + reg;
      xy = xy / safeNk;
      yy = yy / safeNk + reg;
      return {
        weight: safeNk / n,
        meanX: mx,
        meanY: my,
        covXX: xx,
        covXY: xy,
        covYY: yy,
        ...covEllipseProps(xx, xy, yy),
      };
    });
  }

  return history;
}

// ============================================================================
// t-SNE / UMAP (Proyección 4D -> 2D) E ISOLATION FOREST
// ============================================================================

export type HighDimPresetId = "esferas" | "anillos" | "jerarquia";

export interface HighDimPoint {
  coords: number[];
  group: number;
}

export interface EmbeddingResult {
  points2D: { x: number; y: number; group: number }[];
  localPreservation: number;
  separationScore: number;
}

export function generateHighDimClusters(
  preset: HighDimPresetId,
  seed = 53
): HighDimPoint[] {
  const rng = createRng(seed);
  const pts: HighDimPoint[] = [];

  const centers =
    preset === "jerarquia"
      ? [
          [1.6, 1.4, 0.2, 0.2],
          [1.2, 0.9, -0.5, 0.3],
          [-1.5, -1.2, 0.8, -0.5],
          [-1.8, -1.0, -0.7, 0.6],
        ]
      : preset === "anillos"
      ? [
          [1.5, 0, 1.0, 0],
          [0, 1.5, 0, 1.0],
          [-1.5, 0, -0.8, 0.4],
          [0, -1.5, 0.4, -1.1],
        ]
      : [
          [1.4, 1.2, 0.8, -0.6],
          [-1.4, 1.1, -0.7, 0.9],
          [0.9, -1.4, -0.9, -0.8],
          [-1.1, -1.2, 1.2, 0.7],
        ];

  const spread = preset === "anillos" ? 0.38 : 0.34;
  for (let g = 0; g < centers.length; g++) {
    for (let i = 0; i < 16; i++) {
      pts.push({
        group: g,
        coords: centers[g].map((c) => c + randNormal(rng) * spread),
      });
    }
  }
  return pts;
}

function distND(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return Math.sqrt(s);
}

export function runNeighborhoodEmbedding(
  data: HighDimPoint[],
  options: { method: "tsne" | "umap"; perplexity: number; iterations?: number; seed?: number }
): EmbeddingResult {
  const n = data.length;
  if (n === 0) return { points2D: [], localPreservation: 0, separationScore: 0 };

  const rng = createRng(options.seed ?? 61);
  const D: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : distND(data[i].coords, data[j].coords)))
  );

  // Build symmetric affinities P
  const P: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const targetH = Math.log(Math.max(2, Math.min(n - 2, options.perplexity)));

  for (let i = 0; i < n; i++) {
    if (options.method === "tsne") {
      let lo = 1e-3;
      let hi = 20;
      let row = Array(n).fill(0);
      for (let it = 0; it < 16; it++) {
        const sigma = 0.5 * (lo + hi);
        const beta = 1 / (2 * sigma * sigma);
        let sum = 0;
        for (let j = 0; j < n; j++) {
          if (i === j) continue;
          const v = Math.exp(-D[i][j] * D[i][j] * beta);
          row[j] = v;
          sum += v;
        }
        sum = Math.max(1e-12, sum);
        row = row.map((v, j) => (j === i ? 0 : v / sum));
        const H = -row.reduce((s, p) => (p > 1e-12 ? s + p * Math.log(p) : s), 0);
        if (H > targetH) hi = sigma;
        else lo = sigma;
      }
      for (let j = 0; j < n; j++) P[i][j] = row[j];
    } else {
      // UMAP-inspired fuzzy local simplicial set
      const k = Math.max(3, Math.min(n - 1, Math.round(options.perplexity)));
      const sorted = D[i]
        .map((d, j) => ({ d, j }))
        .filter((x) => x.j !== i)
        .sort((a, b) => a.d - b.d);
      const rho = sorted[0]?.d ?? 0;
      const sigma = Math.max(0.08, (sorted[Math.min(k - 1, sorted.length - 1)]?.d ?? 1) - rho);
      for (const nb of sorted.slice(0, k)) {
        P[i][nb.j] = Math.exp(-Math.max(0, nb.d - rho) / sigma);
      }
    }
  }

  let pSum = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const sym =
        options.method === "tsne"
          ? (P[i][j] + P[j][i]) / (2 * n)
          : P[i][j] + P[j][i] - P[i][j] * P[j][i];
      P[i][j] = sym;
      P[j][i] = sym;
      pSum += 2 * sym;
    }
  }
  if (pSum > 1e-12) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) P[i][j] /= pSum;
    }
  }

  // Deterministic initialization using first 2 centered coords + tiny jitter
  const Y = data.map((d) => ({
    x: d.coords[0] * 0.25 + randNormal(rng) * 0.05,
    y: d.coords[1] * 0.25 + randNormal(rng) * 0.05,
  }));
  const vel = Y.map(() => ({ x: 0, y: 0 }));
  const iters = options.iterations ?? 100;
  const lr = options.method === "tsne" ? 45 : 32;

  for (let t = 0; t < iters; t++) {
    const qDen = Array.from({ length: n }, () => Array(n).fill(0));
    let qSum = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = Y[i].x - Y[j].x;
        const dy = Y[i].y - Y[j].y;
        const d2 = dx * dx + dy * dy;
        const inv = 1 / (1 + d2);
        qDen[i][j] = inv;
        qDen[j][i] = inv;
        qSum += 2 * inv;
      }
    }
    qSum = Math.max(1e-12, qSum);
    const exag = t < 25 ? 2.2 : 1.0;

    for (let i = 0; i < n; i++) {
      let gx = 0;
      let gy = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const qij = qDen[i][j] / qSum;
        const attr = options.method === "tsne" ? 4 * (exag * P[i][j] - qij) * qDen[i][j] : 3.2 * (P[i][j] - qij) * qDen[i][j];
        gx += attr * (Y[i].x - Y[j].x);
        gy += attr * (Y[i].y - Y[j].y);
      }
      vel[i].x = 0.65 * vel[i].x - lr * gx;
      vel[i].y = 0.65 * vel[i].y - lr * gy;
    }

    let mx = 0;
    let my = 0;
    for (let i = 0; i < n; i++) {
      Y[i].x += Math.max(-0.25, Math.min(0.25, vel[i].x));
      Y[i].y += Math.max(-0.25, Math.min(0.25, vel[i].y));
      mx += Y[i].x;
      my += Y[i].y;
    }
    mx /= n;
    my /= n;
    for (let i = 0; i < n; i++) {
      Y[i].x -= mx;
      Y[i].y -= my;
    }
  }

  const maxCoord = Math.max(
    1e-4,
    ...Y.flatMap((p) => [Math.abs(p.x), Math.abs(p.y)])
  );
  const points2D = Y.map((p, i) => ({
    x: (p.x / maxCoord) * 0.86,
    y: (p.y / maxCoord) * 0.86,
    group: data[i].group,
  }));

  // 5-NN preservation metric
  let match = 0;
  const evalK = 5;
  for (let i = 0; i < n; i++) {
    const hdN = D[i]
      .map((d, j) => ({ d, j }))
      .filter((x) => x.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, evalK)
      .map((x) => x.j);
    const ldN = points2D
      .map((p, j) => ({ d: Math.hypot(p.x - points2D[i].x, p.y - points2D[i].y), j }))
      .filter((x) => x.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, evalK)
      .map((x) => x.j);
    const setLd = new Set(ldN);
    for (const j of hdN) if (setLd.has(j)) match++;
  }

  // Group centroid separation ratio
  let sameSum = 0;
  let sameCnt = 0;
  let diffSum = 0;
  let diffCnt = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = Math.hypot(points2D[i].x - points2D[j].x, points2D[i].y - points2D[j].y);
      if (points2D[i].group === points2D[j].group) {
        sameSum += d;
        sameCnt++;
      } else {
        diffSum += d;
        diffCnt++;
      }
    }
  }
  const separationScore =
    sameCnt > 0 && diffCnt > 0 ? diffSum / diffCnt / Math.max(1e-4, sameSum / sameCnt) : 1;

  return {
    points2D,
    localPreservation: match / (n * evalK),
    separationScore,
  };
}

// ============================================================================
// ISOLATION FOREST 2D (Detección de Anomalías)
// ============================================================================

interface IsoNode {
  axis?: 0 | 1;
  value?: number;
  size: number;
  left?: IsoNode;
  right?: IsoNode;
}

export interface IsolationForestResult {
  scores: number[];
  avgDepths: number[];
  anomalyFlags: boolean[];
  sampleSplits: { axis: 0 | 1; value: number }[];
  predictScore: (x: number, y: number) => number;
}

export function generateAnomalyData(
  preset: "nube" | "dos-grupos",
  seed = 73
): Point2D[] {
  const rng = createRng(seed);
  const pts: Point2D[] = [];

  if (preset === "nube") {
    for (let i = 0; i < 66; i++) {
      pts.push({
        x: clamp(randNormal(rng) * 0.24),
        y: clamp(randNormal(rng) * 0.22),
      });
    }
  } else {
    for (let i = 0; i < 33; i++) {
      pts.push({
        x: clamp(-0.42 + randNormal(rng) * 0.14),
        y: clamp(0.18 + randNormal(rng) * 0.16),
      });
      pts.push({
        x: clamp(0.42 + randNormal(rng) * 0.14),
        y: clamp(-0.18 + randNormal(rng) * 0.16),
      });
    }
  }

  // Clear anomalies
  const outliers: Point2D[] = [
    { x: 0.84, y: 0.78 },
    { x: -0.82, y: -0.76 },
    { x: 0.78, y: -0.72 },
    { x: -0.74, y: 0.76 },
    { x: 0.05, y: 0.86 },
  ];
  return [...pts, ...outliers];
}

function cFactor(n: number): number {
  if (n <= 1) return 1;
  return 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n;
}

export function fitIsolationForest2D(
  points: Point2D[],
  options: { nTrees: number; threshold: number; seed?: number }
): IsolationForestResult {
  const n = points.length;
  if (n === 0) {
    return {
      scores: [],
      avgDepths: [],
      anomalyFlags: [],
      sampleSplits: [],
      predictScore: () => 0.5,
    };
  }

  const rng = createRng(options.seed ?? 89);
  const subSize = Math.min(48, n);
  const maxDepth = Math.ceil(Math.log2(Math.max(2, subSize)));
  const sampleSplits: { axis: 0 | 1; value: number }[] = [];

  const build = (subset: Point2D[], depth: number, record: boolean): IsoNode => {
    if (depth >= maxDepth || subset.length <= 1) {
      return { size: subset.length };
    }
    const axis: 0 | 1 = rng() < 0.5 ? 0 : 1;
    const vals = subset.map((p) => (axis === 0 ? p.x : p.y));
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    if (maxV - minV < 1e-6) return { size: subset.length };
    const value = minV + rng() * (maxV - minV);
    if (record && sampleSplits.length < 18) sampleSplits.push({ axis, value });
    const left = subset.filter((p) => (axis === 0 ? p.x : p.y) < value);
    const right = subset.filter((p) => (axis === 0 ? p.x : p.y) >= value);
    return {
      axis,
      value,
      size: subset.length,
      left: build(left, depth + 1, record),
      right: build(right, depth + 1, record),
    };
  };

  const trees: IsoNode[] = [];
  for (let t = 0; t < options.nTrees; t++) {
    const sample: Point2D[] = [];
    for (let i = 0; i < subSize; i++) {
      sample.push(points[Math.floor(rng() * n)]);
    }
    trees.push(build(sample, 0, t === 0));
  }

  const pathLen = (node: IsoNode, x: number, y: number, depth: number): number => {
    if (node.axis === undefined || node.value === undefined || !node.left || !node.right) {
      return depth + (node.size > 1 ? cFactor(node.size) : 0);
    }
    const v = node.axis === 0 ? x : y;
    return v < node.value
      ? pathLen(node.left, x, y, depth + 1)
      : pathLen(node.right, x, y, depth + 1);
  };

  const norm = cFactor(subSize);
  const predictScore = (x: number, y: number) => {
    const avgH =
      trees.reduce((s, tr) => s + pathLen(tr, x, y, 0), 0) / trees.length;
    return Math.pow(2, -avgH / norm);
  };

  const avgDepths = points.map(
    (p) => trees.reduce((s, tr) => s + pathLen(tr, p.x, p.y, 0), 0) / trees.length
  );
  const scores = avgDepths.map((h) => Math.pow(2, -h / norm));
  const anomalyFlags = scores.map((s) => s >= options.threshold);

  return { scores, avgDepths, anomalyFlags, sampleSplits, predictScore };
}
