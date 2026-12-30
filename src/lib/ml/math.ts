import type {
  ClassificationMetrics,
  ClassLabel,
  DataPoint,
  DistanceMetric,
} from "./types";

export function computeDistance(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  metric: DistanceMetric
): number {
  const dx = Math.abs(ax - bx);
  const dy = Math.abs(ay - by);
  if (metric === "manhattan") return dx + dy;
  if (metric === "chebyshev") return Math.max(dx, dy);
  return Math.hypot(dx, dy);
}

export function computeClassificationMetrics(
  points: DataPoint[],
  predictFn: (x: number, y: number) => ClassLabel
): ClassificationMetrics {
  if (points.length === 0) {
    return {
      accuracy: 0,
      confusion: { tp: 0, fp: 0, tn: 0, fn: 0 },
    };
  }
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  for (const p of points) {
    const pred = predictFn(p.x, p.y);
    if (p.label === 1 && pred === 1) tp++;
    else if (p.label === 0 && pred === 1) fp++;
    else if (p.label === 0 && pred === 0) tn++;
    else fn++;
  }
  return {
    accuracy: (tp + tn) / points.length,
    confusion: { tp, fp, tn, fn },
  };
}
