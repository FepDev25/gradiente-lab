import type { DataPoint, DatasetId } from "./types";

// Deterministic PRNG (Mulberry32)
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

function clampCoord(v: number): number {
  return Math.max(-0.94, Math.min(0.94, v));
}

export interface DatasetPreset {
  id: DatasetId;
  label: string;
  description: string;
}

export const DATASET_PRESETS: DatasetPreset[] = [
  { id: "moons", label: "Lunas", description: "Dos arcos entrelazados no lineales." },
  { id: "circles", label: "Círculos", description: "Una clase envuelve a la otra en anillos concéntricos." },
  { id: "linear", label: "Lineal", description: "Dos nubes separables por una recta con ligero solape." },
  { id: "xor", label: "XOR", description: "Cuadrantes opuestos alternados." },
  { id: "spiral", label: "Espiral", description: "Doble espiral que exige fronteras muy locales." },
  { id: "custom", label: "Dibujo libre", description: "Haz clic en el lienzo para crear tus propios puntos." },
];

export function generateDataset(
  id: DatasetId,
  count = 110,
  noise = 0.14,
  seed = 42
): DataPoint[] {
  if (id === "custom") return [];
  const rng = createRng(seed);
  const points: DataPoint[] = [];
  const half = Math.floor(count / 2);

  if (id === "linear") {
    for (let i = 0; i < half; i++) {
      points.push({
        x: clampCoord(-0.42 + randNormal(rng) * (0.22 + noise * 0.5)),
        y: clampCoord(0.32 + randNormal(rng) * (0.24 + noise * 0.5)),
        label: 0,
      });
      points.push({
        x: clampCoord(0.42 + randNormal(rng) * (0.22 + noise * 0.5)),
        y: clampCoord(-0.32 + randNormal(rng) * (0.24 + noise * 0.5)),
        label: 1,
      });
    }
    return points;
  }

  if (id === "circles") {
    for (let i = 0; i < half; i++) {
      const a0 = rng() * Math.PI * 2;
      const r0 = 0.25 + randNormal(rng) * (0.06 + noise * 0.28);
      points.push({
        x: clampCoord(Math.cos(a0) * r0),
        y: clampCoord(Math.sin(a0) * r0),
        label: 0,
      });

      const a1 = rng() * Math.PI * 2;
      const r1 = 0.72 + randNormal(rng) * (0.06 + noise * 0.28);
      points.push({
        x: clampCoord(Math.cos(a1) * r1),
        y: clampCoord(Math.sin(a1) * r1),
        label: 1,
      });
    }
    return points;
  }

  if (id === "moons") {
    for (let i = 0; i < half; i++) {
      const t0 = (i / Math.max(1, half - 1)) * Math.PI;
      points.push({
        x: clampCoord(Math.cos(t0) * 0.52 - 0.18 + randNormal(rng) * (0.08 + noise * 0.35)),
        y: clampCoord(Math.sin(t0) * 0.52 - 0.08 + randNormal(rng) * (0.08 + noise * 0.35)),
        label: 0,
      });
      const t1 = (i / Math.max(1, half - 1)) * Math.PI;
      points.push({
        x: clampCoord(1 - Math.cos(t1) * 0.52 - 0.82 + randNormal(rng) * (0.08 + noise * 0.35)),
        y: clampCoord(-Math.sin(t1) * 0.52 + 0.16 + randNormal(rng) * (0.08 + noise * 0.35)),
        label: 1,
      });
    }
    return points;
  }

  if (id === "xor") {
    const perQuad = Math.floor(count / 4);
    const spread = 0.18 + noise * 0.38;
    const centers: Array<[number, number, 0 | 1]> = [
      [-0.45, 0.45, 0],
      [0.45, -0.45, 0],
      [0.45, 0.45, 1],
      [-0.45, -0.45, 1],
    ];
    for (const [cx, cy, label] of centers) {
      for (let i = 0; i < perQuad; i++) {
        points.push({
          x: clampCoord(cx + randNormal(rng) * spread),
          y: clampCoord(cy + randNormal(rng) * spread),
          label,
        });
      }
    }
    return points;
  }

  // spiral
  for (let i = 0; i < half; i++) {
    const r = (i / half) * 0.82 + 0.08;
    const theta0 = (1.75 * i) / half * Math.PI * 1.45;
    points.push({
      x: clampCoord(r * Math.sin(theta0) + randNormal(rng) * (0.04 + noise * 0.2)),
      y: clampCoord(r * Math.cos(theta0) + randNormal(rng) * (0.04 + noise * 0.2)),
      label: 0,
    });
    const theta1 = theta0 + Math.PI;
    points.push({
      x: clampCoord(r * Math.sin(theta1) + randNormal(rng) * (0.04 + noise * 0.2)),
      y: clampCoord(r * Math.cos(theta1) + randNormal(rng) * (0.04 + noise * 0.2)),
      label: 1,
    });
  }
  return points;
}
