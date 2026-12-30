"use client";

import { useMemo, useState } from "react";

const W = 320;
const H = 115;
const PAD_L = 28;
const PAD_R = 14;
const PAD_T = 12;
const PAD_B = 22;
const TOTAL_DOTS = 20;

function entropy(p: number) {
  if (p <= 0 || p >= 1) return 0;
  return -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
}

function gini(p: number) {
  return 2 * p * (1 - p);
}

function toX(p: number) {
  return PAD_L + p * (W - PAD_L - PAD_R);
}

function toY(v: number) {
  return H - PAD_B - v * (H - PAD_T - PAD_B);
}

function buildPath(fn: (p: number) => number) {
  const steps = 50;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    pts.push(`${i === 0 ? "M" : "L"} ${toX(p).toFixed(1)} ${toY(fn(p)).toFixed(1)}`);
  }
  return pts.join(" ");
}

export function EntropyGiniWidget() {
  const [pA, setPA] = useState(0.5);

  const countA = Math.round(pA * TOTAL_DOTS);
  const h = entropy(pA);
  const g = gini(pA);

  const curves = useMemo(
    () => ({
      entropyPath: buildPath(entropy),
      giniPath: buildPath(gini),
    }),
    []
  );

  const status =
    h === 0
      ? { label: "Puro", cls: "border-data-ok/30 bg-data-ok/10 text-data-ok" }
      : h >= 0.92
        ? { label: "Mezcla máxima", cls: "border-data-err/30 bg-data-err/10 text-data-err" }
        : { label: "Moderado", cls: "border-data-b/30 bg-data-b/10 text-data-b" };

  return (
    <div className="space-y-3">
      {/* Node mixture dots */}
      <div className="rounded-lg border border-line bg-surface px-3 py-2.5 flex items-center justify-between gap-3">
        <div className="grid grid-cols-10 gap-1.5" aria-hidden="true">
          {Array.from({ length: TOTAL_DOTS }).map((_, idx) => (
            <span
              key={idx}
              className={`h-3 w-3 rounded-full transition-colors ${
                idx < countA ? "bg-data-a" : "bg-data-b"
              }`}
            />
          ))}
        </div>
        <div className="text-right shrink-0">
          <span className="block font-mono-tabular text-[11px] font-semibold text-data-a">
            A: {countA}/{TOTAL_DOTS}
          </span>
          <span className="block font-mono-tabular text-[11px] font-semibold text-data-b">
            B: {TOTAL_DOTS - countA}/{TOTAL_DOTS}
          </span>
        </div>
      </div>

      {/* Curves SVG */}
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Curvas de entropía de Shannon e impureza de Gini según la proporción de clase A"
        >
          {/* Horizontal guides */}
          {[0, 0.5, 1].map((v) => (
            <g key={v}>
              <line
                x1={PAD_L}
                y1={toY(v)}
                x2={W - PAD_R}
                y2={toY(v)}
                stroke={v === 0 ? "#CBD5E1" : "#E2E6EC"}
                strokeWidth="1"
              />
              <text
                x={PAD_L - 5}
                y={toY(v) + 3}
                textAnchor="end"
                className="font-mono-tabular text-[8.5px] fill-ink-muted"
              >
                {v.toFixed(1)}
              </text>
            </g>
          ))}

          {/* X axis labels */}
          {[0, 0.5, 1].map((p) => (
            <text
              key={p}
              x={toX(p)}
              y={H - 6}
              textAnchor="middle"
              className="font-mono-tabular text-[8.5px] fill-ink-muted"
            >
              {p.toFixed(1)}
            </text>
          ))}

          {/* Entropy & Gini curves */}
          <path d={curves.entropyPath} fill="none" stroke="#2563EB" strokeWidth="2.1" />
          <path d={curves.giniPath} fill="none" stroke="#D97706" strokeWidth="2.1" />

          {/* Current p marker */}
          <line
            x1={toX(pA)}
            y1={PAD_T}
            x2={toX(pA)}
            y2={toY(0)}
            stroke="#111827"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <circle cx={toX(pA)} cy={toY(h)} r="4" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx={toX(pA)} cy={toY(g)} r="4" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Slider */}
      <label className="block space-y-1">
        <span className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-secondary">Proporción Clase A (pₐ)</span>
          <span className="font-mono-tabular font-semibold text-data-a">
            {Math.round(pA * 100)}%
          </span>
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={pA}
          onChange={(e) => setPA(Number(e.target.value))}
          className="lab-slider"
          style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
        />
      </label>

      {/* Readouts */}
      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
        <div className="rounded-lg border border-line bg-subtle/60 px-2 py-1.5 text-center">
          <span className="block text-ink-muted">Entropía H</span>
          <span className="font-mono-tabular font-semibold text-data-a">{h.toFixed(2)}</span>
        </div>
        <div className="rounded-lg border border-line bg-subtle/60 px-2 py-1.5 text-center">
          <span className="block text-ink-muted">Gini</span>
          <span className="font-mono-tabular font-semibold text-data-b">{g.toFixed(2)}</span>
        </div>
        <div className={`rounded-lg border px-2 py-1.5 flex items-center justify-center font-semibold ${status.cls}`}>
          {status.label}
        </div>
      </div>
    </div>
  );
}
