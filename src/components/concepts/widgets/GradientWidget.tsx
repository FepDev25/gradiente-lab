"use client";

import { RotateCcw, StepForward } from "lucide-react";
import { useMemo, useRef, useState } from "react";

const W = 320;
const H = 180;
const PAD = 22;

function f(x: number) {
  return 0.22 * x * x + 0.55 * Math.sin(1.7 * x) + 0.5;
}

function df(x: number) {
  return 0.44 * x + 0.55 * 1.7 * Math.cos(1.7 * x);
}

function toX(x: number) {
  return PAD + ((x + 3.6) / 7.2) * (W - PAD * 2);
}

function toY(y: number) {
  return H - PAD - (y / 4.2) * (H - PAD * 2);
}

function fromX(px: number) {
  const x = -3.6 + ((px - PAD) / (W - PAD * 2)) * 7.2;
  return Math.max(-3.3, Math.min(3.3, x));
}

export function GradientWidget() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [x, setX] = useState(2.2);
  const [alpha, setAlpha] = useState(0.4);
  const [dragging, setDragging] = useState(false);

  const path = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 90; i++) {
      const xv = -3.6 + (7.2 * i) / 90;
      pts.push(`${i === 0 ? "M" : "L"}${toX(xv).toFixed(1)},${toY(f(xv)).toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const y = f(x);
  const slope = df(x);
  const cx = toX(x);
  const cy = toY(y);

  // Tangent line segment
  const tx1 = x - 0.85;
  const tx2 = x + 0.85;
  const ty1 = y + slope * (tx1 - x);
  const ty2 = y + slope * (tx2 - x);

  // Step preview arrow along negative gradient
  const nextX = Math.max(-3.3, Math.min(3.3, x - alpha * slope));
  const nextPx = toX(nextX);

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    setX(fromX(px));
  };

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto touch-none select-none"
          onPointerMove={handleMove}
          onPointerUp={() => setDragging(false)}
          onPointerLeave={() => setDragging(false)}
          role="img"
          aria-label="Curva de pérdida con derivada tangente y paso de descenso de gradiente"
        >
          {/* Baseline */}
          <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="#E2E6EC" strokeWidth="1" />
          {/* Loss curve */}
          <path d={path} fill="none" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
          {/* Tangent */}
          <line
            x1={toX(tx1)}
            y1={toY(ty1)}
            x2={toX(tx2)}
            y2={toY(ty2)}
            stroke="#D97706"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          {/* Step arrow indicator */}
          <line
            x1={cx}
            y1={cy}
            x2={nextPx}
            y2={cy}
            stroke="#2563EB"
            strokeWidth="2.2"
          />
          <circle cx={nextPx} cy={cy} r="3" fill="#2563EB" opacity="0.55" />

          {/* Current point */}
          <g
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
            }}
          >
            <circle cx={cx} cy={cy} r="14" fill="transparent" />
            <circle cx={cx} cy={cy} r="6.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-line bg-subtle/60 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Pendiente f′(x)</span>
          <span className="font-mono-tabular font-semibold text-data-b">
            {slope >= 0 ? "+" : ""}
            {slope.toFixed(2)}
          </span>
        </div>
        <div className="rounded-lg border border-line bg-subtle/60 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Pérdida L(x)</span>
          <span className="font-mono-tabular font-semibold text-ink">
            {y.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex-1 min-w-[140px] space-y-1">
          <span className="flex justify-between text-[11px] text-ink-secondary">
            <span>Tasa α</span>
            <span className="font-mono-tabular font-semibold text-ink">{alpha.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.05}
            max={1.1}
            step={0.05}
            value={alpha}
            onChange={(e) => setAlpha(Number(e.target.value))}
            className="lab-slider"
            style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
          />
        </label>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setX(nextX)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-data-a px-3 py-1.5 text-xs font-medium text-white hover:bg-data-a/90 active:scale-[0.98] transition-transform"
          >
            <StepForward className="h-3.5 w-3.5" />
            Dar paso
          </button>
          <button
            type="button"
            onClick={() => setX(2.2)}
            aria-label="Reiniciar posición"
            className="inline-flex items-center justify-center rounded-lg border border-line bg-surface p-1.5 text-ink-secondary hover:text-ink hover:bg-subtle"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
