"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eraser, Pause, Play, PlusCircle, RotateCcw, StepForward } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import {
  InteractiveCanvas2D,
  type CanvasMode,
  type ProbeCoord,
} from "@/components/lab/InteractiveCanvas2D";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import { computeClassificationMetrics } from "@/lib/ml/math";
import { trainGradientBoosting } from "@/lib/ml/trees";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

export default function GradientBoostingPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("moons");
  const [noise, setNoise] = useState(0.16);
  const [seed, setSeed] = useState(42);
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  // Hyperparameters
  const [maxEstimators, setMaxEstimators] = useState(25);
  const [learningRate, setLearningRate] = useState(0.28);
  const [treeDepth, setTreeDepth] = useState(2);
  const [stage, setStage] = useState(12);
  const [playing, setPlaying] = useState(false);
  const [showResiduals, setShowResiduals] = useState(true);

  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.05, y: 0.08 });

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 96, noise, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, noise, seed, customPoints]);

  const model = useMemo(
    () =>
      trainGradientBoosting(points, {
        nEstimators: maxEstimators,
        learningRate,
        maxDepth: treeDepth,
      }),
    [points, maxEstimators, learningRate, treeDepth]
  );

  const currentStage = Math.max(0, Math.min(stage, model.trees.length));

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStage((prev) => {
        if (prev >= model.trees.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 340);
    return () => window.clearInterval(id);
  }, [playing, model.trees.length]);

  const predictProb1 = useCallback(
    (x: number, y: number) => model.predictProb1AtStage(currentStage, x, y),
    [model, currentStage]
  );

  const metrics = useMemo(
    () =>
      computeClassificationMetrics(points, (x, y) =>
        model.predictLabelAtStage(currentStage, x, y)
      ),
    [points, model, currentStage]
  );

  // Highlight observations with largest residual error at current stage
  const drawOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      toPx: (x: number, y: number) => { x: number; y: number }
    ) => {
      if (!showResiduals || points.length === 0) return;
      const res = model.stageResiduals[currentStage];
      if (!res) return;
      ctx.save();
      for (let i = 0; i < points.length; i++) {
        const mag = Math.abs(res[i]);
        if (mag < 0.35) continue;
        const pos = toPx(points[i].x, points[i].y);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 7 + mag * 7, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(220, 38, 38, ${Math.min(0.85, mag * 0.9)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    },
    [showResiduals, points, model, currentStage]
  );

  const heatmapKey = `${datasetId}-${noise}-${seed}-${maxEstimators}-${learningRate}-${treeDepth}-${currentStage}-${showResiduals}-${customPoints.length}`;
  const currentLoss = currentStage > 0 ? model.losses[currentStage - 1] : undefined;

  const challenges: GuidedChallenge[] = [
    {
      id: "stumps-boost",
      title: "1. Paso a paso con stumps (prof. 1)",
      description:
        "Mira cómo una secuencia de simples rectas se suma para esculpir la curva de Lunas.",
      observation:
        "Los anillos rojos marcan los puntos con mayor residuo actual. Cada nuevo árbol se enfoca precisamente en reducir esos errores, haciéndolos encoger iteración tras iteración.",
      apply: () => {
        setDatasetId("moons");
        setCustomPoints([]);
        setNoise(0.14);
        setMaxEstimators(25);
        setLearningRate(0.35);
        setTreeDepth(1);
        setStage(0);
        setShowResiduals(true);
        setPlaying(true);
      },
    },
    {
      id: "high-vs-low-lr",
      title: "2. Tasa η baja y estable",
      description:
        "Baja la tasa de aprendizaje a 0.10 y observa el descenso gradual en la curva de pérdida.",
      observation:
        "Cada árbol aporta solo una pequeña corrección. Con η moderada el boosting evita reaccionar bruscamente al ruido de un solo paso.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setNoise(0.14);
        setMaxEstimators(30);
        setLearningRate(0.1);
        setTreeDepth(2);
        setStage(0);
        setShowResiduals(true);
        setPlaying(true);
      },
    },
    {
      id: "spiral-depth3",
      title: "3. Espiral con árboles prof. 3",
      description:
        "Usa profundidad 3 sobre doble espiral para capturar interacciones complejas.",
      observation:
        "Con árboles un poco más profundos el modelo combina cortes X e Y en cada iteración, logrando resolver estructuras entrelazadas difíciles.",
      apply: () => {
        setDatasetId("spiral");
        setCustomPoints([]);
        setNoise(0.06);
        setMaxEstimators(35);
        setLearningRate(0.3);
        setTreeDepth(3);
        setStage(35);
        setShowResiduals(false);
        setPlaying(false);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 4 · Ensembles"
      title="Gradient Boosting"
      difficulty="Avanzado"
      conceptIds={[
        "gradiente",
        "learning-rate",
        "sesgo-varianza",
        "funcion-perdida",
      ]}
      intuition={
        <p>
          En lugar de entrenar árboles independientes en paralelo (como Random Forest),{" "}
          <strong>Gradient Boosting</strong> los entrena uno detrás de otro: cada nuevo
          árbol aprende a corregir los errores (<em>residuos</em>) que dejó la suma de
          los anteriores, descendiendo por la{" "}
          <ConceptTerm id="funcion-perdida">función de pérdida</ConceptTerm> con un paso
          controlado por la <ConceptTerm id="learning-rate">tasa de aprendizaje</ConceptTerm> η.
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
                    setPlaying(false);
                    setStage(Math.min(12, maxEstimators));
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    preset.id === datasetId
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {datasetId !== "custom" && (
                <button
                  type="button"
                  onClick={() => {
                    setSeed((s) => s + 13);
                    setCustomPoints([]);
                  }}
                  title="Generar nueva muestra"
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2 py-1 text-[11px] text-ink-secondary hover:text-ink"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Datos</span>
                </button>
              )}
              <span className="font-mono-tabular text-[11px] text-ink-muted">
                Árbol {currentStage} / {model.trees.length}
              </span>
            </div>
          </div>

          <InteractiveCanvas2D
            points={points}
            predictProb1={predictProb1}
            mode={mode}
            probe={mode === "probe" ? probe : null}
            onProbeChange={setProbe}
            onAddPoint={(pt) => setCustomPoints((prev) => [...prev, pt])}
            drawOverlay={drawOverlay}
            gridResolution={50}
            heatmapKey={heatmapKey}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (currentStage >= model.trees.length) setStage(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-1.5 font-medium text-white hover:bg-ink/90"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? "Pausar" : "Animar"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStage((s) => Math.min(model.trees.length, s + 1));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-ink-secondary hover:text-ink"
              >
                <StepForward className="h-3.5 w-3.5" />
                <span>+1 árbol</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStage(0);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-ink-secondary hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-ink-secondary">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showResiduals}
                  onChange={(e) => setShowResiduals(e.target.checked)}
                  className="accent-data-err"
                />
                Residuos
              </label>
              <button
                type="button"
                onClick={() => setMode(mode === "add-0" ? "add-1" : mode === "add-1" ? "probe" : "add-0")}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2 py-1 text-[11px]"
              >
                <PlusCircle className="h-3 w-3" />
                {mode === "probe" ? "Modo: Sonda" : mode === "add-0" ? "Añadir: A" : "Añadir: B"}
              </button>
              {customPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomPoints([])}
                  className="inline-flex items-center gap-1 text-[11px] hover:text-data-err"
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
              Iteración y parámetros
            </h2>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Etapa actual (m)</span>
                <span className="font-mono-tabular text-base font-semibold text-data-a">
                  {currentStage} / {maxEstimators}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={maxEstimators}
                step={1}
                value={currentStage}
                onChange={(e) => {
                  setPlaying(false);
                  setStage(Number(e.target.value));
                }}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Tasa de aprendizaje (η)</span>
                <span className="font-mono-tabular text-sm font-semibold text-data-b">
                  {learningRate.toFixed(2)}
                </span>
              </span>
              <input
                type="range"
                min={0.05}
                max={0.8}
                step={0.05}
                value={learningRate}
                onChange={(e) => setLearningRate(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
            </label>

            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Profundidad de cada árbol débil</p>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-line bg-subtle p-0.5 text-xs">
                {[1, 2, 3].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setTreeDepth(d)}
                    className={`rounded-md py-1.5 font-medium ${
                      treeDepth === d ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                    }`}
                  >
                    Prof. {d}
                  </button>
                ))}
              </div>
            </div>

            {datasetId !== "custom" && (
              <label className="block space-y-2 border-t border-line pt-4">
                <span className="flex justify-between text-xs">
                  <span className="font-medium text-ink">Ruido</span>
                  <span className="font-mono-tabular text-ink-secondary">
                    {(noise * 100).toFixed(0)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.04}
                  max={0.36}
                  step={0.02}
                  value={noise}
                  onChange={(e) => setNoise(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#111827" } as React.CSSProperties}
                />
              </label>
            )}

            <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[10px] text-ink-muted">Exactitud</span>
                <span className="font-mono-tabular text-xl font-semibold text-data-ok">
                  {(metrics.accuracy * 100).toFixed(1)}%
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[10px] text-ink-muted">Log-Loss</span>
                <span className="font-mono-tabular text-xl font-semibold text-data-err">
                  {currentLoss !== undefined ? currentLoss.toFixed(3) : "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5">
            <MetricCurve
              title="Log-Loss por iteración"
              xLabel="Árbol m"
              yLabel="Loss"
              series={[
                {
                  id: "gb-loss",
                  label: "Log-Loss",
                  color: "#DC2626",
                  values: model.losses.slice(0, Math.max(1, currentStage)),
                },
              ]}
              maxPoints={maxEstimators}
            />
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Suma aditiva en espacio log-odds</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="F_m(\mathbf{x}) = F_{m-1}(\mathbf{x}) + {\color{#D97706}\eta}\, h_m(\mathbf{x}), \qquad \hat{p}_m = \sigma(F_m(\mathbf{x}))"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Residuo del gradiente negativo</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="r_{im} = y_i - \sigma\!\left(F_{m-1}(\mathbf{x}_i)\right)"
                display
              />
            </div>
          </div>
        </div>
      }
    />
  );
}
