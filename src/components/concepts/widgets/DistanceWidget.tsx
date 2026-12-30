"use client";

import { useRef, useState } from "react";

interface Point {
  x: number;
  y: number;
}

const SIZE = 260;
const PAD = 28;
const MAX_COORD = 5;

function toPx(p: Point) {
  const usable = SIZE - PAD * 2;
  return {
    x: PAD + (p.x / MAX_COORD) * usable,
    y: SIZE - PAD - (p.y / MAX_COORD) * usable,
  };
}

function fromPx(x: number, y: number): Point {
  const usable = SIZE - PAD * 2;
  const cx = Math.max(0.2, Math.min(MAX_COORD - 0.2, ((x - PAD) / usable) * MAX_COORD));
  const cy = Math.max(0.2, Math.min(MAX_COORD - 0.2, ((SIZE - PAD - y) / usable) * MAX_COORD));
  return { x: Math.round(cx * 10) / 10, y: Math.round(cy * 10) / 10 };
}

export function DistanceWidget() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [a, setA] = useState<Point>({ x: 1.0, y: 1.2 });
  const [b, setB] = useState<Point>({ x: 4.0, y: 3.8 });
  const [dragging, setDragging] = useState<"a" | "b" | null>(null);

  const pa = toPx(a);
  const pb = toPx(b);
  const origin = toPx({ x: 0, y: 0 });
  const corner = toPx({ x: b.x, y: a.y });

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const euclidean = Math.hypot(dx, dy);
  const manhattan = Math.abs(dx) + Math.abs(dy);
  const normA = Math.hypot(a.x, a.y);
  const normB = Math.hypot(b.x, b.y);
  const cosine = normA > 0 && normB > 0 ? (a.x * b.x + a.y * b.y) / (normA * normB) : 0;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * SIZE;
    const y = ((e.clientY - rect.top) / rect.height) * SIZE;
    const next = fromPx(x, y);
    if (dragging === "a") setA(next);
    else setB(next);
  };

  const ticks = [0, 1, 2, 3, 4, 5];

  return (
    <div className="@container space-y-3">
      <div className="flex flex-col @[460px]:flex-row gap-3 items-center">
        <div className="w-full max-w-[240px] shrink-0 rounded-lg border border-line bg-surface p-1.5">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="w-full h-auto touch-none select-none"
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragging(null)}
            onPointerLeave={() => setDragging(null)}
            role="img"
            aria-label="Plano interactivo comparando distancia Euclidiana, Manhattan y similitud Coseno"
          >
            {/* Grid */}
            {ticks.map((t) => {
              const px = toPx({ x: t, y: 0 }).x;
              const py = toPx({ x: 0, y: t }).y;
              return (
                <g key={t}>
                  <line
                    x1={px}
                    y1={PAD}
                    x2={px}
                    y2={SIZE - PAD}
                    stroke={t === 0 ? "#94A3B8" : "#E2E6EC"}
                    strokeWidth={t === 0 ? 1.2 : 1}
                  />
                  <line
                    x1={PAD}
                    y1={py}
                    x2={SIZE - PAD}
                    y2={py}
                    stroke={t === 0 ? "#94A3B8" : "#E2E6EC"}
                    strokeWidth={t === 0 ? 1.2 : 1}
                  />
                </g>
              );
            })}

            {/* Vectors from origin (cosine angle) */}
            <line
              x1={origin.x}
              y1={origin.y}
              x2={pa.x}
              y2={pa.y}
              stroke="#059669"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.65"
            />
            <line
              x1={origin.x}
              y1={origin.y}
              x2={pb.x}
              y2={pb.y}
              stroke="#059669"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.65"
            />

            {/* Manhattan path */}
            <polyline
              points={`${pa.x},${pa.y} ${corner.x},${corner.y} ${pb.x},${pb.y}`}
              fill="none"
              stroke="#D97706"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeDasharray="5 3"
            />

            {/* Euclidean line */}
            <line
              x1={pa.x}
              y1={pa.y}
              x2={pb.x}
              y2={pb.y}
              stroke="#2563EB"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Draggable points */}
            <g
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging("a");
              }}
            >
              <circle cx={pa.x} cy={pa.y} r="14" fill="transparent" />
              <circle cx={pa.x} cy={pa.y} r="7" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
              <text
                x={pa.x}
                y={pa.y - 12}
                textAnchor="middle"
                className="font-mono-tabular text-[11px] font-semibold fill-ink"
              >
                A
              </text>
            </g>

            <g
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging("b");
              }}
            >
              <circle cx={pb.x} cy={pb.y} r="14" fill="transparent" />
              <circle cx={pb.x} cy={pb.y} r="7" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
              <text
                x={pb.x}
                y={pb.y - 12}
                textAnchor="middle"
                className="font-mono-tabular text-[11px] font-semibold fill-ink"
              >
                B
              </text>
            </g>
          </svg>
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="rounded-lg border border-line bg-subtle/60 px-3 py-2 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs text-ink-secondary">
              <span className="h-2.5 w-2.5 rounded-full bg-data-a" />
              Euclidiana (L2)
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-data-a">
              {euclidean.toFixed(2)}
            </span>
          </div>
          <div className="rounded-lg border border-line bg-subtle/60 px-3 py-2 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs text-ink-secondary">
              <span className="h-2.5 w-2.5 rounded-full bg-data-b" />
              Manhattan (L1)
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-data-b">
              {manhattan.toFixed(2)}
            </span>
          </div>
          <div className="rounded-lg border border-line bg-subtle/60 px-3 py-2 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs text-ink-secondary">
              <span className="h-2.5 w-2.5 rounded-full bg-data-ok" />
              Similitud Coseno
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-data-ok">
              {cosine.toFixed(3)}
            </span>
          </div>
          <p className="text-[11px] text-ink-muted pt-0.5">
            Arrastra los puntos A ({a.x.toFixed(1)}, {a.y.toFixed(1)}) y B ({b.x.toFixed(1)}, {b.y.toFixed(1)}).
          </p>
        </div>
      </div>
    </div>
  );
}
