"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Crosshair,
  Eraser,
  PlusCircle,
  RotateCcw,
  Swords,
} from "lucide-react";
import {
  InteractiveCanvas2D,
  type CanvasMode,
  type ProbeCoord,
} from "@/components/lab/InteractiveCanvas2D";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import { predictKnn } from "@/lib/ml/knn";
import { computeClassificationMetrics } from "@/lib/ml/math";
import {
  trainGaussianNaiveBayes,
  trainLogisticRegression,
} from "@/lib/ml/probabilistic";
import { trainSvm } from "@/lib/ml/svm";
import {
  predictTreeProb1,
  trainDecisionTree,
  trainGradientBoosting,
  trainRandomForest,
} from "@/lib/ml/trees";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

type AlgoId =
  | "knn"
  | "logistic"
  | "naive-bayes"
  | "svm"
  | "tree"
  | "random-forest"
  | "gboost";

interface AlgoMeta {
  id: AlgoId;
  label: string;
  href: string;
  paramLabel: string;
  min: number;
  max: number;
  step: number;
  defaultParam: number;
  formatParam: (v: number) => string;
}

const ALGOS: AlgoMeta[] = [
  {
    id: "knn",
    label: "KNN",
    href: "/tema/knn",
    paramLabel: "Vecinos K",
    min: 1,
    max: 21,
    step: 2,
    defaultParam: 5,
    formatParam: (v) => `K = ${v}`,
  },
  {
    id: "logistic",
    label: "Regresión Logística",
    href: "/tema/regresion-logistica",
    paramLabel: "Grado (1 lineal · 2 cuadr.)",
    min: 1,
    max: 2,
    step: 1,
    defaultParam: 1,
    formatParam: (v) => (v === 1 ? "Lineal" : "Cuadrática"),
  },
  {
    id: "naive-bayes",
    label: "Naive Bayes",
    href: "/tema/naive-bayes",
    paramLabel: "Suavizado",
    min: 0.005,
    max: 0.15,
    step: 0.005,
    defaultParam: 0.01,
    formatParam: (v) => v.toFixed(3),
  },
  {
    id: "svm",
    label: "SVM (RBF)",
    href: "/tema/svm",
    paramLabel: "Penalización C",
    min: 0.5,
    max: 15,
    step: 0.5,
    defaultParam: 4,
    formatParam: (v) => `C = ${v.toFixed(1)}`,
  },
  {
    id: "tree",
    label: "Árbol de Decisión",
    href: "/tema/arboles-decision",
    paramLabel: "Profundidad máx.",
    min: 1,
    max: 8,
    step: 1,
    defaultParam: 5,
    formatParam: (v) => `Prof. ${v}`,
  },
  {
    id: "random-forest",
    label: "Random Forest",
    href: "/tema/random-forest",
    paramLabel: "Número de árboles",
    min: 3,
    max: 35,
    step: 2,
    defaultParam: 21,
    formatParam: (v) => `${v} árboles`,
  },
  {
    id: "gboost",
    label: "Gradient Boosting",
    href: "/tema/gradient-boosting",
    paramLabel: "Iteraciones",
    min: 1,
    max: 30,
    step: 1,
    defaultParam: 18,
    formatParam: (v) => `${v} árboles`,
  },
];

function getAlgoMeta(id: AlgoId): AlgoMeta {
  return ALGOS.find((a) => a.id === id) ?? ALGOS[0];
}

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function useClassifier(
  algoId: AlgoId,
  param: number,
  points: DataPoint[],
  isClient: boolean
) {
  return useMemo(() => {
    if (points.length === 0) {
      return {
        predictProb1: () => 0.5,
        accuracy: 0,
      };
    }

    let predictProb1: (x: number, y: number) => number = () => 0.5;

    if (algoId === "knn") {
      predictProb1 = (x, y) =>
        predictKnn(points, x, y, { k: param, metric: "euclidean", weighted: false })
          .probabilityClass1;
    } else if (algoId === "logistic") {
      const m = trainLogisticRegression(points, {
        lr: 0.4,
        iterations: 160,
        l2: 0.008,
        polyDegree: param >= 2 ? 2 : 1,
      });
      predictProb1 = m.predictProb1;
    } else if (algoId === "naive-bayes") {
      const m = trainGaussianNaiveBayes(points, param);
      predictProb1 = m.predictProb1;
    } else if (algoId === "svm") {
      if (isClient) {
        const m = trainSvm(points, { kernel: "rbf", c: param, gamma: 2.5, degree: 3 });
        predictProb1 = m.predictProb1;
      }
    } else if (algoId === "tree") {
      const t = trainDecisionTree(points, {
        maxDepth: param,
        minSamplesSplit: 3,
        criterion: "gini",
      });
      predictProb1 = (x, y) => predictTreeProb1(t, x, y);
    } else if (algoId === "random-forest") {
      const rf = trainRandomForest(points, {
        nTrees: param,
        maxDepth: 5,
        minSamplesSplit: 3,
        criterion: "gini",
        seed: 2025,
      });
      predictProb1 = rf.predictProb1;
    } else {
      const gb = trainGradientBoosting(points, {
        nEstimators: param,
        learningRate: 0.28,
        maxDepth: 2,
      });
      predictProb1 = (x, y) => gb.predictProb1AtStage(param, x, y);
    }

    const accuracy = computeClassificationMetrics(points, (x, y) =>
      predictProb1(x, y) >= 0.5 ? 1 : 0
    ).accuracy;

    return { predictProb1, accuracy };
  }, [algoId, param, points, isClient]);
}

const DUELS: Array<{
  title: string;
  desc: string;
  dataset: DatasetId;
  noise: number;
  left: AlgoId;
  leftParam: number;
  right: AlgoId;
  rightParam: number;
}> = [
  {
    title: "Árbol vs. Random Forest",
    desc: "Compara un solo árbol ruidoso frente a 25 árboles promediados.",
    dataset: "moons",
    noise: 0.24,
    left: "tree",
    leftParam: 7,
    right: "random-forest",
    rightParam: 25,
  },
  {
    title: "Logística vs. SVM (RBF)",
    desc: "Recta lineal contra frontera curva sobre anillos concéntricos.",
    dataset: "circles",
    noise: 0.12,
    left: "logistic",
    leftParam: 1,
    right: "svm",
    rightParam: 4,
  },
  {
    title: "KNN vs. Naive Bayes",
    desc: "Vecindad local contra campanas gaussianas en cuadrantes XOR.",
    dataset: "xor",
    noise: 0.14,
    left: "knn",
    leftParam: 5,
    right: "naive-bayes",
    rightParam: 0.01,
  },
  {
    title: "Árbol simple vs. Gradient Boosting",
    desc: "Frontera rígida frente a corrección secuencial de residuos.",
    dataset: "spiral",
    noise: 0.08,
    left: "tree",
    leftParam: 3,
    right: "gboost",
    rightParam: 25,
  },
];

export default function VersusPage() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const [datasetId, setDatasetId] = useState<DatasetId>("moons");
  const [noise, setNoise] = useState(0.2);
  const [seed, setSeed] = useState(42);
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  const [leftAlgo, setLeftAlgo] = useState<AlgoId>("tree");
  const [leftParam, setLeftParam] = useState(6);
  const [rightAlgo, setRightAlgo] = useState<AlgoId>("random-forest");
  const [rightParam, setRightParam] = useState(21);

  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.06, y: 0.06 });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const a = params.get("a") as AlgoId | null;
    const b = params.get("b") as AlgoId | null;
    const ds = params.get("dataset") as DatasetId | null;

    const validAlgo = (id: AlgoId | null): id is AlgoId =>
      Boolean(id && ALGOS.some((meta) => meta.id === id));
    const validDataset = (id: DatasetId | null): id is DatasetId =>
      Boolean(id && DATASET_PRESETS.some((p) => p.id === id));

    const timer = window.setTimeout(() => {
      if (validAlgo(a)) {
        setLeftAlgo(a);
        setLeftParam(getAlgoMeta(a).defaultParam);
      }
      if (validAlgo(b)) {
        setRightAlgo(b);
        setRightParam(getAlgoMeta(b).defaultParam);
      }
      if (validDataset(ds)) {
        setDatasetId(ds);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 80, noise, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, noise, seed, customPoints]);

  const leftModel = useClassifier(leftAlgo, leftParam, points, isClient);
  const rightModel = useClassifier(rightAlgo, rightParam, points, isClient);

  const leftMeta = getAlgoMeta(leftAlgo);
  const rightMeta = getAlgoMeta(rightAlgo);

  const leftProbe = probe && points.length > 0 ? leftModel.predictProb1(probe.x, probe.y) : null;
  const rightProbe = probe && points.length > 0 ? rightModel.predictProb1(probe.x, probe.y) : null;

  const sharedKey = `${isClient}-${datasetId}-${noise}-${seed}-${customPoints.length}`;

  return (
    <div className="comparison mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 sm:py-10 space-y-6">
      {/* Header */}
      <header className="group flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link
              href="/#mapa"
              className="inline-flex items-center gap-1.5 font-medium text-ink-secondary hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Laboratorios</span>
            </Link>
            <span className="text-line-strong">/</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-data-b/12 px-2.5 py-0.5 font-semibold text-data-b">
              <Swords className="h-3 w-3" />
              Comparador 2 a 2
            </span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-ink text-balance">
            Modo Versus
          </h1>
          <p className="max-w-3xl sm:text-lg text-ink-secondary leading-relaxed text-pretty">
            Compara dos modelos con los mismos datos. Mueve la sonda por una gráfica
            para ver si ambos predicen la misma clase.
          </p>
        </div>

        <OctopusMascot
          prop="referee"
          className="hidden h-24 w-40 shrink-0 sm:block"
          ariaLabel="Mascota árbitro del Modo Versus"
        />
      </header>

      {/* Shared dataset & interaction bar */}
      <section className="rounded-2xl border border-line bg-surface p-3 sm:p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {DATASET_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setDatasetId(preset.id);
                setCustomPoints([]);
                if (preset.id === "custom") setMode("add-0");
                else setMode("probe");
              }}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                datasetId === preset.id
                  ? "bg-ink text-white"
                  : "border border-line bg-canvas text-ink-secondary hover:text-ink"
              }`}
            >
              {preset.label}
            </button>
          ))}
          {datasetId !== "custom" && (
            <button
              type="button"
              onClick={() => setSeed((s) => s + 13)}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {datasetId !== "custom" && (
            <label className="inline-flex items-center gap-2 text-xs text-ink-secondary">
              <span>Ruido</span>
              <input
                type="range"
                min={0.04}
                max={0.36}
                step={0.02}
                value={noise}
                onChange={(e) => setNoise(Number(e.target.value))}
                className="lab-slider w-20"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
              <span className="font-mono-tabular w-8">{(noise * 100).toFixed(0)}%</span>
            </label>
          )}

          <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode("probe")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium ${
                mode === "probe" ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
              }`}
            >
              <Crosshair className="h-3 w-3" />
              Sonda
            </button>
            <button
              type="button"
              onClick={() => setMode("add-0")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium ${
                mode === "add-0" ? "bg-surface text-data-a shadow-xs" : "text-ink-secondary"
              }`}
            >
              <PlusCircle className="h-3 w-3 text-data-a" />
              A
            </button>
            <button
              type="button"
              onClick={() => setMode("add-1")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium ${
                mode === "add-1" ? "bg-surface text-data-b shadow-xs" : "text-ink-secondary"
              }`}
            >
              <PlusCircle className="h-3 w-3 text-data-b" />
              B
            </button>
          </div>

          {customPoints.length > 0 && (
            <button
              type="button"
              onClick={() => setCustomPoints([])}
              className="inline-flex items-center gap-1 text-xs text-ink-secondary hover:text-data-err"
            >
              <Eraser className="h-3.5 w-3.5" />
              ({customPoints.length})
            </button>
          )}
        </div>
      </section>

      {/* Side-by-side arena */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {mode === "probe" && points.length > 0 && (
          <div className="sticky top-17 z-10 grid grid-cols-2 gap-2 border border-line rounded-xl bg-white px-3 py-2 shadow-sm md:hidden">
            {[leftProbe, rightProbe].map((p, index) => p !== null && (
              <div key={index} className="text-xs">
                <p className="font-medium">{index ? rightMeta.label : leftMeta.label}</p>
                <p className="font-mono-tabular">Clase {p >= .5 ? "B" : "A"} · {(Math.max(p, 1-p)*100).toFixed(0)}%</p>
              </div>
            ))}
          </div>
        )}
        {[
          {
            side: "A",
            algo: leftAlgo,
            meta: leftMeta,
            param: leftParam,
            model: leftModel,
            probeP: leftProbe,
            setAlgo: (id: AlgoId) => {
              setLeftAlgo(id);
              setLeftParam(getAlgoMeta(id).defaultParam);
            },
            setParam: setLeftParam,
          },
          {
            side: "B",
            algo: rightAlgo,
            meta: rightMeta,
            param: rightParam,
            model: rightModel,
            probeP: rightProbe,
            setAlgo: (id: AlgoId) => {
              setRightAlgo(id);
              setRightParam(getAlgoMeta(id).defaultParam);
            },
            setParam: setRightParam,
          },
        ].map((panel) => (
          <div
            key={panel.side}
            className="rounded-2xl border border-line bg-surface p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={panel.algo}
                onChange={(e) => panel.setAlgo(e.target.value as AlgoId)}
                aria-label={`Seleccionar algoritmo ${panel.side}`}
                className="rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm font-semibold text-ink focus:border-data-a focus:outline-none focus:ring-2 focus:ring-data-a/15"
              >
                {ALGOS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-3">
                <span className="rounded-full bg-data-ok/12 px-2.5 py-0.5 font-mono-tabular text-xs font-semibold text-data-ok">
                  Aciertos: {(panel.model.accuracy * 100).toFixed(1)}%
                </span>
                <Link
                  href={panel.meta.href}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-data-a"
                >
                  <span>Abrir laboratorio</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <InteractiveCanvas2D
              points={points}
              predictProb1={panel.model.predictProb1}
              mode={mode}
              probe={mode === "probe" ? probe : null}
              onProbeChange={setProbe}
              onAddPoint={(pt) => setCustomPoints((prev) => [...prev, pt])}
              gridResolution={46}
              heatmapKey={`${sharedKey}-${panel.algo}-${panel.param}`}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex-1 min-w-[160px] space-y-1">
                <span className="flex justify-between text-[11px]">
                  <span className="text-ink-secondary">{panel.meta.paramLabel}</span>
                  <span className="font-mono-tabular font-semibold text-data-a">
                    {panel.meta.formatParam(panel.param)}
                  </span>
                </span>
                <input
                  type="range"
                  min={panel.meta.min}
                  max={panel.meta.max}
                  step={panel.meta.step}
                  value={panel.param}
                  onChange={(e) => panel.setParam(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
                />
              </label>

              {panel.probeP !== null && (
                <div className="rounded-lg border border-line bg-canvas px-3 py-1.5 text-right">
                  <span className="block text-[10px] text-ink-muted">Sonda</span>
                  <span
                    className={`font-mono-tabular text-xs font-semibold ${
                      panel.probeP >= 0.5 ? "text-data-b" : "text-data-a"
                    }`}
                  >
                    {panel.probeP >= 0.5 ? "Clase B" : "Clase A"}{" "}
                    {((panel.probeP >= 0.5 ? panel.probeP : 1 - panel.probeP) * 100).toFixed(0)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Curated duels */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-ink">
          Duelos recomendados
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DUELS.map((d) => (
            <button
              key={d.title}
              type="button"
              onClick={() => {
                setDatasetId(d.dataset);
                setNoise(d.noise);
                setCustomPoints([]);
                setLeftAlgo(d.left);
                setLeftParam(d.leftParam);
                setRightAlgo(d.right);
                setRightParam(d.rightParam);
                setMode("probe");
              }}
              className="flex flex-col rounded-2xl border border-line bg-surface p-4 text-left hover:border-data-a/60 transition-colors active:scale-[0.99]"
            >
              <span className="text-sm font-semibold text-ink">{d.title}</span>
              <span className="mt-1.5 text-xs text-ink-secondary leading-relaxed">
                {d.desc}
              </span>
              <span className="mt-3 text-[11px] font-medium text-data-a">
                Cargar duelo →
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
