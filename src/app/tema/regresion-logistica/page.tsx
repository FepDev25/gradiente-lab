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
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import { computeClassificationMetrics } from "@/lib/ml/math";
import { trainLogisticRegression } from "@/lib/ml/probabilistic";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

export default function RegresionLogisticaPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("linear");
  const [noise, setNoise] = useState(0.16);
  const [seed, setSeed] = useState(42);
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  // Hyperparameters
  const [polyDegree, setPolyDegree] = useState<1 | 2>(1);
  const [iterations, setIterations] = useState(140);
  const [l2, setL2] = useState(0.01);
  const [threshold, setThreshold] = useState(0.5);

  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.1, y: -0.05 });

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 104, noise, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, noise, seed, customPoints]);

  const model = useMemo(
    () =>
      trainLogisticRegression(points, {
        lr: polyDegree === 1 ? 0.35 : 0.45,
        iterations,
        l2,
        polyDegree,
      }),
    [points, iterations, l2, polyDegree]
  );

  // Shift probability around threshold so the boundary contour visually moves with τ
  const predictShiftedProb = useCallback(
    (x: number, y: number) => {
      const tLogit = Math.log(threshold / (1 - threshold));
      const z = model.predictLogit(x, y) - tLogit;
      return 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))));
    },
    [model, threshold]
  );

  const metrics = useMemo(
    () =>
      computeClassificationMetrics(points, (x, y) =>
        model.predictLabel(x, y, threshold)
      ),
    [points, model, threshold]
  );

  const probeProb = probe && points.length > 0 ? model.predictProb1(probe.x, probe.y) : null;
  const probeLogit = probe && points.length > 0 ? model.predictLogit(probe.x, probe.y) : null;
  const heatmapKey = `${datasetId}-${noise}-${seed}-${polyDegree}-${iterations}-${l2}-${threshold}-${customPoints.length}`;

  const challenges: GuidedChallenge[] = [
    {
      id: "linear-on-circles",
      title: "1. Recta sobre Círculos",
      description:
        "Mantén grado 1 sobre anillos concéntricos y comprueba el techo de una frontera lineal.",
      observation:
        "La combinación lineal w₁x₁ + w₂x₂ + b solo produce una recta. Ningún peso ni umbral logra separar una nube encerrada dentro de otra.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setNoise(0.1);
        setPolyDegree(1);
        setIterations(160);
        setThreshold(0.5);
      },
    },
    {
      id: "quadratic-circles",
      title: "2. Activa términos cuadráticos",
      description:
        "Añade x₁², x₂² y x₁x₂ para que la misma regresión logística dibuje una elipse.",
      observation:
        "El modelo sigue siendo lineal respecto a sus pesos, pero al transformar la entrada a características cuadráticas su frontera en el plano original se vuelve una curva cerrada perfecta.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setNoise(0.1);
        setPolyDegree(2);
        setIterations(220);
        setL2(0.005);
        setThreshold(0.5);
      },
    },
    {
      id: "shift-threshold",
      title: "3. Mueve el umbral τ a 0.80",
      description:
        "Exige 80% de confianza antes de predecir Clase B y mira desplazarse la frontera.",
      observation:
        "Cambiar el umbral no reentrena los pesos: solo vuelve más conservador al clasificador (sube Precision de B pero baja su Recall).",
      apply: () => {
        setDatasetId("linear");
        setCustomPoints([]);
        setNoise(0.22);
        setPolyDegree(1);
        setIterations(140);
        setThreshold(0.8);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 3 · Clasificación"
      title="Regresión Logística"
      difficulty="Básico"
      conceptIds={[
        "frontera-decision",
        "sigmoide-softmax",
        "entropia-cruzada",
        "funcion-perdida",
        "regularizacion",
        "roc-auc",
        "matriz-confusion",
      ]}
      intuition={
        <p>
          Pese a su nombre, la <strong>Regresión Logística</strong> es un clasificador:
          calcula una suma ponderada <em>z</em> y la comprime mediante la función{" "}
          <ConceptTerm id="sigmoide-softmax">sigmoide</ConceptTerm> entre 0 y 1 para estimar la probabilidad de Clase B. Cambia
          el umbral τ para desplazar la{" "}
          <ConceptTerm id="frontera-decision">frontera de decisión</ConceptTerm> o añade
          términos cuadráticos para resolver datos curvos como Círculos y XOR.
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
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {datasetId !== "custom" && (
              <button
                type="button"
                onClick={() => setSeed((s) => s + 11)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Nueva muestra</span>
              </button>
            )}
          </div>

          <InteractiveCanvas2D
            points={points}
            predictProb1={predictShiftedProb}
            mode={mode}
            probe={mode === "probe" ? probe : null}
            onProbeChange={setProbe}
            onAddPoint={(pt) => setCustomPoints((prev) => [...prev, pt])}
            gridResolution={64}
            heatmapKey={heatmapKey}
          />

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
      }
      controlsSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Características y entrenamiento
            </h2>

            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Espacio de características</p>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-subtle p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPolyDegree(1)}
                  className={`rounded-md py-2 font-medium ${
                    polyDegree === 1 ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                  }`}
                >
                  Lineal (x₁, x₂)
                </button>
                <button
                  type="button"
                  onClick={() => setPolyDegree(2)}
                  className={`rounded-md py-2 font-medium ${
                    polyDegree === 2 ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                  }`}
                >
                  Cuadrático (+x², x₁x₂)
                </button>
              </div>
            </div>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Umbral de decisión (τ)</span>
                <span className="font-mono-tabular text-base font-semibold text-data-b">
                  τ = {threshold.toFixed(2)}
                </span>
              </span>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.02}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Iteraciones</span>
                <span className="font-mono-tabular text-sm font-semibold text-data-a">
                  {iterations}
                </span>
              </span>
              <input
                type="range"
                min={10}
                max={300}
                step={10}
                value={iterations}
                onChange={(e) => setIterations(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Regularización L2 (λ)</span>
                <span className="font-mono-tabular text-xs font-semibold text-ink-secondary">
                  {l2.toFixed(3)}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={0.2}
                step={0.005}
                value={l2}
                onChange={(e) => setL2(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#111827" } as React.CSSProperties}
              />
            </label>

            <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[10px] text-ink-muted">Exactitud</span>
                <span className="font-mono-tabular text-xl font-semibold text-data-ok">
                  {(metrics.accuracy * 100).toFixed(1)}%
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[10px] text-ink-muted">Logit en sonda</span>
                <span className="font-mono-tabular text-xl font-semibold text-ink">
                  {probeLogit !== null ? probeLogit.toFixed(2) : "—"}
                </span>
              </div>
            </div>
            {probeProb !== null && (
              <div className="flex justify-between text-xs text-ink-secondary">
                <span>Probabilidad real σ(z)</span>
                <span className="font-mono-tabular font-semibold text-ink">
                  P(B) = {(probeProb * 100).toFixed(1)}%
                </span>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5">
            <MetricCurve
              title="Pérdida Log-Loss (BCE)"
              xLabel="Iteración"
              yLabel="Loss"
              series={[
                {
                  id: "log-loss",
                  label: "Loss",
                  color: "#DC2626",
                  values: model.losses,
                },
              ]}
            />
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Función Sigmoide</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="\hat{p} = \sigma({\color{#2563EB}z}) = \frac{1}{1 + e^{-{\color{#2563EB}z}}}, \qquad {\color{#2563EB}z} = \mathbf{w}^\top \phi(\mathbf{x}) + b"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Entropía cruzada binaria</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="L = -\frac{1}{n}\sum \left[y_i \log \hat{p}_i + (1-y_i)\log(1-\hat{p}_i)\right] + \frac{{\color{#D97706}\lambda}}{2}\|\mathbf{w}\|^2"
                display
              />
            </div>
          </div>
        </div>
      }
    />
  );
}
