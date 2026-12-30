"use client";

import { useMemo, useRef, useState } from "react";
import { Eraser } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  fitSvr1D,
  generateRegressionData,
  REGRESSION_DATASETS,
  type RegressionDatasetId,
  type RegPoint,
  type SvrKernel,
} from "@/lib/ml/regression";

const C_STEPS = [0.2, 0.5, 1, 1.5, 2.5, 4, 7, 12, 20, 30];

const W = 560;
const H = 370;
const PAD_L = 46;
const PAD_R = 20;
const PAD_T = 22;
const PAD_B = 34;

const toX = (x: number) => PAD_L + ((x + 1.04) / 2.08) * (W - PAD_L - PAD_R);
const toY = (y: number) => H - PAD_B - ((y + 1.32) / 2.64) * (H - PAD_T - PAD_B);
const fromPx = (px: number, py: number) => ({
  x: Math.max(-0.98, Math.min(0.98, ((px - PAD_L) / (W - PAD_L - PAD_R)) * 2.08 - 1.04)),
  y: Math.max(-1.22, Math.min(1.22, ((H - PAD_B - py) / (H - PAD_T - PAD_B)) * 2.64 - 1.32)),
});

export default function SvrLabPage() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [datasetId, setDatasetId] = useState<RegressionDatasetId>("sine");
  const [kernel, setKernel] = useState<SvrKernel>("rbf");
  const [epsilon, setEpsilon] = useState(0.16);
  const [cIdx, setCIdx] = useState(5);
  const [gamma, setGamma] = useState(2.8);
  const [showTrueCurve, setShowTrueCurve] = useState(true);
  const [customPoints, setCustomPoints] = useState<RegPoint[]>([]);

  const C = C_STEPS[cIdx] ?? 4;

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateRegressionData(datasetId, 26, 0.14, 9);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, customPoints]);

  const datasetDef = REGRESSION_DATASETS.find((d) => d.id === datasetId);
  const model = useMemo(
    () => fitSvr1D(points, { C, epsilon, kernel, gamma }),
    [points, C, epsilon, kernel, gamma]
  );

  const svSet = useMemo(() => new Set(model.supportIndices), [model.supportIndices]);

  const curveData = useMemo(() => {
    const xs = Array.from({ length: 100 }, (_, i) => -1.02 + (2.04 * i) / 99);
    const ys = xs.map((x) => Math.max(-1.35, Math.min(1.35, model.predict(x))));
    const centerPath = xs
      .map((x, i) => `${i === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(ys[i]).toFixed(1)}`)
      .join(" ");
    const upperPath = xs
      .map((x, i) => `${i === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(ys[i] + epsilon).toFixed(1)}`)
      .join(" ");
    const lowerPath = xs
      .map((x, i) => `${i === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(ys[i] - epsilon).toFixed(1)}`)
      .join(" ");
    const tubePolygon = [
      ...xs.map((x, i) => `${toX(x).toFixed(1)},${toY(ys[i] + epsilon).toFixed(1)}`),
      ...[...xs].reverse().map((x, ri) => {
        const i = xs.length - 1 - ri;
        return `${toX(x).toFixed(1)},${toY(ys[i] - epsilon).toFixed(1)}`;
      }),
    ].join(" ");
    return { centerPath, upperPath, lowerPath, tubePolygon };
  }, [model, epsilon]);

  const truePath = useMemo(() => {
    if (!datasetDef?.trueFn) return "";
    const fn = datasetDef.trueFn;
    return Array.from({ length: 85 }, (_, i) => {
      const xv = -1.02 + (2.04 * i) / 84;
      return `${i === 0 ? "M" : "L"}${toX(xv).toFixed(1)},${toY(fn(xv)).toFixed(1)}`;
    }).join(" ");
  }, [datasetDef]);

  const handleSvgClick = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const coord = fromPx(px, py);
    setCustomPoints((prev) => [...prev, { ...coord, split: "train" }]);
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "tubo-ancho",
      title: "Tubo ancho = modelo indiferente",
      description:
        "Sube ε a 0.40 para ensanchar el tubo de tolerancia alrededor de la curva.",
      observation:
        "Casi todos los puntos caben dentro de la banda con pérdida cero, por lo que apenas quedan vectores de soporte y la curva se aplana.",
      apply: () => {
        setDatasetId("sine");
        setCustomPoints([]);
        setKernel("rbf");
        setEpsilon(0.4);
        setCIdx(4);
        setGamma(2.5);
      },
    },
    {
      id: "tubo-estrecho",
      title: "Tubo estrecho y C alto",
      description:
        "Reduce ε a 0.03 y sube C a 20 con kernel RBF ajustado (γ = 8).",
      observation:
        "La tolerancia casi desaparece: la mayoría de los puntos se convierten en vectores de soporte y la curva empieza a memorizar el ruido.",
      apply: () => {
        setDatasetId("sine");
        setCustomPoints([]);
        setKernel("rbf");
        setEpsilon(0.03);
        setCIdx(8);
        setGamma(8);
      },
    },
    {
      id: "resistencia-outliers",
      title: "Resistencia a outliers",
      description:
        "Activa el dataset con valores extremos usando C = 1.5 y ε = 0.14.",
      observation:
        "Fuera del tubo la penalización crece en línea recta (no al cuadrado) y C pone un techo a la fuerza de cada outlier sobre la curva.",
      apply: () => {
        setDatasetId("outliers");
        setCustomPoints([]);
        setKernel("linear");
        setEpsilon(0.14);
        setCIdx(3);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Regresión"
      title="SVR (Support Vector Regression)"
      difficulty="Avanzado"
      conceptIds={["outlier", "kernel-trick", "parametro-hiperparametro", "regularizacion"]}
      challenges={challenges}
      intuition={
        <p>
          SVR rodea su predicción con un <strong>tubo de tolerancia ε</strong>: los puntos que
          caen dentro no generan error ni mueven la curva. Solo los puntos fuera o en el borde
          —los <strong>vectores de soporte</strong>— tiran de ella, controlando la influencia de
          cada <ConceptTerm id="outlier">outlier</ConceptTerm> mediante la{" "}
          <ConceptTerm id="regularizacion">regularización C</ConceptTerm>.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {REGRESSION_DATASETS.map((ds) => (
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
                <Eraser className="h-3.5 w-3.5" />
                Limpiar
              </button>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-line bg-canvas">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              onClick={handleSvgClick}
              className="w-full h-auto block cursor-crosshair"
              role="img"
              aria-label="Curva SVR con tubo de tolerancia épsilon y vectores de soporte resaltados"
            >
              {[-1, -0.5, 0, 0.5, 1].map((v) => (
                <g key={v}>
                  <line
                    x1={PAD_L}
                    y1={toY(v)}
                    x2={W - PAD_R}
                    y2={toY(v)}
                    stroke={v === 0 ? "#CBD5E1" : "#E2E6EC"}
                  />
                  <text
                    x={PAD_L - 8}
                    y={toY(v) + 4}
                    textAnchor="end"
                    className="font-mono-tabular text-xs fill-ink-muted"
                  >
                    {v.toFixed(1)}
                  </text>
                </g>
              ))}

              {/* Tubo épsilon */}
              {points.length > 0 && (
                <>
                  <polygon points={curveData.tubePolygon} fill="#2563EB" fillOpacity="0.1" />
                  <path
                    d={curveData.upperPath}
                    fill="none"
                    stroke="#2563EB"
                    strokeOpacity="0.38"
                    strokeDasharray="4 3"
                  />
                  <path
                    d={curveData.lowerPath}
                    fill="none"
                    stroke="#2563EB"
                    strokeOpacity="0.38"
                    strokeDasharray="4 3"
                  />
                </>
              )}

              {/* Función real */}
              {showTrueCurve && truePath && (
                <path
                  d={truePath}
                  fill="none"
                  stroke="#111827"
                  strokeOpacity="0.4"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
              )}

              {/* Holgura de vectores de soporte */}
              {model.trainPoints.map((p, i) => {
                if (!svSet.has(i)) return null;
                const pred = model.predict(p.x);
                const err = p.y - pred;
                if (Math.abs(err) <= epsilon) return null;
                const edgeY = pred + Math.sign(err) * epsilon;
                return (
                  <line
                    key={`slack-${i}`}
                    x1={toX(p.x)}
                    y1={toY(p.y)}
                    x2={toX(p.x)}
                    y2={toY(edgeY)}
                    stroke="#DC2626"
                    strokeWidth="1.6"
                    strokeOpacity="0.7"
                  />
                );
              })}

              {/* Curva SVR */}
              {points.length > 0 && (
                <path
                  d={curveData.centerPath}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.8"
                />
              )}

              {/* Puntos de entrenamiento */}
              {model.trainPoints.map((p, i) => {
                const isSv = svSet.has(i);
                return (
                  <g key={`tr-${i}`}>
                    {isSv && (
                      <circle
                        cx={toX(p.x)}
                        cy={toY(p.y)}
                        r="8.8"
                        fill="none"
                        stroke="#D97706"
                        strokeWidth="2"
                      />
                    )}
                    <circle
                      cx={toX(p.x)}
                      cy={toY(p.y)}
                      r="5"
                      fill={isSv ? "#D97706" : "#2563EB"}
                      fillOpacity={isSv ? 1 : 0.72}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-secondary">
            <div className="flex flex-wrap gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-data-a/70" /> Dentro del tubo (error 0)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full border-2 border-data-b bg-data-b/20" />
                Vector de soporte
              </span>
            </div>
            <span className="text-xs text-ink-muted">Haz clic para añadir puntos</span>
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {/* Kernel */}
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-ink">Kernel</h2>
            <div className="grid grid-cols-2 gap-2">
              {(["rbf", "linear"] as SvrKernel[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={kernel === k}
                  onClick={() => setKernel(k)}
                  className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                    kernel === k
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  {k === "rbf" ? "RBF (No lineal)" : "Lineal"}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="svr-eps" className="font-medium text-ink">
                  Ancho del tubo (ε)
                </label>
                <span className="font-mono-tabular font-semibold text-data-a">
                  ±{epsilon.toFixed(2)}
                </span>
              </div>
              <input
                id="svr-eps"
                type="range"
                min={0.02}
                max={0.45}
                step={0.01}
                value={epsilon}
                onChange={(e) => setEpsilon(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="svr-c" className="font-medium text-ink">
                  Penalización (C)
                </label>
                <span className="font-mono-tabular font-semibold text-data-b">{C}</span>
              </div>
              <input
                id="svr-c"
                type="range"
                min={0}
                max={C_STEPS.length - 1}
                step={1}
                value={cIdx}
                onChange={(e) => setCIdx(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
              />
            </div>

            {kernel === "rbf" && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <label htmlFor="svr-gamma" className="font-medium text-ink">
                    Alcance del kernel (γ)
                  </label>
                  <span className="font-mono-tabular font-semibold text-ink">
                    {gamma.toFixed(1)}
                  </span>
                </div>
                <input
                  id="svr-gamma"
                  type="range"
                  min={0.5}
                  max={12}
                  step={0.5}
                  value={gamma}
                  onChange={(e) => setGamma(Number(e.target.value))}
                  className="lab-slider"
                />
              </div>
            )}
          </div>

          {/* Métricas */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Vectores de soporte</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-b">
                {model.supportIndices.length} / {model.trainPoints.length}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Dentro del tubo</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-a">
                {model.insideTubeCount}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Train MSE</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-ink">
                {model.trainMse.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Val MSE</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-ok">
                {model.valMse.toFixed(3)}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={showTrueCurve}
              onChange={(e) => setShowTrueCurve(e.target.checked)}
              className="h-4 w-4 rounded accent-data-a"
            />
            Mostrar función real punteada
          </label>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Pérdida ε-insensible</h3>
            <MathFormula
              display
              latex={"L_\\varepsilon(y, \\hat{y}) = \\max(0,\\; |y - \\hat{y}| - \\varepsilon)"}
            />
            <MathFormula
              display
              latex={"\\min \\frac{1}{2}\\|w\\|^2 + C \\sum_{i=1}^{n} L_\\varepsilon(y_i, \\hat{y}_i)"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Claves de uso</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Modelo disperso:</strong> solo necesita guardar los
                vectores de soporte para predecir nuevos puntos.
              </li>
              <li>
                <strong className="text-ink">Robusto ante ruido leve:</strong> ignora pequeñas
                fluctuaciones dentro del margen ε.
              </li>
              <li>
                <strong className="text-ink">Escalabilidad:</strong> funciona muy bien en
                datasets pequeños o medianos; en millones de filas resulta lento por la matriz de
                kernel.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
