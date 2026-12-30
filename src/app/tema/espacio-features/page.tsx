"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  computePointDistances,
  FEATURE_DATASETS,
  scaleFeaturePoints,
  type FeatureDatasetId,
  type FeatureMetric,
  type ScalingMethod,
} from "@/lib/ml/fundamentals";

const W = 560;
const H = 390;
const PAD_L = 62;
const PAD_R = 26;
const PAD_T = 26;
const PAD_B = 46;

function formatRaw(val: number, decimals: number) {
  return val.toLocaleString("es-ES", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  });
}

function formatScaled(val: number, method: ScalingMethod, decimals: number) {
  if (method === "raw") return formatRaw(val, decimals);
  return val.toFixed(2);
}

const SCALING_LABELS: Record<ScalingMethod, string> = {
  raw: "Escala original",
  minmax: "Min-Max [0, 1]",
  zscore: "Z-Score (μ=0, σ=1)",
};

export default function EspacioFeaturesLabPage() {
  const [datasetId, setDatasetId] = useState<FeatureDatasetId>("clientes");
  const [scaling, setScaling] = useState<ScalingMethod>("raw");
  const [metric, setMetric] = useState<FeatureMetric>("euclidean");
  const [outlierBoost, setOutlierBoost] = useState(0);

  const dataset = useMemo(
    () => FEATURE_DATASETS.find((d) => d.id === datasetId) ?? FEATURE_DATASETS[0],
    [datasetId]
  );

  const [targetId, setTargetId] = useState<number>(dataset.defaultTargetId);

  const effectiveTargetId = useMemo(() => {
    const exists = dataset.points.some((p) => p.id === targetId);
    return exists ? targetId : dataset.defaultTargetId;
  }, [dataset, targetId]);

  const rawPoints = useMemo(() => {
    if (outlierBoost === 0) return dataset.points;
    const maxX = Math.max(...dataset.points.map((p) => p.x));
    const minX = Math.min(...dataset.points.map((p) => p.x));
    const spanX = maxX - minX;
    return dataset.points.map((p, i) =>
      i === dataset.points.length - 1
        ? { ...p, x: p.x + spanX * outlierBoost * 1.4, name: `${p.name} (outlier)` }
        : p
    );
  }, [dataset, outlierBoost]);

  const rawScaled = useMemo(() => scaleFeaturePoints(rawPoints, "raw"), [rawPoints]);
  const scaled = useMemo(
    () => scaleFeaturePoints(rawPoints, scaling),
    [rawPoints, scaling]
  );

  const rawNeighbors = useMemo(
    () => computePointDistances(rawScaled.points, effectiveTargetId, metric),
    [rawScaled.points, effectiveTargetId, metric]
  );
  const currentNeighbors = useMemo(
    () => computePointDistances(scaled.points, effectiveTargetId, metric),
    [scaled.points, effectiveTargetId, metric]
  );

  const top3 = currentNeighbors.slice(0, 3);
  const rawTop1 = rawNeighbors[0];
  const currentTop1 = currentNeighbors[0];
  const nearestChanged =
    rawTop1 && currentTop1 ? rawTop1.point.id !== currentTop1.point.id : false;

  const targetRaw = rawPoints.find((p) => p.id === effectiveTargetId) ?? rawPoints[0];
  const targetScaled =
    scaled.points.find((p) => p.id === effectiveTargetId) ?? scaled.points[0];

  const padX = Math.max(1e-6, scaled.statsX.span * 0.1);
  const padY = Math.max(1e-6, scaled.statsY.span * 0.12);
  const domXMin = scaled.statsX.min - padX;
  const domXMax = scaled.statsX.max + padX;
  const domYMin = scaled.statsY.min - padY;
  const domYMax = scaled.statsY.max + padY;

  const toPxX = (x: number) =>
    PAD_L + ((x - domXMin) / Math.max(1e-9, domXMax - domXMin)) * (W - PAD_L - PAD_R);
  const toPxY = (y: number) =>
    H - PAD_B - ((y - domYMin) / Math.max(1e-9, domYMax - domYMin)) * (H - PAD_T - PAD_B);

  const rawShareX = rawTop1 ? rawTop1.dxShare : 0.5;
  const currShareX = currentTop1 ? currentTop1.dxShare : 0.5;

  const selectDataset = (id: FeatureDatasetId) => {
    setDatasetId(id);
    const next = FEATURE_DATASETS.find((d) => d.id === id);
    if (next) setTargetId(next.defaultTargetId);
    setOutlierBoost(0);
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "eje-domina",
      title: "Un eje aplasta al otro",
      description:
        "Clientes en escala original: el ingreso en miles domina casi el 100 % de la distancia.",
      observation:
        "Mira las líneas al vecino más cercano: el punto Consulta (58 años) queda emparejado con un cliente joven de ~25 años solo porque sus ingresos se parecen en dólares.",
      apply: () => {
        selectDataset("clientes");
        setScaling("raw");
        setMetric("euclidean");
      },
    },
    {
      id: "rescate-zscore",
      title: "Rescate con Z-Score",
      description:
        "Aplica estandarización Z-Score sobre Clientes y observa cómo cambia el vecino más cercano.",
      observation:
        "Al dividir cada característica por su desviación estándar, la edad y el ingreso pesan parecido y el vecino #1 salta a otro cliente VIP de edad similar.",
      apply: () => {
        selectDataset("clientes");
        setScaling("zscore");
        setMetric("euclidean");
      },
    },
    {
      id: "outlier-minmax",
      title: "Efecto de un outlier en Min-Max",
      description:
        "Añade un valor extremo en Viviendas y compara cómo Min-Max aplasta al resto frente a Z-Score.",
      observation:
        "En Min-Max el punto extremo fija el 1.0 y comprime a todas las viviendas normales en un rincón estrecho; Z-Score mantiene mucho mejor la separación relativa.",
      apply: () => {
        selectDataset("viviendas");
        setOutlierBoost(1);
        setScaling("minmax");
        setMetric("euclidean");
      },
    },
  ];

  const xTicks = [domXMin + padX, (domXMin + domXMax) / 2, domXMax - padX];
  const yTicks = [domYMin + padY, (domYMin + domYMax) / 2, domYMax - padY];

  return (
    <LabLayout
      moduleLabel="Fundamentos"
      title="Espacio de Características"
      difficulty="Básico"
      conceptIds={["dato-feature", "vector-espacio", "normalizacion"]}
      challenges={challenges}
      intuition={
        <p>
          Cada fila de una tabla es un punto en el{" "}
          <ConceptTerm id="vector-espacio">espacio vectorial</ConceptTerm>, donde cada columna es
          un eje. Si una <ConceptTerm id="dato-feature">característica</ConceptTerm> se mide en
          miles y otra en decenas, la grande domina las distancias. Haz clic en cualquier punto
          para inspeccionar sus 3 vecinos más cercanos y prueba a{" "}
          <ConceptTerm id="normalizacion">normalizar</ConceptTerm> los ejes.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
            {/* Selector de dataset */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {FEATURE_DATASETS.map((ds) => {
                  const active = ds.id === datasetId;
                  return (
                    <button
                      key={ds.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectDataset(ds.id)}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                        active
                          ? "border-data-a bg-data-a text-white"
                          : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      {ds.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setOutlierBoost(0);
                  setTargetId(dataset.defaultTargetId);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink-secondary hover:border-line-strong hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar</span>
              </button>
            </div>

            <p className="text-sm text-ink-secondary">{dataset.description}</p>

            {/* Plano interactivo SVG */}
            <div className="overflow-hidden rounded-xl border border-line bg-canvas">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Plano del espacio de características con los 3 vecinos más cercanos"
              >
                {/* Rejilla sutil */}
                {xTicks.map((tv, i) => (
                  <g key={`x-${i}`}>
                    <line
                      x1={toPxX(tv)}
                      y1={PAD_T}
                      x2={toPxX(tv)}
                      y2={H - PAD_B}
                      stroke="#E2E6EC"
                      strokeWidth="1"
                    />
                    <text
                      x={toPxX(tv)}
                      y={H - PAD_B + 18}
                      textAnchor="middle"
                      className="font-mono-tabular text-xs fill-ink-muted"
                    >
                      {formatScaled(tv, scaling, dataset.xMeta.decimals)}
                    </text>
                  </g>
                ))}
                {yTicks.map((tv, i) => (
                  <g key={`y-${i}`}>
                    <line
                      x1={PAD_L}
                      y1={toPxY(tv)}
                      x2={W - PAD_R}
                      y2={toPxY(tv)}
                      stroke="#E2E6EC"
                      strokeWidth="1"
                    />
                    <text
                      x={PAD_L - 8}
                      y={toPxY(tv) + 4}
                      textAnchor="end"
                      className="font-mono-tabular text-xs fill-ink-muted"
                    >
                      {formatScaled(tv, scaling, dataset.yMeta.decimals)}
                    </text>
                  </g>
                ))}

                {/* Ejes */}
                <line
                  x1={PAD_L}
                  y1={H - PAD_B}
                  x2={W - PAD_R}
                  y2={H - PAD_B}
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                />
                <line
                  x1={PAD_L}
                  y1={PAD_T}
                  x2={PAD_L}
                  y2={H - PAD_B}
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                />

                {/* Líneas hacia los 3 vecinos más cercanos */}
                {top3.map((n, idx) => {
                  const tx = toPxX(targetScaled.x);
                  const ty = toPxY(targetScaled.y);
                  const nx = toPxX(n.point.x);
                  const ny = toPxY(n.point.y);
                  const isFirst = idx === 0;
                  return (
                    <g key={n.point.id}>
                      {metric === "manhattan" ? (
                        <polyline
                          points={`${tx},${ty} ${nx},${ty} ${nx},${ny}`}
                          fill="none"
                          stroke={isFirst ? "#111827" : "#64748B"}
                          strokeWidth={isFirst ? 2 : 1.25}
                          strokeDasharray={isFirst ? undefined : "4 3"}
                          opacity={isFirst ? 0.9 : 0.65}
                        />
                      ) : (
                        <line
                          x1={tx}
                          y1={ty}
                          x2={nx}
                          y2={ny}
                          stroke={isFirst ? "#111827" : "#64748B"}
                          strokeWidth={isFirst ? 2 : 1.25}
                          strokeDasharray={isFirst ? undefined : "4 3"}
                          opacity={isFirst ? 0.9 : 0.65}
                        />
                      )}
                      {isFirst && (
                        <circle
                          cx={nx}
                          cy={ny}
                          r="11"
                          fill="none"
                          stroke={n.point.label === 1 ? "#D97706" : "#2563EB"}
                          strokeWidth="2"
                          strokeDasharray="3 2"
                        />
                      )}
                    </g>
                  );
                })}

                {/* Puntos de datos */}
                {scaled.points.map((p) => {
                  const isTarget = p.id === effectiveTargetId;
                  const cx = toPxX(p.x);
                  const cy = toPxY(p.y);
                  const fill = p.label === 1 ? "#D97706" : "#2563EB";
                  return (
                    <g
                      key={p.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Seleccionar ${p.name}`}
                      className="cursor-pointer focus:outline-none"
                      onClick={() => setTargetId(p.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setTargetId(p.id);
                        }
                      }}
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isTarget ? 9 : 6.5}
                        fill={fill}
                        stroke={isTarget ? "#111827" : "#FFFFFF"}
                        strokeWidth={isTarget ? 2.6 : 1.8}
                      />
                      {isTarget && (
                        <circle cx={cx} cy={cy} r="2.6" fill="#FFFFFF" />
                      )}
                      {(isTarget || p.name.includes("outlier")) && (
                        <text
                          x={cx}
                          y={cy - 14}
                          textAnchor="middle"
                          className="text-xs font-semibold fill-ink"
                        >
                          {isTarget ? "Consulta" : "Outlier"}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Etiquetas de ejes */}
                <text
                  x={(PAD_L + W - PAD_R) / 2}
                  y={H - 8}
                  textAnchor="middle"
                  className="text-xs font-medium fill-ink-secondary"
                >
                  {dataset.xMeta.label}
                  {scaling === "raw" ? ` (${dataset.xMeta.unit})` : ` · ${SCALING_LABELS[scaling]}`}
                </text>
                <text
                  x={18}
                  y={(PAD_T + H - PAD_B) / 2}
                  textAnchor="middle"
                  transform={`rotate(-90 18 ${(PAD_T + H - PAD_B) / 2})`}
                  className="text-xs font-medium fill-ink-secondary"
                >
                  {dataset.yMeta.label}
                  {scaling === "raw" ? ` (${dataset.yMeta.unit})` : ""}
                </text>
              </svg>
            </div>

            {/* Leyenda y razón de escala */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex flex-wrap items-center gap-4 text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-data-a" />
                  {dataset.classALabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-data-b" />
                  {dataset.classBLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full border-2 border-ink bg-surface" />
                  Punto de consulta
                </span>
              </div>
              <span className="font-mono-tabular text-sm text-ink-secondary">
                Proporción de rangos:{" "}
                <strong className="text-ink">
                  {scaled.spanRatio >= 10
                    ? `${scaled.spanRatio.toFixed(0)}:1`
                    : `${scaled.spanRatio.toFixed(2)}:1`}
                </strong>
              </span>
            </div>
          </div>

          {/* Barra visual de aporte a la distancia del vecino #1 */}
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
            <h2 className="text-base font-semibold text-ink">
              ¿Qué eje pesa más en la distancia al vecino #1?
            </h2>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm text-ink-secondary">
                <span>
                  {dataset.xMeta.shortLabel} ({(currShareX * 100).toFixed(1)} %)
                </span>
                <span>
                  {dataset.yMeta.shortLabel} ({((1 - currShareX) * 100).toFixed(1)} %)
                </span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-subtle border border-line">
                <div
                  className="bg-data-a transition-all duration-300"
                  style={{ width: `${currShareX * 100}%` }}
                />
                <div
                  className="bg-data-b transition-all duration-300"
                  style={{ width: `${(1 - currShareX) * 100}%` }}
                />
              </div>
              <p className="text-sm text-ink-muted">
                Sin escalar, {dataset.xMeta.shortLabel.toLowerCase()} aporta{" "}
                <span className="font-mono-tabular font-semibold text-ink">
                  {(rawShareX * 100).toFixed(1)} %
                </span>{" "}
                de la distancia al vecino más cercano original.
              </p>
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {/* Método de escalado */}
          <div className="space-y-2.5">
            <h2 className="text-base font-semibold text-ink">Método de escalado</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {(["raw", "minmax", "zscore"] as ScalingMethod[]).map((m) => {
                const active = scaling === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScaling(m)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      active
                        ? "border-data-a bg-data-a/8 text-ink"
                        : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                    }`}
                  >
                    <div className="text-sm font-semibold">{SCALING_LABELS[m]}</div>
                    <div className="text-xs text-ink-muted">
                      {m === "raw" && "Unidades originales sin transformar."}
                      {m === "minmax" && "Comprime ambos ejes al intervalo [0, 1]."}
                      {m === "zscore" && "Centra en media 0 y desviación estándar 1."}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Métrica de distancia */}
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-ink">Métrica de distancia</h2>
            <div className="grid grid-cols-2 gap-2">
              {(["euclidean", "manhattan"] as FeatureMetric[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={metric === m}
                  onClick={() => setMetric(m)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    metric === m
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  {m === "euclidean" ? "Euclidiana (L2)" : "Manhattan (L1)"}
                </button>
              ))}
            </div>
          </div>

          {/* Control de outlier */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="outlier-boost" className="font-medium text-ink">
                Empujar un outlier en {dataset.xMeta.shortLabel}
              </label>
              <span className="font-mono-tabular font-semibold text-data-b">
                {outlierBoost === 0 ? "Normal" : `+${Math.round(outlierBoost * 100)} %`}
              </span>
            </div>
            <input
              id="outlier-boost"
              type="range"
              min={0}
              max={1.5}
              step={0.1}
              value={outlierBoost}
              onChange={(e) => setOutlierBoost(Number(e.target.value))}
              className="lab-slider"
              style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
            />
          </div>

          {/* Sonda del punto seleccionado */}
          <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">
                Punto seleccionado: {targetRaw.name}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  targetRaw.label === 1
                    ? "bg-data-b/15 text-data-b"
                    : "bg-data-a/15 text-data-a"
                }`}
              >
                {targetRaw.label === 1 ? dataset.classBLabel : dataset.classALabel}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg border border-line bg-surface p-2">
                <div className="text-xs text-ink-muted">Original</div>
                <div className="font-mono-tabular font-medium text-ink">
                  ({formatRaw(targetRaw.x, dataset.xMeta.decimals)},{" "}
                  {formatRaw(targetRaw.y, dataset.yMeta.decimals)})
                </div>
              </div>
              <div className="rounded-lg border border-line bg-surface p-2">
                <div className="text-xs text-ink-muted">En este plano</div>
                <div className="font-mono-tabular font-medium text-ink">
                  ({formatScaled(targetScaled.x, scaling, dataset.xMeta.decimals)},{" "}
                  {formatScaled(targetScaled.y, scaling, dataset.yMeta.decimals)})
                </div>
              </div>
            </div>
          </div>

          {/* Tabla de 3 vecinos más cercanos */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">3 vecinos más cercanos</h2>
              {scaling !== "raw" && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    nearestChanged
                      ? "bg-data-ok/15 text-data-ok"
                      : "bg-subtle text-ink-secondary"
                  }`}
                >
                  {nearestChanged ? "Cambió el vecino #1" : "Mismo vecino #1"}
                </span>
              )}
            </div>
            <div className="overflow-x-auto rounded-xl border border-line bg-canvas">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-subtle/60 text-ink-secondary">
                  <tr>
                    <th className="px-3 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">Punto</th>
                    <th className="px-3 py-2 font-medium">Clase</th>
                    <th className="px-3 py-2 font-medium text-right">Distancia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {top3.map((n, idx) => (
                    <tr key={n.point.id} className={idx === 0 ? "bg-surface" : ""}>
                      <td className="px-3 py-2 font-mono-tabular text-ink-muted">{idx + 1}</td>
                      <td className="px-3 py-2 font-medium text-ink">{n.point.name}</td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            n.point.label === 1 ? "text-data-b" : "text-data-a"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              n.point.label === 1 ? "bg-data-b" : "bg-data-a"
                            }`}
                          />
                          {n.point.label === 1 ? dataset.classBLabel : dataset.classALabel}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono-tabular text-ink">
                        {scaling === "raw"
                          ? n.distance.toLocaleString("es-ES", { maximumFractionDigits: 1 })
                          : n.distance.toFixed(3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Estadísticas por eje */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-line bg-canvas p-3 space-y-1">
              <div className="font-semibold text-ink">{dataset.xMeta.shortLabel} (original)</div>
              <div className="font-mono-tabular text-ink-secondary">
                μ = {formatRaw(scaled.rawStatsX.mean, 0)} · σ ={" "}
                {formatRaw(scaled.rawStatsX.std, 0)}
              </div>
              <div className="font-mono-tabular text-ink-muted">
                [{formatRaw(scaled.rawStatsX.min, 0)}, {formatRaw(scaled.rawStatsX.max, 0)}]
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3 space-y-1">
              <div className="font-semibold text-ink">{dataset.yMeta.shortLabel} (original)</div>
              <div className="font-mono-tabular text-ink-secondary">
                μ = {formatRaw(scaled.rawStatsY.mean, 1)} · σ ={" "}
                {formatRaw(scaled.rawStatsY.std, 1)}
              </div>
              <div className="font-mono-tabular text-ink-muted">
                [{formatRaw(scaled.rawStatsY.min, 1)}, {formatRaw(scaled.rawStatsY.max, 1)}]
              </div>
            </div>
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-ink">Fórmulas de escalado</h3>
            <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
              <div>
                <div className="text-sm font-medium text-ink-secondary mb-1">
                  Normalización Min-Max (lleva el rango a [0, 1])
                </div>
                <MathFormula
                  display
                  latex={"x' = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}}"}
                />
              </div>
              <div className="border-t border-line pt-3">
                <div className="text-sm font-medium text-ink-secondary mb-1">
                  Estandarización Z-Score (media 0, desviación 1)
                </div>
                <MathFormula
                  display
                  latex={"z = \\frac{x - \\mu}{\\sigma}"}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-ink">Cuándo es obligatorio escalar</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Indispensable:</strong> KNN, K-Means, SVM, PCA,
                regresión con Ridge/Lasso y redes neuronales entrenadas por descenso de gradiente.
              </li>
              <li>
                <strong className="text-ink">Innecesario:</strong> Árboles de decisión, Random
                Forest y Gradient Boosting, ya que cortan cada característica por separado.
              </li>
              <li>
                <strong className="text-ink">Regla clave:</strong> ajusta <code>min/max</code> o{" "}
                <code>μ/σ</code> solo con los datos de entrenamiento para evitar fuga de datos.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
