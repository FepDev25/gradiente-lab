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
import { MathFormula } from "@/components/ui/MathFormula";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import { computeClassificationMetrics } from "@/lib/ml/math";
import { trainGaussianNaiveBayes } from "@/lib/ml/probabilistic";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

export default function NaiveBayesPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("linear");
  const [noise, setNoise] = useState(0.16);
  const [seed, setSeed] = useState(42);
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  // Hyperparameters
  const [smoothing, setSmoothing] = useState(0.01);
  const [showEllipses, setShowEllipses] = useState(true);

  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.0, y: 0.0 });

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 108, noise, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, noise, seed, customPoints]);

  const model = useMemo(
    () => trainGaussianNaiveBayes(points, smoothing),
    [points, smoothing]
  );

  const metrics = useMemo(
    () => computeClassificationMetrics(points, model.predictLabel),
    [points, model]
  );

  const drawOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      toPx: (x: number, y: number) => { x: number; y: number },
      size: number
    ) => {
      if (!showEllipses || points.length < 2) return;
      const drawClassEllipse = (
        g: typeof model.class0,
        color: string
      ) => {
        if (g.count === 0) return;
        const center = toPx(g.meanX, g.meanY);
        const rx1 = (Math.sqrt(g.varX) / 2) * size;
        const ry1 = (Math.sqrt(g.varY) / 2) * size;

        ctx.save();
        ctx.strokeStyle = color;
        // 1 sigma contour
        ctx.lineWidth = 1.8;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(center.x, center.y, rx1, ry1, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 2 sigma contour
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(center.x, center.y, rx1 * 2, ry1 * 2, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Mean crosshair
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(center.x - 6, center.y);
        ctx.lineTo(center.x + 6, center.y);
        ctx.moveTo(center.x, center.y - 6);
        ctx.lineTo(center.x, center.y + 6);
        ctx.stroke();
        ctx.restore();
      };

      drawClassEllipse(model.class0, "#2563EB");
      drawClassEllipse(model.class1, "#D97706");
    },
    [showEllipses, points.length, model]
  );

  const probeProb = probe && points.length > 0 ? model.predictProb1(probe.x, probe.y) : null;
  const heatmapKey = `${datasetId}-${noise}-${seed}-${smoothing}-${showEllipses}-${customPoints.length}`;

  const challenges: GuidedChallenge[] = [
    {
      id: "clean-linear",
      title: "1. Elipses limpias en Lineal",
      description:
        "Observa los anillos de 1σ y 2σ alrededor de la media de cada nube gaussiana.",
      observation:
        "Cuando cada clase se comporta como una campana centrada, Naive Bayes estima pocos parámetros (media y varianza por eje) y alcanza una frontera limpia casi al instante.",
      apply: () => {
        setDatasetId("linear");
        setCustomPoints([]);
        setNoise(0.16);
        setSmoothing(0.01);
        setShowEllipses(true);
      },
    },
    {
      id: "xor-fails",
      title: "2. Por qué falla en XOR",
      description:
        "Carga los cuatro cuadrantes opuestos y mira dónde caen las dos cruces (medias).",
      observation:
        "Como ambas clases tienen puntos en esquinas opuestas, sus medias coinciden cerca del origen (0, 0) y sus elipses se superponen por completo.",
      apply: () => {
        setDatasetId("xor");
        setCustomPoints([]);
        setNoise(0.14);
        setSmoothing(0.01);
        setShowEllipses(true);
      },
    },
    {
      id: "circles-variance",
      title: "3. Frontera curva en Círculos",
      description:
        "Sorpresa: Naive Bayes sí separa anillos concéntricos gracias a sus distintas varianzas.",
      observation:
        "Aunque ambas medias están en (0, 0), la clase azul es compacta (σ pequeña) y la ámbar es ancha (σ grande). Al comparar densidades gaussianas surge un círculo natural.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setNoise(0.12);
        setSmoothing(0.01);
        setShowEllipses(true);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 3 · Clasificación"
      title="Naive Bayes Gaussiano"
      difficulty="Básico"
      conceptIds={[
        "probabilidad-bayes",
        "distribucion-normal",
        "varianza-desviacion",
        "frontera-decision",
      ]}
      intuition={
        <p>
          Naive Bayes resume cada clase como una{" "}
          <ConceptTerm id="distribucion-normal">distribución normal</ConceptTerm> con su
          propia media y <ConceptTerm id="varianza-desviacion">varianza</ConceptTerm> en
          cada eje (asumiendo independencia: de ahí &ldquo;<em>naive</em>&rdquo; o ingenuo).
          Para clasificar un punto nuevo pregunta bajo qué campana es más verosímil que
          haya salido.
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
                onClick={() => setSeed((s) => s + 17)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Nueva muestra</span>
              </button>
            )}
          </div>

          <InteractiveCanvas2D
            points={points}
            predictProb1={model.predictProb1}
            mode={mode}
            probe={mode === "probe" ? probe : null}
            onProbeChange={setProbe}
            onAddPoint={(pt) => setCustomPoints((prev) => [...prev, pt])}
            drawOverlay={drawOverlay}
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
            <div className="flex items-center gap-3 text-ink-secondary">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showEllipses}
                  onChange={(e) => setShowEllipses(e.target.checked)}
                  className="accent-ink"
                />
                Elipses 1σ / 2σ
              </label>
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
              Parámetros del modelo
            </h2>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Suavizado de varianza</span>
                <span className="font-mono-tabular text-sm font-semibold text-data-a">
                  {smoothing.toFixed(3)}
                </span>
              </span>
              <input
                type="range"
                min={0.002}
                max={0.2}
                step={0.002}
                value={smoothing}
                onChange={(e) => setSmoothing(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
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
                <span className="block text-[10px] text-ink-muted">P(B) en sonda</span>
                <span className="font-mono-tabular text-xl font-semibold text-data-b">
                  {probeProb !== null ? `${(probeProb * 100).toFixed(0)}%` : "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Campanas estimadas
            </h2>
            <div className="space-y-2 text-xs">
              <div className="rounded-lg border border-data-a/25 bg-data-a/6 px-3 py-2 flex justify-between items-center">
                <span className="font-semibold text-data-a">Clase A</span>
                <span className="font-mono-tabular text-ink-secondary">
                  μ=({model.class0.meanX.toFixed(2)}, {model.class0.meanY.toFixed(2)}) · σ=({Math.sqrt(model.class0.varX).toFixed(2)}, {Math.sqrt(model.class0.varY).toFixed(2)})
                </span>
              </div>
              <div className="rounded-lg border border-data-b/25 bg-data-b/6 px-3 py-2 flex justify-between items-center">
                <span className="font-semibold text-data-b">Clase B</span>
                <span className="font-mono-tabular text-ink-secondary">
                  μ=({model.class1.meanX.toFixed(2)}, {model.class1.meanY.toFixed(2)}) · σ=({Math.sqrt(model.class1.varX).toFixed(2)}, {Math.sqrt(model.class1.varY).toFixed(2)})
                </span>
              </div>
            </div>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Teorema de Bayes con independencia</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="P(y=c\mid x_1, x_2) \propto P(y=c)\cdot {\color{#2563EB}P(x_1\mid c)}\cdot {\color{#D97706}P(x_2\mid c)}"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Verosimilitud gaussiana</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="P(x_j\mid c) = \frac{1}{\sqrt{2\pi\sigma_{cj}^2}}\exp\!\left(-\frac{(x_j - \mu_{cj})^2}{2\sigma_{cj}^2}\right)"
                display
              />
            </div>
          </div>
        </div>
      }
    />
  );
}
