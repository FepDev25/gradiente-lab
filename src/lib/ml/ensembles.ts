import { predictKnn } from "./knn";
import { trainLogisticRegression } from "./probabilistic";
import type { RegPoint } from "./regression";
import { predictTreeProb1, trainDecisionTree, type DecisionTreeNode } from "./trees";
import type { ClassLabel, DataPoint } from "./types";

function createRng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function sigmoid(z: number): number {
  const c = Math.max(-24, Math.min(24, z));
  return 1 / (1 + Math.exp(-c));
}

// ============================================================================
// 1. BAGGING (Bootstrap Aggregating)
// ============================================================================

export interface BaggingOptions {
  nEstimators: number;
  maxDepth: number;
  sampleFraction: number;
  seed?: number;
}

export interface BaggingModel {
  trees: DecisionTreeNode[];
  ensembleAccuracy: number;
  oobAccuracy: number;
  avgSingleAccuracy: number;
  predictionVariance: number;
  predictProb1: (x: number, y: number) => number;
  predictSingleProb1: (treeIdx: number, x: number, y: number) => number;
  predictLabel: (x: number, y: number) => ClassLabel;
}

export function trainBaggingClassifier(
  points: DataPoint[],
  options: BaggingOptions
): BaggingModel {
  const n = points.length;
  if (n === 0) {
    return {
      trees: [],
      ensembleAccuracy: 0,
      oobAccuracy: 0,
      avgSingleAccuracy: 0,
      predictionVariance: 0,
      predictProb1: () => 0.5,
      predictSingleProb1: () => 0.5,
      predictLabel: () => 0,
    };
  }

  const rng = createRng(options.seed ?? 77);
  const sampleSize = Math.max(4, Math.round(n * options.sampleFraction));
  const trees: DecisionTreeNode[] = [];
  const oobVotes = Array.from({ length: n }, () => ({ sum: 0, count: 0 }));

  for (let t = 0; t < options.nEstimators; t++) {
    const inBag = new Set<number>();
    const subset: DataPoint[] = [];
    for (let i = 0; i < sampleSize; i++) {
      const idx = Math.floor(rng() * n);
      inBag.add(idx);
      subset.push(points[idx]);
    }
    const tree = trainDecisionTree(subset, {
      maxDepth: options.maxDepth,
      minSamplesSplit: 2,
      criterion: "gini",
      randomFeature: false,
      rng,
    });
    trees.push(tree);

    for (let i = 0; i < n; i++) {
      if (!inBag.has(i)) {
        oobVotes[i].sum += predictTreeProb1(tree, points[i].x, points[i].y);
        oobVotes[i].count += 1;
      }
    }
  }

  const predictSingleProb1 = (treeIdx: number, x: number, y: number) => {
    const tree = trees[Math.max(0, Math.min(trees.length - 1, treeIdx))];
    return tree ? predictTreeProb1(tree, x, y) : 0.5;
  };

  const predictProb1 = (x: number, y: number) => {
    if (trees.length === 0) return 0.5;
    let sum = 0;
    for (const tree of trees) sum += predictTreeProb1(tree, x, y);
    return sum / trees.length;
  };

  const ensembleCorrect = points.filter(
    (p) => (predictProb1(p.x, p.y) >= 0.5 ? 1 : 0) === p.label
  ).length;

  let oobTotal = 0;
  let oobCorrect = 0;
  for (let i = 0; i < n; i++) {
    if (oobVotes[i].count > 0) {
      oobTotal++;
      const pred = oobVotes[i].sum / oobVotes[i].count >= 0.5 ? 1 : 0;
      if (pred === points[i].label) oobCorrect++;
    }
  }

  const singleAccSum = trees.reduce((acc, tree) => {
    const ok = points.filter(
      (p) => (predictTreeProb1(tree, p.x, p.y) >= 0.5 ? 1 : 0) === p.label
    ).length;
    return acc + ok / n;
  }, 0);

  // Average variance of tree predictions on a fixed 12x12 grid
  let varSum = 0;
  const gN = 12;
  for (let gy = 0; gy < gN; gy++) {
    const y = -0.9 + (1.8 * gy) / (gN - 1);
    for (let gx = 0; gx < gN; gx++) {
      const x = -0.9 + (1.8 * gx) / (gN - 1);
      const vals = trees.map((tree) => predictTreeProb1(tree, x, y));
      const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
      const v = vals.reduce((s, val) => s + (val - mean) ** 2, 0) / vals.length;
      varSum += v;
    }
  }

  return {
    trees,
    ensembleAccuracy: ensembleCorrect / n,
    oobAccuracy: oobTotal > 0 ? oobCorrect / oobTotal : ensembleCorrect / n,
    avgSingleAccuracy: singleAccSum / trees.length,
    predictionVariance: varSum / (gN * gN),
    predictProb1,
    predictSingleProb1,
    predictLabel: (x, y) => (predictProb1(x, y) >= 0.5 ? 1 : 0),
  };
}

// ============================================================================
// 2. ADABOOST (Decision Stumps)
// ============================================================================

export interface AdaBoostRound {
  round: number;
  feature: 0 | 1;
  threshold: number;
  polarity: 1 | -1;
  weightedError: number;
  alpha: number;
  weightsBefore: number[];
  misclassifiedCount: number;
  ensembleAccuracy: number;
}

export interface AdaBoostModel {
  rounds: AdaBoostRound[];
  predictRawAtRound: (roundCount: number, x: number, y: number) => number;
  predictProb1AtRound: (roundCount: number, x: number, y: number) => number;
  predictLabelAtRound: (roundCount: number, x: number, y: number) => ClassLabel;
}

function evalStump(
  feature: 0 | 1,
  threshold: number,
  polarity: 1 | -1,
  x: number,
  y: number
): 1 | -1 {
  const val = feature === 0 ? x : y;
  return val >= threshold ? polarity : (polarity === 1 ? -1 : 1);
}

export function trainAdaBoost(
  points: DataPoint[],
  nRounds: number,
  learningRate = 1.0
): AdaBoostModel {
  const n = points.length;
  if (n === 0) {
    return {
      rounds: [],
      predictRawAtRound: () => 0,
      predictProb1AtRound: () => 0.5,
      predictLabelAtRound: () => 0,
    };
  }

  const ys = points.map((p) => (p.label === 1 ? 1 : -1));
  let weights = Array(n).fill(1 / n);
  const rounds: AdaBoostRound[] = [];

  for (let r = 0; r < nRounds; r++) {
    let bestErr = Infinity;
    let bestFeature: 0 | 1 = 0;
    let bestThreshold = 0;
    let bestPolarity: 1 | -1 = 1;

    for (const feat of [0, 1] as const) {
      const vals = [...new Set(points.map((p) => (feat === 0 ? p.x : p.y)))].sort(
        (a, b) => a - b
      );
      const step = Math.max(1, Math.floor(vals.length / 26));
      for (let i = 0; i < vals.length - 1; i += step) {
        const thresh = 0.5 * (vals[i] + vals[i + 1]);
        for (const pol of [1, -1] as const) {
          let err = 0;
          for (let k = 0; k < n; k++) {
            const pred = evalStump(feat, thresh, pol, points[k].x, points[k].y);
            if (pred !== ys[k]) err += weights[k];
          }
          if (err < bestErr) {
            bestErr = err;
            bestFeature = feat;
            bestThreshold = thresh;
            bestPolarity = pol;
          }
        }
      }
    }

    const clampedErr = Math.max(1e-4, Math.min(1 - 1e-4, bestErr));
    const alpha = learningRate * 0.5 * Math.log((1 - clampedErr) / clampedErr);
    const weightsBefore = [...weights];

    let misclassifiedCount = 0;
    const nextWeights = Array(n).fill(0);
    let wSum = 0;
    for (let k = 0; k < n; k++) {
      const pred = evalStump(
        bestFeature,
        bestThreshold,
        bestPolarity,
        points[k].x,
        points[k].y
      );
      if (pred !== ys[k]) misclassifiedCount++;
      const nw = weights[k] * Math.exp(-alpha * ys[k] * pred);
      nextWeights[k] = nw;
      wSum += nw;
    }
    weights = nextWeights.map((w) => w / Math.max(1e-12, wSum));

    rounds.push({
      round: r + 1,
      feature: bestFeature,
      threshold: bestThreshold,
      polarity: bestPolarity,
      weightedError: clampedErr,
      alpha,
      weightsBefore,
      misclassifiedCount,
      ensembleAccuracy: 0,
    });
  }

  const predictRawAtRound = (roundCount: number, x: number, y: number) => {
    const count = Math.max(0, Math.min(rounds.length, roundCount));
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const rd = rounds[i];
      sum += rd.alpha * evalStump(rd.feature, rd.threshold, rd.polarity, x, y);
    }
    return sum;
  };

  for (let i = 0; i < rounds.length; i++) {
    const correct = points.filter(
      (p) => (predictRawAtRound(i + 1, p.x, p.y) >= 0 ? 1 : 0) === p.label
    ).length;
    rounds[i].ensembleAccuracy = correct / n;
  }

  return {
    rounds,
    predictRawAtRound,
    predictProb1AtRound: (rc, x, y) => sigmoid(predictRawAtRound(rc, x, y) * 1.6),
    predictLabelAtRound: (rc, x, y) => (predictRawAtRound(rc, x, y) >= 0 ? 1 : 0),
  };
}

// ============================================================================
// 3. XGBOOST / LIGHTGBM 1D (Regularización + Histogramas)
// ============================================================================

export interface HistBoostOptions {
  nTrees: number;
  learningRate: number;
  maxDepth: number;
  regLambda: number;
  gamma: number;
  numBins: number;
}

interface HistTreeNode {
  leafWeight: number;
  threshold?: number;
  left?: HistTreeNode;
  right?: HistTreeNode;
}

export interface HistBoostModel {
  baseValue: number;
  trainMse: number;
  valMse: number;
  totalSplits: number;
  prunedSplits: number;
  binEdges: number[];
  lossHistory: number[];
  predict: (x: number) => number;
}

export function fitHistogramBoost1D(
  points: RegPoint[],
  options: HistBoostOptions
): HistBoostModel {
  const train = points.filter((p) => p.split === "train");
  const val = points.filter((p) => p.split === "val");
  const source = train.length > 0 ? train : points;
  const n = source.length;

  if (n === 0) {
    return {
      baseValue: 0,
      trainMse: 0,
      valMse: 0,
      totalSplits: 0,
      prunedSplits: 0,
      binEdges: [],
      lossHistory: [],
      predict: () => 0,
    };
  }

  const xsSorted = [...source.map((p) => p.x)].sort((a, b) => a - b);
  const binEdges: number[] = [];
  const k = Math.max(2, Math.min(options.numBins, n));
  for (let b = 1; b < k; b++) {
    const idx = Math.floor((b / k) * (xsSorted.length - 1));
    const edge = 0.5 * (xsSorted[idx] + xsSorted[Math.min(xsSorted.length - 1, idx + 1)]);
    if (binEdges.length === 0 || edge > binEdges[binEdges.length - 1] + 1e-6) {
      binEdges.push(edge);
    }
  }

  const baseValue = source.reduce((s, p) => s + p.y, 0) / n;
  const preds = Array(n).fill(baseValue);
  const trees: HistTreeNode[] = [];
  const lossHistory: number[] = [];
  let totalSplits = 0;
  let prunedSplits = 0;

  const { regLambda, gamma, maxDepth, learningRate } = options;

  function buildNode(indices: number[], grads: number[], depth: number): HistTreeNode {
    const G = indices.reduce((s, idx) => s + grads[idx], 0);
    const H = indices.length;
    const leafWeight = -G / (H + regLambda);

    if (depth >= maxDepth || indices.length < 2) {
      return { leafWeight };
    }

    const parentScore = (G * G) / (H + regLambda);
    let bestGain = -Infinity;
    let bestThresh: number | undefined;
    let bestLeft: number[] = [];
    let bestRight: number[] = [];

    for (const edge of binEdges) {
      const left: number[] = [];
      const right: number[] = [];
      let GL = 0;
      let GR = 0;
      for (const idx of indices) {
        if (source[idx].x <= edge) {
          left.push(idx);
          GL += grads[idx];
        } else {
          right.push(idx);
          GR += grads[idx];
        }
      }
      if (left.length === 0 || right.length === 0) continue;
      const gain =
        0.5 *
          ((GL * GL) / (left.length + regLambda) +
            (GR * GR) / (right.length + regLambda) -
            parentScore) -
        gamma;
      if (gain > bestGain) {
        bestGain = gain;
        bestThresh = edge;
        bestLeft = left;
        bestRight = right;
      }
    }

    if (bestThresh === undefined || bestGain <= 0) {
      if (bestThresh !== undefined) prunedSplits++;
      return { leafWeight };
    }

    totalSplits++;
    return {
      leafWeight,
      threshold: bestThresh,
      left: buildNode(bestLeft, grads, depth + 1),
      right: buildNode(bestRight, grads, depth + 1),
    };
  }

  function evalNode(node: HistTreeNode, x: number): number {
    let curr = node;
    while (curr.left && curr.right && curr.threshold !== undefined) {
      curr = x <= curr.threshold ? curr.left : curr.right;
    }
    return curr.leafWeight;
  }

  const allIdx = Array.from({ length: n }, (_, i) => i);
  for (let t = 0; t < options.nTrees; t++) {
    const grads = source.map((p, i) => preds[i] - p.y);
    const tree = buildNode(allIdx, grads, 0);
    trees.push(tree);
    let sqErr = 0;
    for (let i = 0; i < n; i++) {
      preds[i] += learningRate * evalNode(tree, source[i].x);
      sqErr += (preds[i] - source[i].y) ** 2;
    }
    lossHistory.push(sqErr / n);
  }

  const predict = (x: number) => {
    let sum = baseValue;
    for (const tree of trees) sum += learningRate * evalNode(tree, x);
    return sum;
  };

  const trainMse =
    source.reduce((s, p) => s + (predict(p.x) - p.y) ** 2, 0) / n;
  const valMse =
    val.length > 0
      ? val.reduce((s, p) => s + (predict(p.x) - p.y) ** 2, 0) / val.length
      : trainMse;

  return {
    baseValue,
    trainMse,
    valMse,
    totalSplits,
    prunedSplits,
    binEdges,
    lossHistory,
    predict,
  };
}

// ============================================================================
// 4. STACKING (Meta-modelo en 2 Niveles)
// ============================================================================

export interface BaseModelSummary {
  id: "logistic" | "knn" | "tree";
  label: string;
  enabled: boolean;
  accuracy: number;
  weight: number;
  predictProb1: (x: number, y: number) => number;
}

export interface StackingModel {
  baseModels: BaseModelSummary[];
  metaAccuracy: number;
  metaBias: number;
  predictProb1: (x: number, y: number) => number;
  predictLabel: (x: number, y: number) => ClassLabel;
}

export interface StackingOptions {
  useLogistic: boolean;
  useKnn: boolean;
  useTree: boolean;
}

export function trainStackingClassifier(
  points: DataPoint[],
  options: StackingOptions
): StackingModel {
  const n = points.length;
  const logFull = trainLogisticRegression(points, {
    lr: 0.45,
    iterations: 90,
    l2: 0.01,
    polyDegree: 1,
  });
  const treeFull = trainDecisionTree(points, {
    maxDepth: 4,
    minSamplesSplit: 2,
    criterion: "gini",
  });
  const knnProb = (pts: DataPoint[], x: number, y: number) =>
    predictKnn(pts, x, y, { k: 7, metric: "euclidean", weighted: true }).probabilityClass1;

  const fullFns: Record<"logistic" | "knn" | "tree", (x: number, y: number) => number> = {
    logistic: (x, y) => logFull.predictProb1(x, y),
    knn: (x, y) => knnProb(points, x, y),
    tree: (x, y) => predictTreeProb1(treeFull, x, y),
  };

  // Out-of-fold predictions (2 deterministic folds) for meta-learner
  const activeIds = (
    [
      options.useLogistic ? "logistic" : null,
      options.useKnn ? "knn" : null,
      options.useTree ? "tree" : null,
    ].filter(Boolean) as ("logistic" | "knn" | "tree")[]
  );

  const metaWeights: Record<"logistic" | "knn" | "tree", number> = {
    logistic: 0,
    knn: 0,
    tree: 0,
  };
  let metaBias = 0;

  if (n > 4 && activeIds.length > 0) {
    const foldA = points.filter((_, i) => i % 2 === 0);
    const foldB = points.filter((_, i) => i % 2 === 1);
    const logA = trainLogisticRegression(foldA, { lr: 0.45, iterations: 80, l2: 0.01, polyDegree: 1 });
    const logB = trainLogisticRegression(foldB, { lr: 0.45, iterations: 80, l2: 0.01, polyDegree: 1 });
    const treeA = trainDecisionTree(foldA, { maxDepth: 4, minSamplesSplit: 2, criterion: "gini" });
    const treeB = trainDecisionTree(foldB, { maxDepth: 4, minSamplesSplit: 2, criterion: "gini" });

    const oofFeatures = points.map((p, i) => {
      const isFoldA = i % 2 === 0;
      const otherPts = isFoldA ? foldB : foldA;
      const logModel = isFoldA ? logB : logA;
      const treeModel = isFoldA ? treeB : treeA;
      const map: Record<"logistic" | "knn" | "tree", number> = {
        logistic: logModel.predictProb1(p.x, p.y) - 0.5,
        knn: knnProb(otherPts, p.x, p.y) - 0.5,
        tree: predictTreeProb1(treeModel, p.x, p.y) - 0.5,
      };
      return activeIds.map((id) => map[id]);
    });

    const w = Array(activeIds.length).fill(1.0 / activeIds.length);
    let b = 0;
    for (let it = 0; it < 140; it++) {
      const grad = Array(activeIds.length).fill(0);
      let gb = 0;
      for (let i = 0; i < n; i++) {
        let z = b;
        for (let j = 0; j < activeIds.length; j++) z += w[j] * oofFeatures[i][j];
        const err = sigmoid(z) - points[i].label;
        gb += err;
        for (let j = 0; j < activeIds.length; j++) grad[j] += err * oofFeatures[i][j];
      }
      b -= (0.4 * gb) / n;
      for (let j = 0; j < activeIds.length; j++) {
        w[j] -= 0.8 * (grad[j] / n + 0.02 * w[j]);
        w[j] = Math.max(0, w[j]); // keep meta weights non-negative & interpretable
      }
    }
    metaBias = b;
    activeIds.forEach((id, j) => {
      metaWeights[id] = w[j];
    });
  }

  const predictProb1 = (x: number, y: number) => {
    if (activeIds.length === 0) return 0.5;
    let z = metaBias;
    for (const id of activeIds) {
      z += metaWeights[id] * (fullFns[id](x, y) - 0.5);
    }
    return sigmoid(z);
  };

  const accFor = (fn: (x: number, y: number) => number) =>
    n === 0
      ? 0
      : points.filter((p) => (fn(p.x, p.y) >= 0.5 ? 1 : 0) === p.label).length / n;

  const baseModels: BaseModelSummary[] = [
    {
      id: "logistic",
      label: "Regresión Logística",
      enabled: options.useLogistic,
      accuracy: accFor(fullFns.logistic),
      weight: metaWeights.logistic,
      predictProb1: fullFns.logistic,
    },
    {
      id: "knn",
      label: "KNN (K = 7)",
      enabled: options.useKnn,
      accuracy: accFor(fullFns.knn),
      weight: metaWeights.knn,
      predictProb1: fullFns.knn,
    },
    {
      id: "tree",
      label: "Árbol de Decisión",
      enabled: options.useTree,
      accuracy: accFor(fullFns.tree),
      weight: metaWeights.tree,
      predictProb1: fullFns.tree,
    },
  ];

  return {
    baseModels,
    metaAccuracy: accFor(predictProb1),
    metaBias,
    predictProb1,
    predictLabel: (x, y) => (predictProb1(x, y) >= 0.5 ? 1 : 0),
  };
}
