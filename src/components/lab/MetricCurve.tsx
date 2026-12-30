"use client";

export interface MetricSeries {
  id: string;
  label: string;
  color: string;
  values: number[];
}

interface MetricCurveProps {
  title: string;
  xLabel: string;
  yLabel: string;
  series: MetricSeries[];
  /** Optional custom X labels (e.g. K = 1..7 for Elbow curve) */
  xValues?: number[];
  /** Highlight a specific X value with a vertical dashed marker */
  highlightX?: number;
  maxPoints?: number;
  height?: number;
  formatY?: (v: number) => string;
  emptyMessage?: string;
}

const W = 380;
const PAD_L = 44;
const PAD_R = 14;
const PAD_T = 12;
const PAD_B = 26;

export function MetricCurve({
  title,
  xLabel,
  yLabel,
  series,
  xValues,
  highlightX,
  maxPoints,
  height = 170,
  formatY = (v) => (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)),
  emptyMessage = "Inicia la simulación para registrar la curva.",
}: MetricCurveProps) {
  const allValues = series.flatMap((s) => s.values.filter((v) => Number.isFinite(v)));
  const maxLen = Math.max(
    1,
    maxPoints ?? 0,
    xValues ? xValues.length - 1 : 0,
    ...series.map((s) => Math.max(0, s.values.length - 1))
  );

  const hasData = allValues.length > 0;
  let yMin = 0;
  let yMax = 1;
  if (hasData) {
    const rawMin = Math.min(...allValues);
    const rawMax = Math.max(...allValues);
    yMin = rawMin >= 0 ? Math.max(0, rawMin * 0.9) : rawMin - Math.abs(rawMin) * 0.1;
    yMax = rawMax === rawMin ? rawMin + 1 : rawMax * 1.08;
    if (yMax - yMin < 1e-4) yMax = yMin + 1;
  }

  const plotW = W - PAD_L - PAD_R;
  const plotH = height - PAD_T - PAD_B;

  const mapX = (index: number) => {
    if (xValues && xValues.length > 1) {
      const minX = xValues[0];
      const maxX = xValues[xValues.length - 1];
      const val = xValues[index] ?? minX;
      return PAD_L + ((val - minX) / Math.max(1e-6, maxX - minX)) * plotW;
    }
    return PAD_L + (index / maxLen) * plotW;
  };

  const mapY = (v: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, v));
    return PAD_T + plotH - ((clamped - yMin) / (yMax - yMin)) * plotH;
  };

  const highlightPx =
    highlightX !== undefined && xValues && xValues.length > 1
      ? PAD_L +
        ((highlightX - xValues[0]) /
          Math.max(1e-6, xValues[xValues.length - 1] - xValues[0])) *
          plotW
      : null;

  const yTicks = [yMin, (yMin + yMax) / 2, yMax];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {title}
        </span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {series.map((s) => {
            const last = s.values[s.values.length - 1];
            return (
              <span key={s.id} className="inline-flex items-center gap-1.5 text-[11px] text-ink-secondary">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: s.color }}
                />
                <span>{s.label}</span>
                {last !== undefined && Number.isFinite(last) && (
                  <span className="font-mono-tabular font-semibold text-ink">
                    {formatY(last)}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-line bg-canvas p-2">
        {!hasData ? (
          <div
            className="flex items-center justify-center text-xs text-ink-muted"
            style={{ height: `${height - 16}px` }}
          >
            {emptyMessage}
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${W} ${height}`}
            className="w-full h-auto"
            role="img"
            aria-label={title}
          >
            {/* Horizontal gridlines */}
            {yTicks.map((tv, i) => {
              const py = mapY(tv);
              return (
                <g key={i}>
                  <line
                    x1={PAD_L}
                    y1={py}
                    x2={W - PAD_R}
                    y2={py}
                    stroke="#E2E6EC"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_L - 6}
                    y={py + 3}
                    textAnchor="end"
                    className="font-mono-tabular text-[9px] fill-ink-muted"
                  >
                    {formatY(tv)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={PAD_L}
              y1={PAD_T}
              x2={PAD_L}
              y2={PAD_T + plotH}
              stroke="#CBD5E1"
              strokeWidth="1"
            />
            <line
              x1={PAD_L}
              y1={PAD_T + plotH}
              x2={W - PAD_R}
              y2={PAD_T + plotH}
              stroke="#CBD5E1"
              strokeWidth="1"
            />

            {/* Optional highlight vertical marker */}
            {highlightPx !== null && (
              <line
                x1={highlightPx}
                y1={PAD_T}
                x2={highlightPx}
                y2={PAD_T + plotH}
                stroke="#2563EB"
                strokeWidth="1.25"
                strokeDasharray="3 3"
              />
            )}

            {/* Series paths */}
            {series.map((s) => {
              if (s.values.length === 0) return null;
              const d = s.values
                .map((v, idx) => `${idx === 0 ? "M" : "L"}${mapX(idx).toFixed(1)},${mapY(v).toFixed(1)}`)
                .join(" ");
              const lastIdx = s.values.length - 1;
              const lastVal = s.values[lastIdx];
              return (
                <g key={s.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {xValues &&
                    s.values.map((v, idx) => {
                      const isHighlighted = highlightX !== undefined && xValues[idx] === highlightX;
                      return (
                        <circle
                          key={idx}
                          cx={mapX(idx)}
                          cy={mapY(v)}
                          r={isHighlighted ? 5 : 3}
                          fill={isHighlighted ? "#2563EB" : s.color}
                          stroke="#FFFFFF"
                          strokeWidth={isHighlighted ? 2 : 1}
                        />
                      );
                    })}
                  {!xValues && Number.isFinite(lastVal) && (
                    <circle
                      cx={mapX(lastIdx)}
                      cy={mapY(lastVal)}
                      r="3.2"
                      fill={s.color}
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                  )}
                </g>
              );
            })}

            {/* X tick labels if discrete */}
            {xValues &&
              xValues.map((xv, idx) => (
                <text
                  key={xv}
                  x={mapX(idx)}
                  y={height - 12}
                  textAnchor="middle"
                  className="font-mono-tabular text-[9px] fill-ink-muted"
                >
                  {xv}
                </text>
              ))}

            {/* Axis labels */}
            <text
              x={W - PAD_R}
              y={height - 2}
              textAnchor="end"
              className="text-[9px] fill-ink-muted"
            >
              {xLabel}
            </text>
            <text
              x={PAD_L + 4}
              y={PAD_T + 8}
              className="text-[9px] fill-ink-muted"
            >
              {yLabel}
            </text>
          </svg>
        )}
      </div>
    </div>
  );
}
