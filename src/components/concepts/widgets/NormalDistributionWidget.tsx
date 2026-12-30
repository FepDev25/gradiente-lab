"use client";

import { useMemo, useState } from "react";

const W = 320;
const H = 150;
const PAD_X = 20;
const PAD_TOP = 16;
const PAD_BOTTOM = 24;
const X_MIN = -4;
const X_MAX = 4;
const Y_MAX = 1.05;

function pdf(x: number, mu: number, sigma: number) {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

function toX(x: number) {
  return PAD_X + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - PAD_X * 2);
}

function toY(y: number) {
  const usableH = H - PAD_TOP - PAD_BOTTOM;
  return H - PAD_BOTTOM - (Math.min(y, Y_MAX) / Y_MAX) * usableH;
}

function buildCurvePath(mu: number, sigma: number, from: number, to: number, closed: boolean) {
  const steps = 64;
  const parts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = from + (i / steps) * (to - from);
    const px = toX(x);
    const py = toY(pdf(x, mu, sigma));
    parts.push(`${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  if (closed) {
    parts.push(`L ${toX(to).toFixed(1)} ${toY(0).toFixed(1)}`);
    parts.push(`L ${toX(from).toFixed(1)} ${toY(0).toFixed(1)} Z`);
  }
  return parts.join(" ");
}

export function NormalDistributionWidget() {
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1.0);

  const paths = useMemo(() => {
    const s2Left = Math.max(X_MIN, mu - 2 * sigma);
    const s2Right = Math.min(X_MAX, mu + 2 * sigma);
    const s1Left = Math.max(X_MIN, mu - sigma);
    const s1Right = Math.min(X_MAX, mu + sigma);
    return {
      curve: buildCurvePath(mu, sigma, X_MIN, X_MAX, false),
      band2: buildCurvePath(mu, sigma, s2Left, s2Right, true),
      band1: buildCurvePath(mu, sigma, s1Left, s1Right, true),
      muPx: toX(mu),
      peakPy: toY(pdf(mu, mu, sigma)),
    };
  }, [mu, sigma]);

  const ticks = [-4, -2, 0, 2, 4];

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Curva de distribución normal mostrando media mu, desviación estándar sigma e intervalos 68% y 95%"
        >
          {/* Baseline */}
          <line
            x1={PAD_X}
            y1={toY(0)}
            x2={W - PAD_X}
            y2={toY(0)}
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />

          {/* ±2σ shaded band (95%) */}
          <path d={paths.band2} fill="rgba(37, 99, 235, 0.10)" />

          {/* ±1σ shaded band (68%) */}
          <path d={paths.band1} fill="rgba(37, 99, 235, 0.22)" />

          {/* Gaussian curve */}
          <path
            d={paths.curve}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Mean dashed line */}
          <line
            x1={paths.muPx}
            y1={paths.peakPy}
            x2={paths.muPx}
            y2={toY(0)}
            stroke="#D97706"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <circle cx={paths.muPx} cy={paths.peakPy} r="3.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />

          {/* Axis ticks */}
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={toX(t)}
                y1={toY(0)}
                x2={toX(t)}
                y2={toY(0) + 4}
                stroke="#94A3B8"
                strokeWidth="1"
              />
              <text
                x={toX(t)}
                y={H - 6}
                textAnchor="middle"
                className="font-mono-tabular text-[9px] fill-ink-muted"
              >
                {t}
              </text>
            </g>
          ))}

          {/* Band legend inside plot */}
          <g transform={`translate(${PAD_X + 2}, ${PAD_TOP - 2})`}>
            <rect width="8" height="8" rx="2" fill="rgba(37, 99, 235, 0.22)" stroke="#2563EB" strokeWidth="0.6" />
            <text x="12" y="7" className="font-mono-tabular text-[8.5px] fill-ink-secondary">±1σ (68%)</text>
            <rect x="64" width="8" height="8" rx="2" fill="rgba(37, 99, 235, 0.10)" stroke="#2563EB" strokeWidth="0.6" />
            <text x="76" y="7" className="font-mono-tabular text-[8.5px] fill-ink-secondary">±2σ (95%)</text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-ink-secondary">Media (μ)</span>
            <span className="font-mono-tabular font-semibold text-data-b">{mu.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.2}
            value={mu}
            onChange={(e) => setMu(Number(e.target.value))}
            className="lab-slider"
            style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
          />
        </label>

        <label className="block space-y-1">
          <span className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-ink-secondary">Desviación (σ)</span>
            <span className="font-mono-tabular font-semibold text-data-a">{sigma.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={0.4}
            max={1.8}
            step={0.1}
            value={sigma}
            onChange={(e) => setSigma(Number(e.target.value))}
            className="lab-slider"
            style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
          />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
        <div className="rounded-lg border border-line bg-subtle/60 px-2.5 py-1.5 text-center">
          <span className="block text-ink-muted">μ</span>
          <span className="font-mono-tabular font-semibold text-data-b">{mu.toFixed(1)}</span>
        </div>
        <div className="rounded-lg border border-line bg-subtle/60 px-2.5 py-1.5 text-center">
          <span className="block text-ink-muted">σ</span>
          <span className="font-mono-tabular font-semibold text-data-a">{sigma.toFixed(1)}</span>
        </div>
        <div className="rounded-lg border border-line bg-subtle/60 px-2 py-1.5 text-center">
          <span className="block text-ink-muted">68% en</span>
          <span className="font-mono-tabular font-semibold text-ink">
            [{(mu - sigma).toFixed(1)}, {(mu + sigma).toFixed(1)}]
          </span>
        </div>
      </div>
    </div>
  );
}
