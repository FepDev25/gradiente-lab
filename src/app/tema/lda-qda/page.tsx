"use client";

import { useCallback, useMemo, useState } from "react";
import { Eraser } from "lucide-react";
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
import {
  trainDiscriminantAnalysis,
  type CovarianceEllipse,
} from "@/lib/ml/probabilistic";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

function drawEllipse(
  ctx: CanvasRenderingContext2D,
  ellipse: CovarianceEllipse,
  toPx: (x: number, y: number) => { x: number; y: number },
  size: number,
  color: string,
  scaleFactor: number,
  dash?: number[]
) {
  const c = toPx(ellipse.cx, ellipse.cy);
  const rxPx = ellipse.rx * scaleFactor * (size / 2);
  const ryPx = ellipse.ry * scaleFactor * (size / 2);
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(-ellipse.angleRad);
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(2, rxPx), Math.max(2, ryPx), 0, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = scaleFactor === 1 ? 2 : 1.3;
  if (dash) ctx.setLineDash(dash);
  ctx.stroke();
  ctx.restore();
}

export default function LdaQdaLabPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("linear");
  const [mode, setMode] = useState<"lda" | "qda">("lda");
  const [reg, setReg] = useState(0.02);
  const [canvasMode, setCanvasMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0, y: 0 });
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 110, 0.14, 42);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, customPoints]);

  const model = useMemo(
    () => trainDiscriminantAnalysis(points, mode, reg),
    [points, mode, reg]
  );

  const metrics = useMemo(
    () => computeClassificationMetrics(points, model.predictLabel),
    [points, model]
  );

  const probeProb1 = probe ? model.predictProb1(probe.x, probe.y) : 0.5;

  const drawOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      toPx: (x: number, y: number) => { x: number; y: number },
      size: number
    ) => {
      if (points.length < 4) return;
      drawEllipse(ctx, model.ellipse0, toPx, size, "#2563EB", 1);
      drawEllipse(ctx, model.ellipse0, toPx, size, "rgba(37,99,235,0.45)", 2, [5, 4]);
      drawEllipse(ctx, model.ellipse1, toPx, size, "#D97706", 1);
      drawEllipse(ctx, model.ellipse1, toPx, size, "rgba(217,119,6,0.45)", 2, [5, 4]);

      // Centroides
      for (const [el, col] of [
        [model.ellipse0, "#2563EB"],
        [model.ellipse1, "#D97706"],
      ] as const) {
        const c = toPx(el.cx, el.cy);
        ctx.beginPath();
        ctx.moveTo(c.x - 6, c.y);
        ctx.lineTo(c.x + 6, c.y);
        ctx.moveTo(c.x, c.y - 6);
        ctx.lineTo(c.x, c.y + 6);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    },
    [model, points.length]
  );

  const challenges: GuidedChallenge[] = [
    {
      id: "frontera-recta-lda",
      title: "Frontera recta con LDA",
      description:
        "Carga Lineal con LDA: ambas clases comparten exactamente la misma elipse de covarianza.",
      observation:
        "Como Σ₀ = Σ₁, los términos cuadráticos se cancelan y la frontera de decisión siempre resulta una línea recta.",
      apply: () => {
        setDatasetId("linear");
        setCustomPoints([]);
        setMode("lda");
        setReg(0.02);
      },
    },
    {
      id: "qda-envuelve-circulos",
      title: "QDA envuelve anillos concéntricos",
      description:
        "Cambia a Círculos y activa QDA para dejar que cada clase aprenda su propia covarianza.",
      observation:
        "La clase interior tiene una elipse pequeña y la exterior una grande; la frontera se curva en un anillo que separa ambas casi a la perfección.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setMode("qda");
        setReg(0.01);
      },
    },
    {
      id: "regularizacion-aplana",
      title: "Exceso de regularización",
      description:
        "En Círculos con QDA, sube la regularización hasta 0.45 y mira las elipses.",
      observation:
        "Sumar una constante grande a la diagonal vuelve ambas covarianzas casi circulares y parecidas, acercando QDA al comportamiento rígido de LDA.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setMode("qda");
        setReg(0.45);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Clasificación"
      title="Análisis Discriminante (LDA / QDA)"
      difficulty="Intermedio"
      conceptIds={["distribucion-normal", "covarianza-correlacion", "probabilidad-bayes", "frontera-decision"]}
      challenges={challenges}
      intuition={
        <p>
          LDA y QDA modelan cada clase como una{" "}
          <ConceptTerm id="distribucion-normal">campana gaussiana 2D</ConceptTerm> dibujada aquí
          con elipses de <ConceptTerm id="covarianza-correlacion">covarianza</ConceptTerm>. LDA
          obliga a ambas clases a compartir la misma forma (frontera recta), mientras que QDA deja
          que cada clase tenga la suya para curvar la{" "}
          <ConceptTerm id="frontera-decision">frontera de decisión</ConceptTerm>.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {DATASET_PRESETS.filter((d) => d.id !== "spiral").map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  aria-pressed={datasetId === ds.id}
                  onClick={() => {
                    setDatasetId(ds.id);
                    setCustomPoints([]);
                  }}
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
            {customPoints.length > 0 && (
              <button
                type="button"
                onClick={() => setCustomPoints([])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink-secondary"
              >
                <Eraser className="h-3.5 w-3.5" /> Limpiar
              </button>
            )}
          </div>

          <InteractiveCanvas2D
            points={points}
            predictProb1={model.predictProb1}
            mode={canvasMode}
            probe={probe}
            onProbeChange={setProbe}
            onAddPoint={(pt) => setCustomPoints((prev) => [...prev, pt])}
            drawOverlay={drawOverlay}
            heatmapKey={`${datasetId}-${mode}-${reg}-${points.length}`}
          />

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "probe", label: "Sonda" },
                { id: "add-0", label: "Añadir Clase A" },
                { id: "add-1", label: "Añadir Clase B" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={canvasMode === m.id}
                onClick={() => setCanvasMode(m.id)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  canvasMode === m.id
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-ink">Supuesto de covarianza</h2>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={mode === "lda"}
                onClick={() => setMode("lda")}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  mode === "lda"
                    ? "border-data-a bg-data-a/8 text-ink"
                    : "border-line bg-canvas text-ink-secondary"
                }`}
              >
                <div className="text-sm font-semibold">LDA</div>
                <div className="text-xs text-ink-muted">Covarianza compartida</div>
              </button>
              <button
                type="button"
                aria-pressed={mode === "qda"}
                onClick={() => setMode("qda")}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  mode === "qda"
                    ? "border-data-b bg-data-b/10 text-ink"
                    : "border-line bg-canvas text-ink-secondary"
                }`}
              >
                <div className="text-sm font-semibold">QDA</div>
                <div className="text-xs text-ink-muted">Covarianza por clase</div>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <label htmlFor="lda-reg" className="font-medium text-ink">
                Regularización diagonal
              </label>
              <span className="font-mono-tabular font-semibold text-data-a">
                {reg.toFixed(2)}
              </span>
            </div>
            <input
              id="lda-reg"
              type="range"
              min={0.01}
              max={0.5}
              step={0.01}
              value={reg}
              onChange={(e) => setReg(Number(e.target.value))}
              className="lab-slider"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Exactitud</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold text-data-ok">
                {(metrics.accuracy * 100).toFixed(1)} %
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Frontera</div>
              <div className="mt-1 text-lg font-bold text-ink">
                {mode === "lda" ? "Lineal" : "Cuadrática"}
              </div>
            </div>
          </div>

          {probe && (
            <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-ink">Sonda en vivo</span>
                <span className="font-mono-tabular text-xs text-ink-muted">
                  ({probe.x.toFixed(2)}, {probe.y.toFixed(2)})
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-data-a font-medium">
                  Clase A: {((1 - probeProb1) * 100).toFixed(1)} %
                </span>
                <span className="text-data-b font-medium">
                  Clase B: {(probeProb1 * 100).toFixed(1)} %
                </span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-subtle">
                <div className="bg-data-a" style={{ width: `${(1 - probeProb1) * 100}%` }} />
                <div className="bg-data-b" style={{ width: `${probeProb1 * 100}%` }} />
              </div>
            </div>
          )}
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Función discriminante</h3>
            <MathFormula
              display
              latex={"\\delta_k(x) = -\\frac{1}{2}\\log|\\Sigma_k| - \\frac{1}{2}(x - \\mu_k)^\\top \\Sigma_k^{-1}(x - \\mu_k) + \\log\\pi_k"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">LDA frente a QDA y Naive Bayes</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Naive Bayes:</strong> asume ejes independientes
                (covarianza diagonal, elipses alineadas).
              </li>
              <li>
                <strong className="text-ink">LDA:</strong> permite correlación entre ejes pero
                comparte la misma matriz <MathFormula latex={"\\Sigma"} /> entre clases.
              </li>
              <li>
                <strong className="text-ink">QDA:</strong> da máxima flexibilidad con{" "}
                <MathFormula latex={"\\Sigma_k"} /> propia, pero necesita más datos para no
                sobreajustar.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
