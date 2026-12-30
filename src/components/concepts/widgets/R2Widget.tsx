"use client";

import { useMemo, useState } from "react";

const W = 280;
const H = 172;
const PAD = 24;

// Deterministic residuals around the true line
const BASE_NOISE: ReadonlyArray<number> = [
  0.65, -0.92, 0.44, -0.58, 1.15, -0.35, -1.08, 0.78, 0.28, -0.64, 0.94, -0.67,
];

function toX(x: number) {
  return PAD + ((x - 0.5) / 12) * (W - 2 * PAD);
}

function toY(y: number) {
  return H - PAD - (y / 10) * (H - 2 * PAD);
}

export function R2Widget() {
  const [sigma, setSigma] = useState(0.4);

  const metrics = useMemo(() => {
    const pts = BASE_NOISE.map((e, i) => {
      const x = i + 1;
      const y = 0.52 * x + 1.4 + sigma * e;
      return { x, y };
    });
    const n = pts.length;
    const meanX = pts.reduce((s, p) => s + p.x, 0) / n;
    const meanY = pts.reduce((s, p) => s + p.y, 0) / n;
    let sxx = 0;
    let sxy = 0;
    for (const p of pts) {
      sxx += (p.x - meanX) ** 2;
      sxy += (p.x - meanX) * (p.y - meanY);
    }
    const slope = sxx > 0 ? sxy / sxx : 0;
    const intercept = meanY - slope * meanX;
    const fitted = pts.map((p) => ({
      ...p,
      yHat: slope * p.x + intercept,
    }));
    const ssRes = fitted.reduce((s, p) => s + (p.y - p.yHat) ** 2, 0);
    const ssTot = fitted.reduce((s, p) => s + (p.y - meanY) ** 2, 0);
    const rmse = Math.sqrt(ssRes / n);
    const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 0;
    return { fitted, meanY, slope, intercept, rmse, r2 };
  }, [sigma]);

  const goodR2 = metrics.r2 >= 0.7;
  const r2Color = goodR2
    ? "text-data-ok"
    : metrics.r2 >= 0.4
      ? "text-data-b"
      : "text-data-err";
  const r2Badge = goodR2
    ? "border-data-ok/30 bg-data-ok/10"
    : metrics.r2 >= 0.4
      ? "border-data-b/30 bg-data-b/10"
      : "border-data-err/30 bg-data-err/10";

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Recta de regresión frente a la media horizontal mostrando residuos, RMSE y coeficiente R cuadrado"
        >
          {/* Baseline mean line */}
          <line
            x1={toX(0.6)}
            y1={toY(metrics.meanY)}
            x2={toX(12.4)}
            y2={toY(metrics.meanY)}
            stroke="#D97706"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Residual segments */}
          {metrics.fitted.map((p, i) => (
            <line
              key={i}
              x1={toX(p.x)}
              y1={toY(Math.max(0, Math.min(10, p.y)))}
              x2={toX(p.x)}
              y2={toY(Math.max(0, Math.min(10, p.yHat)))}
              stroke="#DC2626"
              strokeWidth="1.3"
              opacity="0.7"
            />
          ))}

          {/* Fitted regression line */}
          <line
            x1={toX(0.6)}
            y1={toY(Math.max(0, Math.min(10, metrics.slope * 0.6 + metrics.intercept)))}
            x2={toX(12.4)}
            y2={toY(Math.max(0, Math.min(10, metrics.slope * 12.4 + metrics.intercept)))}
            stroke="#2563EB"
            strokeWidth="2.1"
            strokeLinecap="round"
          />

          {/* Data points */}
          {metrics.fitted.map((p, i) => (
            <circle
              key={i}
              cx={toX(p.x)}
              cy={toY(Math.max(0, Math.min(10, p.y)))}
              r="3.4"
              fill="#2563EB"
              stroke="#FFFFFF"
              strokeWidth="1"
            />
          ))}

          {/* Tiny inline legend */}
          <text x={PAD} y={14} className="font-mono-tabular text-[9px] fill-[#D97706]">
            — media ȳ
          </text>
          <text x={PAD + 68} y={14} className="font-mono-tabular text-[9px] fill-[#2563EB]">
            — recta ŷ
          </text>
        </svg>
      </div>

      <label className="block space-y-1">
        <span className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-secondary">
            Dispersión (ruido σ)
          </span>
          <span className="font-mono-tabular font-semibold text-ink">
            {sigma.toFixed(1)}
          </span>
        </span>
        <input
          type="range"
          min={0.1}
          max={2.4}
          step={0.1}
          value={sigma}
          onChange={(e) => setSigma(Number(e.target.value))}
          className="lab-slider"
          style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
        />
      </label>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className={`rounded-lg border px-3 py-1.5 flex items-center justify-between ${r2Badge}`}>
          <span className="text-ink-secondary">R²</span>
          <span className={`font-mono-tabular font-semibold ${r2Color}`}>
            {metrics.r2.toFixed(2)}
          </span>
        </div>
        <div className="rounded-lg border border-data-err/30 bg-data-err/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">RMSE</span>
          <span className="font-mono-tabular font-semibold text-data-err">
            {metrics.rmse.toFixed(2)}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        Al crecer el ruido, los residuos rojos superan la mejora sobre la media punteada ȳ.
      </p>
    </div>
  );
}
