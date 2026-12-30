"use client";

import { useMemo, useState } from "react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  computeConfusionMetrics,
  computeRocCurve,
  computeScoreHistograms,
  EVAL_SCENARIOS,
  generateEvalSamples,
  type EvalScenarioId,
} from "@/lib/ml/fundamentals";

const HW = 560;
const HH = 235;
const hPadL = 44;
const hPadR = 20;
const hPadT = 22;
const hPadB = 34;

const RW = 560;
const RH = 215;
const rPadL = 48;
const rPadR = 24;
const rPadT = 20;
const rPadB = 38;

function pct(v: number) {
  return `${(v * 100).toFixed(1)} %`;
}

export default function MetricasEvaluacionLabPage() {
  const [scenarioId, setScenarioId] = useState<EvalScenarioId>("solapado");
  const [threshold, setThreshold] = useState(0.5);

  const scenario = useMemo(
    () => EVAL_SCENARIOS.find((s) => s.id === scenarioId) ?? EVAL_SCENARIOS[0],
    [scenarioId]
  );

  const samples = useMemo(() => generateEvalSamples(scenarioId, 42), [scenarioId]);
  const metrics = useMemo(
    () => computeConfusionMetrics(samples, threshold),
    [samples, threshold]
  );
  const roc = useMemo(() => computeRocCurve(samples), [samples]);
  const bins = useMemo(() => computeScoreHistograms(samples, 20), [samples]);

  const maxDensity = useMemo(
    () =>
      Math.max(
        0.1,
        ...bins.flatMap((b) => [b.negDensity, b.posDensity])
      ) * 1.12,
    [bins]
  );

  const hToX = (score: number) => hPadL + score * (HW - hPadL - hPadR);
  const hToY = (d: number) => HH - hPadB - (d / maxDensity) * (HH - hPadT - hPadB);
  const barW = (HW - hPadL - hPadR) / bins.length;

  const rToX = (fpr: number) => rPadL + fpr * (RW - rPadL - rPadR);
  const rToY = (tpr: number) => RH - rPadB - tpr * (RH - rPadT - rPadB);

  const rocPath = roc.points
    .map((pt, i) => `${i === 0 ? "M" : "L"}${rToX(pt.fpr).toFixed(1)},${rToY(pt.tpr).toFixed(1)}`)
    .join(" ");

  const rocAreaPath = `${rocPath} L${rToX(1).toFixed(1)},${rToY(0).toFixed(1)} L${rToX(0).toFixed(1)},${rToY(0).toFixed(1)} Z`;

  const challenges: GuidedChallenge[] = [
    {
      id: "trampa-accuracy",
      title: "La trampa de la exactitud",
      description:
        "Escenario desbalanceado 90/10 con umbral alto (0.90): casi todo se predice como sano.",
      observation:
        "La Exactitud ronda el 90 %, lo que parece brillante, pero el Recall es casi 0 %: el modelo deja escapar a la inmensa mayoría de los casos enfermos.",
      apply: () => {
        setScenarioId("desbalanceado");
        setThreshold(0.9);
      },
    },
    {
      id: "priorizar-recall",
      title: "Priorizar no perder positivos",
      description:
        "Baja el umbral a 0.25 en un escenario con solapamiento, como en un cribado médico.",
      observation:
        "El Recall se dispara para detectar casi todos los positivos reales, aunque aumentan las falsas alarmas (FP) y baja la Precision.",
      apply: () => {
        setScenarioId("solapado");
        setThreshold(0.25);
      },
    },
    {
      id: "modelo-aleatorio",
      title: "Sin señal (lanzar una moneda)",
      description:
        "Prueba el escenario aleatorio y observa la curva ROC respecto a la diagonal.",
      observation:
        "La curva ROC se pega a la línea punteada y el AUC ronda 0.50: ningún umbral logra separar ambas clases mejor que el azar.",
      apply: () => {
        setScenarioId("aleatorio");
        setThreshold(0.5);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Fundamentos"
      title="Validación y Métricas (ROC-AUC, F1)"
      difficulty="Básico"
      conceptIds={["matriz-confusion", "precision-recall-f1", "roc-auc"]}
      challenges={challenges}
      intuition={
        <p>
          Un clasificador no suele dar solo «sí» o «no», sino una probabilidad entre 0 y 1. El{" "}
          <strong>umbral de decisión</strong> decide dónde cortamos. Muévelo para ver cómo cambian
          la <ConceptTerm id="matriz-confusion">matriz de confusión</ConceptTerm>,{" "}
          <ConceptTerm id="precision-recall-f1">Precision, Recall, F1</ConceptTerm> y la curva{" "}
          <ConceptTerm id="roc-auc">ROC-AUC</ConceptTerm>.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          {/* Distribuciones + línea de umbral */}
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {EVAL_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  aria-pressed={scenarioId === sc.id}
                  onClick={() => setScenarioId(sc.id)}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                    scenarioId === sc.id
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-ink-secondary">{scenario.description}</p>

            <div className="overflow-hidden rounded-xl border border-line bg-canvas">
              <svg
                viewBox={`0 0 ${HW} ${HH}`}
                className="w-full h-auto block cursor-ew-resize"
                role="img"
                aria-label="Distribuciones de probabilidad de clase A y clase B con umbral interactivo"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const px = ((e.clientX - rect.left) / rect.width) * HW;
                  const t = Math.max(0.05, Math.min(0.95, (px - hPadL) / (HW - hPadL - hPadR)));
                  setThreshold(Number(t.toFixed(2)));
                }}
              >
                {/* Fondo sutil izquierda/derecha del umbral */}
                <rect
                  x={hPadL}
                  y={hPadT}
                  width={Math.max(0, hToX(threshold) - hPadL)}
                  height={HH - hPadT - hPadB}
                  fill="#2563EB"
                  fillOpacity="0.04"
                />
                <rect
                  x={hToX(threshold)}
                  y={hPadT}
                  width={Math.max(0, HW - hPadR - hToX(threshold))}
                  height={HH - hPadT - hPadB}
                  fill="#D97706"
                  fillOpacity="0.05"
                />

                {/* Histogramas */}
                {bins.map((b, i) => {
                  const x = hToX(b.start);
                  const negH = HH - hPadB - hToY(b.negDensity);
                  const posH = HH - hPadB - hToY(b.posDensity);
                  return (
                    <g key={i}>
                      <rect
                        x={x + 1}
                        y={hToY(b.negDensity)}
                        width={Math.max(1, barW - 2)}
                        height={negH}
                        fill="#2563EB"
                        fillOpacity="0.38"
                        stroke="#2563EB"
                        strokeOpacity="0.6"
                        strokeWidth="0.8"
                      />
                      <rect
                        x={x + 1}
                        y={hToY(b.posDensity)}
                        width={Math.max(1, barW - 2)}
                        height={posH}
                        fill="#D97706"
                        fillOpacity="0.42"
                        stroke="#D97706"
                        strokeOpacity="0.7"
                        strokeWidth="0.8"
                      />
                    </g>
                  );
                })}

                {/* Eje X */}
                <line
                  x1={hPadL}
                  y1={HH - hPadB}
                  x2={HW - hPadR}
                  y2={HH - hPadB}
                  stroke="#CBD5E1"
                />
                {[0, 0.25, 0.5, 0.75, 1].map((tv) => (
                  <text
                    key={tv}
                    x={hToX(tv)}
                    y={HH - 12}
                    textAnchor="middle"
                    className="font-mono-tabular text-xs fill-ink-muted"
                  >
                    {tv.toFixed(2)}
                  </text>
                ))}

                {/* Línea de umbral */}
                <line
                  x1={hToX(threshold)}
                  y1={hPadT - 4}
                  x2={hToX(threshold)}
                  y2={HH - hPadB}
                  stroke="#111827"
                  strokeWidth="2.4"
                  strokeDasharray="5 3"
                />
                <rect
                  x={Math.min(HW - hPadR - 72, Math.max(hPadL, hToX(threshold) - 36))}
                  y={4}
                  width={72}
                  height={20}
                  rx={6}
                  fill="#111827"
                />
                <text
                  x={Math.min(HW - hPadR - 36, Math.max(hPadL + 36, hToX(threshold)))}
                  y={18}
                  textAnchor="middle"
                  className="font-mono-tabular text-xs font-semibold fill-white"
                >
                  τ = {threshold.toFixed(2)}
                </text>
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-secondary">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-data-a/60" /> {scenario.classALabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-data-b/70" /> {scenario.classBLabel}
                </span>
              </div>
              <span className="text-xs text-ink-muted">Haz clic para mover el umbral τ</span>
            </div>
          </div>

          {/* Curva ROC */}
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">Curva ROC y área AUC</h2>
              <span className="rounded-full bg-data-a/10 px-3 py-0.5 font-mono-tabular text-sm font-bold text-data-a">
                AUC = {roc.auc.toFixed(3)}
              </span>
            </div>
            <div className="overflow-hidden rounded-xl border border-line bg-canvas p-1">
              <svg
                viewBox={`0 0 ${RW} ${RH}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Curva ROC mostrando tasa de verdaderos positivos frente a falsos positivos"
              >
                {[0, 0.5, 1].map((v) => (
                  <g key={v}>
                    <line
                      x1={rPadL}
                      y1={rToY(v)}
                      x2={RW - rPadR}
                      y2={rToY(v)}
                      stroke="#E2E6EC"
                    />
                    <text
                      x={rPadL - 8}
                      y={rToY(v) + 4}
                      textAnchor="end"
                      className="font-mono-tabular text-xs fill-ink-muted"
                    >
                      {v.toFixed(1)}
                    </text>
                    <text
                      x={rToX(v)}
                      y={RH - rPadB + 18}
                      textAnchor="middle"
                      className="font-mono-tabular text-xs fill-ink-muted"
                    >
                      {v.toFixed(1)}
                    </text>
                  </g>
                ))}
                {/* Diagonal aleatoria */}
                <line
                  x1={rToX(0)}
                  y1={rToY(0)}
                  x2={rToX(1)}
                  y2={rToY(1)}
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                {/* Área bajo la curva */}
                <path d={rocAreaPath} fill="#2563EB" fillOpacity="0.1" />
                <path d={rocPath} fill="none" stroke="#2563EB" strokeWidth="2.4" />
                {/* Punto operativo actual */}
                <circle
                  cx={rToX(metrics.fpr)}
                  cy={rToY(metrics.recall)}
                  r="7"
                  fill="#D97706"
                  stroke="#111827"
                  strokeWidth="2.2"
                />
                <text
                  x={(rPadL + RW - rPadR) / 2}
                  y={RH - 6}
                  textAnchor="middle"
                  className="text-xs fill-ink-secondary"
                >
                  Tasa de falsos positivos (FPR)
                </text>
              </svg>
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {/* Control del umbral */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <label htmlFor="eval-threshold" className="font-semibold text-ink">
                Umbral de decisión (τ)
              </label>
              <span className="font-mono-tabular text-base font-bold text-data-b">
                {threshold.toFixed(2)}
              </span>
            </div>
            <input
              id="eval-threshold"
              type="range"
              min={0.05}
              max={0.95}
              step={0.01}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="lab-slider"
              style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
            />
            <div className="flex justify-between text-xs text-ink-muted">
              <span>Más sensible (Recall)</span>
              <span>Más estricto (Precision)</span>
            </div>
          </div>

          {/* Matriz de Confusión 2x2 */}
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-ink">Matriz de confusión</h2>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl border border-data-ok/30 bg-data-ok/10 p-3">
                <div className="text-xs font-medium text-data-ok">Verdaderos negativos (TN)</div>
                <div className="mt-1 font-mono-tabular text-2xl font-bold text-ink">
                  {metrics.tn}
                </div>
              </div>
              <div className="rounded-xl border border-data-err/30 bg-data-err/10 p-3">
                <div className="text-xs font-medium text-data-err">Falsos positivos (FP)</div>
                <div className="mt-1 font-mono-tabular text-2xl font-bold text-ink">
                  {metrics.fp}
                </div>
              </div>
              <div className="rounded-xl border border-data-b/35 bg-data-b/10 p-3">
                <div className="text-xs font-medium text-data-b">Falsos negativos (FN)</div>
                <div className="mt-1 font-mono-tabular text-2xl font-bold text-ink">
                  {metrics.fn}
                </div>
              </div>
              <div className="rounded-xl border border-data-ok/30 bg-data-ok/10 p-3">
                <div className="text-xs font-medium text-data-ok">Verdaderos positivos (TP)</div>
                <div className="mt-1 font-mono-tabular text-2xl font-bold text-ink">
                  {metrics.tp}
                </div>
              </div>
            </div>
          </div>

          {/* Métricas principales */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Exactitud (Accuracy)</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-ink">
                {pct(metrics.accuracy)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">F1-Score</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-a">
                {metrics.f1.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Precision</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-ink">
                {pct(metrics.precision)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Recall (Sensibilidad)</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-ink">
                {pct(metrics.recall)}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink-secondary leading-relaxed">
            {scenarioId === "desbalanceado" && metrics.accuracy > 0.85 && metrics.recall < 0.35
              ? "Alerta: exactitud engañosa. Al haber 90 % negativos, predecir casi siempre «sano» da buena exactitud pero ignora los casos reales."
              : `Con τ = ${threshold.toFixed(2)}, el punto ámbar se sitúa en FPR = ${metrics.fpr.toFixed(2)} y TPR = ${metrics.recall.toFixed(2)} sobre la curva ROC.`}
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Fórmulas clave</h3>
            <MathFormula
              display
              latex={"\\text{Precision} = \\frac{TP}{TP + FP} \\qquad \\text{Recall} = \\frac{TP}{TP + FN}"}
            />
            <MathFormula
              display
              latex={"F_1 = 2 \\cdot \\frac{\\text{Precision} \\cdot \\text{Recall}}{\\text{Precision} + \\text{Recall}}"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Cómo interpretar cada métrica</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Precision:</strong> de todo lo que el modelo marcó
                como positivo, ¿cuánto lo era de verdad? Clave en filtros de spam.
              </li>
              <li>
                <strong className="text-ink">Recall:</strong> de todos los positivos reales,
                ¿cuántos logró atrapar? Clave en medicina y fraude.
              </li>
              <li>
                <strong className="text-ink">ROC-AUC:</strong> resume la capacidad de separación
                en todos los umbrales a la vez: 0.5 es azar y 1.0 es separación perfecta.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
