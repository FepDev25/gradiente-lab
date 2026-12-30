"use client";

import { useCallback, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import {
  InteractiveCanvas2D,
  type ProbeCoord,
} from "@/components/lab/InteractiveCanvas2D";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import { trainAdaBoost } from "@/lib/ml/ensembles";
import type { DatasetId } from "@/lib/ml/types";

export default function AdaBoostLabPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("moons");
  const [activeRound, setActiveRound] = useState(4);
  const [learningRate, setLearningRate] = useState(0.9);
  const [showSampleWeights, setShowSampleWeights] = useState(true);
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0, y: 0 });

  const points = useMemo(
    () => generateDataset(datasetId, 92, 0.16, 42),
    [datasetId]
  );

  const model = useMemo(
    () => trainAdaBoost(points, 20, learningRate),
    [points, learningRate]
  );

  const roundIdx = Math.max(0, Math.min(model.rounds.length - 1, activeRound - 1));
  const currentRound = model.rounds[roundIdx];

  const predictFn = useCallback(
    (x: number, y: number) => model.predictProb1AtRound(activeRound, x, y),
    [model, activeRound]
  );

  const drawOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      toPx: (x: number, y: number) => { x: number; y: number },
      size: number
    ) => {
      if (!currentRound) return;

      // Anillos proporcionales al peso w_i de cada muestra en esta ronda
      if (showSampleWeights) {
        const avgW = 1 / Math.max(1, points.length);
        for (let i = 0; i < points.length; i++) {
          const w = currentRound.weightsBefore[i] ?? avgW;
          const ratio = w / avgW;
          if (ratio > 1.18) {
            const p = toPx(points[i].x, points[i].y);
            const r = Math.min(20, 6 + ratio * 3.8);
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(220, 38, 38, 0.55)";
            ctx.lineWidth = 1.8;
            ctx.stroke();
          }
        }
      }

      // Línea de corte del stump actual
      ctx.save();
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      if (currentRound.feature === 0) {
        const px = toPx(currentRound.threshold, 0).x;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, size);
      } else {
        const py = toPx(0, currentRound.threshold).y;
        ctx.moveTo(0, py);
        ctx.lineTo(size, py);
      }
      ctx.stroke();
      ctx.restore();
    },
    [currentRound, points, showSampleWeights]
  );

  const accCurve = useMemo(
    () => model.rounds.map((r) => r.ensembleAccuracy * 100),
    [model.rounds]
  );
  const roundLabels = useMemo(
    () => model.rounds.map((r) => r.round),
    [model.rounds]
  );

  const challenges: GuidedChallenge[] = [
    {
      id: "ronda-1",
      title: "Ronda 1: un solo corte débil",
      description:
        "Mira el primer stump en Lunas: una sola línea vertical u horizontal.",
      observation:
        "Un clasificador débil acierta poco más que el azar, pero sus errores ya quedan marcados para el siguiente turno.",
      apply: () => {
        setDatasetId("moons");
        setLearningRate(0.9);
        setActiveRound(1);
        setShowSampleWeights(true);
      },
    },
    {
      id: "puntos-dificiles",
      title: "Ronda 4: los errores crecen",
      description:
        "Avanza a la ronda 4 y observa los anillos rojos alrededor de las muestras difíciles.",
      observation:
        "Los puntos mal clasificados ganan más peso wᵢ, obligando al nuevo corte a concentrarse precisamente en resolverlos.",
      apply: () => {
        setDatasetId("moons");
        setLearningRate(1.0);
        setActiveRound(4);
        setShowSampleWeights(true);
      },
    },
    {
      id: "comite-20",
      title: "Comité completo (20 rondas)",
      description:
        "Suma los 20 cortes ponderados en XOR y comprueba la frontera no lineal.",
      observation:
        "Pese a que cada stump individual es una simple recta alineada con un eje, su voto ponderado αₜ logra separar cuadrantes alternados.",
      apply: () => {
        setDatasetId("xor");
        setLearningRate(0.9);
        setActiveRound(20);
        setShowSampleWeights(false);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Ensembles"
      title="AdaBoost"
      difficulty="Intermedio"
      conceptIds={["funcion-perdida", "sesgo-varianza"]}
      challenges={challenges}
      intuition={
        <p>
          AdaBoost entrena clasificadores muy simples (<em>stumps</em> de un solo corte) uno tras
          otro. Tras cada ronda, los puntos fallados reciben más peso —los verás rodeados de
          anillos rojos— para corregir la{" "}
          <ConceptTerm id="funcion-perdida">pérdida</ConceptTerm> y reducir el{" "}
          <ConceptTerm id="sesgo-varianza">sesgo</ConceptTerm> del comité.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap gap-1.5">
              {DATASET_PRESETS.filter((d) => d.id !== "spiral" && d.id !== "custom").map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  aria-pressed={datasetId === ds.id}
                  onClick={() => setDatasetId(ds.id)}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                    datasetId === ds.id
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  {ds.label}
                </button>
              ))}
            </div>

            <InteractiveCanvas2D
              points={points}
              predictProb1={predictFn}
              mode="probe"
              probe={probe}
              onProbeChange={setProbe}
              drawOverlay={drawOverlay}
              heatmapKey={`${datasetId}-${activeRound}-${learningRate}-${showSampleWeights}`}
            />

            <div className="flex flex-wrap gap-4 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-ink inline-block" />
                Corte del stump #{activeRound}
              </span>
              {showSampleWeights && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-data-err/70 inline-block" />
                  Peso alto (error previo)
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <MetricCurve
              title="Exactitud acumulada por ronda"
              xLabel="Ronda"
              yLabel="Exact. %"
              xValues={roundLabels}
              highlightX={activeRound}
              height={165}
              formatY={(v) => `${v.toFixed(0)}%`}
              series={[{ id: "acc", label: "Exactitud", color: "#059669", values: accCurve }]}
            />
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {/* Control de rondas */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="ada-round" className="font-semibold text-ink">
                Rondas acumuladas
              </label>
              <span className="font-mono-tabular text-base font-bold text-data-a">
                {activeRound} / 20
              </span>
            </div>
            <input
              id="ada-round"
              type="range"
              min={1}
              max={20}
              step={1}
              value={activeRound}
              onChange={(e) => setActiveRound(Number(e.target.value))}
              className="lab-slider"
            />
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={activeRound <= 1}
                onClick={() => setActiveRound((r) => Math.max(1, r - 1))}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-2 text-sm font-medium text-ink disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Anterior
              </button>
              <button
                type="button"
                disabled={activeRound >= 20}
                onClick={() => setActiveRound((r) => Math.min(20, r + 1))}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-2 text-sm font-medium text-ink disabled:opacity-40"
              >
                Siguiente <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveRound(20)}
                className="rounded-lg border border-data-a/35 bg-data-a/10 px-2.5 py-2 text-sm font-semibold text-data-a"
              >
                Ver 20
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <label htmlFor="ada-lr" className="font-medium text-ink">
                Tasa de aprendizaje (η)
              </label>
              <span className="font-mono-tabular font-semibold text-data-b">
                {learningRate.toFixed(1)}
              </span>
            </div>
            <input
              id="ada-lr"
              type="range"
              min={0.2}
              max={1.2}
              step={0.1}
              value={learningRate}
              onChange={(e) => setLearningRate(Number(e.target.value))}
              className="lab-slider"
              style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
            />
          </div>

          {/* Tarjeta del stump actual */}
          {currentRound && (
            <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink">
                  Stump #{currentRound.round}
                </h2>
                <span className="font-mono-tabular rounded-full bg-data-ok/15 px-2.5 py-0.5 text-xs font-semibold text-data-ok">
                  Exact.: {(currentRound.ensembleAccuracy * 100).toFixed(1)} %
                </span>
              </div>
              <div className="font-mono-tabular text-sm text-ink-secondary">
                Regla: {currentRound.feature === 0 ? "x" : "y"} ≥{" "}
                {currentRound.threshold.toFixed(2)} →{" "}
                {currentRound.polarity === 1 ? "Clase B" : "Clase A"}
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-lg border border-line bg-surface p-2">
                  <div className="text-ink-muted">Error εₜ</div>
                  <div className="font-mono-tabular text-sm font-bold text-data-err">
                    {currentRound.weightedError.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-lg border border-line bg-surface p-2">
                  <div className="text-ink-muted">Peso voto αₜ</div>
                  <div className="font-mono-tabular text-sm font-bold text-data-a">
                    {currentRound.alpha.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-lg border border-line bg-surface p-2">
                  <div className="text-ink-muted">Fallos</div>
                  <div className="font-mono-tabular text-sm font-bold text-ink">
                    {currentRound.misclassifiedCount}
                  </div>
                </div>
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={showSampleWeights}
              onChange={(e) => setShowSampleWeights(e.target.checked)}
              className="h-4 w-4 rounded accent-data-err"
            />
            Resaltar muestras con mayor peso (anillos rojos)
          </label>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Voto del stump y actualización</h3>
            <MathFormula
              display
              latex={"\\alpha_t = \\eta \\cdot \\frac{1}{2}\\ln\\left(\\frac{1 - \\epsilon_t}{\\epsilon_t}\\right)"}
            />
            <MathFormula
              display
              latex={"w_i^{(t+1)} \\propto w_i^{(t)} \\exp\\big(-\\alpha_t y_i h_t(x_i)\\big)"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Fortalezas y limitaciones</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Enfoque en lo difícil:</strong> cada nuevo modelo
                dedica mayor atención a las fronteras ambiguas.
              </li>
              <li>
                <strong className="text-ink">Sensible a outliers:</strong> si un punto tiene una
                etiqueta incorrecta, su peso puede crecer demasiado y distorsionar los cortes.
              </li>
              <li>
                <strong className="text-ink">Entrenamiento secuencial:</strong> a diferencia de
                Bagging, cada ronda depende del resultado de la anterior.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
