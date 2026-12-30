export type KmeansDatasetId = "blobs" | "unequal" | "rings" | "moons" | "custom";
export type InitMethod = "kmeans++" | "random";

export interface Point2D {
  x: number;
  y: number;
}

export interface Centroid {
  x: number;
  y: number;
  trail: Point2D[];
}

export const CLUSTER_COLORS = [
  "#2563EB", // Cobalt
  "#D97706", // Amber
  "#059669", // Emerald
  "#DC2626", // Crimson
  "#475569", // Slate
  "#7C3AED", // Controlled Violet (only for 6th cluster)
];

export const KMEANS_DATASETS: Array<{
  id: KmeansDatasetId;
  label: string;
  description: string;
}> = [
  { id: "blobs", label: "4 grupos", description: "Cuatro nubes compactas bien separadas." },
  { id: "unequal", label: "Tamaños distintos", description: "Un grupo amplio frente a dos pequeños densos." },
  { id: "rings", label: "Anillos", description: "Estructura concéntrica donde K-Means falla." },
  { id: "moons", label: "Lunas", description: "Dos arcos entrelazados no convexos." },
  { id: "custom", label: "Dibujo libre", description: "Haz clic en el lienzo para colocar puntos." },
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
  return Math.max(-0.94, Math.min(0.94, v));
}

export function generateKmeansData(id: KmeansDatasetId, seed = 21): Point2D[] {
  if (id === "custom") return [];
  const rng = createRng(seed);
  const pts: Point2D[] = [];

  if (id === "blobs") {
    const centers: Array<[number, number]> = [
      [-0.5, 0.48],
      [0.48, 0.44],
      [-0.44, -0.48],
      [0.52, -0.46],
    ];
    for (const [cx, cy] of centers) {
      for (let i = 0; i < 26; i++) {
        pts.push({
          x: clamp(cx + randNormal(rng) * 0.14),
          y: clamp(cy + randNormal(rng) * 0.14),
        });
      }
    }
    return pts;
  }

  if (id === "unequal") {
    // Large spread-out cluster
    for (let i = 0; i < 54; i++) {
      pts.push({
        x: clamp(-0.35 + randNormal(rng) * 0.28),
        y: clamp(0.15 + randNormal(rng) * 0.28),
      });
    }
    // Two tight small clusters
    for (let i = 0; i < 22; i++) {
      pts.push({
        x: clamp(0.56 + randNormal(rng) * 0.08),
        y: clamp(0.52 + randNormal(rng) * 0.08),
      });
    }
    for (let i = 0; i < 22; i++) {
      pts.push({
        x: clamp(0.46 + randNormal(rng) * 0.09),
        y: clamp(-0.54 + randNormal(rng) * 0.09),
      });
    }
    return pts;
  }

  if (id === "rings") {
    for (let i = 0; i < 40; i++) {
      const a = rng() * Math.PI * 2;
      const r = 0.22 + randNormal(rng) * 0.04;
      pts.push({ x: clamp(Math.cos(a) * r), y: clamp(Math.sin(a) * r) });
    }
    for (let i = 0; i < 64; i++) {
      const a = rng() * Math.PI * 2;
      const r = 0.72 + randNormal(rng) * 0.045;
      pts.push({ x: clamp(Math.cos(a) * r), y: clamp(Math.sin(a) * r) });
    }
    return pts;
  }

  // moons
  for (let i = 0; i < 50; i++) {
    const t = (i / 49) * Math.PI;
    pts.push({
      x: clamp(Math.cos(t) * 0.52 - 0.16 + randNormal(rng) * 0.06),
      y: clamp(Math.sin(t) * 0.5 - 0.06 + randNormal(rng) * 0.06),
    });
    pts.push({
      x: clamp(1 - Math.cos(t) * 0.52 - 0.84 + randNormal(rng) * 0.06),
      y: clamp(-Math.sin(t) * 0.5 + 0.14 + randNormal(rng) * 0.06),
    });
  }
  return pts;
}

export function initCentroids(
  points: Point2D[],
  k: number,
  method: InitMethod,
  seed: number
): Centroid[] {
  if (points.length === 0) return [];
  const effectiveK = Math.min(k, points.length);
  const rng = createRng(seed);
  const chosen: Point2D[] = [];

  if (method === "random") {
    const used = new Set<number>();
    while (chosen.length < effectiveK) {
      const idx = Math.floor(rng() * points.length);
      if (!used.has(idx)) {
        used.add(idx);
        chosen.push({ ...points[idx] });
      }
    }
  } else {
    // K-Means++ initialization
    const first = points[Math.floor(rng() * points.length)];
    chosen.push({ ...first });
    while (chosen.length < effectiveK) {
      const dists = points.map((p) => {
        let minD2 = Infinity;
        for (const c of chosen) {
          const d2 = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
          if (d2 < minD2) minD2 = d2;
        }
        return minD2;
      });
      const total = dists.reduce((s, d) => s + d, 0);
      let r = rng() * total;
      let nextIdx = 0;
      for (let i = 0; i < dists.length; i++) {
        r -= dists[i];
        if (r <= 0) {
          nextIdx = i;
          break;
        }
      }
      chosen.push({ ...points[nextIdx] });
    }
  }

  return chosen.map((c) => ({ x: c.x, y: c.y, trail: [{ x: c.x, y: c.y }] }));
}

export function assignClusters(points: Point2D[], centroids: Centroid[]): number[] {
  if (centroids.length === 0) return points.map(() => -1);
  return points.map((p) => {
    let best = 0;
    let bestD2 = Infinity;
    for (let k = 0; k < centroids.length; k++) {
      const c = centroids[k];
      const d2 = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = k;
      }
    }
    return best;
  });
}

export function updateCentroids(
  points: Point2D[],
  assignments: number[],
  centroids: Centroid[]
): { next: Centroid[]; maxShift: number } {
  let maxShift = 0;
  const next = centroids.map((c, k) => {
    let sx = 0;
    let sy = 0;
    let count = 0;
    for (let i = 0; i < points.length; i++) {
      if (assignments[i] === k) {
        sx += points[i].x;
        sy += points[i].y;
        count++;
      }
    }
    if (count === 0) return c;
    const nx = sx / count;
    const ny = sy / count;
    const shift = Math.hypot(nx - c.x, ny - c.y);
    if (shift > maxShift) maxShift = shift;
    return {
      x: nx,
      y: ny,
      trail: [...c.trail, { x: nx, y: ny }],
    };
  });
  return { next, maxShift };
}

export function computeInertia(
  points: Point2D[],
  assignments: number[],
  centroids: Centroid[]
): number {
  let sse = 0;
  for (let i = 0; i < points.length; i++) {
    const cid = assignments[i];
    if (cid < 0 || !centroids[cid]) continue;
    const c = centroids[cid];
    sse += (points[i].x - c.x) ** 2 + (points[i].y - c.y) ** 2;
  }
  return sse;
}

export function computeElbowCurve(points: Point2D[], maxK = 7): number[] {
  if (points.length < 2) return [];
  const results: number[] = [];
  for (let k = 1; k <= Math.min(maxK, points.length); k++) {
    let centroids = initCentroids(points, k, "kmeans++", 101 + k * 7);
    let assignments = assignClusters(points, centroids);
    for (let iter = 0; iter < 15; iter++) {
      const updated = updateCentroids(points, assignments, centroids);
      centroids = updated.next;
      assignments = assignClusters(points, centroids);
      if (updated.maxShift < 1e-4) break;
    }
    results.push(computeInertia(points, assignments, centroids));
  }
  return results;
}
