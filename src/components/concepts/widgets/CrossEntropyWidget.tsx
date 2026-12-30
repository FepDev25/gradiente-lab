"use client";

import { useState } from "react";

const W = 280;
const H = 172;
const PAD_L = 32;
const PAD_R = 16;
const PAD_T = 16;
const PAD_B = 28;
const MAX_LOSS = 4.0;

function toX(p: number) {
  return PAD_L + p * (W - PAD_L - PAD_R);
}

function toY(loss: number) {
  const clamped = Math.min(MAX_LOSS, Math.max(0, loss));
  return H - PAD_B - (clamped / MAX_LOSS) * (H - PAD_T - PAD_B);
}

function buildCurvePath() {
  const parts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const p = 0.02 + (i / 60) * 0.98;
    const loss = Math.min(MAX_LOSS, -Math.log(p));
    parts.push(`${i === 0 ? "M" : "L"} ${toX(p).toFixed(1)} ${toY(loss).toFixed(1)}`);
  }
  return parts.join(" ");
}

const CURVE_PATH = buildCurvePath();

export function CrossEntropyWidget() {
  const [p, setP] = useState(0.25);

  const ce = -Math.log(p);
  const linearErr = 1 - p;
  const px = toX(p);
  const py = toY(ce);
  const baseLineY = toY(0);

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Curva de pérdida entropía cruzada comparada con error lineal cuando la clase real es 1"
        >
          {/* Horizontal grid lines */}
          {[0, 1, 2, 3, 4].map((val) => (
            <g key={val}>
              <line
                x1={PAD_L}
                y1={toY(val)}
                x2={W - PAD_R}
                y2={toY(val)}
                stroke={val === 0 ? "#CBD5E1" : "#E2E6EC"}
                strokeWidth="1"
              />
              <text
                x={PAD_L - 6}
                y={toY(val) + 3}
                textAnchor="end"
                className="font-mono-tabular text-[9px] fill-ink-muted"
              >
                {val}
              </text>
            </g>
          ))}

          {/* X axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((val) => (
            <text
              key={val}
              x={toX(val)}
              y={H - 10}
              textAnchor="middle"
              className="font-mono-tabular text-[9px] fill-ink-muted"
            >
              {val}
            </text>
          ))}

          {/* Linear error reference (1 - p) */}
          <line
            x1={toX(0)}
            y1={toY(1)}
            x2={toX(1)}
            y2={toY(0)}
            stroke="#D97706"
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />

          {/* Cross-entropy curve (-ln(p)) */}
          <path
            d={CURVE_PATH}
            fill="none"
            stroke="#DC2626"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Vertical penalty bar at current p */}
          <line
            x1={px}
            y1={baseLineY}
            x2={px}
            y2={py}
            stroke="#DC2626"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
          <circle
            cx={px}
            cy={py}
            r="5"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />

          {/* Linear error dot */}
          <circle
            cx={px}
            cy={toY(linearErr)}
            r="3.5"
            fill="#D97706"
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      <label className="block space-y-1">
        <span className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-secondary">
            Probabilidad predicha p (clase real y = 1)
          </span>
          <span className="font-mono-tabular font-semibold text-data-a">
            {(p * 100).toFixed(0)}%
          </span>
        </span>
        <input
          type="range"
          min={0.02}
          max={0.99}
          step={0.01}
          value={p}
          onChange={(e) => setP(Number(e.target.value))}
          className="lab-slider"
          style={{ "--slider-accent": "#DC2626" } as React.CSSProperties}
        />
      </label>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-data-err/30 bg-data-err/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">−ln(p)</span>
          <span className="font-mono-tabular font-semibold text-data-err">
            {ce.toFixed(2)}
          </span>
        </div>
        <div className="rounded-lg border border-data-b/30 bg-data-b/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Error lineal</span>
          <span className="font-mono-tabular font-semibold text-data-b">
            {linearErr.toFixed(2)}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        Si el modelo se equivoca con mucha seguridad (p → 0), −ln(p) se dispara hacia infinito.
      </p>
    </div>
  );
}
