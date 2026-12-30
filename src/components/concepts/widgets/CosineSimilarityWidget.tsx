"use client";

import { useState } from "react";

const W = 280;
const H = 175;
const OX = 140;
const OY = 145;
const BASE_LEN = 96;
const ANGLE_A_DEG = 25;

function polar(angleDeg: number, length: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: OX + Math.cos(rad) * length,
    y: OY - Math.sin(rad) * length,
  };
}

function buildArcPath(a1Deg: number, a2Deg: number, r: number) {
  const startDeg = Math.min(a1Deg, a2Deg);
  const endDeg = Math.max(a1Deg, a2Deg);
  const start = polar(startDeg, r);
  const end = polar(endDeg, r);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  // SVG Y is inverted, so going counter-clockwise in math space uses sweep=0
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

export function CosineSimilarityWidget() {
  const [angleB, setAngleB] = useState(60);
  const [lenB, setLenB] = useState(1.0);

  const thetaDeg = Math.abs(angleB - ANGLE_A_DEG);
  const cosVal = Math.cos((thetaDeg * Math.PI) / 180);

  const tipA = polar(ANGLE_A_DEG, BASE_LEN);
  const tipB = polar(angleB, BASE_LEN * lenB * 0.78);
  const midTheta = (ANGLE_A_DEG + angleB) / 2;
  const labelPos = polar(midTheta, 46);

  const cosColor =
    cosVal > 0.15
      ? "text-data-ok"
      : cosVal < -0.15
        ? "text-data-err"
        : "text-ink-muted";

  const cosBadge =
    cosVal > 0.15
      ? "border-data-ok/30 bg-data-ok/10"
      : cosVal < -0.15
        ? "border-data-err/30 bg-data-err/10"
        : "border-line bg-subtle/60";

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Comparación de dirección y ángulo entre dos vectores para calcular la similitud coseno"
        >
          <defs>
            <marker
              id="cos-arrow-a"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2563EB" />
            </marker>
            <marker
              id="cos-arrow-b"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#D97706" />
            </marker>
          </defs>

          {/* Reference semicircle (0° to 180°) */}
          <path
            d={`M ${OX - BASE_LEN} ${OY} A ${BASE_LEN} ${BASE_LEN} 0 0 1 ${OX + BASE_LEN} ${OY}`}
            fill="none"
            stroke="#E2E6EC"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Horizontal axis */}
          <line
            x1={24}
            y1={OY}
            x2={W - 24}
            y2={OY}
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />
          <line
            x1={OX}
            y1={OY}
            x2={OX}
            y2={28}
            stroke="#E2E6EC"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Degree markers */}
          <text x={OX + BASE_LEN + 6} y={OY + 4} className="font-mono-tabular text-[9px] fill-ink-muted">
            0°
          </text>
          <text x={OX} y={22} textAnchor="middle" className="font-mono-tabular text-[9px] fill-ink-muted">
            90°
          </text>
          <text x={OX - BASE_LEN - 6} y={OY + 4} textAnchor="end" className="font-mono-tabular text-[9px] fill-ink-muted">
            180°
          </text>

          {/* Angle arc */}
          {thetaDeg > 1 && (
            <path
              d={buildArcPath(ANGLE_A_DEG, angleB, 32)}
              fill="none"
              stroke="#059669"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
          <text
            x={labelPos.x}
            y={labelPos.y + 3}
            textAnchor="middle"
            className="font-mono-tabular text-[10px] font-semibold fill-[#059669]"
          >
            θ={thetaDeg}°
          </text>

          {/* Vector A (fixed) */}
          <line
            x1={OX}
            y1={OY}
            x2={tipA.x}
            y2={tipA.y}
            stroke="#2563EB"
            strokeWidth="2.4"
            markerEnd="url(#cos-arrow-a)"
          />
          <text
            x={tipA.x + 8}
            y={tipA.y - 4}
            className="font-mono-tabular text-[11px] font-semibold fill-[#2563EB]"
          >
            a
          </text>

          {/* Vector B (controlled) */}
          <line
            x1={OX}
            y1={OY}
            x2={tipB.x}
            y2={tipB.y}
            stroke="#D97706"
            strokeWidth="2.4"
            markerEnd="url(#cos-arrow-b)"
          />
          <text
            x={tipB.x + (angleB > 90 ? -12 : 8)}
            y={tipB.y - 6}
            className="font-mono-tabular text-[11px] font-semibold fill-[#D97706]"
          >
            b
          </text>

          {/* Origin dot */}
          <circle cx={OX} cy={OY} r="3.5" fill="#111827" />
        </svg>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-ink-secondary">Ángulo de b</span>
            <span className="font-mono-tabular font-semibold text-data-b">{angleB}°</span>
          </span>
          <input
            type="range"
            min={0}
            max={180}
            step={1}
            value={angleB}
            onChange={(e) => setAngleB(Number(e.target.value))}
            className="lab-slider"
            style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
          />
        </label>

        <label className="block space-y-1">
          <span className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-ink-secondary">Longitud ‖b‖</span>
            <span className="font-mono-tabular font-semibold text-ink">{lenB.toFixed(1)}×</span>
          </span>
          <input
            type="range"
            min={0.4}
            max={1.4}
            step={0.1}
            value={lenB}
            onChange={(e) => setLenB(Number(e.target.value))}
            className="lab-slider"
            style={{ "--slider-accent": "#4B5563" } as React.CSSProperties}
          />
        </label>
      </div>

      {/* Readouts */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-line bg-subtle/60 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Ángulo θ</span>
          <span className="font-mono-tabular font-semibold text-ink">{thetaDeg}°</span>
        </div>
        <div className={`rounded-lg border px-3 py-1.5 flex items-center justify-between ${cosBadge}`}>
          <span className="text-ink-secondary">cos(θ)</span>
          <span className={`font-mono-tabular font-semibold ${cosColor}`}>
            {cosVal >= 0 ? "+" : ""}
            {cosVal.toFixed(3)}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        Cambiar la longitud ‖b‖ no altera cos(θ): solo importa la dirección.
      </p>
    </div>
  );
}
