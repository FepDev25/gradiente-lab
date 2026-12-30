"use client";

import { useCallback, useMemo, useState } from "react";
import { Crosshair, Eraser, PlusCircle, RotateCcw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import {
  InteractiveCanvas2D,
  type CanvasMode,
  type ProbeCoord,
} from "@/components/lab/InteractiveCanvas2D";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { TreeDiagram } from "@/components/lab/TreeDiagram";
import { MathFormula } from "@/components/ui/MathFormula";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import { computeClassificationMetrics } from "@/lib/ml/math";
import {
  collectSplitSegments,
  countTreeLeaves,
  getTreeMaxDepth,
  predictTreeProb1,
  trainDecisionTree,
  type TreeCriterion,
} from "@/lib/ml/trees";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

export default function ArbolesDecisionPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("moons");
  const [noise, setNoise] = useState(0.14);
  const [seed, setSeed] = useState(42);
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  // Hyperparameters
  const [maxDepth, setMaxDepth] = useState(4);
  const [minSamplesSplit, setMinSamplesSplit] = useState(4);
  const [criterion, setCriterion] = useState<TreeCriterion>("gini");
  const [showSplits, setShowSplits] = useState(true);

  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.08, y: 0.05 });

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 110, noise, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, noise, seed, customPoints]);

  const tree = useMemo(
    () =>
      trainDecisionTree(points, {
        maxDepth,
        minSamplesSplit,
        criterion,
      }),
    [points, maxDepth, minSamplesSplit, criterion]
  );

  const predictProb1 = useCallback(
    (x: number, y: number) => predictTreeProb1(tree, x, y),
    [tree]
  );

  const metrics = useMemo(
    () =>
      computeClassificationMetrics(points, (x, y) =>
        predictTreeProb1(tree, x, y) >= 0.5 ? 1 : 0
      ),
    [points, tree]
  );

  const leaves = useMemo(() => countTreeLeaves(tree), [tree]);
  const actualDepth = useMemo(() => getTreeMaxDepth(tree), [tree]);
  const splitSegments = useMemo(() => collectSplitSegments(tree), [tree]);

  const drawOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      toPx: (x: number, y: number) => { x: number; y: number }
    ) => {
      if (!showSplits || splitSegments.length === 0) return;
      ctx.save();
      for (const seg of splitSegments) {
        const p1 = toPx(seg.x1, seg.y1);
        const p2 = toPx(seg.x2, seg.y2);
        ctx.strokeStyle =
          seg.depth === 0
            ? "rgba(17, 24, 39, 0.55)"
            : "rgba(17, 24, 39, 0.28)";
        ctx.lineWidth = Math.max(0.8, 1.8 - seg.depth * 0.2);
        ctx.setLineDash(seg.depth === 0 ? [] : [4, 3]);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.restore();
    },
    [showSplits, splitSegments]
  );

  const heatmapKey = `${datasetId}-${noise}-${seed}-${maxDepth}-${minSamplesSplit}-${criterion}-${showSplits}-${customPoints.length}`;
  const probeProb = probe && points.length > 0 ? predictProb1(probe.x, probe.y) : null;

  const challenges: GuidedChallenge[] = [
    {
      id: "stump-depth1",
      title: "1. Un solo corte (Stump, prof. 1)",
      description:
        "Reduce la profundidad máxima a 1 sobre Lunas para ver el bloque elemental de Boosting.",
      observation:
        "Un árbol de profundidad 1 realiza una sola pregunta horizontal o vertical. Su sesgo es alto, pero es rapidísimo y sirve como pieza base en AdaBoost y Gradient Boosting.",
      apply: () => {
        setDatasetId("moons");
        setCustomPoints([]);
        setNoise(0.14);
        setMaxDepth(1);
        setMinSamplesSplit(4);
        setCriterion("gini");
        setShowSplits(true);
      },
    },
    {
      id: "overfit-depth8",
      title: "2. Overfitting con profundidad 8",
      description:
        "Deja crecer el árbol en Lunas ruidosas con minSamples = 2 y cuenta las hojas.",
      observation:
        "El árbol recorta pequeños rectángulos alrededor de puntos ruidosos aislados. La exactitud en entrenamiento roza el 100%, pero la frontera se fragmenta en exceso.",
      apply: () => {
        setDatasetId("moons");
        setCustomPoints([]);
        setNoise(0.28);
        setMaxDepth(8);
        setMinSamplesSplit(2);
        setCriterion("gini");
        setShowSplits(true);
      },
    },
    {
      id: "gini-entropy-xor",
      title: "3. XOR en solo 2 niveles",
      description:
        "Prueba Entropía con profundidad 2 sobre los cuatro cuadrantes de XOR.",
      observation:
        "A diferencia de un perceptrón lineal, un árbol con cortes paralelos a los ejes separa los cuadrantes XOR casi perfectamente usando solo 4 hojas.",
      apply: () => {
        setDatasetId("xor");
        setCustomPoints([]);
        setNoise(0.12);
        setMaxDepth(2);
        setMinSamplesSplit(4);
        setCriterion("entropy");
        setShowSplits(true);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 3 · Clasificación"
      title="Árboles de Decisión (CART)"
      difficulty="Básico"
      conceptIds={[
        "entropia-gini",
        "frontera-decision",
        "overfitting-underfitting",
        "parametro-hiperparametro",
      ]}
      intuition={
        <p>
          Un árbol de decisión clasifica haciendo una cadena de preguntas simples paralelas
          a los ejes (¿es <em>x₁</em> menor que 0.12?). En cada paso elige el corte que
          más reduce la mezcla de clases según{" "}
          <ConceptTerm id="entropia-gini">Gini o Entropía</ConceptTerm>. Su{" "}
          <ConceptTerm id="frontera-decision">frontera de decisión</ConceptTerm> siempre
          tiene forma de rectángulos encajados.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de dataset">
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
                    preset.id === datasetId
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {datasetId !== "custom" && (
              <button
                type="button"
                onClick={() => setSeed((s) => s + 13)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Nueva muestra</span>
              </button>
            )}
          </div>

          <InteractiveCanvas2D
            points={points}
            predictProb1={predictProb1}
            mode={mode}
            probe={mode === "probe" ? probe : null}
            onProbeChange={setProbe}
            onAddPoint={(pt) => setCustomPoints((prev) => [...prev, pt])}
            drawOverlay={drawOverlay}
            gridResolution={64}
            heatmapKey={heatmapKey}
          />

          <TreeDiagram root={tree} maxVisibleDepth={3} />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5">
              <button
                type="button"
                onClick={() => setMode("probe")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                  mode === "probe" ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                }`}
              >
                <Crosshair className="h-3 w-3" />
                Sonda
              </button>
              <button
                type="button"
                onClick={() => setMode("add-0")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                  mode === "add-0" ? "bg-surface text-data-a shadow-xs" : "text-ink-secondary"
                }`}
              >
                <PlusCircle className="h-3 w-3 text-data-a" />
                Clase A
              </button>
              <button
                type="button"
                onClick={() => setMode("add-1")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                  mode === "add-1" ? "bg-surface text-data-b shadow-xs" : "text-ink-secondary"
                }`}
              >
                <PlusCircle className="h-3 w-3 text-data-b" />
                Clase B
              </button>
            </div>

            <div className="flex items-center gap-3 text-ink-secondary">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSplits}
                  onChange={(e) => setShowSplits(e.target.checked)}
                  className="accent-ink"
                />
                Líneas de corte
              </label>
              {customPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomPoints([])}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-[11px] hover:text-data-err"
                >
                  <Eraser className="h-3 w-3" />
                  ({customPoints.length})
                </button>
              )}
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Poda y criterio de división
            </h2>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Profundidad máxima</span>
                <span className="font-mono-tabular text-base font-semibold text-data-a">
                  {maxDepth}
                </span>
              </span>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={maxDepth}
                onChange={(e) => setMaxDepth(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Mínimo para dividir</span>
                <span className="font-mono-tabular text-sm font-semibold text-data-b">
                  {minSamplesSplit} pts
                </span>
              </span>
              <input
                type="range"
                min={2}
                max={20}
                step={1}
                value={minSamplesSplit}
                onChange={(e) => setMinSamplesSplit(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
            </label>

            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Criterio de impureza</p>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-subtle p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCriterion("gini")}
                  className={`rounded-md py-2 font-medium transition-colors ${
                    criterion === "gini" ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                  }`}
                >
                  Gini
                </button>
                <button
                  type="button"
                  onClick={() => setCriterion("entropy")}
                  className={`rounded-md py-2 font-medium transition-colors ${
                    criterion === "entropy" ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                  }`}
                >
                  Entropía
                </button>
              </div>
            </div>

            {datasetId !== "custom" && (
              <label className="block space-y-2 border-t border-line pt-4">
                <span className="flex justify-between items-baseline">
                  <span className="text-sm font-medium text-ink">Ruido de los datos</span>
                  <span className="font-mono-tabular text-xs text-ink-secondary">
                    {(noise * 100).toFixed(0)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.02}
                  max={0.38}
                  step={0.02}
                  value={noise}
                  onChange={(e) => setNoise(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#111827" } as React.CSSProperties}
                />
              </label>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Sonda en vivo
            </h2>
            {probeProb !== null ? (
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-ink">
                  Clase {probeProb >= 0.5 ? "B (Ámbar)" : "A (Azul)"}
                </span>
                <span
                  className={`font-mono-tabular text-lg font-semibold ${
                    probeProb >= 0.5 ? "text-data-b" : "text-data-a"
                  }`}
                >
                  {((probeProb >= 0.5 ? probeProb : 1 - probeProb) * 100).toFixed(0)}%
                </span>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                Mueve el cursor en modo Sonda sobre cualquier rectángulo del plano.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-line bg-canvas px-2.5 py-2">
              <span className="block text-[10px] text-ink-muted">Exactitud</span>
              <span className="font-mono-tabular text-lg font-semibold text-data-ok">
                {(metrics.accuracy * 100).toFixed(0)}%
              </span>
            </div>
            <div className="rounded-lg border border-line bg-canvas px-2.5 py-2">
              <span className="block text-[10px] text-ink-muted">Hojas</span>
              <span className="font-mono-tabular text-lg font-semibold text-ink">{leaves}</span>
            </div>
            <div className="rounded-lg border border-line bg-canvas px-2.5 py-2">
              <span className="block text-[10px] text-ink-muted">Prof. real</span>
              <span className="font-mono-tabular text-lg font-semibold text-ink">
                {actualDepth}
              </span>
            </div>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Impureza en cada nodo</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center space-y-2">
              <MathFormula
                latex="\text{Gini} = 1 - \sum_{c} {\color{#2563EB}p_c}^2 \qquad H = -\sum_{c} {\color{#2563EB}p_c} \log_2 {\color{#2563EB}p_c}"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Ganancia de información</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="\Delta I = I(\text{padre}) - \left(\frac{n_L}{n} I(\text{izq}) + \frac{n_R}{n} I(\text{der})\right)"
                display
              />
            </div>
          </div>
        </div>
      }
    />
  );
}
