"use client";

import { useMemo, useRef, useState } from "react";
import { Eraser, RotateCcw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import type { Point2D } from "@/lib/ml/kmeans";
import {
  computePca2D,
  generatePcaData,
  PCA_DATASETS,
  projectionStats,
  type PcaDatasetId,
} from "@/lib/ml/unsupervised";

const SIZE = 480;
const PAD = 38;

function toPx(v: number) {
  return Number((PAD + ((v + 1) / 2) * (SIZE - PAD * 2)).toFixed(3));
}

function toPy(v: number) {
  return Number((SIZE - PAD - ((v + 1) / 2) * (SIZE - PAD * 2)).toFixed(3));
}

export default function PcaLabPage() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [datasetId, setDatasetId] = useState<PcaDatasetId>("correlated");
  const [seed, setSeed] = useState(15);
  const [customPoints, setCustomPoints] = useState<Point2D[]>([]);

  const [useManualAngle, setUseManualAngle] = useState(false);
  const [manualAngle, setManualAngle] = useState(0);
  const [showProjections, setShowProjections] = useState(true);

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generatePcaData(datasetId, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, seed, customPoints]);

  const pca = useMemo(() => computePca2D(points), [points]);
  const activeAngle = useManualAngle ? manualAngle : pca.pc1.angleDeg;
  const proj = useMemo(
    () => projectionStats(pca.centered, activeAngle),
    [pca.centered, activeAngle]
  );

  const activeVarRatio =
    pca.totalVariance > 1e-8 ? proj.capturedVar / pca.totalVariance : 0;

  const rad = (activeAngle * Math.PI) / 180;
  const axUx = Math.cos(rad);
  const axUy = Math.sin(rad);

  const handleSvgClick = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SIZE;
    const py = ((e.clientY - rect.top) / rect.height) * SIZE;
    const x = ((px - PAD) / (SIZE - PAD * 2)) * 2 - 1;
    const y = 1 - ((py - PAD) / (SIZE - PAD * 2)) * 2;
    setCustomPoints((prev) => [
      ...prev,
      {
        x: Math.max(-0.92, Math.min(0.92, x + pca.mean.x)),
        y: Math.max(-0.92, Math.min(0.92, y + pca.mean.y)),
      },
    ]);
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "find-max-var",
      title: "1. Gira el eje y busca el máximo",
      description:
        "Activa el ángulo manual en 0° y muévelo hasta que la varianza capturada iguale a PC1.",
      observation:
        "Exactamente cuando tu eje coincide con el ángulo de PC1, la varianza proyectada alcanza su techo y el error de reconstrucción (longitud de líneas punteadas) toca su mínimo.",
      apply: () => {
        setDatasetId("correlated");
        setCustomPoints([]);
        setUseManualAngle(true);
        setManualAngle(0);
        setShowProjections(true);
      },
    },
    {
      id: "circular-no-dominant",
      title: "2. Nube circular sin dirección clara",
      description:
        "Prueba un conjunto simétrico donde PC1 y PC2 explican casi lo mismo (~50% / 50%).",
      observation:
        "Cuando no hay correlación entre variables, comprimir de 2D a 1D descarta la mitad de la información sin importar hacia dónde gires el eje.",
      apply: () => {
        setDatasetId("circular");
        setCustomPoints([]);
        setUseManualAngle(false);
        setShowProjections(true);
      },
    },
    {
      id: "clusters-pc1",
      title: "3. Dos grupos alineados",
      description:
        "Observa cómo PC1 atraviesa ambos centros para preservar la máxima separación posible.",
      observation:
        "Al proyectar sobre PC1 los dos grupos siguen claramente separados en una sola dimensión, reduciendo a la mitad el número de variables.",
      apply: () => {
        setDatasetId("clusters");
        setCustomPoints([]);
        setUseManualAngle(false);
        setShowProjections(true);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 5 · Reducción de Dimensionalidad"
      title="PCA (Componentes Principales)"
      difficulty="Intermedio"
      conceptIds={[
        "vector-espacio",
        "varianza-desviacion",
        "covarianza-correlacion",
        "normalizacion",
      ]}
      intuition={
        <p>
          PCA busca los nuevos ejes ortogonales donde los datos presentan la mayor{" "}
          <ConceptTerm id="varianza-desviacion">varianza</ConceptTerm> posible. Si
          proyectas un plano 2D sobre la recta <strong>PC1</strong> (azul), minimizas la
          distancia perdida en cada punto. Cambia a modo <em>Eje manual</em> para girar la
          recta tú mismo y comprobar que ningún otro ángulo retiene más información.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de dataset">
              {PCA_DATASETS.map((ds) => (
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
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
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
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Nueva muestra</span>
              </button>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-line bg-canvas">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              onClick={handleSvgClick}
              className="block w-full h-auto cursor-cell select-none"
              role="img"
              aria-label="Plano PCA 2D con ejes PC1, PC2 y proyecciones ortogonales"
            >
              {/* Grid */}
              {[-0.8, -0.4, 0, 0.4, 0.8].map((t) => (
                <g key={t}>
                  <line
                    x1={toPx(t)}
                    y1={PAD}
                    x2={toPx(t)}
                    y2={SIZE - PAD}
                    stroke={t === 0 ? "#CBD5E1" : "#E2E6EC"}
                    strokeWidth="1"
                  />
                  <line
                    x1={PAD}
                    y1={toPy(t)}
                    x2={SIZE - PAD}
                    y2={toPy(t)}
                    stroke={t === 0 ? "#CBD5E1" : "#E2E6EC"}
                    strokeWidth="1"
                  />
                </g>
              ))}

              {/* Active projection axis line */}
              <line
                x1={toPx(-axUx * 0.96)}
                y1={toPy(-axUy * 0.96)}
                x2={toPx(axUx * 0.96)}
                y2={toPy(axUy * 0.96)}
                stroke={useManualAngle ? "#111827" : "#2563EB"}
                strokeWidth="1.5"
                strokeDasharray={useManualAngle ? "6 4" : undefined}
                opacity="0.7"
              />

              {/* Orthogonal projection lines */}
              {showProjections &&
                pca.centered.map((p, i) => {
                  const pr = proj.projected[i];
                  if (!pr) return null;
                  return (
                    <g key={`proj-${i}`}>
                      <line
                        x1={toPx(p.x)}
                        y1={toPy(p.y)}
                        x2={toPx(pr.x)}
                        y2={toPy(pr.y)}
                        stroke="rgba(220, 38, 38, 0.35)"
                        strokeWidth="1"
                      />
                      <circle
                        cx={toPx(pr.x)}
                        cy={toPy(pr.y)}
                        r="2.4"
                        fill={useManualAngle ? "#111827" : "#2563EB"}
                        opacity="0.65"
                      />
                    </g>
                  );
                })}

              {/* Original centered points */}
              {pca.centered.map((p, i) => (
                <circle
                  key={`pt-${i}`}
                  cx={toPx(p.x)}
                  cy={toPy(p.y)}
                  r="4.2"
                  fill="#4B5563"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              ))}

              {/* Optimal PC1 vector */}
              {points.length >= 2 && (
                <>
                  <line
                    x1={toPx(0)}
                    y1={toPy(0)}
                    x2={toPx(pca.pc1.x * Math.min(0.85, Math.sqrt(pca.pc1.eigenvalue) * 1.9))}
                    y2={toPy(pca.pc1.y * Math.min(0.85, Math.sqrt(pca.pc1.eigenvalue) * 1.9))}
                    stroke="#2563EB"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <line
                    x1={toPx(0)}
                    y1={toPy(0)}
                    x2={toPx(pca.pc2.x * Math.min(0.85, Math.sqrt(pca.pc2.eigenvalue) * 1.9))}
                    y2={toPy(pca.pc2.y * Math.min(0.85, Math.sqrt(pca.pc2.eigenvalue) * 1.9))}
                    stroke="#D97706"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </>
              )}

              {points.length === 0 && (
                <text x={SIZE / 2} y={SIZE / 2} textAnchor="middle" className="text-[13px] fill-ink-muted">
                  Haz clic para añadir puntos al plano
                </text>
              )}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 bg-data-a inline-block" /> PC1
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 bg-data-b inline-block" /> PC2
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 bg-data-err/60 inline-block" /> Error
              </span>
            </div>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showProjections}
                  onChange={(e) => setShowProjections(e.target.checked)}
                  className="accent-ink"
                />
                Proyecciones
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
              Eje de proyección
            </h2>

            <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-subtle p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setUseManualAngle(false)}
                className={`rounded-md py-2 font-medium ${
                  !useManualAngle ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                }`}
              >
                Óptimo (PC1)
              </button>
              <button
                type="button"
                onClick={() => {
                  setUseManualAngle(true);
                  setManualAngle(Math.round(pca.pc1.angleDeg));
                }}
                className={`rounded-md py-2 font-medium ${
                  useManualAngle ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                }`}
              >
                Eje manual (θ)
              </button>
            </div>

            {useManualAngle && (
              <label className="block space-y-2">
                <span className="flex justify-between items-baseline">
                  <span className="text-sm font-medium text-ink">Ángulo del eje (θ)</span>
                  <span className="font-mono-tabular text-base font-semibold text-ink">
                    {manualAngle}°
                  </span>
                </span>
                <input
                  type="range"
                  min={-90}
                  max={90}
                  step={1}
                  value={manualAngle}
                  onChange={(e) => setManualAngle(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#111827" } as React.CSSProperties}
                />
              </label>
            )}

            <div className="space-y-2.5 border-t border-line pt-4 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Varianza explicada PC1</span>
                  <span className="font-mono-tabular font-semibold text-data-a">
                    {(pca.pc1.ratio * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-subtle overflow-hidden">
                  <div
                    className="h-full bg-data-a rounded-full"
                    style={{ width: `${pca.pc1.ratio * 100}%` }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Varianza explicada PC2</span>
                  <span className="font-mono-tabular font-semibold text-data-b">
                    {(pca.pc2.ratio * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-subtle overflow-hidden">
                  <div
                    className="h-full bg-data-b rounded-full"
                    style={{ width: `${pca.pc2.ratio * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
              <span className="block text-[10px] text-ink-muted">Varianza en eje actual</span>
              <span className="font-mono-tabular text-xl font-semibold text-data-ok">
                {(activeVarRatio * 100).toFixed(1)}%
              </span>
            </div>
            <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
              <span className="block text-[10px] text-ink-muted">Error reconstr. (MSE)</span>
              <span className="font-mono-tabular text-xl font-semibold text-data-err">
                {proj.reconMse.toFixed(3)}
              </span>
            </div>
            <div className="col-span-2 flex justify-between text-[11px] text-ink-muted pt-1">
              <span>Ángulo óptimo PC1:</span>
              <span className="font-mono-tabular font-semibold text-ink">
                {pca.pc1.angleDeg.toFixed(1)}°
              </span>
            </div>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Descomposición de covarianza</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="\Sigma = \frac{1}{n-1} X_c^\top X_c, \qquad \Sigma {\color{#2563EB}\mathbf{v}_1} = \lambda_1 {\color{#2563EB}\mathbf{v}_1}"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Proporción de varianza retenida</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="\text{EVR}_1 = \frac{\lambda_1}{\lambda_1 + \lambda_2}"
                display
              />
            </div>
          </div>
        </div>
      }
    />
  );
}
