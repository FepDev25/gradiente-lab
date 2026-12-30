"use client";

import { useState } from "react";

interface Sample {
  age: number;
  income: number;
  cls: 0 | 1;
}

const SAMPLES: Sample[] = [
  { age: 21, income: 22000, cls: 0 },
  { age: 25, income: 28000, cls: 0 },
  { age: 28, income: 34000, cls: 0 },
  { age: 31, income: 39000, cls: 0 },
  { age: 34, income: 42000, cls: 0 },
  { age: 36, income: 49000, cls: 0 },
  { age: 39, income: 54000, cls: 0 },
  { age: 42, income: 61000, cls: 1 },
  { age: 45, income: 68000, cls: 1 },
  { age: 48, income: 76000, cls: 1 },
  { age: 52, income: 85000, cls: 1 },
  { age: 55, income: 92000, cls: 1 },
  { age: 58, income: 102000, cls: 1 },
  { age: 62, income: 112000, cls: 1 },
  { age: 29, income: 56000, cls: 1 },
  { age: 49, income: 46000, cls: 0 },
];

const W = 320;
const H = 180;
const PAD = 28;

const meanAge = SAMPLES.reduce((s, d) => s + d.age, 0) / SAMPLES.length;
const stdAge = Math.sqrt(SAMPLES.reduce((s, d) => s + (d.age - meanAge) ** 2, 0) / SAMPLES.length);
const meanInc = SAMPLES.reduce((s, d) => s + d.income, 0) / SAMPLES.length;
const stdInc = Math.sqrt(SAMPLES.reduce((s, d) => s + (d.income - meanInc) ** 2, 0) / SAMPLES.length);

export function NormalizationWidget() {
  const [scaled, setScaled] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setScaled(false)}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              !scaled ? "bg-surface text-ink shadow-xs" : "text-ink-secondary hover:text-ink"
            }`}
          >
            Escala cruda
          </button>
          <button
            type="button"
            onClick={() => setScaled(true)}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              scaled ? "bg-surface text-ink shadow-xs" : "text-ink-secondary hover:text-ink"
            }`}
          >
            Estandarizado (Z)
          </button>
        </div>
        <span className="font-mono-tabular text-[11px] text-ink-muted">
          {scaled ? "μ = 0, σ = 1" : "años vs. $/año"}
        </span>
      </div>

      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto"
          role="img"
          aria-label="Comparación entre características en escala cruda y estandarizadas"
        >
          {/* Axes */}
          <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="#CBD5E1" strokeWidth="1" />
          <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke="#CBD5E1" strokeWidth="1" />

          {/* Zero crosshairs in standardized mode */}
          {scaled && (
            <g opacity="0.65">
              <line
                x1={W / 2}
                y1={PAD}
                x2={W / 2}
                y2={H - PAD}
                stroke="#2563EB"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1={PAD}
                y1={H / 2}
                x2={W - PAD}
                y2={H / 2}
                stroke="#2563EB"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            </g>
          )}

          {SAMPLES.map((s, i) => {
            // In raw mode, compress X to show age (max 70) is tiny relative to income (max 120000)
            const rawX = PAD + 14 + (s.age / 120000) * 65000;
            const rawY = H - PAD - (s.income / 120000) * (H - PAD * 2);

            const zAge = (s.age - meanAge) / stdAge;
            const zInc = (s.income - meanInc) / stdInc;
            const stdX = W / 2 + zAge * 44;
            const stdY = H / 2 - zInc * 34;

            return (
              <circle
                key={i}
                cx={scaled ? stdX : rawX}
                cy={scaled ? stdY : rawY}
                r="4.5"
                fill={s.cls === 0 ? "#2563EB" : "#D97706"}
                stroke="#FFFFFF"
                strokeWidth="1.2"
                style={{
                  transition: "cx 480ms cubic-bezier(0.22,1,0.36,1), cy 480ms cubic-bezier(0.22,1,0.36,1)",
                }}
              />
            );
          })}

          <text x={W - PAD} y={H - 10} textAnchor="end" className="text-[10px] fill-ink-muted">
            {scaled ? "Edad (Z-score)" : "Edad (aplastada por escala)"}
          </text>
          <text x={PAD + 6} y={PAD - 6} className="text-[10px] fill-ink-muted">
            {scaled ? "Ingreso (Z-score)" : "Ingreso (15k–120k)"}
          </text>
        </svg>
      </div>
    </div>
  );
}
