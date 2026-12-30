"use client";

import { useState } from "react";

const W = 280;
const H = 160;
const PAD_L = 32;
const PAD_R = 14;
const PAD_T = 14;
const PAD_B = 26;
const MAX_D = 50;

function toX(d: number) {
  return PAD_L + ((d - 1) / (MAX_D - 1)) * (W - PAD_L - PAD_R);
}

function toY(frac: number) {
  return H - PAD_B - frac * (H - PAD_T - PAD_B);
}

const CURVE_PATH = Array.from({ length: MAX_D }, (_, i) => {
  const d = i + 1;
  const side = Math.pow(0.1, 1 / d);
  return `${i === 0 ? "M" : "L"} ${toX(d).toFixed(1)} ${toY(side).toFixed(1)}`;
}).join(" ");

export function CurseOfDimensionalityWidget() {
  const [dims, setDims] = useState(10);

  const side = Math.pow(0.1, 1 / dims);
  const sidePct = side * 100;
  const shellPct = (1 - Math.pow(0.8, dims)) * 100;

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2 space-y-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Fracción de cada eje necesaria para capturar el 10 por ciento del volumen según la dimensión"
        >
          {/* Horizontal grid */}
          {[0, 0.25, 0.5, 0.75, 1].map((val) => (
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
                {Math.round(val * 100)}%
              </text>
            </g>
          ))}

          {/* X axis labels */}
          {[1, 10, 20, 30, 40, 50].map((val) => (
            <text
              key={val}
              x={toX(val)}
              y={H - 9}
              textAnchor="middle"
              className="font-mono-tabular text-[9px] fill-ink-muted"
            >
              {val}
            </text>
          ))}

          {/* Curve l(d) = 0.1^(1/d) */}
          <path
            d={CURVE_PATH}
            fill="none"
            stroke="#DC2626"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Active marker */}
          <line
            x1={toX(dims)}
            y1={toY(0)}
            x2={toX(dims)}
            y2={toY(side)}
            stroke="#DC2626"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          <circle
            cx={toX(dims)}
            cy={toY(side)}
            r="5"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
        </svg>

        {/* Visual bar showing edge span needed */}
        <div className="px-1 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-ink-muted">
            <span>Tramo del eje para cubrir 10% del volumen</span>
            <span className="font-mono-tabular font-semibold text-data-err">
              {sidePct.toFixed(1)}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-line bg-subtle">
            <div
              className="h-full bg-data-err/75 transition-[width] duration-150"
              style={{ width: `${sidePct}%` }}
            />
          </div>
        </div>
      </div>

      <label className="block space-y-1">
        <span className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-secondary">
            Número de dimensiones (d)
          </span>
          <span className="font-mono-tabular font-semibold text-data-a">
            {dims}D
          </span>
        </span>
        <input
          type="range"
          min={1}
          max={MAX_D}
          step={1}
          value={dims}
          onChange={(e) => setDims(Number(e.target.value))}
          className="lab-slider"
          style={{ "--slider-accent": "#DC2626" } as React.CSSProperties}
        />
      </label>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-data-err/30 bg-data-err/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Lado (10% vol.)</span>
          <span className="font-mono-tabular font-semibold text-data-err">
            {sidePct.toFixed(1)}%
          </span>
        </div>
        <div className="rounded-lg border border-data-b/30 bg-data-b/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Vol. en borde</span>
          <span className="font-mono-tabular font-semibold text-data-b">
            {shellPct.toFixed(1)}%
          </span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        Al crecer las dimensiones, casi todo el volumen se concentra en las paredes externas del espacio.
      </p>
    </div>
  );
}
