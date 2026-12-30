import type { ClassLabel, DataPoint } from "./types";

export type TreeCriterion = "gini" | "entropy";

export interface DecisionTreeNode {
  id: number;
  depth: number;
  samples: number;
  counts: [number, number];
  impurity: number;
  prediction: ClassLabel;
  probClass1: number;
  feature?: 0 | 1;
  threshold?: number;
  gain?: number;
  left?: DecisionTreeNode;
  right?: DecisionTreeNode;
}

export interface SplitSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  depth: number;
}

export interface TreeOptions {
  maxDepth: number;
  minSamplesSplit: number;
  criterion: TreeCriterion;
  /** Probability of considering both features vs random single feature (for RF) */
  randomFeature?: boolean;
  rng?: () => number;
}

function createRng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function computeImpurity(
  c0: number,
  c1: number,
  criterion: TreeCriterion
): number {
  const total = c0 + c1;
  if (total === 0) return 0;
  const p0 = c0 / total;
  const p1 = c1 / total;
  if (criterion === "gini") {
    return 1 - p0 * p0 - p1 * p1;
  }
  let h = 0;
  if (p0 > 0) h -= p0 * Math.log2(p0);
  if (p1 > 0) h -= p1 * Math.log2(p1);
  return h;
}

export function trainDecisionTree(
  points: DataPoint[],
  options: TreeOptions
): DecisionTreeNode {
  let nextId = 0;
  const rng = options.rng ?? createRng(42);

  function build(subset: DataPoint[], depth: number): DecisionTreeNode {
    let c0 = 0;
    let c1 = 0;
    for (const p of subset) {
      if (p.label === 1) c1++;
      else c0++;
    }
    const n = subset.length;
    const impurity = computeImpurity(c0, c1, options.criterion);
    const probClass1 = n > 0 ? c1 / n : 0.5;
    const prediction: ClassLabel = probClass1 >= 0.5 ? 1 : 0;

    const node: DecisionTreeNode = {
      id: nextId++,
      depth,
      samples: n,
      counts: [c0, c1],
      impurity,
      prediction,
      probClass1,
    };

    if (
      depth >= options.maxDepth ||
      n < options.minSamplesSplit ||
      impurity <= 1e-7
    ) {
      return node;
    }

    const features: Array<0 | 1> = options.randomFeature
      ? [rng() < 0.5 ? 0 : 1]
      : [0, 1];

    let bestGain = 0;
    let bestFeature: 0 | 1 | undefined;
    let bestThreshold: number | undefined;

    for (const feat of features) {
      const sorted = [...subset].sort((a, b) =>
        feat === 0 ? a.x - b.x : a.y - b.y
      );
      let left0 = 0;
      let left1 = 0;
      for (let i = 0; i < sorted.length - 1; i++) {
        if (sorted[i].label === 1) left1++;
        else left0++;
        const vCurr = feat === 0 ? sorted[i].x : sorted[i].y;
        const vNext = feat === 0 ? sorted[i + 1].x : sorted[i + 1].y;
        if (Math.abs(vNext - vCurr) < 1e-6) continue;

        const leftN = i + 1;
        const rightN = n - leftN;
        const right0 = c0 - left0;
        const right1 = c1 - left1;

        const impL = computeImpurity(left0, left1, options.criterion);
        const impR = computeImpurity(right0, right1, options.criterion);
        const weighted = (leftN / n) * impL + (rightN / n) * impR;
        const gain = impurity - weighted;

        if (gain > bestGain) {
          bestGain = gain;
          bestFeature = feat;
          bestThreshold = 0.5 * (vCurr + vNext);
        }
      }
    }

    if (bestFeature === undefined || bestThreshold === undefined || bestGain <= 1e-6) {
      return node;
    }

    const leftSet: DataPoint[] = [];
    const rightSet: DataPoint[] = [];
    for (const p of subset) {
      const v = bestFeature === 0 ? p.x : p.y;
      if (v <= bestThreshold) leftSet.push(p);
      else rightSet.push(p);
    }

    if (leftSet.length === 0 || rightSet.length === 0) {
      return node;
    }

    node.feature = bestFeature;
    node.threshold = bestThreshold;
    node.gain = bestGain;
    node.left = build(leftSet, depth + 1);
    node.right = build(rightSet, depth + 1);
    return node;
  }

  return build(points, 0);
}

export function predictTreeProb1(
  node: DecisionTreeNode,
  x: number,
  y: number
): number {
  let curr = node;
  while (curr.feature !== undefined && curr.threshold !== undefined && curr.left && curr.right) {
    const val = curr.feature === 0 ? x : y;
    curr = val <= curr.threshold ? curr.left : curr.right;
  }
  return curr.probClass1;
}

export function countTreeLeaves(node: DecisionTreeNode): number {
  if (!node.left || !node.right) return 1;
  return countTreeLeaves(node.left) + countTreeLeaves(node.right);
}

export function getTreeMaxDepth(node: DecisionTreeNode): number {
  if (!node.left || !node.right) return node.depth;
  return Math.max(getTreeMaxDepth(node.left), getTreeMaxDepth(node.right));
}

export function collectSplitSegments(
  node: DecisionTreeNode,
  bounds = { minX: -1, maxX: 1, minY: -1, maxY: 1 },
  out: SplitSegment[] = []
): SplitSegment[] {
  if (node.feature === undefined || node.threshold === undefined || !node.left || !node.right) {
    return out;
  }
  const t = node.threshold;
  if (node.feature === 0) {
    out.push({ x1: t, y1: bounds.minY, x2: t, y2: bounds.maxY, depth: node.depth });
    collectSplitSegments(node.left, { ...bounds, maxX: t }, out);
    collectSplitSegments(node.right, { ...bounds, minX: t }, out);
  } else {
    out.push({ x1: bounds.minX, y1: t, x2: bounds.maxX, y2: t, depth: node.depth });
    collectSplitSegments(node.left, { ...bounds, maxY: t }, out);
    collectSplitSegments(node.right, { ...bounds, minY: t }, out);
  }
  return out;
}

// ============================================================================
// Random Forest
// ============================================================================

export interface RandomForestOptions {
  nTrees: number;
  maxDepth: number;
  minSamplesSplit: number;
  criterion: TreeCriterion;
  seed?: number;
}

export interface RandomForestModel {
  trees: DecisionTreeNode[];
  predictProb1: (x: number, y: number) => number;
  predictTreeProb1At: (index: number, x: number, y: number) => number;
  avgSingleTreeAcc: number;
}

export function trainRandomForest(
  points: DataPoint[],
  options: RandomForestOptions
): RandomForestModel {
  if (points.length === 0) {
    const empty = trainDecisionTree([], {
      maxDepth: 1,
      minSamplesSplit: 2,
      criterion: options.criterion,
    });
    return {
      trees: [empty],
      predictProb1: () => 0.5,
      predictTreeProb1At: () => 0.5,
      avgSingleTreeAcc: 0,
    };
  }

  const rng = createRng(options.seed ?? 2025);
  const trees: DecisionTreeNode[] = [];
  let accSum = 0;

  for (let t = 0; t < options.nTrees; t++) {
    // Bootstrap sample with replacement
    const sample: DataPoint[] = new Array(points.length);
    for (let i = 0; i < points.length; i++) {
      sample[i] = points[Math.floor(rng() * points.length)];
    }
    const tree = trainDecisionTree(sample, {
      maxDepth: options.maxDepth,
      minSamplesSplit: options.minSamplesSplit,
      criterion: options.criterion,
      randomFeature: true,
      rng,
    });
    trees.push(tree);

    let correct = 0;
    for (const p of points) {
      const pred = predictTreeProb1(tree, p.x, p.y) >= 0.5 ? 1 : 0;
      if (pred === p.label) correct++;
    }
    accSum += correct / points.length;
  }

  return {
    trees,
    predictProb1: (x, y) => {
      let sum = 0;
      for (let i = 0; i < trees.length; i++) {
        sum += predictTreeProb1(trees[i], x, y);
      }
      return sum / trees.length;
    },
    predictTreeProb1At: (index, x, y) => {
      const tree = trees[Math.max(0, Math.min(trees.length - 1, index))];
      return predictTreeProb1(tree, x, y);
    },
    avgSingleTreeAcc: accSum / trees.length,
  };
}

// ============================================================================
// Binary Log-Loss Gradient Boosting
// ============================================================================

interface RegTreeNode {
  feature?: 0 | 1;
  threshold?: number;
  value: number;
  left?: RegTreeNode;
  right?: RegTreeNode;
}

function sigmoid(z: number): number {
  const c = Math.max(-20, Math.min(20, z));
  return 1 / (1 + Math.exp(-c));
}

function fitResidualTree(
  points: DataPoint[],
  residuals: number[],
  probs: number[],
  maxDepth: number
): RegTreeNode {
  function build(indices: number[], depth: number): RegTreeNode {
    // Newton leaf update for logistic log-loss: sum(r) / sum(p*(1-p))
    let num = 0;
    let den = 0;
    for (const i of indices) {
      num += residuals[i];
      den += Math.max(1e-4, probs[i] * (1 - probs[i]));
    }
    const leafValue = Math.max(-4, Math.min(4, num / Math.max(1e-4, den)));

    if (depth >= maxDepth || indices.length < 4) {
      return { value: leafValue };
    }

    // Total SSE of residuals
    const meanR = num / indices.length;
    let parentVar = 0;
    for (const i of indices) parentVar += (residuals[i] - meanR) ** 2;

    let bestScore = parentVar;
    let bestFeat: 0 | 1 | undefined;
    let bestThresh: number | undefined;

    for (const feat of [0, 1] as const) {
      const sorted = [...indices].sort((a, b) =>
        feat === 0 ? points[a].x - points[b].x : points[a].y - points[b].y
      );
      let leftSum = 0;
      let leftSq = 0;
      let totalSum = 0;
      let totalSq = 0;
      for (const idx of sorted) {
        const r = residuals[idx];
        totalSum += r;
        totalSq += r * r;
      }

      for (let k = 0; k < sorted.length - 1; k++) {
        const idx = sorted[k];
        const r = residuals[idx];
        leftSum += r;
        leftSq += r * r;
        const vCurr = feat === 0 ? points[idx].x : points[idx].y;
        const vNext = feat === 0 ? points[sorted[k + 1]].x : points[sorted[k + 1]].y;
        if (Math.abs(vNext - vCurr) < 1e-6) continue;

        const nL = k + 1;
        const nR = sorted.length - nL;
        if (nL < 2 || nR < 2) continue;

        const rightSum = totalSum - leftSum;
        const rightSq = totalSq - leftSq;
        const sseL = leftSq - (leftSum * leftSum) / nL;
        const sseR = rightSq - (rightSum * rightSum) / nR;
        const score = sseL + sseR;

        if (score < bestScore - 1e-7) {
          bestScore = score;
          bestFeat = feat;
          bestThresh = 0.5 * (vCurr + vNext);
        }
      }
    }

    if (bestFeat === undefined || bestThresh === undefined) {
      return { value: leafValue };
    }

    const leftIdx: number[] = [];
    const rightIdx: number[] = [];
    for (const i of indices) {
      const v = bestFeat === 0 ? points[i].x : points[i].y;
      if (v <= bestThresh) leftIdx.push(i);
      else rightIdx.push(i);
    }

    return {
      feature: bestFeat,
      threshold: bestThresh,
      value: leafValue,
      left: build(leftIdx, depth + 1),
      right: build(rightIdx, depth + 1),
    };
  }

  return build(
    points.map((_, i) => i),
    0
  );
}

function predictRegTree(node: RegTreeNode, x: number, y: number): number {
  let curr = node;
  while (curr.feature !== undefined && curr.threshold !== undefined && curr.left && curr.right) {
    const val = curr.feature === 0 ? x : y;
    curr = val <= curr.threshold ? curr.left : curr.right;
  }
  return curr.value;
}

export interface GradientBoostingOptions {
  nEstimators: number;
  learningRate: number;
  maxDepth: number;
}

export interface GradientBoostingModel {
  baseLogOdds: number;
  learningRate: number;
  trees: RegTreeNode[];
  losses: number[];
  stageResiduals: number[][];
  predictProb1AtStage: (stage: number, x: number, y: number) => number;
  predictLabelAtStage: (stage: number, x: number, y: number) => ClassLabel;
}

export function trainGradientBoosting(
  points: DataPoint[],
  options: GradientBoostingOptions
): GradientBoostingModel {
  const n = points.length;
  if (n === 0) {
    return {
      baseLogOdds: 0,
      learningRate: options.learningRate,
      trees: [],
      losses: [],
      stageResiduals: [[]],
      predictProb1AtStage: () => 0.5,
      predictLabelAtStage: () => 0,
    };
  }

  let pos = 0;
  for (const p of points) if (p.label === 1) pos++;
  const pMean = Math.max(0.02, Math.min(0.98, pos / n));
  const baseLogOdds = Math.log(pMean / (1 - pMean));

  const F = new Array(n).fill(baseLogOdds);
  const trees: RegTreeNode[] = [];
  const losses: number[] = [];
  const stageResiduals: number[][] = [];

  for (let m = 0; m < options.nEstimators; m++) {
    const probs = F.map(sigmoid);
    const residuals = points.map((p, i) => p.label - probs[i]);
    stageResiduals.push(residuals);

    const tree = fitResidualTree(points, residuals, probs, options.maxDepth);
    trees.push(tree);

    let loss = 0;
    for (let i = 0; i < n; i++) {
      F[i] += options.learningRate * predictRegTree(tree, points[i].x, points[i].y);
      const pr = Math.max(1e-6, Math.min(1 - 1e-6, sigmoid(F[i])));
      loss += -(points[i].label * Math.log(pr) + (1 - points[i].label) * Math.log(1 - pr));
    }
    losses.push(loss / n);
  }

  // Final stage residuals
  stageResiduals.push(points.map((p, i) => p.label - sigmoid(F[i])));

  const predictProb1AtStage = (stage: number, x: number, y: number) => {
    const count = Math.max(0, Math.min(trees.length, stage));
    let raw = baseLogOdds;
    for (let i = 0; i < count; i++) {
      raw += options.learningRate * predictRegTree(trees[i], x, y);
    }
    return sigmoid(raw);
  };

  return {
    baseLogOdds,
    learningRate: options.learningRate,
    trees,
    losses,
    stageResiduals,
    predictProb1AtStage,
    predictLabelAtStage: (stage, x, y) =>
      predictProb1AtStage(stage, x, y) >= 0.5 ? 1 : 0,
  };
}
