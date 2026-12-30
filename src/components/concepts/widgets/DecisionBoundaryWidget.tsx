"use client";

import { useState } from "react";

type BoundaryMode = "linear" | "tree" | "curve";

interface SamplePoint {
  x: number;
  y: number;
  cls: 0 | 1; // 0 = Cobalt A, 1 = Amber B
}

const W = 320;
const H = 155;

// Dataset with a gentle curved cluster of Class B inside the lower-right corner
// so linear and axis-aligned boundaries each leave 1–2 visible misclassifications.
const POINTS: SamplePoint[] = [
  // Clase A (Cobalt)
  { x: 38, y: 112, cls: 0 },
  { x: 58, y: 80, cls: 0 },
  { x: 84, y: 50, cls: 0 },
  { x: 116, y: 30, cls: 0 },
  { x: 158, y: 24, cls: 0 },
  { x: 204, y: 34, cls: 0 },
  { x: 102, y: 88, cls: 0 },
  { x: 54, y: 44, cls: 0 },
  { x: 142, y: 56, cls: 0 },
  { x: 112, y: 128, cls: 0 }, // below linear boundary -> Linear miss
  { x: 274, y: 34, cls: 0 },  // below linear boundary -> Linear miss

  // Clase B (Amber)
  { x: 168, y: 114, cls: 1 },
  { x: 196, y: 98, cls: 1 },
  { x: 222, y: 60, cls: 1 },  // above tree cut y=72 -> Tree miss
  { x: 228, y: 88, cls: 1 },
  { x: 254, y: 108, cls: 1 },
  { x: 214, y: 128, cls: 1 },
  { x: 278, y: 78, cls: 1 },
  { x: 286, y: 124, cls: 1 },
  { x: 186, y: 134, cls: 1 },
];

// Predict Class B (1) strictly using the exact SVG geometry drawn below.
function predictLinear(x: number, y: number): 0 | 1 {
  // Line from (0, 155) to (320, 0) => y = 155 - (155 / 320) * x
  return y > 155 - (155 / 320) * x ? 1 : 0;
}

function predictTree(x: number, y: number): 0 | 1 {
  // Rectangle x >= 148 && y >= 72
  return x >= 148 && y >= 72 ? 1 : 0;
}

function predictCurve(x: number, y: number): 0 | 1 {
  // Smooth boundary approximating the amber region (y >= curve(x) for x >= 144)
  if (x < 144) return 0;
  const cx = 232;
  const cy = 150;
  const rx = 86;
  const ry = 104;
  return (x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 <= 1 ? 1 : 0;
}

function buildCurveBoundaryPath() {
  const cx = 232;
  const cy = 150;
  const rx = 86;
  const ry = 104;
  const pts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = Math.PI + (i / 48) * Math.PI; // upper arc from left to right
    const x = cx + Math.cos(t) * rx;
    const y = cy + Math.sin(t) * ry;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

const CURVE_LINE = buildCurveBoundaryPath();
const CURVE_FILL = `${CURVE_LINE} L 320 ${H} L 144 ${H} Z`;

const MODE_META: Record<
  BoundaryMode,
  { label: string; note: string; predict: (x: number, y: number) => 0 | 1 }
> = {
  linear: {
    label: "Lineal",
    note: "Una sola recta simple (Regresión Logística, SVM lineal).",
    predict: predictLinear,
  },
  tree: {
    label: "Árbol",
    note: "Cortes perpendiculares a los ejes que forman rectángulos.",
    predict: predictTree,
  },
  curve: {
    label: "Curva no lineal",
    note: "Frontera suave que envuelve el grupo (KNN, SVM RBF, MLP).",
    predict: predictCurve,
  },
};

export function DecisionBoundaryWidget() {
  const [mode, setMode] = useState<BoundaryMode>("linear");
  const meta = MODE_META[mode];

  const correct = POINTS.filter((pt) => meta.predict(pt.x, pt.y) === pt.cls).length;
  const accuracy = Math.round((correct / POINTS.length) * 100);

  return (
    <div className="space-y-3">
      {/* Mode selector */}
      <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-subtle p-0.5 text-xs">
        {(Object.keys(MODE_META) as BoundaryMode[]).map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-md px-2 py-1.5 font-medium transition-colors ${
                active
                  ? "bg-surface text-ink shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              {MODE_META[m].label}
            </button>
          );
        })}
      </div>

      {/* Plot */}
      <div className="rounded-lg border border-line bg-surface overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Frontera de decisión de tipo ${meta.label} separando dos clases en el plano`}
        >
          {mode === "linear" && (
            <>
              <polygon points={`0,0 ${W},0 0,${H}`} fill="rgba(37, 99, 235, 0.12)" />
              <polygon points={`${W},0 ${W},${H} 0,${H}`} fill="rgba(217, 119, 6, 0.12)" />
              <line x1={0} y1={H} x2={W} y2={0} stroke="#111827" strokeWidth="2" />
            </>
          )}

          {mode === "tree" && (
            <>
              <rect x={0} y={0} width={W} height={H} fill="rgba(37, 99, 235, 0.12)" />
              <rect x={148} y={72} width={W - 148} height={H - 72} fill="rgba(217, 119, 6, 0.14)" />
              <path
                d={`M 148 ${H} L 148 72 L ${W} 72`}
                fill="none"
                stroke="#111827"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </>
          )}

          {mode === "curve" && (
            <>
              <rect x={0} y={0} width={W} height={H} fill="rgba(37, 99, 235, 0.12)" />
              <path d={CURVE_FILL} fill="rgba(217, 119, 6, 0.14)" />
              <path d={CURVE_LINE} fill="none" stroke="#111827" strokeWidth="2" />
            </>
          )}

          {/* Data points */}
          {POINTS.map((pt, i) => {
            const wrong = meta.predict(pt.x, pt.y) !== pt.cls;
            return (
              <g key={i}>
                {wrong && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="8"
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="1.4"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4.8"
                  fill={pt.cls === 0 ? "#2563EB" : "#D97706"}
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px]">
        <p className="text-ink-secondary leading-snug">{meta.note}</p>
        <span className="shrink-0 rounded-md border border-data-ok/30 bg-data-ok/10 px-2 py-0.5 font-mono-tabular font-semibold text-data-ok">
          {correct}/{POINTS.length} · {accuracy}%
        </span>
      </div>
    </div>
  );
}
