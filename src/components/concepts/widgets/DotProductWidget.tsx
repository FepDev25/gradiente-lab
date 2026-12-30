"use client";

import { useState } from "react";

const W = 280;
const H = 176;
const OX = 140;
const OY = 138;
const BASE_LEN = 88;
const ANGLE_A_DEG = 20;

function polar(angleDeg: number, length: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: OX + Math.cos(rad) * length,
    y: OY - Math.sin(rad) * length,
  };
}

export function DotProductWidget() {
  const [angleB, setAngleB] = useState(55);
  const [lenB, setLenB] = useState(1.0);

  const thetaDeg = Math.abs(angleB - ANGLE_A_DEG);
  const thetaRad = (thetaDeg * Math.PI) / 180;
  const dot = lenB * Math.cos(thetaRad);

  const tipA = polar(ANGLE_A_DEG, BASE_LEN);
  const tipB = polar(angleB, BASE_LEN * lenB * 0.85);
  const projSigned = BASE_LEN * lenB * 0.85 * Math.cos(thetaRad);
  const projTip = polar(ANGLE_A_DEG, projSigned);

  const lineStart = polar(ANGLE_A_DEG, -92);
  const lineEnd = polar(ANGLE_A_DEG, 118);

  const isPositive = dot > 0.05;
  const isNegative = dot < -0.05;
  const projColor = isPositive ? "#059669" : isNegative ? "#DC2626" : "#6B7280";
  const badgeClass = isPositive
    ? "border-data-ok/30 bg-data-ok/10"
    : isNegative
      ? "border-data-err/30 bg-data-err/10"
      : "border-line bg-subtle/60";
  const textClass = isPositive
    ? "text-data-ok"
    : isNegative
      ? "text-data-err"
      : "text-ink-muted";
  const relation = isPositive
    ? "Misma dirección"
    : isNegative
      ? "Opuesta"
      : "Perpendicular";

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Proyección ortogonal del vector b sobre el vector a para visualizar el producto punto"
        >
          <defs>
            <marker
              id="dot-arrow-a"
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
              id="dot-arrow-b"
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

          {/* Guide axis along vector a */}
          <line
            x1={lineStart.x}
            y1={lineStart.y}
            x2={lineEnd.x}
            y2={lineEnd.y}
            stroke="#E2E6EC"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Perpendicular drop from b to line of a */}
          <line
            x1={tipB.x}
            y1={tipB.y}
            x2={projTip.x}
            y2={projTip.y}
            stroke="#6B7280"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />

          {/* Highlighted projection segment */}
          <line
            x1={OX}
            y1={OY}
            x2={projTip.x}
            y2={projTip.y}
            stroke={projColor}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.35"
          />
          <circle cx={projTip.x} cy={projTip.y} r="3" fill={projColor} />

          {/* Vector a (fixed unit length) */}
          <line
            x1={OX}
            y1={OY}
            x2={tipA.x}
            y2={tipA.y}
            stroke="#2563EB"
            strokeWidth="2.4"
            markerEnd="url(#dot-arrow-a)"
          />
          <text
            x={tipA.x + 8}
            y={tipA.y - 4}
            className="font-mono-tabular text-[11px] font-semibold fill-[#2563EB]"
          >
            a
          </text>

          {/* Vector b (controlled) */}
          <line
            x1={OX}
            y1={OY}
            x2={tipB.x}
            y2={tipB.y}
            stroke="#D97706"
            strokeWidth="2.4"
            markerEnd="url(#dot-arrow-b)"
          />
          <text
            x={tipB.x + (angleB > 90 ? -12 : 8)}
            y={tipB.y - 5}
            className="font-mono-tabular text-[11px] font-semibold fill-[#D97706]"
          >
            b
          </text>

          {/* Origin dot */}
          <circle cx={OX} cy={OY} r="3.5" fill="#111827" />
        </svg>
      </div>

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
            style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className={`rounded-lg border px-3 py-1.5 flex items-center justify-between ${badgeClass}`}>
          <span className="text-ink-secondary">a · b</span>
          <span className={`font-mono-tabular font-semibold ${textClass}`}>
            {dot >= 0 ? "+" : ""}
            {dot.toFixed(2)}
          </span>
        </div>
        <div className="rounded-lg border border-line bg-subtle/60 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Relación</span>
          <span className={`font-medium ${textClass}`}>{relation}</span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        A diferencia del coseno, alargar ‖b‖ sí multiplica el producto punto (‖a‖ = 1).
      </p>
    </div>
  );
}
