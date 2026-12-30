import { computeDistance } from "./math";
import type {
  DataPoint,
  DistanceMetric,
  NeighborInfo,
  PredictionResult,
} from "./types";

export interface KnnOptions {
  k: number;
  metric: DistanceMetric;
  weighted: boolean;
}

export function predictKnn(
  points: DataPoint[],
  x: number,
  y: number,
  options: KnnOptions,
  includeNeighbors = false,
  excludeSelfIndex = -1
): PredictionResult {
  if (points.length === 0) {
    return {
      predictedLabel: 0,
      probabilityClass1: 0.5,
      neighbors: includeNeighbors ? [] : undefined,
    };
  }

  const effectiveK = Math.max(1, Math.min(options.k, excludeSelfIndex >= 0 ? points.length - 1 : points.length));
  const list: NeighborInfo[] = [];

  for (let i = 0; i < points.length; i++) {
    if (i === excludeSelfIndex) continue;
    const p = points[i];
    list.push({
      point: p,
      distance: computeDistance(x, y, p.x, p.y, options.metric),
    });
  }

  list.sort((a, b) => a.distance - b.distance);
  const nearest = list.slice(0, effectiveK);

  let weight0 = 0;
  let weight1 = 0;

  for (const n of nearest) {
    const w = options.weighted ? 1 / (n.distance + 0.03) : 1;
    if (n.point.label === 1) weight1 += w;
    else weight0 += w;
  }

  const total = weight0 + weight1;
  const prob1 = total > 0 ? weight1 / total : 0.5;

  return {
    predictedLabel: prob1 >= 0.5 ? 1 : 0,
    probabilityClass1: prob1,
    neighbors: includeNeighbors ? nearest : undefined,
  };
}
