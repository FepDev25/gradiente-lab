"use client";

import { useMemo, useRef, useState } from "react";
import { Eraser, RotateCcw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  fitRidgePolynomial,
  generateRegressionData,
  REGRESSION_DATASETS,
  type RegressionDatasetId,
  type RegPoint,
} from "@/lib/ml/regression";

const LAMBDA_STEPS = [0, 1e-5, 1e-4, 1e-3, 5e-3, 1e-2, 5e-2, 0.1, 0.3, 1];

const W = 560;
const H = 380;
const PAD_L = 42;
const PAD_R = 20;
const PAD_T = 22;
const PAD_B = 34;

function toX(x: number) {
  return PAD_L + ((x + 1.05) / 2.1) * (W - PAD_L - PAD_R);
}

function toY(y: number) {
  return H - PAD_B - ((y + 1.35) / 2.7) * (H - PAD_T - PAD_B);
}

function fromPx(px: number, py: number) {
  const x = ((px - PAD_L) / (W - PAD_L - PAD_R)) * 2.1 - 1.05;
  const y = ((H - PAD_B - py) / (H - PAD_T - PAD_B)) * 2.7 - 1.35;
  return {
    x: Math.max(-0.98, Math.min(0.98, x)),
    y: Math.max(-1.25, Math.min(1.25, y)),
  };
}

function formatLambda(val: number) {
  if (val === 0) return "0";
  if (val < 0.001) return val.toExponential(0);
  return val.toString();
}

export default function RegresionPolinomicaPage() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [datasetId, setDatasetId] = useState<RegressionDatasetId>("sine");
  const [noise, setNoise] = useState(0.18);
  const [seed, setSeed] = useState(7);
  const [customPoints, setCustomPoints] = useState<RegPoint[]>([]);

  // Hyperparameters
  const [degree, setDegree] = useState(3);
  const [lambdaIdx, setLambdaIdx] = useState(0);
  const [showResiduals, setShowResiduals] = useState(true);
  const [showTrueCurve, setShowTrueCurve] = useState(true);

  const lambda = LAMBDA_STEPS[lambdaIdx] ?? 0;

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateRegressionData(datasetId, 26, noise, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, noise, seed, customPoints]);

  const datasetDef = REGRESSION_DATASETS.find((d) => d.id === datasetId);
  const model = useMemo(
    () => fitRidgePolynomial(points, degree, lambda),
    [points, degree, lambda]
  );

  const fitPath = useMemo(() => {
    if (points.length === 0) return "";
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const xv = -1.03 + (2.06 * i) / 140;
      const yv = Math.max(-1.42, Math.min(1.42, model.predict(xv)));
      pts.push(`${i === 0 ? "M" : "L"}${toX(xv).toFixed(1)},${toY(yv).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [model, points.length]);

  const truePath = useMemo(() => {
    if (!datasetDef?.trueFn) return "";
    const fn = datasetDef.trueFn;
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const xv = -1.03 + (2.06 * i) / 100;
      const yv = fn(xv);
      pts.push(`${i === 0 ? "M" : "L"}${toX(xv).toFixed(1)},${toY(yv).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [datasetDef]);

  const diagStatus = useMemo(() => {
    if (points.length < 2) return { label: "Añade puntos", cls: "bg-subtle text-ink-muted" };
    if (degree <= 1 && datasetId !== "linear") {
      return { label: "Underfitting", cls: "bg-data-b/15 text-data-b" };
    }
    if (model.valMse > model.trainMse * 2.4 && model.valMse > 0.08) {
      return { label: "Overfitting", cls: "bg-data-err/15 text-data-err" };
    }
    return { label: "Buen ajuste", cls: "bg-data-ok/15 text-data-ok" };
  }, [points.length, degree, datasetId, model.valMse, model.trainMse]);

  const handleSvgClick = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const coord = fromPx(px, py);
    setCustomPoints((prev) => [
      ...prev,
      { ...coord, split: prev.length % 4 === 2 ? "val" : "train" },
    ]);
  };

  const maxWeightAbs = Math.max(
    1,
    ...model.weights.map((w) => (Number.isFinite(w) ? Math.abs(w) : 0))
  );

  const challenges: GuidedChallenge[] = [
    {
      id: "underfit-d1",
      title: "1. Underfitting con grado 1",
      description:
        "Ajusta una recta simple sobre la onda seno y mira crecer el error en ambos conjuntos.",
      observation:
        "Con d = 1 el modelo tiene demasiado sesgo (es rígido): los residuos verticales son grandes tanto en entrenamiento como en validación.",
      apply: () => {
        setDatasetId("sine");
        setCustomPoints([]);
        setNoise(0.16);
        setDegree(1);
        setLambdaIdx(0);
        setShowTrueCurve(true);
        setShowResiduals(true);
      },
    },
    {
      id: "overfit-d9",
      title: "2. Memoriza el ruido (d = 9)",
      description:
        "Sube el grado a 9 sin regularización y observa dispararse los coeficientes y el error de validación.",
      observation:
        "La curva oscila bruscamente para pasar cerca de cada punto azul. El error de Train cae casi a cero, pero el error en los rombos de Validación se dispara.",
      apply: () => {
        setDatasetId("sine");
        setCustomPoints([]);
        setNoise(0.24);
        setDegree(9);
        setLambdaIdx(0);
        setShowTrueCurve(true);
        setShowResiduals(false);
      },
    },
    {
      id: "ridge-rescue",
      title: "3. Rescata d = 9 con Ridge L2",
      description:
        "Mantén el grado 9 pero activa penalización λ = 0.01 para suavizar los pesos.",
      observation:
        "Sin bajar el grado del polinomio, la penalización L2 encoge los coeficientes grandes en el gráfico de barras y devuelve la curva a la forma real de la onda.",
      apply: () => {
        setDatasetId("sine");
        setCustomPoints([]);
        setNoise(0.24);
        setDegree(9);
        setLambdaIdx(5); // 0.01
        setShowTrueCurve(true);
        setShowResiduals(false);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 2 · Regresión"
      title="Regresión Polinómica y Regularización"
      difficulty="Básico"
      conceptIds={[
        "overfitting-underfitting",
        "regularizacion",
        "sesgo-varianza",
        "train-val-test",
        "funcion-perdida",
      ]}
      intuition={
        <p>
          La regresión busca una curva que prediga un número continuo. Si el polinomio
          tiene muy poca flexibilidad cae en{" "}
          <ConceptTerm id="overfitting-underfitting">underfitting</ConceptTerm>; si tiene
          demasiada, memoriza el ruido. Usa la{" "}
          <ConceptTerm id="regularizacion">regularización Ridge (L2)</ConceptTerm> para
          castigar coeficientes gigantes y observa cómo mejora el error sobre datos de{" "}
          <ConceptTerm id="train-val-test">validación</ConceptTerm> que el modelo no usó
          para ajustarse.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          {/* Dataset buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de dataset">
              {REGRESSION_DATASETS.map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => {
                    setDatasetId(ds.id);
                    setCustomPoints([]);
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    datasetId === ds.id
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
                  }`}
                >
                  {ds.label}
                </button>
              ))}
            </div>
            {datasetId !== "custom" && (
              <button
                type="button"
                onClick={() => setSeed((s) => s + 11)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Nueva muestra</span>
              </button>
            )}
          </div>

          {/* Plot */}
          <div className="overflow-hidden rounded-xl border border-line bg-canvas">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              onClick={handleSvgClick}
              className="block w-full h-auto cursor-cell select-none"
              role="img"
              aria-label="Gráfico interactivo de regresión polinómica con puntos de entrenamiento y validación"
            >
              {/* Grid */}
              {[-1, -0.5, 0, 0.5, 1].map((v) => (
                <g key={`g-${v}`}>
                  <line
                    x1={PAD_L}
                    y1={toY(v)}
                    x2={W - PAD_R}
                    y2={toY(v)}
                    stroke={v === 0 ? "#CBD5E1" : "#E2E6EC"}
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_L - 8}
                    y={toY(v) + 3}
                    textAnchor="end"
                    className="font-mono-tabular text-[10px] fill-ink-muted"
                  >
                    {v.toFixed(1)}
                  </text>
                  <line
                    x1={toX(v)}
                    y1={PAD_T}
                    x2={toX(v)}
                    y2={H - PAD_B}
                    stroke={v === 0 ? "#CBD5E1" : "#E2E6EC"}
                    strokeWidth="1"
                  />
                  <text
                    x={toX(v)}
                    y={H - 12}
                    textAnchor="middle"
                    className="font-mono-tabular text-[10px] fill-ink-muted"
                  >
                    {v.toFixed(1)}
                  </text>
                </g>
              ))}

              {/* True generating curve */}
              {showTrueCurve && truePath && (
                <path
                  d={truePath}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="1.6"
                  strokeDasharray="5 4"
                  opacity="0.85"
                />
              )}

              {/* Residuals */}
              {showResiduals &&
                points.map((p, i) => {
                  const py = Math.max(-1.35, Math.min(1.35, model.predict(p.x)));
                  return (
                    <line
                      key={`res-${i}`}
                      x1={toX(p.x)}
                      y1={toY(p.y)}
                      x2={toX(p.x)}
                      y2={toY(py)}
                      stroke={p.split === "val" ? "rgba(217,119,6,0.45)" : "rgba(220,38,38,0.42)"}
                      strokeWidth="1.25"
                    />
                  );
                })}

              {/* Fitted polynomial curve */}
              {fitPath && (
                <path
                  d={fitPath}
                  fill="none"
                  stroke="#111827"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

              {/* Empty state message */}
              {points.length === 0 && (
                <text
                  x={W / 2}
                  y={H / 2}
                  textAnchor="middle"
                  className="text-[13px] fill-ink-muted font-medium"
                >
                  Haz clic en el plano para colocar puntos (x, y)
                </text>
              )}

              {/* Data points */}
              {points.map((p, i) =>
                p.split === "train" ? (
                  <circle
                    key={`p-${i}`}
                    cx={toX(p.x)}
                    cy={toY(p.y)}
                    r="5"
                    fill="#2563EB"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                  />
                ) : (
                  <rect
                    key={`p-${i}`}
                    x={toX(p.x) - 4.5}
                    y={toY(p.y) - 4.5}
                    width="9"
                    height="9"
                    fill="#D97706"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                    transform={`rotate(45 ${toX(p.x)} ${toY(p.y)})`}
                  />
                )
              )}
            </svg>
          </div>

          {/* Legend and quick toggles */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-data-a" />
                Train
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rotate-45 bg-data-b inline-block" />
                Validación
              </span>
              {datasetDef?.trueFn && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3.5 bg-data-ok inline-block" />
                  Curva real
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-ink-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={showResiduals}
                  onChange={(e) => setShowResiduals(e.target.checked)}
                  className="rounded border-line accent-ink"
                />
                Residuos
              </label>
              {datasetDef?.trueFn && (
                <label className="inline-flex items-center gap-1.5 text-ink-secondary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showTrueCurve}
                    onChange={(e) => setShowTrueCurve(e.target.checked)}
                    className="rounded border-line accent-data-ok"
                  />
                  Curva real
                </label>
              )}
              {customPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomPoints([])}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-[11px] text-ink-secondary hover:text-data-err"
                >
                  <Eraser className="h-3 w-3" />
                  Limpiar ({customPoints.length})
                </button>
              )}
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Complejidad y regularización
              </h2>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${diagStatus.cls}`}>
                {diagStatus.label}
              </span>
            </div>

            <label className="block space-y-2">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Grado del polinomio (d)</span>
                <span className="font-mono-tabular text-base font-semibold text-data-a">
                  d = {degree}
                </span>
              </span>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={degree}
                onChange={(e) => setDegree(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
              <span className="flex justify-between text-[11px] text-ink-muted">
                <span>1 · recta simple</span>
                <span>10 · muy flexible</span>
              </span>
            </label>

            <label className="block space-y-2">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Penalización Ridge (λ)</span>
                <span className="font-mono-tabular text-base font-semibold text-data-b">
                  λ = {formatLambda(lambda)}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={LAMBDA_STEPS.length - 1}
                step={1}
                value={lambdaIdx}
                onChange={(e) => setLambdaIdx(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
              <span className="flex justify-between text-[11px] text-ink-muted">
                <span>0 · sin freno</span>
                <span>1.0 · pesos muy suaves</span>
              </span>
            </label>

            {datasetId !== "custom" && (
              <label className="block space-y-2 border-t border-line pt-4">
                <span className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-ink">Ruido en los datos</span>
                  <span className="font-mono-tabular text-xs font-semibold text-ink-secondary">
                    {(noise * 100).toFixed(0)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.02}
                  max={0.42}
                  step={0.02}
                  value={noise}
                  onChange={(e) => setNoise(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#111827" } as React.CSSProperties}
                />
              </label>
            )}
          </div>

          {/* Metrics */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Diagnóstico de error
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-line bg-canvas px-2.5 py-2">
                <span className="block text-[10px] text-ink-muted">MSE Train</span>
                <span className="font-mono-tabular text-sm font-semibold text-data-a">
                  {model.trainMse.toFixed(3)}
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-2.5 py-2">
                <span className="block text-[10px] text-ink-muted">MSE Val.</span>
                <span className="font-mono-tabular text-sm font-semibold text-data-b">
                  {Math.min(model.valMse, 99.9).toFixed(3)}
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-2.5 py-2">
                <span className="block text-[10px] text-ink-muted">R² Train</span>
                <span className="font-mono-tabular text-sm font-semibold text-ink">
                  {model.r2Train.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Coefficient magnitude bars */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Magnitud de coeficientes
              </h2>
              <span className="font-mono-tabular text-[10px] text-ink-muted">
                max |w| = {maxWeightAbs.toFixed(1)}
              </span>
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {model.weights.map((w, idx) => {
                const widthPct = Math.min(100, (Math.abs(w) / maxWeightAbs) * 100);
                return (
                  <div key={idx} className="flex items-center gap-2 text-[11px]">
                    <span className="font-mono-tabular text-ink-muted w-7 shrink-0">
                      w{idx}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: w >= 0 ? "#2563EB" : "#D97706",
                        }}
                      />
                    </div>
                    <span className="font-mono-tabular text-ink-secondary w-14 text-right shrink-0">
                      {w >= 0 ? "+" : ""}
                      {Math.abs(w) >= 100 ? w.toFixed(0) : w.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Función objetivo Ridge (L2)</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Añadimos un término de penalización proporcional al cuadrado de cada peso (excepto
              el intercepto <span className="font-mono-tabular text-ink">w₀</span>). Así
              mantenemos el grado alto sin dejar que los coeficientes exploten:
            </p>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="L(\mathbf{w}) = \frac{1}{n}\sum_{i=1}^{n}\left(y_i - \sum_{j=0}^{{\color{#2563EB}d}} w_j x_i^j\right)^2 + {\color{#D97706}\lambda}\sum_{j=1}^{{\color{#2563EB}d}} w_j^2"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Solución exacta por ecuaciones normales</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="\mathbf{w} = (X^\top X + n{\color{#D97706}\lambda}\, I')^{-1} X^\top \mathbf{y}"
                display
              />
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Usa <span className="font-mono-tabular text-ink">I&apos;</span> (identidad con un cero
              en la primera posición) para no sesgar el desplazamiento vertical promedio del modelo.
            </p>
          </div>
        </div>
      }
    />
  );
}
