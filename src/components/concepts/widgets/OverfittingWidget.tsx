"use client";

import { useMemo, useState } from "react";

interface Pt {
  x: number;
  y: number;
}

const TRAIN: Pt[] = [
  { x: -0.95, y: 0.12 },
  { x: -0.74, y: 0.62 },
  { x: -0.52, y: 0.92 },
  { x: -0.28, y: 0.56 },
  { x: -0.05, y: 0.08 },
  { x: 0.18, y: -0.56 },
  { x: 0.42, y: -0.82 },
  { x: 0.66, y: -0.44 },
  { x: 0.88, y: -0.08 },
  { x: 0.97, y: 0.48 },
];

const TEST: Pt[] = [
  { x: -0.84, y: 0.45 },
  { x: -0.4, y: 0.82 },
  { x: 0.08, y: -0.18 },
  { x: 0.55, y: -0.74 },
  { x: 0.78, y: -0.15 },
];

// Solve linear system A * c = b using Gaussian elimination with partial pivoting
function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(M[r][i]) > Math.abs(M[maxRow][i])) maxRow = r;
    }
    [M[i], M[maxRow]] = [M[maxRow], M[i]];
    const pivot = M[i][i] || 1e-8;
    for (let c = i; c <= n; c++) M[i][c] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const factor = M[r][i];
      for (let c = i; c <= n; c++) M[r][c] -= factor * M[i][c];
    }
  }
  return M.map((row) => row[n]);
}

function fitPolynomial(points: Pt[], degree: number): number[] {
  const m = degree + 1;
  const A: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const b: number[] = Array(m).fill(0);
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      let s = 0;
      for (const p of points) s += Math.pow(p.x, i + j);
      A[i][j] = s + (i === j ? 1e-5 : 0);
    }
    let sb = 0;
    for (const p of points) sb += p.y * Math.pow(p.x, i);
    b[i] = sb;
  }
  return solveLinear(A, b);
}

function evalPoly(coeffs: number[], x: number): number {
  let y = 0;
  for (let i = 0; i < coeffs.length; i++) y += coeffs[i] * Math.pow(x, i);
  return y;
}

const W = 320;
const H = 176;
const PAD = 20;

function toX(x: number) {
  return PAD + ((x + 1.08) / 2.16) * (W - PAD * 2);
}

function toY(y: number) {
  return H - PAD - ((y + 1.25) / 2.5) * (H - PAD * 2);
}

export function OverfittingWidget() {
  const [degree, setDegree] = useState(3);

  const { path, trainMse, testMse, status } = useMemo(() => {
    const coeffs = fitPolynomial(TRAIN, degree);
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const xv = -1.04 + (2.08 * i) / 100;
      const yv = Math.max(-1.4, Math.min(1.4, evalPoly(coeffs, xv)));
      pts.push(`${i === 0 ? "M" : "L"}${toX(xv).toFixed(1)},${toY(yv).toFixed(1)}`);
    }
    const tr = TRAIN.reduce((s, p) => s + (evalPoly(coeffs, p.x) - p.y) ** 2, 0) / TRAIN.length;
    const te = TEST.reduce((s, p) => s + (evalPoly(coeffs, p.x) - p.y) ** 2, 0) / TEST.length;

    let label = "Equilibrio";
    if (degree <= 1) label = "Underfitting";
    else if (degree >= 7) label = "Overfitting";

    return { path: pts.join(" "), trainMse: tr, testMse: te, status: label };
  }, [degree]);

  const badgeClass =
    status === "Underfitting"
      ? "bg-data-b/15 text-data-b"
      : status === "Overfitting"
        ? "bg-data-err/15 text-data-err"
        : "bg-data-ok/15 text-data-ok";

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Ajuste polinómico mostrando underfitting, equilibrio y overfitting">
          <line x1={PAD} y1={toY(0)} x2={W - PAD} y2={toY(0)} stroke="#E2E6EC" strokeWidth="1" />
          <path d={path} fill="none" stroke="#111827" strokeWidth="2" />
          {TRAIN.map((p, i) => (
            <circle key={`tr-${i}`} cx={toX(p.x)} cy={toY(p.y)} r="4" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.2" />
          ))}
          {TEST.map((p, i) => (
            <rect
              key={`te-${i}`}
              x={toX(p.x) - 3.5}
              y={toY(p.y) - 3.5}
              width="7"
              height="7"
              fill="#D97706"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform={`rotate(45 ${toX(p.x)} ${toY(p.y)})`}
            />
          ))}
        </svg>
      </div>

      <div className="flex items-center gap-3">
        <label className="flex-1 space-y-1">
          <span className="flex items-center justify-between text-[11px] text-ink-secondary">
            <span>Grado del polinomio</span>
            <span className="font-mono-tabular font-semibold text-ink">d = {degree}</span>
          </span>
          <input
            type="range"
            min={1}
            max={9}
            step={1}
            value={degree}
            onChange={(e) => setDegree(Number(e.target.value))}
            className="lab-slider"
            style={{ "--slider-accent": status === "Overfitting" ? "#DC2626" : "#2563EB" } as React.CSSProperties}
          />
        </label>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeClass}`}>
          {status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="rounded-lg border border-line bg-subtle/60 px-2.5 py-1.5 space-y-1">
          <div className="flex justify-between">
            <span className="text-ink-secondary">Error Train</span>
            <span className="font-mono-tabular font-semibold text-data-a">{trainMse.toFixed(3)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-line overflow-hidden">
            <div className="h-full bg-data-a" style={{ width: `${Math.min(100, trainMse * 180).toFixed(2)}%` }} />
          </div>
        </div>
        <div className="rounded-lg border border-line bg-subtle/60 px-2.5 py-1.5 space-y-1">
          <div className="flex justify-between">
            <span className="text-ink-secondary">Error Test</span>
            <span className="font-mono-tabular font-semibold text-data-b">{Math.min(testMse, 9.99).toFixed(3)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-line overflow-hidden">
            <div className="h-full bg-data-b" style={{ width: `${Math.min(100, testMse * 180).toFixed(2)}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
