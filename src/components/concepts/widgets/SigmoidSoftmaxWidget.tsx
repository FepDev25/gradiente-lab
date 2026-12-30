"use client";

import { useState } from "react";

const W = 280;
const H = 148;
const PAD_L = 30;
const PAD_R = 14;
const PAD_T = 14;
const PAD_B = 24;

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z));
}

function toX(z: number) {
  return PAD_L + ((z + 6) / 12) * (W - PAD_L - PAD_R);
}

function toY(p: number) {
  return H - PAD_B - p * (H - PAD_T - PAD_B);
}

function buildSigmoidPath() {
  const parts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const z = -6 + (i / 60) * 12;
    parts.push(`${i === 0 ? "M" : "L"} ${toX(z).toFixed(1)} ${toY(sigmoid(z)).toFixed(1)}`);
  }
  return parts.join(" ");
}

const SIGMOID_PATH = buildSigmoidPath();

export function SigmoidSoftmaxWidget() {
  const [zA, setZA] = useState(1.5);
  const [zB, setZB] = useState(-0.5);

  const diff = zA - zB;
  const pA = sigmoid(diff);
  const pB = 1 - pA;
  const pctA = pA * 100;
  const pctB = pB * 100;

  const markerX = toX(Math.max(-6, Math.min(6, diff)));
  const markerY = toY(pA);

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2 space-y-2.5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Curva sigmoide convirtiendo la diferencia de logits zA menos zB en probabilidad"
        >
          {/* Reference lines */}
          {[0, 0.5, 1].map((val) => (
            <g key={val}>
              <line
                x1={PAD_L}
                y1={toY(val)}
                x2={W - PAD_R}
                y2={toY(val)}
                stroke={val === 0.5 ? "#CBD5E1" : "#E2E6EC"}
                strokeWidth="1"
                strokeDasharray={val === 0.5 ? "3 3" : undefined}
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

          {/* Center vertical axis z = 0 */}
          <line
            x1={toX(0)}
            y1={PAD_T}
            x2={toX(0)}
            y2={H - PAD_B}
            stroke="#CBD5E1"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {[-6, -3, 0, 3, 6].map((val) => (
            <text
              key={val}
              x={toX(val)}
              y={H - 8}
              textAnchor="middle"
              className="font-mono-tabular text-[9px] fill-ink-muted"
            >
              {val}
            </text>
          ))}

          {/* Sigmoid curve */}
          <path
            d={SIGMOID_PATH}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Current point */}
          <line
            x1={markerX}
            y1={toY(0)}
            x2={markerX}
            y2={markerY}
            stroke="#059669"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <circle
            cx={markerX}
            cy={markerY}
            r="5"
            fill="#2563EB"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
        </svg>

        {/* Softmax probability bar */}
        <div className="px-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular">
            <span className="font-semibold text-data-a">
              p(A) = {pctA.toFixed(1)}%
            </span>
            <span className="text-ink-muted">suma = 100%</span>
            <span className="font-semibold text-data-b">
              p(B) = {pctB.toFixed(1)}%
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full border border-line bg-subtle">
            <div
              className="h-full bg-data-a transition-[width] duration-150"
              style={{ width: `${pctA}%` }}
            />
            <div
              className="h-full bg-data-b transition-[width] duration-150"
              style={{ width: `${pctB}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-ink-secondary">Logit zₐ</span>
            <span className="font-mono-tabular font-semibold text-data-a">
              {zA >= 0 ? "+" : ""}
              {zA.toFixed(1)}
            </span>
          </span>
          <input
            type="range"
            min={-4}
            max={4}
            step={0.1}
            value={zA}
            onChange={(e) => setZA(Number(e.target.value))}
            className="lab-slider"
            style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
          />
        </label>

        <label className="block space-y-1">
          <span className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-ink-secondary">Logit zᵦ</span>
            <span className="font-mono-tabular font-semibold text-data-b">
              {zB >= 0 ? "+" : ""}
              {zB.toFixed(1)}
            </span>
          </span>
          <input
            type="range"
            min={-4}
            max={4}
            step={0.1}
            value={zB}
            onChange={(e) => setZB(Number(e.target.value))}
            className="lab-slider"
            style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
          />
        </label>
      </div>

      <p className="text-[11px] text-ink-muted">
        Con dos clases, Softmax(zₐ, zᵦ) coincide exactamente con Sigmoide(zₐ − zᵦ ={" "}
        <span className="font-mono-tabular">{diff >= 0 ? "+" : ""}{diff.toFixed(1)}</span>).
      </p>
    </div>
  );
}
