export type ClassLabel = 0 | 1;

export interface DataPoint {
  x: number;
  y: number;
  label: ClassLabel;
}

export type DatasetId =
  | "linear"
  | "circles"
  | "moons"
  | "xor"
  | "spiral"
  | "custom";

export type DistanceMetric = "euclidean" | "manhattan" | "chebyshev";

export interface NeighborInfo {
  point: DataPoint;
  distance: number;
}

export interface PredictionResult {
  predictedLabel: ClassLabel;
  /** Probability of Class 1 (Amber), between 0 and 1 */
  probabilityClass1: number;
  neighbors?: NeighborInfo[];
}

export interface ConfusionCounts {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export interface ClassificationMetrics {
  accuracy: number;
  confusion: ConfusionCounts;
}
