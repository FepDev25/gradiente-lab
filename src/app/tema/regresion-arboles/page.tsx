"use client";

import { useMemo, useRef, useState } from "react";
import { Eraser } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  fitRegressionTree1D,
  generateRegressionData,
  REGRESSION_DATASETS,
  type RegressionDatasetId,
  type RegPoint,
  type RegTreeNode,
} from "@/lib/ml/regression";

const W = 560;
const H = 335;
const PAD_L = 46;
const PAD_R = 20;
const PAD_T = 20;
const PAD_B = 34;

const toX = (x: number) => PAD_L + ((x + 1.04) / 2.08) * (W - PAD_L - PAD_R);
const toY = (y: number) => H - PAD_B - ((y + 1.32) / 2.64) * (H - PAD_T - PAD_B);
const fromPx = (px: number, py: number) => ({
  x: Math.max(-0.98, Math.min(0.98, ((px - PAD_L) / (W - PAD_L - PAD_R)) * 2.08 - 1.04)),
  y: Math.max(-1.22, Math.min(1.22, ((H - PAD_B - py) / (H - PAD_T - PAD_B)) * 2.64 - 1.32)),
});

interface PlacedNode {
  node: RegTreeNode;
  x: number;
  y: number;
  px?: number;
  py?: number;
  label?: string;
}

function RegTreeDiagram({ root }: { root: RegTreeNode }) {
  const TW = 640;
  const ROW_H = 68;
  const maxDraw = 3;
  const placed: PlacedNode[] = [];
  let maxDepth = 0;

  const place = (
    node: RegTreeNode,
    minX: number,
    maxX: number,
    depth: number,
    px?: number,
    py?: number,
    label?: string
  ) => {
    const x = 0.5 * (minX + maxX);
    const y = 32 + depth * ROW_H;
    if (depth > maxDepth) maxDepth = depth;
    placed.push({ node, x, y, px, py, label });
    if (depth < maxDraw && node.left && node.right) {
      place(node.left, minX, x, depth + 1, x, y, "Sí");
      place(node.right, x, maxX, depth + 1, x, y, "No");
    }
  };

  place(root, 44, TW - 44, 0);
  const TH = 32 + (maxDepth + 1) * ROW_H - 12;

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-canvas p-2">
      <svg viewBox={`0 0 ${TW} ${TH}`} className="w-full min-w-[460px] h-auto block">
        {placed.map((p) => {
          if (p.px === undefined || p.py === undefined) return null;
          return (
            <g key={`e-${p.node.id}`}>
              <line
                x1={p.px}
                y1={p.py + 19}
                x2={p.x}
                y2={p.y - 19}
                stroke="#CBD5E1"
                strokeWidth="1.5"
              />
              <text
                x={(p.px + p.x) / 2}
                y={(p.py + p.y) / 2 - 2}
                textAnchor="middle"
                className="text-xs fill-ink-muted"
              >
                {p.label}
              </text>
            </g>
          );
        })}
        {placed.map(({ node, x, y }) => {
          const isLeaf = !node.left || !node.right || node.depth >= maxDraw;
          const boxW = node.depth >= 3 ? 74 : 96;
          return (
            <g key={`n-${node.id}`}>
              <rect
                x={x - boxW / 2}
                y={y - 19}
                width={boxW}
                height={38}
                rx="8"
                fill={isLeaf ? "#DBEAFE" : "#FFFFFF"}
                stroke={isLeaf ? "#2563EB" : "#D97706"}
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={y - 2}
                textAnchor="middle"
                className="font-mono-tabular text-xs font-semibold fill-ink"
              >
                {!isLeaf && node.threshold !== undefined
                  ? `x ≤ ${node.threshold.toFixed(2)}`
                  : `ŷ = ${node.mean.toFixed(2)}`}
              </text>
              <text
                x={x}
                y={y + 13}
                textAnchor="middle"
                className="font-mono-tabular text-xs fill-ink-muted"
              >
                n={node.samples}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function RegresionArbolesLabPage() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [datasetId, setDatasetId] = useState<RegressionDatasetId>("sine");
  const [maxDepth, setMaxDepth] = useState(3);
  const [minSamplesLeaf, setMinSamplesLeaf] = useState(2);
  const [showTrueCurve, setShowTrueCurve] = useState(true);
  const [customPoints, setCustomPoints] = useState<RegPoint[]>([]);

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateRegressionData(datasetId, 28, 0.14, 15);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, customPoints]);

  const datasetDef = REGRESSION_DATASETS.find((d) => d.id === datasetId);
  const model = useMemo(
    () => fitRegressionTree1D(points, maxDepth, minSamplesLeaf),
    [points, maxDepth, minSamplesLeaf]
  );

  const stepPath = useMemo(() => {
    if (model.segments.length === 0) return "";
    return model.segments
      .map((s, i) => {
        const y = toY(Math.max(-1.28, Math.min(1.28, s.value)));
        const x1 = toX(s.xStart);
        const x2 = toX(s.xEnd);
        return i === 0
          ? `M${x1.toFixed(1)},${y.toFixed(1)} L${x2.toFixed(1)},${y.toFixed(1)}`
          : `L${x1.toFixed(1)},${y.toFixed(1)} L${x2.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [model.segments]);

  const truePath = useMemo(() => {
    if (!datasetDef?.trueFn) return "";
    const fn = datasetDef.trueFn;
    return Array.from({ length: 90 }, (_, i) => {
      const xv = -1.02 + (2.04 * i) / 89;
      return `${i === 0 ? "M" : "L"}${toX(xv).toFixed(1)},${toY(fn(xv)).toFixed(1)}`;
    }).join(" ");
  }, [datasetDef]);

  const diagnosis = useMemo(() => {
    if (points.length < 2) return { label: "Añade puntos", cls: "bg-subtle text-ink-muted" };
    if (maxDepth <= 1) return { label: "Subajuste", cls: "bg-data-b/15 text-data-b" };
    if (model.valMse > model.trainMse * 2.2 && model.valMse > 0.05) {
      return { label: "Sobreajuste", cls: "bg-data-err/15 text-data-err" };
    }
    return { label: "Buen ajuste", cls: "bg-data-ok/15 text-data-ok" };
  }, [points.length, maxDepth, model.valMse, model.trainMse]);

  const handleSvgClick = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const coord = fromPx(px, py);
    setCustomPoints((prev) => [
      ...prev,
      { ...coord, split: prev.length % 3 === 1 ? "val" : "train" },
    ]);
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "un-solo-corte",
      title: "Un solo corte (stump)",
      description:
        "Fija profundidad máxima 1 y observa cómo el árbol divide el eje en solo dos mesetas.",
      observation:
        "Con una sola pregunta (x ≤ t), el modelo solo puede predecir dos promedios constantes: incapaz de seguir una onda seno.",
      apply: () => {
        setDatasetId("sine");
        setCustomPoints([]);
        setMaxDepth(1);
        setMinSamplesLeaf(2);
      },
    },
    {
      id: "escalera-memoriza",
      title: "Escalera que memoriza",
      description:
        "Sube a profundidad 7 con mínimo 1 muestra por hoja para ver cada punto aislado.",
      observation:
        "El error de entrenamiento cae casi a cero porque cada escalón apunta a un punto concreto, pero el error de validación empeora.",
      apply: () => {
        setDatasetId("sine");
        setCustomPoints([]);
        setMaxDepth(7);
        setMinSamplesLeaf(1);
      },
    },
    {
      id: "poda-hojas",
      title: "Poda por mínimo de hojas",
      description:
        "Mantén profundidad 6 pero exige al menos 4 muestras por hoja.",
      observation:
        "Al obligar a promediar varias observaciones por escalón se reduce la varianza y los cortes dejan de perseguir el ruido.",
      apply: () => {
        setDatasetId("sine");
        setCustomPoints([]);
        setMaxDepth(6);
        setMinSamplesLeaf(4);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Regresión"
      title="Regresión con Árboles"
      difficulty="Intermedio"
      conceptIds={["varianza-desviacion", "overfitting-underfitting"]}
      challenges={challenges}
      intuition={
        <p>
          En lugar de dibujar una curva suave, un árbol de regresión divide el eje X en regiones
          y predice el <strong>promedio</strong> de los puntos en cada una, reduciendo la{" "}
          <ConceptTerm id="varianza-desviacion">varianza</ConceptTerm>. Ajusta la profundidad
          para observar cómo cada nivel añade escalones hasta caer en{" "}
          <ConceptTerm id="overfitting-underfitting">sobreajuste</ConceptTerm>.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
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
                aria-label="Ajuste escalonado de árbol de regresión en 1D"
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

                {/* Líneas verticales de corte */}
                {model.segments.slice(1).map((seg, i) => (
                  <line
                    key={i}
                    x1={toX(seg.xStart)}
                    y1={PAD_T}
                    x2={toX(seg.xStart)}
                    y2={H - PAD_B}
                    stroke="#D97706"
                    strokeOpacity="0.26"
                    strokeDasharray="3 3"
                  />
                ))}

                {/* Función real opcional */}
                {showTrueCurve && truePath && (
                  <path
                    d={truePath}
                    fill="none"
                    stroke="#111827"
                    strokeOpacity="0.45"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                  />
                )}

                {/* Escalones del árbol */}
                {stepPath && (
                  <path
                    d={stepPath}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                )}

                {/* Puntos */}
                {points.map((p, idx) => (
                  <circle
                    key={idx}
                    cx={toX(p.x)}
                    cy={toY(p.y)}
                    r="4.8"
                    fill={p.split === "val" ? "#D97706" : "#2563EB"}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                ))}
              </svg>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-data-a" /> Entrenamiento
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-data-b" /> Validación
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-data-a inline-block" /> Predicción escalonada
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-2.5">
            <h2 className="text-base font-semibold text-ink">
              Estructura del árbol (primeros 4 niveles)
            </h2>
            <RegTreeDiagram root={model.root} />
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">Diagnóstico</h2>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${diagnosis.cls}`}>
              {diagnosis.label}
            </span>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="rt-depth" className="font-medium text-ink">
                  Profundidad máxima
                </label>
                <span className="font-mono-tabular font-semibold text-data-a">{maxDepth}</span>
              </div>
              <input
                id="rt-depth"
                type="range"
                min={1}
                max={7}
                step={1}
                value={maxDepth}
                onChange={(e) => setMaxDepth(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="rt-minleaf" className="font-medium text-ink">
                  Mínimo de muestras por hoja
                </label>
                <span className="font-mono-tabular font-semibold text-data-b">
                  {minSamplesLeaf}
                </span>
              </div>
              <input
                id="rt-minleaf"
                type="range"
                min={1}
                max={8}
                step={1}
                value={minSamplesLeaf}
                onChange={(e) => setMinSamplesLeaf(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Train MSE</div>
              <div className="mt-1 font-mono-tabular text-lg font-bold text-ink">
                {model.trainMse.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Val MSE</div>
              <div className="mt-1 font-mono-tabular text-lg font-bold text-data-b">
                {model.valMse.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Hojas</div>
              <div className="mt-1 font-mono-tabular text-lg font-bold text-data-a">
                {model.leafCount}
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
            <h3 className="text-lg font-semibold text-ink">Criterio de corte (MSE)</h3>
            <MathFormula
              display
              latex={"\\Delta \\text{MSE} = \\text{MSE}(R) - \\frac{|R_L|}{|R|}\\text{MSE}(R_L) - \\frac{|R_R|}{|R|}\\text{MSE}(R_R)"}
            />
            <p className="text-sm text-ink-secondary leading-relaxed">
              En cada nodo se busca el umbral <em>t</em> que más reduce el error cuadrático medio
              ponderado entre la rama izquierda y la derecha.
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Pros, contras y usos</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Fortaleza:</strong> captura relaciones no lineales sin
                escalar datos y es fácil de explicar con reglas «si/no».
              </li>
              <li>
                <strong className="text-ink">Limitación:</strong> genera predicciones escalonadas
                y no puede extrapolar fuera del rango visto en entrenamiento.
              </li>
              <li>
                <strong className="text-ink">Uso típico:</strong> base de ensembles potentes como
                Random Forest y Gradient Boosting.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
