"use client";

import { useRef, useState } from "react";

const W = 320;
const H = 176;
const PAD = 24;

// Baseline points sitting close to line y = 0.5x + 0.5
const FIXED_PTS = [
  { x: 0.4, y: 0.72 },
  { x: 1.0, y: 0.98 },
  { x: 1.6, y: 1.35 },
  { x: 2.8, y: 1.88 },
  { x: 3.4, y: 2.15 },
];

function predict(x: number) {
  return 0.5 * x + 0.5;
}

function toX(x: number) {
  return PAD + (x / 4) * (W - PAD * 2);
}

function toY(y: number) {
  return H - PAD - (y / 4.2) * (H - PAD * 2);
}

function fromY(py: number) {
  const v = ((H - PAD - py) / (H - PAD * 2)) * 4.2;
  return Math.max(0.2, Math.min(4.0, Math.round(v * 20) / 20));
}

export function LossFunctionWidget() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [outlierY, setOutlierY] = useState(3.1);
  const [dragging, setDragging] = useState(false);

  const outlierX = 2.2;
  const predY = predict(outlierX);
  const residual = outlierY - predY;

  const all = [...FIXED_PTS, { x: outlierX, y: outlierY }];
  const mse = all.reduce((s, p) => s + (p.y - predict(p.x)) ** 2, 0) / all.length;
  const mae = all.reduce((s, p) => s + Math.abs(p.y - predict(p.x)), 0) / all.length;

  const ox = toX(outlierX);
  const oy = toY(outlierY);
  const py = toY(predY);
  const sqSide = Math.abs(oy - py);
  const sqTop = Math.min(oy, py);

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const yPx = ((e.clientY - rect.top) / rect.height) * H;
    setOutlierY(fromY(yPx));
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
          aria-label="Comparación visual entre el error cuadrático MSE y el absoluto MAE al arrastrar un outlier"
        >
          {/* Prediction line */}
          <line
            x1={toX(0)}
            y1={toY(predict(0))}
            x2={toX(4)}
            y2={toY(predict(4))}
            stroke="#111827"
            strokeWidth="1.8"
          />

          {/* MSE square */}
          <rect
            x={ox}
            y={sqTop}
            width={sqSide}
            height={sqSide}
            fill="rgba(220, 38, 38, 0.14)"
            stroke="#DC2626"
            strokeWidth="1.2"
          />

          {/* MAE segment */}
          <line x1={ox} y1={oy} x2={ox} y2={py} stroke="#D97706" strokeWidth="2.6" />

          {/* Fixed points */}
          {FIXED_PTS.map((p, i) => (
            <circle key={i} cx={toX(p.x)} cy={toY(p.y)} r="3.8" fill="#2563EB" opacity="0.75" />
          ))}

          {/* Draggable outlier */}
          <g
            className="cursor-ns-resize"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
            }}
          >
            <circle cx={ox} cy={oy} r="14" fill="transparent" />
            <circle cx={ox} cy={oy} r="6.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-data-err/30 bg-data-err/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">MSE (cuadrado)</span>
          <span className="font-mono-tabular font-semibold text-data-err">{mse.toFixed(2)}</span>
        </div>
        <div className="rounded-lg border border-data-b/30 bg-data-b/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">MAE (lineal)</span>
          <span className="font-mono-tabular font-semibold text-data-b">{mae.toFixed(2)}</span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        Arrastra el punto rojo verticalmente (error actual: <span className="font-mono-tabular">{residual >= 0 ? "+" : ""}{residual.toFixed(2)}</span>).
      </p>
    </div>
  );
}
