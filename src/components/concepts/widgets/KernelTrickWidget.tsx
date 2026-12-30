"use client";

import { useState } from "react";

const W = 280;
const H = 172;
const PAD_L = 28;
const PAD_R = 16;
const PAD_T = 18;
const PAD_B = 26;

const CLASS_A_X = [-0.9, -0.4, 0, 0.4, 0.9];
const CLASS_B_X = [-2.1, -1.6, 1.6, 2.1];

function toX(x: number) {
  return PAD_L + ((x + 2.5) / 5) * (W - PAD_L - PAD_R);
}

function toY(z: number) {
  // z ranges from 0 (flat 1D baseline) to 4.8
  return H - PAD_B - (z / 4.8) * (H - PAD_T - PAD_B);
}

export function KernelTrickWidget() {
  const [lift, setLift] = useState(100);
  const t = lift / 100;
  const separable = lift >= 40;

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Elevación de puntos 1D no separables hacia el espacio 2D mediante z igual a x al cuadrado"
        >
          {/* Baseline axis (1D x) */}
          <line
            x1={PAD_L}
            y1={toY(0)}
            x2={W - PAD_R}
            y2={toY(0)}
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />
          {[-2, -1, 0, 1, 2].map((val) => (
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

          {/* Target parabola guide (faint) */}
          {t > 0.05 && (
            <path
              d={Array.from({ length: 41 }, (_, i) => {
                const x = -2.2 + (i / 40) * 4.4;
                const z = t * x * x;
                return `${i === 0 ? "M" : "L"} ${toX(x).toFixed(1)} ${toY(z).toFixed(1)}`;
              }).join(" ")}
              fill="none"
              stroke="#E2E6EC"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
          )}

          {/* Linear separator appearing once classes split vertically */}
          {separable && (
            <g>
              <line
                x1={PAD_L}
                y1={toY(t * 1.9)}
                x2={W - PAD_R}
                y2={toY(t * 1.9)}
                stroke="#059669"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
              <text
                x={W - PAD_R - 2}
                y={toY(t * 1.9) - 5}
                textAnchor="end"
                className="font-mono-tabular text-[9px] font-semibold fill-[#059669]"
              >
                recta separadora
              </text>
            </g>
          )}

          {/* Class B points (outer) */}
          {CLASS_B_X.map((x) => {
            const z = t * x * x;
            return (
              <circle
                key={`b-${x}`}
                cx={toX(x)}
                cy={toY(z)}
                r="5.2"
                fill="#D97706"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
            );
          })}

          {/* Class A points (inner) */}
          {CLASS_A_X.map((x) => {
            const z = t * x * x;
            return (
              <circle
                key={`a-${x}`}
                cx={toX(x)}
                cy={toY(z)}
                r="5.2"
                fill="#2563EB"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
            );
          })}
        </svg>
      </div>

      <label className="block space-y-1">
        <span className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-secondary">
            Elevar puntos a z = x²
          </span>
          <span className="font-mono-tabular font-semibold text-data-a">
            {lift}%
          </span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={2}
          value={lift}
          onChange={(e) => setLift(Number(e.target.value))}
          className="lab-slider"
          style={{ "--slider-accent": separable ? "#059669" : "#DC2626" } as React.CSSProperties}
        />
      </label>

      <div
        className={`rounded-lg border px-3 py-1.5 flex items-center justify-between text-xs ${
          separable
            ? "border-data-ok/30 bg-data-ok/10 text-data-ok"
            : "border-data-err/30 bg-data-err/10 text-data-err"
        }`}
      >
        <span className="text-ink-secondary">Estado lineal</span>
        <span className="font-medium">
          {separable ? "Separable linealmente" : "No separable en 1D"}
        </span>
      </div>

      <p className="text-[11px] text-ink-muted">
        El kernel calcula esta separación sin construir explícitamente las coordenadas elevadas.
      </p>
    </div>
  );
}
