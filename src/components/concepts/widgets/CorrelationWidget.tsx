"use client";

import { useMemo, useState } from "react";

const W = 280;
const H = 172;
const PAD = 24;

// Fixed deterministic base pairs roughly uncorrelated and zero-centered
const BASE_PAIRS: ReadonlyArray<readonly [number, number]> = [
  [-1.55, 0.42], [-1.35, -0.78], [-1.2, 0.96], [-1.05, -0.18],
  [-0.92, 0.65], [-0.8, -1.1], [-0.68, 0.14], [-0.55, -0.52],
  [-0.42, 1.24], [-0.3, -0.84], [-0.18, 0.38], [-0.08, -0.22],
  [0.05, 0.88], [0.16, -0.68], [0.28, 0.12], [0.39, -1.15],
  [0.5, 0.56], [0.62, -0.34], [0.74, 1.05], [0.85, -0.05],
  [0.98, 0.32], [1.1, -0.92], [1.22, 0.72], [1.35, -0.45],
  [1.48, 0.25], [1.6, -0.12], [-0.62, 0.82], [0.46, 0.94],
];

const RANGE = 2.6;

function toX(x: number) {
  return PAD + ((x + RANGE) / (2 * RANGE)) * (W - 2 * PAD);
}

function toY(y: number) {
  return H - PAD - ((y + RANGE) / (2 * RANGE)) * (H - 2 * PAD);
}

export function CorrelationWidget() {
  const [targetR, setTargetR] = useState(0.8);

  const stats = useMemo(() => {
    const ortho = Math.sqrt(Math.max(0, 1 - targetR * targetR));
    const pts = BASE_PAIRS.map(([u, v]) => ({
      x: u,
      y: targetR * u + ortho * v,
    }));
    const n = pts.length;
    const meanX = pts.reduce((s, p) => s + p.x, 0) / n;
    const meanY = pts.reduce((s, p) => s + p.y, 0) / n;
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    for (const p of pts) {
      const dx = p.x - meanX;
      const dy = p.y - meanY;
      sxx += dx * dx;
      syy += dy * dy;
      sxy += dx * dy;
    }
    const cov = sxy / n;
    const r = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
    const slope = sxx > 0 ? sxy / sxx : 0;
    const intercept = meanY - slope * meanX;
    return { pts, meanX, meanY, cov, r, slope, intercept };
  }, [targetR]);

  const isPos = stats.r > 0.15;
  const isNeg = stats.r < -0.15;
  const lineColor = isPos ? "#059669" : isNeg ? "#DC2626" : "#6B7280";
  const badgeClass = isPos
    ? "border-data-ok/30 bg-data-ok/10"
    : isNeg
      ? "border-data-err/30 bg-data-err/10"
      : "border-line bg-subtle/60";
  const textClass = isPos
    ? "text-data-ok"
    : isNeg
      ? "text-data-err"
      : "text-ink-muted";
  const trendLabel = isPos ? "Positiva" : isNeg ? "Negativa" : "Casi nula";

  const x1 = -2.1;
  const x2 = 2.1;
  const y1 = stats.slope * x1 + stats.intercept;
  const y2 = stats.slope * x2 + stats.intercept;

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Nube de puntos y recta de tendencia mostrando la correlación y signo de la covarianza"
        >
          {/* Mean reference axes */}
          <line
            x1={PAD}
            y1={toY(stats.meanY)}
            x2={W - PAD}
            y2={toY(stats.meanY)}
            stroke="#E2E6EC"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <line
            x1={toX(stats.meanX)}
            y1={PAD}
            x2={toX(stats.meanX)}
            y2={H - PAD}
            stroke="#E2E6EC"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Trend line */}
          <line
            x1={toX(x1)}
            y1={toY(Math.max(-RANGE, Math.min(RANGE, y1)))}
            x2={toX(x2)}
            y2={toY(Math.max(-RANGE, Math.min(RANGE, y2)))}
            stroke={lineColor}
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Scatter points */}
          {stats.pts.map((p, i) => (
            <circle
              key={i}
              cx={toX(p.x)}
              cy={toY(Math.max(-RANGE, Math.min(RANGE, p.y)))}
              r="3.4"
              fill="#2563EB"
              opacity="0.82"
            />
          ))}
        </svg>
      </div>

      <label className="block space-y-1">
        <span className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-secondary">
            Fuerza de relación (r objetivo)
          </span>
          <span className={`font-mono-tabular font-semibold ${textClass}`}>
            {targetR >= 0 ? "+" : ""}
            {targetR.toFixed(2)}
          </span>
        </span>
        <input
          type="range"
          min={-0.95}
          max={0.95}
          step={0.05}
          value={targetR}
          onChange={(e) => setTargetR(Number(e.target.value))}
          className="lab-slider"
          style={{ "--slider-accent": lineColor } as React.CSSProperties}
        />
      </label>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className={`rounded-lg border px-3 py-1.5 flex items-center justify-between ${badgeClass}`}>
          <span className="text-ink-secondary">r</span>
          <span className={`font-mono-tabular font-semibold ${textClass}`}>
            {stats.r >= 0 ? "+" : ""}
            {stats.r.toFixed(2)}
          </span>
        </div>
        <div className="rounded-lg border border-line bg-subtle/60 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Covarianza</span>
          <span className={`font-medium ${textClass}`}>{trendLabel}</span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        Cov(x, y) = <span className="font-mono-tabular">{stats.cov >= 0 ? "+" : ""}{stats.cov.toFixed(2)}</span> · r siempre vive entre −1 y +1 sin depender de las unidades.
      </p>
    </div>
  );
}
