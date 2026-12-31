"use client";

import { useEffect, useRef, useState } from "react";
import type { OctopusPose, OctopusProp } from "@/lib/mascot";

interface OctopusMascotProps {
  pose?: OctopusPose;
  prop?: OctopusProp;
  followCursor?: boolean;
  className?: string;
  ariaLabel?: string;
}

interface Pt {
  x: number;
  y: number;
}

const STROKE_WIDTH = 2.3;

function fmt(n: number) {
  return n.toFixed(2);
}

function cubicPoint(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

function cubicTangent(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const mt = 1 - t;
  return {
    x:
      3 * mt * mt * (p1.x - p0.x) +
      6 * mt * t * (p2.x - p1.x) +
      3 * t * t * (p3.x - p2.x),
    y:
      3 * mt * mt * (p1.y - p0.y) +
      6 * mt * t * (p2.y - p1.y) +
      3 * t * t * (p3.y - p2.y),
  };
}

interface TentacleSpec {
  p0: Pt;
  p1: Pt;
  p2: Pt;
  p3: Pt;
  r0?: number;
  r1?: number;
  cupSide?: "left" | "right";
  cupTs?: number[];
  dots?: { t: number; offset?: number; r: number; fill: string }[];
  taperPower?: number;
}

function sampleTentacle(spec: TentacleSpec, steps = 28) {
  const { p0, p1, p2, p3, r0 = 7.0, r1 = 2.85, taperPower = 0.88 } = spec;
  const center: Pt[] = [];
  const left: Pt[] = [];
  const right: Pt[] = [];
  const normals: Pt[] = [];
  const tangents: Pt[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const c = cubicPoint(p0, p1, p2, p3, t);
    const tg = cubicTangent(p0, p1, p2, p3, t);
    const len = Math.hypot(tg.x, tg.y) || 1;
    const tx = tg.x / len;
    const ty = tg.y / len;
    const nx = ty;
    const ny = -tx;
    const rootFlare = Math.pow(1 - t, 3.0) * 1.1;
    const hw = r1 + (r0 - r1) * Math.pow(1 - t, taperPower) + rootFlare;

    center.push(c);
    tangents.push({ x: tx, y: ty });
    normals.push({ x: nx, y: ny });
    left.push({ x: c.x + nx * hw, y: c.y + ny * hw });
    right.push({ x: c.x - nx * hw, y: c.y - ny * hw });
  }

  const tipCenter = center[steps];
  const tipTx = tangents[steps].x;
  const tipTy = tangents[steps].y;
  const tipNx = normals[steps].x;
  const tipNy = normals[steps].y;
  const tipPts: Pt[] = [];
  for (let k = 1; k < 7; k++) {
    const ang = (Math.PI * k) / 7;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    tipPts.push({
      x: tipCenter.x + (tipNx * cosA + tipTx * sinA) * r1,
      y: tipCenter.y + (tipNy * cosA + tipTy * sinA) * r1,
    });
  }

  const strokePts = [...left, ...tipPts, ...right.slice().reverse()];
  const strokeD = strokePts
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${fmt(p.x)} ${fmt(p.y)}`)
    .join(" ");

  return {
    strokeD,
    fillD: `${strokeD} Z`,
    left,
    right,
    center,
    tangents,
    normals,
  };
}

function TentacleShape({
  spec,
  mode = "both",
  startTrimLeft = 0,
  startTrimRight = 0,
}: {
  spec: TentacleSpec;
  mode?: "fill" | "detail" | "both";
  startTrimLeft?: number;
  startTrimRight?: number;
}) {
  const {
    p0,
    p1,
    p2,
    p3,
    cupSide = "right",
    cupTs = [0.3, 0.54, 0.78],
    dots = [],
  } = spec;
  const r0 = spec.r0 ?? 7.0;
  const r1 = spec.r1 ?? 2.85;
  const taperPower = spec.taperPower ?? 0.88;
  const { fillD, left, right, center, tangents, normals } = sampleTentacle(spec);

  const trimmedLeft = left.slice(startTrimLeft);
  const trimmedRight = right.slice(startTrimRight);

  const steps = center.length - 1;
  const tipCenter = center[steps];
  const tipTx = tangents[steps].x;
  const tipTy = tangents[steps].y;
  const tipNx = normals[steps].x;
  const tipNy = normals[steps].y;
  const tipPts: Pt[] = [];
  for (let k = 1; k < 7; k++) {
    const ang = (Math.PI * k) / 7;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    tipPts.push({
      x: tipCenter.x + (tipNx * cosA + tipTx * sinA) * r1,
      y: tipCenter.y + (tipNy * cosA + tipTy * sinA) * r1,
    });
  }

  const trimmedStrokeD = [...trimmedLeft, ...tipPts, ...trimmedRight.slice().reverse()]
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${fmt(p.x)} ${fmt(p.y)}`)
    .join(" ");

  const cups = cupTs.map((t) => {
    const c = cubicPoint(p0, p1, p2, p3, t);
    const tg = cubicTangent(p0, p1, p2, p3, t);
    const len = Math.hypot(tg.x, tg.y) || 1;
    const tx = tg.x / len;
    const ty = tg.y / len;
    const nx = ty;
    const ny = -tx;
    const sign = cupSide === "left" ? 1 : -1;
    const rootFlare = Math.pow(1 - t, 3.0) * 1.1;
    const hw = r1 + (r0 - r1) * Math.pow(1 - t, taperPower) + rootFlare;
    const cx = c.x + nx * sign * (hw - 0.1);
    const cy = c.y + ny * sign * (hw - 0.1);
    const angle = (Math.atan2(ty, tx) * 180) / Math.PI;
    const rx = 2.6 + (1 - t) * 0.55;
    const ry = 1.4 + (1 - t) * 0.25;
    return { t, cx, cy, rx, ry, angle };
  });

  const dotItems = dots.map((d) => {
    const c = cubicPoint(p0, p1, p2, p3, d.t);
    const tg = cubicTangent(p0, p1, p2, p3, d.t);
    const len = Math.hypot(tg.x, tg.y) || 1;
    const nx = tg.y / len;
    const ny = -tg.x / len;
    const offset = d.offset ?? 0;
    return {
      key: `${d.t}-${offset}-${d.r}`,
      cx: c.x + nx * offset,
      cy: c.y + ny * offset,
      r: d.r,
      fill: d.fill,
    };
  });

  return (
    <g>
      {(mode === "fill" || mode === "both") && (
        <path d={fillD} fill="var(--bg-surface)" stroke="none" />
      )}
      {(mode === "detail" || mode === "both") && (
        <>
          <path
            d={trimmedStrokeD}
            fill="none"
            stroke="var(--ink-primary)"
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {cups.map((cup) => (
            <ellipse
              key={cup.t}
              cx={fmt(cup.cx)}
              cy={fmt(cup.cy)}
              rx={fmt(cup.rx)}
              ry={fmt(cup.ry)}
              transform={`rotate(${fmt(cup.angle)} ${fmt(cup.cx)} ${fmt(cup.cy)})`}
              fill="var(--bg-surface)"
              stroke="var(--ink-primary)"
              strokeWidth="1.45"
            />
          ))}
          {dotItems.map((d) => (
            <circle
              key={d.key}
              cx={fmt(d.cx)}
              cy={fmt(d.cy)}
              r={fmt(d.r)}
              fill={d.fill}
            />
          ))}
        </>
      )}
    </g>
  );
}

function Sparkle({
  x,
  y,
  size = 4.6,
  color = "var(--ink-primary)",
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  const inner = size * 0.34;
  return (
    <g
      stroke={color}
      strokeWidth="1.45"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1={x} y1={y - size} x2={x} y2={y - inner} />
      <line x1={x} y1={y + inner} x2={x} y2={y + size} />
      <line x1={x - size} y1={y} x2={x - inner} y2={y} />
      <line x1={x + inner} y1={y} x2={x + size} y2={y} />
    </g>
  );
}

function Eye({
  cx,
  cy,
  rx = 3.2,
  ry = 4.3,
  dx = 0,
  dy = 0,
}: {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  dx?: number;
  dy?: number;
}) {
  return (
    <g
      style={{
        transform:
          dx || dy ? `translate(${fmt(dx)}px, ${fmt(dy)}px)` : undefined,
      }}
      className="motion-safe:transition-transform motion-safe:duration-100 motion-safe:ease-out"
    >
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="var(--ink-primary)" />
      <circle cx={cx - 0.9} cy={cy - 1.5} r="1.1" fill="var(--bg-surface)" />
    </g>
  );
}

const HEAD_TORSO_FILL =
  "M58.5 72 C55.5 64 56.5 52 60 43 C66 30 77 25 90 25 C103 25 114 30 120 43 C123.5 52 124.5 64 121.5 72 C119 79 116 84 116 91 C116 97.5 107 100.5 90 100.5 C73 100.5 64 97.5 64 91 C64 84 61 79 58.5 72 Z";

const HEAD_OPEN_STROKE =
  "M59.9 75 C57.9 69.8 56.5 63.6 57 57 C57.8 39 71.5 25.5 90 25.5 C108.5 25.5 122.2 39 123 57 C123.5 63.6 122.1 69.8 120.1 75";

function GlassesAndFace({
  perspective = "front",
  mood = "smile",
  gaze,
}: {
  perspective?: "front" | "threeQuarter";
  mood?: "smile" | "thinking" | "happy" | "search";
  gaze: Pt;
}) {
  if (perspective === "front") {
    return (
      <g>
        <path
          d="M57.6 59.8 L65.8 61.2 M122.4 59.8 L114.2 61.2"
          stroke="var(--ink-primary)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle
          cx="76.5"
          cy="61.5"
          r="10.8"
          fill="var(--bg-surface)"
          stroke="var(--ink-primary)"
          strokeWidth="2.2"
        />
        <circle
          cx="103.5"
          cy="61.5"
          r="10.8"
          fill="var(--bg-surface)"
          stroke="var(--ink-primary)"
          strokeWidth="2.2"
        />
        <path
          d="M87.3 61 C88.6 58.5 91.4 58.5 92.7 61"
          stroke="var(--ink-primary)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {mood === "happy" ? (
          <>
            <path
              d="M72.8 62.6 C74.4 59 78.6 59 80.2 62.6"
              stroke="var(--ink-primary)"
              strokeWidth="2.3"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M99.8 62.6 C101.4 59 105.6 59 107.2 62.6"
              stroke="var(--ink-primary)"
              strokeWidth="2.3"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M84 71.5 C86.5 77.2 93.5 77.2 96 71.5 Z"
              fill="var(--data-b-soft)"
              stroke="var(--ink-primary)"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            <Eye cx={77} cy={62} dx={gaze.x} dy={gaze.y} />
            <Eye cx={103} cy={62} dx={gaze.x} dy={gaze.y} />
            <path
              d="M85.2 72.5 C87.8 75.8 92.2 75.8 94.8 72.5"
              stroke="var(--ink-primary)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </>
        )}
      </g>
    );
  }

  const eyeShiftY = mood === "thinking" ? -2.0 : mood === "search" ? 0.6 : 0.4;
  const eyeShiftX = mood === "search" ? 1.2 : 0;

  return (
    <g>
      <path
        d="M57.8 59.8 C62.5 59.5 67.2 60.2 71.5 61"
        stroke="var(--ink-primary)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M118.2 59.2 L122.4 58.4"
        stroke="var(--ink-primary)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle
        cx="82.2"
        cy="61.5"
        r="10.8"
        fill="var(--bg-surface)"
        stroke="var(--ink-primary)"
        strokeWidth="2.2"
      />
      <ellipse
        cx="108.4"
        cy="60.4"
        rx="9.8"
        ry="10.8"
        fill="var(--bg-surface)"
        stroke="var(--ink-primary)"
        strokeWidth="2.2"
      />
      <path
        d="M93 60.6 C94.6 58.1 97.1 58 98.7 60.2"
        stroke="var(--ink-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Eye
        cx={84.2 + eyeShiftX}
        cy={61.6 + eyeShiftY}
        dx={gaze.x}
        dy={gaze.y}
      />
      <Eye
        cx={110.2 + eyeShiftX}
        cy={60.4 + eyeShiftY}
        rx={2.9}
        ry={4.1}
        dx={gaze.x}
        dy={gaze.y}
      />
      {mood === "thinking" && (
        <path
          d="M94.2 73 C96.8 71.8 99.6 71.8 101.8 73"
          stroke="var(--ink-primary)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
      {mood === "happy" && (
        <path
          d="M91.5 71.2 C94 76.8 100.4 76.2 102.6 70.6 Z"
          fill="var(--data-b-soft)"
          stroke="var(--ink-primary)"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      )}
      {(mood === "smile" || mood === "search") && (
        <path
          d="M92.5 72.3 C95.2 75.6 99.4 75.1 101.8 71.8"
          stroke="var(--ink-primary)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

const FRONT_TENTACLES: TentacleSpec[] = [
  {
    p0: { x: 67, y: 90 },
    p1: { x: 52, y: 93 },
    p2: { x: 40, y: 88.5 },
    p3: { x: 26, y: 99 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "left",
    cupTs: [0.3, 0.54, 0.78],
    dots: [
      { t: 0.25, offset: -1.6, r: 1.3, fill: "var(--data-b)" },
      { t: 0.42, offset: -1.2, r: 2.0, fill: "var(--data-a)" },
      { t: 0.6, offset: -0.8, r: 1.25, fill: "var(--data-b)" },
    ],
  },
  {
    p0: { x: 78.5, y: 95 },
    p1: { x: 76.5, y: 112 },
    p2: { x: 69, y: 125.5 },
    p3: { x: 50, y: 127 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "left",
    cupTs: [0.32, 0.56, 0.79],
    dots: [
      { t: 0.28, offset: -1.5, r: 1.9, fill: "var(--data-a)" },
      { t: 0.47, offset: -1.0, r: 1.25, fill: "var(--data-b)" },
    ],
  },
  {
    p0: { x: 101.5, y: 95 },
    p1: { x: 103.5, y: 112 },
    p2: { x: 111, y: 125.5 },
    p3: { x: 130, y: 127 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "right",
    cupTs: [0.32, 0.56, 0.79],
    dots: [
      { t: 0.28, offset: 1.5, r: 1.9, fill: "var(--data-a)" },
      { t: 0.47, offset: 1.0, r: 1.25, fill: "var(--data-b)" },
    ],
  },
  {
    p0: { x: 113, y: 90 },
    p1: { x: 128, y: 93 },
    p2: { x: 140, y: 88.5 },
    p3: { x: 154, y: 99 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "right",
    cupTs: [0.3, 0.54, 0.78],
    dots: [
      { t: 0.25, offset: 1.6, r: 1.3, fill: "var(--data-a)" },
      { t: 0.42, offset: 1.2, r: 2.0, fill: "var(--data-b)" },
      { t: 0.6, offset: 0.8, r: 1.25, fill: "var(--data-a)" },
    ],
  },
];

// Pose celebrar: ambos tentáculos exteriores levantados en espejo perfecto
const CELEBRATE_TENTACLES: TentacleSpec[] = [
  {
    p0: { x: 67, y: 90 },
    p1: { x: 49, y: 91 },
    p2: { x: 39, y: 76 },
    p3: { x: 33, y: 56 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "left",
    cupTs: [0.3, 0.55, 0.79],
    dots: [
      { t: 0.26, offset: -1.5, r: 1.85, fill: "var(--data-ok)" },
      { t: 0.45, offset: -1.0, r: 1.25, fill: "var(--data-b)" },
    ],
  },
  FRONT_TENTACLES[1],
  FRONT_TENTACLES[2],
  {
    p0: { x: 113, y: 90 },
    p1: { x: 131, y: 91 },
    p2: { x: 141, y: 76 },
    p3: { x: 147, y: 56 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "right",
    cupTs: [0.3, 0.55, 0.79],
    dots: [
      { t: 0.26, offset: 1.5, r: 1.85, fill: "var(--data-a)" },
      { t: 0.45, offset: 1.0, r: 1.25, fill: "var(--data-b)" },
    ],
  },
];

const SIDE_BASE_TENTACLES: TentacleSpec[] = [
  {
    p0: { x: 67, y: 90 },
    p1: { x: 52, y: 93 },
    p2: { x: 39, y: 89.5 },
    p3: { x: 25, y: 100 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "left",
    cupTs: [0.3, 0.54, 0.78],
    dots: [
      { t: 0.25, offset: -1.6, r: 1.3, fill: "var(--data-b)" },
      { t: 0.42, offset: -1.2, r: 2.0, fill: "var(--data-a)" },
      { t: 0.6, offset: -0.8, r: 1.25, fill: "var(--data-b)" },
    ],
  },
  {
    p0: { x: 78.5, y: 95 },
    p1: { x: 75.5, y: 112 },
    p2: { x: 68, y: 125.5 },
    p3: { x: 49, y: 127 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "left",
    cupTs: [0.32, 0.56, 0.79],
    dots: [
      { t: 0.28, offset: -1.5, r: 1.9, fill: "var(--data-a)" },
      { t: 0.47, offset: -1.0, r: 1.25, fill: "var(--data-b)" },
    ],
  },
  {
    p0: { x: 101.5, y: 95 },
    p1: { x: 103.5, y: 112 },
    p2: { x: 112, y: 124.5 },
    p3: { x: 131, y: 125.5 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "right",
    cupTs: [0.32, 0.56, 0.79],
    dots: [
      { t: 0.28, offset: 1.5, r: 1.9, fill: "var(--data-a)" },
      { t: 0.47, offset: 1.0, r: 1.25, fill: "var(--data-b)" },
    ],
  },
];

const RIGHT_INTERACTIVE_TENTACLES: Record<
  "wave" | "pointing" | "think" | "eureka" | "search",
  TentacleSpec
> = {
  wave: {
    p0: { x: 113, y: 90 },
    p1: { x: 131, y: 91 },
    p2: { x: 141, y: 76 },
    p3: { x: 147, y: 56 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "right",
    cupTs: [0.3, 0.55, 0.79],
    dots: [
      { t: 0.26, offset: 1.5, r: 1.85, fill: "var(--data-a)" },
      { t: 0.45, offset: 1.0, r: 1.25, fill: "var(--data-b)" },
    ],
  },
  pointing: {
    p0: { x: 113, y: 90 },
    p1: { x: 131, y: 91 },
    p2: { x: 141, y: 77 },
    p3: { x: 157.5, y: 71.5 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "right",
    cupTs: [0.29, 0.54, 0.78],
    dots: [
      { t: 0.26, offset: 1.5, r: 1.85, fill: "var(--data-a)" },
      { t: 0.46, offset: 1.0, r: 1.25, fill: "var(--data-b)" },
    ],
  },
  think: {
    p0: { x: 113, y: 90 },
    p1: { x: 136, y: 95 },
    p2: { x: 148, y: 75 },
    p3: { x: 124.5, y: 72 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "right",
    cupTs: [0.27, 0.51, 0.75],
    dots: [
      { t: 0.24, offset: 1.5, r: 1.85, fill: "var(--data-b)" },
      { t: 0.43, offset: 1.1, r: 1.25, fill: "var(--data-a)" },
    ],
  },
  eureka: {
    p0: { x: 113, y: 90 },
    p1: { x: 131, y: 91 },
    p2: { x: 140, y: 74 },
    p3: { x: 144, y: 50 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "right",
    cupTs: [0.3, 0.55, 0.79],
    dots: [
      { t: 0.26, offset: 1.5, r: 1.85, fill: "var(--data-b)" },
      { t: 0.45, offset: 1.0, r: 1.25, fill: "var(--data-ok)" },
    ],
  },
  search: {
    p0: { x: 113, y: 90 },
    p1: { x: 130, y: 92 },
    p2: { x: 138, y: 80 },
    p3: { x: 147, y: 69 },
    r0: 7.0,
    r1: 2.85,
    cupSide: "right",
    cupTs: [0.28, 0.53, 0.78],
    dots: [
      { t: 0.26, offset: 1.5, r: 1.85, fill: "var(--data-a)" },
      { t: 0.46, offset: 1.0, r: 1.25, fill: "var(--data-b)" },
    ],
  },
};

function OctopusBody({
  baseTentacles,
  rightTentacle,
  perspective,
  mood = "smile",
  gaze,
  leftHoverClass = "",
  rightHoverClass = "",
  leftOrigin = "67px 90px",
  rightOrigin = "113px 90px",
}: {
  baseTentacles: TentacleSpec[];
  rightTentacle: TentacleSpec;
  perspective: "front" | "threeQuarter";
  mood?: "smile" | "thinking" | "happy" | "search";
  gaze: Pt;
  leftHoverClass?: string;
  rightHoverClass?: string;
  leftOrigin?: string;
  rightOrigin?: string;
}) {
  const s0 = sampleTentacle(baseTentacles[0]);
  const s1 = sampleTentacle(baseTentacles[1]);
  const s2 = sampleTentacle(baseTentacles[2]);
  const s3 = sampleTentacle(rightTentacle);

  const shL = s0.right[6];
  const shR = s3.left[6];

  const leftShoulderPath = `M59.9 75 Q62.8 84.5 ${fmt(shL.x)} ${fmt(shL.y)}`;
  const rightShoulderPath = `M120.1 75 Q117.2 84.5 ${fmt(shR.x)} ${fmt(shR.y)}`;

  const vLeftA = s0.left[4];
  const vLeftB = s1.right[4];
  const vRightA = s2.left[4];
  const vRightB = s3.right[4];

  const leftValleyPath = `M${fmt(vLeftA.x)} ${fmt(vLeftA.y)} C${fmt(vLeftA.x + 5)} ${fmt(vLeftA.y - 0.5)} ${fmt(vLeftB.x - 1)} ${fmt(vLeftB.y - 4.5)} ${fmt(vLeftB.x)} ${fmt(vLeftB.y)}`;
  const crotchLeft = s1.left[4];
  const crotchRight = s2.right[4];
  const crotchPath = `M${fmt(crotchLeft.x)} ${fmt(crotchLeft.y)} Q90 ${fmt(Math.min(crotchLeft.y, crotchRight.y) - 9.5)} ${fmt(crotchRight.x)} ${fmt(crotchRight.y)}`;
  const rightValleyPath = `M${fmt(vRightA.x)} ${fmt(vRightA.y)} C${fmt(vRightA.x + 1)} ${fmt(vRightA.y - 4.5)} ${fmt(vRightB.x - 5)} ${fmt(vRightB.y - 0.5)} ${fmt(vRightB.x)} ${fmt(vRightB.y)}`;

  return (
    <g>
      {/* Capa 1: Silueta continua blanca sin costuras */}
      <g>
        {baseTentacles.map((spec, idx) => (
          <TentacleShape key={`fill-${idx}`} spec={spec} mode="fill" />
        ))}
        <path d={HEAD_TORSO_FILL} fill="var(--bg-surface)" stroke="none" />
      </g>

      {/* Capa 2: Trazos de tentáculos interiores */}
      <TentacleShape
        spec={baseTentacles[1]}
        mode="detail"
        startTrimLeft={4}
        startTrimRight={4}
      />
      <TentacleShape
        spec={baseTentacles[2]}
        mode="detail"
        startTrimLeft={4}
        startTrimRight={4}
      />

      {/* Tentáculo izquierdo exterior (animable en celebrar) */}
      <g style={{ transformOrigin: leftOrigin }} className={leftHoverClass}>
        <TentacleShape spec={baseTentacles[0]} mode="fill" />
        <TentacleShape
          spec={baseTentacles[0]}
          mode="detail"
          startTrimLeft={4}
          startTrimRight={6}
        />
        <circle cx="70.8" cy="89" r="6.4" fill="var(--bg-surface)" stroke="none" />
      </g>

      {/* Relleno interno del torso */}
      <path
        d="M66 78 L114 78 L112 94.5 C106 96 74 96 68 94.5 Z"
        fill="var(--bg-surface)"
        stroke="none"
      />

      {/* Tentáculo derecho exterior (interactivo) */}
      <g style={{ transformOrigin: rightOrigin }} className={rightHoverClass}>
        <TentacleShape spec={rightTentacle} mode="fill" />
        <TentacleShape
          spec={rightTentacle}
          mode="detail"
          startTrimLeft={6}
          startTrimRight={4}
        />
        <circle cx="109.2" cy="89" r="6.4" fill="var(--bg-surface)" stroke="none" />
      </g>

      {/* Contorno abierto de cabeza + empalmes suaves */}
      <g
        fill="none"
        stroke="var(--ink-primary)"
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={HEAD_OPEN_STROKE} />
        <path d={leftShoulderPath} />
        <path d={rightShoulderPath} />
        <path d={leftValleyPath} />
        <path d={crotchPath} />
        <path d={rightValleyPath} />
      </g>

      <GlassesAndFace perspective={perspective} mood={mood} gaze={gaze} />
    </g>
  );
}

/**
 * Escenas literales y coloridas para cada módulo/laboratorio (x: 152..246).
 */
function PropGraphic({ prop }: { prop: OctopusProp }) {
  switch (prop) {
    case "hill":
      return (
        <g aria-hidden="true">
          {/* Colina suave verde con curva de descenso */}
          <path
            d="M152 118 C164 118 168 58 188 54 C208 50 214 96 226 106 C234 112 242 110 248 94 L248 122 L152 122 Z"
            fill="var(--data-ok-soft)"
          />
          <path
            d="M152 118 C164 118 168 58 188 54 C208 50 214 96 226 106 C234 112 242 110 248 94"
            fill="none"
            stroke="var(--data-ok)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Banderita mínima en el valle */}
          <line
            x1="230"
            y1="109"
            x2="230"
            y2="86"
            stroke="var(--ink-primary)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M230 86 L244 91 L230 96 Z"
            fill="var(--data-b-soft)"
            stroke="var(--data-b)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Bolita azul rodando hacia el mínimo en hover */}
          <g className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-5 motion-safe:group-hover:translate-y-7">
            <circle
              cx="196"
              cy="49"
              r="8.5"
              fill="var(--data-a)"
              stroke="var(--ink-primary)"
              strokeWidth="2"
            />
            <circle cx="193.5" cy="46.2" r="2.2" fill="var(--data-a-soft)" />
          </g>
          <Sparkle x={170} y={40} size={4.2} color="var(--data-b)" />
        </g>
      );

    case "pencil":
      return (
        <g aria-hidden="true">
          {/* Puntos de dispersión */}
          <circle
            cx="162"
            cy="104"
            r="4.2"
            fill="var(--data-a-soft)"
            stroke="var(--data-a)"
            strokeWidth="1.8"
          />
          <circle
            cx="182"
            cy="88"
            r="4.2"
            fill="var(--data-ok-soft)"
            stroke="var(--data-ok)"
            strokeWidth="1.8"
          />
          <circle
            cx="202"
            cy="79"
            r="4.2"
            fill="var(--data-a-soft)"
            stroke="var(--data-a)"
            strokeWidth="1.8"
          />
          <circle
            cx="222"
            cy="64"
            r="4.2"
            fill="var(--data-ok-soft)"
            stroke="var(--data-ok)"
            strokeWidth="1.8"
          />
          <circle
            cx="240"
            cy="56"
            r="4.2"
            fill="var(--data-a-soft)"
            stroke="var(--data-a)"
            strokeWidth="1.8"
          />
          {/* Curva suave de regresión */}
          <path
            d="M154 110 C172 95 190 92 206 78 C220 66 232 62 246 53"
            fill="none"
            stroke="var(--data-a)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Lápiz ámbar trazando la curva */}
          <g
            style={{ transformOrigin: "208px 75px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-2 motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:rotate-[-6deg]"
          >
            <g transform="translate(212 64) rotate(-38)">
              <rect
                x="0"
                y="-6"
                width="34"
                height="12"
                rx="2"
                fill="var(--data-b-soft)"
                stroke="var(--ink-primary)"
                strokeWidth="1.9"
              />
              <rect
                x="28"
                y="-6"
                width="7"
                height="12"
                rx="1.5"
                fill="var(--data-err-soft)"
                stroke="var(--ink-primary)"
                strokeWidth="1.9"
              />
              <path
                d="M0 -6 L-12 0 L0 6 Z"
                fill="var(--bg-surface)"
                stroke="var(--ink-primary)"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path d="M-8 -2 L-12 0 L-8 2 Z" fill="var(--ink-primary)" />
            </g>
          </g>
          <Sparkle x={170} y={50} size={4.2} color="var(--data-b)" />
        </g>
      );

    case "tree":
      return (
        <g
          aria-hidden="true"
          style={{ transformOrigin: "202px 120px" }}
          className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[2.5deg]"
        >
          {/* Pequeña sombra de césped */}
          <ellipse cx="202" cy="121" rx="28" ry="4.5" fill="var(--data-ok-soft)" />
          {/* Tronco y ramas limpias */}
          <path
            d="M196 120 L197 84 Q197 74 191 69 M208 120 L207 84 Q207 75 213 70"
            fill="none"
            stroke="var(--ink-primary)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M196 120 C197 104 197 92 197 81 L207 81 C207 92 207 104 208 120 Z"
            fill="var(--data-b-soft)"
          />
          <path
            d="M196 120 C197 105 197 93 197 82 M208 120 C207 105 207 93 207 82"
            stroke="var(--ink-primary)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Copa mullida esmeralda */}
          <path
            d="M178 86 C163 86 158 70 169 61 C166 47 180 35 193 41 C199 28 219 29 224 44 C237 44 244 59 235 70 C244 79 237 91 224 89 C216 94 189 94 178 86 Z"
            fill="var(--data-ok-soft)"
            stroke="var(--data-ok)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Ramita interior con pequeños frutos/nodos de decisión */}
          <path
            d="M202 82 L202 64 M202 64 L188 55 M202 64 L216 55"
            stroke="var(--data-ok)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle
            cx="184"
            cy="52"
            r="5.5"
            fill="var(--data-b)"
            stroke="var(--ink-primary)"
            strokeWidth="1.7"
          />
          <circle
            cx="219"
            cy="53"
            r="5.2"
            fill="var(--data-a)"
            stroke="var(--ink-primary)"
            strokeWidth="1.7"
          />
          <circle
            cx="202"
            cy="42"
            r="4.5"
            fill="var(--data-b-soft)"
            stroke="var(--data-b)"
            strokeWidth="1.7"
          />
          <circle
            cx="178"
            cy="72"
            r="4"
            fill="var(--data-a-soft)"
            stroke="var(--data-a)"
            strokeWidth="1.6"
          />
          <circle
            cx="224"
            cy="74"
            r="4.2"
            fill="var(--data-b)"
            stroke="var(--ink-primary)"
            strokeWidth="1.6"
          />
          {/* Hojita cayendo suave */}
          <ellipse
            cx="244"
            cy="95"
            rx="4.2"
            ry="2.2"
            transform="rotate(-28 244 95)"
            fill="var(--data-ok)"
          />
          <Sparkle x={166} y={34} size={4.2} color="var(--data-ok)" />
        </g>
      );

    case "classifier":
      return (
        <g aria-hidden="true">
          {/* Zonas suaves separadas por la frontera */}
          <rect
            x="156"
            y="46"
            width="42"
            height="72"
            rx="10"
            fill="var(--data-a-soft)"
            fillOpacity="0.65"
          />
          <rect
            x="206"
            y="46"
            width="42"
            height="72"
            rx="10"
            fill="var(--data-b-soft)"
            fillOpacity="0.7"
          />
          {/* Frontera de decisión con banderín */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1">
            <line
              x1="202"
              y1="120"
              x2="202"
              y2="30"
              stroke="var(--ink-primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M202 30 L226 38 L202 46 Z"
              fill="var(--data-a)"
              stroke="var(--ink-primary)"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
          </g>
          {/* Clase A (azul) */}
          <circle
            cx="170"
            cy="64"
            r="6.2"
            fill="var(--data-a)"
            stroke="var(--ink-primary)"
            strokeWidth="1.8"
          />
          <circle
            cx="186"
            cy="84"
            r="5.6"
            fill="var(--data-a)"
            stroke="var(--ink-primary)"
            strokeWidth="1.8"
          />
          <circle
            cx="171"
            cy="102"
            r="5.8"
            fill="var(--data-a)"
            stroke="var(--ink-primary)"
            strokeWidth="1.8"
          />
          {/* Clase B (ámbar) */}
          <circle
            cx="222"
            cy="62"
            r="6"
            fill="var(--data-b)"
            stroke="var(--ink-primary)"
            strokeWidth="1.8"
          />
          <circle
            cx="236"
            cy="86"
            r="5.6"
            fill="var(--data-b)"
            stroke="var(--ink-primary)"
            strokeWidth="1.8"
          />
          <circle
            cx="220"
            cy="102"
            r="5.8"
            fill="var(--data-b)"
            stroke="var(--ink-primary)"
            strokeWidth="1.8"
          />
          <Sparkle x={169} y={36} size={4.2} color="var(--data-a)" />
        </g>
      );

    case "forest":
      return (
        <g aria-hidden="true" transform="translate(5, 0)">
          <ellipse cx="202" cy="120" rx="40" ry="5" fill="var(--data-ok-soft)" />
          {/* Arbolito izquierdo (ámbar suave) */}
          <g
            style={{ transformOrigin: "174px 118px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[-3deg]"
          >
            <line
              x1="174"
              y1="118"
              x2="174"
              y2="84"
              stroke="var(--ink-primary)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle
              cx="174"
              cy="75"
              r="14.5"
              fill="var(--data-b-soft)"
              stroke="var(--data-b)"
              strokeWidth="2.1"
            />
            <circle cx="169.5" cy="71" r="2.5" fill="var(--data-b)" />
            <circle cx="178.5" cy="79" r="2.1" fill="var(--data-b)" />
          </g>
          {/* Arbolito derecho (azul suave) */}
          <g
            style={{ transformOrigin: "230px 118px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[3deg]"
          >
            <line
              x1="230"
              y1="118"
              x2="230"
              y2="82"
              stroke="var(--ink-primary)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle
              cx="230"
              cy="72"
              r="14"
              fill="var(--data-a-soft)"
              stroke="var(--data-a)"
              strokeWidth="2.1"
            />
            <circle cx="226" cy="68" r="2.3" fill="var(--data-a)" />
            <circle cx="234.5" cy="76" r="2.1" fill="var(--data-a)" />
          </g>
          {/* Árbol central protagonista (esmeralda) */}
          <g
            style={{ transformOrigin: "202px 120px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1"
          >
            <line
              x1="202"
              y1="120"
              x2="202"
              y2="68"
              stroke="var(--ink-primary)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M202 82 L195 75 M202 78 L209 71"
              stroke="var(--ink-primary)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M182 72 C173 68 175 51 187 49 C190 34 214 34 217 49 C229 51 231 68 222 72 C216 78 188 78 182 72 Z"
              fill="var(--data-ok-soft)"
              stroke="var(--data-ok)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="194" cy="56" r="3" fill="var(--data-ok)" />
            <circle cx="211" cy="52" r="2.8" fill="var(--data-b)" />
            <circle cx="204" cy="65" r="2.6" fill="var(--data-a)" />
          </g>
          <Sparkle x={166} y={38} size={4.2} color="var(--data-ok)" />
          <Sparkle x={238} y={38} size={3.8} color="var(--data-b)" />
        </g>
      );

    case "magnifier":
      return (
        <g aria-hidden="true">
          {/* Tres constelaciones / clústeres de puntos */}
          <circle cx="170" cy="54" r="14" fill="var(--data-a-soft)" fillOpacity="0.65" />
          <circle cx="166" cy="50" r="3.4" fill="var(--data-a)" />
          <circle cx="175" cy="57" r="3.2" fill="var(--data-a)" />
          <circle cx="166" cy="60" r="2.6" fill="var(--data-a)" />

          <circle cx="222" cy="54" r="15" fill="var(--data-b-soft)" fillOpacity="0.75" />
          <circle cx="217" cy="49" r="3.4" fill="var(--data-b)" />
          <circle cx="228" cy="52" r="3.1" fill="var(--data-b)" />
          <circle cx="221" cy="61" r="3" fill="var(--data-b)" />

          <circle cx="194" cy="100" r="14" fill="var(--data-ok-soft)" fillOpacity="0.75" />
          <circle cx="189" cy="96" r="3.4" fill="var(--data-ok)" />
          <circle cx="200" cy="99" r="3.1" fill="var(--data-ok)" />
          <circle cx="192" cy="106" r="2.8" fill="var(--data-ok)" />

          {/* Lupa con cristal celeste que se acerca en hover */}
          <g
            style={{ transformOrigin: "204px 72px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-x-1 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-[-6deg]"
          >
            <line
              x1="217"
              y1="85"
              x2="238"
              y2="108"
              stroke="var(--ink-primary)"
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <line
              x1="217"
              y1="85"
              x2="238"
              y2="108"
              stroke="var(--data-b)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx="202"
              cy="70"
              r="18"
              fill="var(--data-a-soft)"
              fillOpacity="0.45"
              stroke="var(--ink-primary)"
              strokeWidth="2.4"
            />
            <path
              d="M192 64 C194.5 59 200 57 205 58"
              stroke="var(--bg-surface)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
          <Sparkle x={242} y={40} size={4.1} color="var(--data-a)" />
        </g>
      );

    case "neurons":
      return (
        <g aria-hidden="true">
          {/* Sinapsis conectando las bombillas/nodos */}
          <g stroke="var(--ink-primary)" strokeWidth="1.9" strokeLinecap="round">
            <line x1="168" y1="54" x2="200" y2="72" />
            <line x1="168" y1="98" x2="200" y2="72" />
            <line x1="200" y1="72" x2="230" y2="48" />
            <line x1="200" y1="72" x2="230" y2="96" />
          </g>
          {/* Entrada azul y verde */}
          <circle
            cx="168"
            cy="54"
            r="9"
            fill="var(--data-a-soft)"
            stroke="var(--data-a)"
            strokeWidth="2.1"
          />
          <circle cx="168" cy="54" r="3" fill="var(--data-a)" />
          <circle
            cx="168"
            cy="98"
            r="9"
            fill="var(--data-ok-soft)"
            stroke="var(--data-ok)"
            strokeWidth="2.1"
          />
          <circle cx="168" cy="98" r="3" fill="var(--data-ok)" />

          {/* Nodo central tipo bombilla iluminada */}
          <g
            style={{ transformOrigin: "200px 72px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-105"
          >
            <circle
              cx="200"
              cy="72"
              r="14"
              fill="var(--data-b-soft)"
              stroke="var(--data-b)"
              strokeWidth="2.2"
            />
            <path
              d="M195 75 C195 70 198 67 200 67 C202 67 205 70 205 75 M197 78 L203 78"
              fill="none"
              stroke="var(--ink-primary)"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </g>

          {/* Salidas carmesí y azul */}
          <circle
            cx="230"
            cy="48"
            r="10"
            fill="var(--data-err-soft)"
            stroke="var(--data-err)"
            strokeWidth="2.1"
          />
          <circle cx="230" cy="48" r="3.2" fill="var(--data-err)" />
          <circle
            cx="230"
            cy="96"
            r="10"
            fill="var(--data-a-soft)"
            stroke="var(--data-a)"
            strokeWidth="2.1"
          />
          <circle cx="230" cy="96" r="3.2" fill="var(--data-a)" />

          {/* Rayitos alrededor de la neurona central */}
          <Sparkle x={200} y={40} size={4.4} color="var(--data-b)" />
          <Sparkle x={202} y={108} size={3.8} color="var(--data-err)" />
        </g>
      );

    case "layers":
      return (
        <g aria-hidden="true">
          {/* Capa inferior (esmeralda) */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-y-2">
            <polygon
              points="202,78 242,96 202,114 162,96"
              fill="var(--data-ok-soft)"
              stroke="var(--data-ok)"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </g>
          {/* Capa media (ámbar) */}
          <polygon
            points="202,58 242,76 202,94 162,76"
            fill="var(--data-b-soft)"
            stroke="var(--data-b)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Capa superior (azul) */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-2.5">
            <polygon
              points="202,38 242,56 202,74 162,56"
              fill="var(--data-a-soft)"
              stroke="var(--data-a)"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <circle cx="202" cy="56" r="4.2" fill="var(--data-a)" />
            <circle cx="186" cy="56" r="2.2" fill="var(--ink-primary)" />
            <circle cx="218" cy="56" r="2.2" fill="var(--ink-primary)" />
          </g>
          <Sparkle x={166} y={40} size={4.2} color="var(--data-a)" />
          <Sparkle x={238} y={36} size={4} color="var(--data-b)" />
        </g>
      );

    case "trophy":
      return (
        <g aria-hidden="true">
          {/* Ola / camino temporal escalonado celeste */}
          <path
            d="M154 112 C164 112 164 98 176 98 C188 98 188 86 200 86 L246 86 L246 118 L154 118 Z"
            fill="var(--data-a-soft)"
          />
          <path
            d="M154 112 C164 112 164 98 176 98 C188 98 188 86 200 86 L246 86"
            fill="none"
            stroke="var(--data-a)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Trofeo ámbar en la meta */}
          <g
            style={{ transformOrigin: "218px 80px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:rotate-[4deg]"
          >
            {/* Asas */}
            <path
              d="M206 47 C197 47 197 60 206 60 M230 47 C239 47 239 60 230 60"
              fill="none"
              stroke="var(--ink-primary)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Copa */}
            <path
              d="M204 42 L232 42 L229 61 C228 67 224 70 218 70 C212 70 208 67 207 61 Z"
              fill="var(--data-b-soft)"
              stroke="var(--ink-primary)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Pie */}
            <path
              d="M218 70 L218 79 M209 80 L227 80"
              stroke="var(--ink-primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="218" cy="54" r="3.4" fill="var(--data-b)" />
          </g>
          <Sparkle x={196} y={38} size={4.2} color="var(--data-b)" />
          <Sparkle x={241} y={36} size={3.8} color="var(--data-ok)" />
        </g>
      );

    case "referee":
      return (
        <g aria-hidden="true">
          {/* Banderín azul y ámbar enfrentados (Modo Versus) */}
          <g
            style={{ transformOrigin: "174px 116px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[-5deg]"
          >
            <line
              x1="174"
              y1="116"
              x2="174"
              y2="46"
              stroke="var(--ink-primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M174 46 L199 57 L174 68 Z"
              fill="var(--data-a-soft)"
              stroke="var(--data-a)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="182" cy="57" r="2.5" fill="var(--data-a)" />
          </g>
          <g
            style={{ transformOrigin: "234px 116px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[5deg]"
          >
            <line
              x1="234"
              y1="116"
              x2="234"
              y2="46"
              stroke="var(--ink-primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M234 46 L209 57 L234 68 Z"
              fill="var(--data-b-soft)"
              stroke="var(--data-b)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="226" cy="57" r="2.5" fill="var(--data-b)" />
          </g>
          {/* Pequeña estrella de choque entre ambos */}
          <Sparkle x={204} y={36} size={4.8} color="var(--data-b)" />
          <circle
            cx="204"
            cy="96"
            r="3.4"
            fill="var(--data-ok-soft)"
            stroke="var(--data-ok)"
            strokeWidth="1.6"
          />
        </g>
      );

    case "none":
    default:
      return null;
  }
}

export function OctopusMascot({
  pose,
  prop = "none",
  followCursor = false,
  className = "",
  ariaLabel,
}: OctopusMascotProps) {
  const resolvedPose: OctopusPose = pose ?? (prop !== "none" ? "pointing" : "front");
  const hasProp = prop !== "none";
  const svgRef = useRef<SVGSVGElement>(null);
  const [gaze, setGaze] = useState<Pt>({ x: 0, y: 0 });

  useEffect(() => {
    if (!followCursor) return;
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    const handleMove = (event: MouseEvent) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = svgRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.44;
        const dx = event.clientX - cx;
        const dy = event.clientY - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const maxOffset = 1.6;
        const scale = Math.min(dist / 220, 1) * maxOffset;
        setGaze({
          x: (dx / dist) * scale,
          y: (dy / dist) * scale,
        });
      });
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [followCursor]);

  const effectiveGaze = followCursor ? gaze : { x: 0, y: 0 };
  const label =
    ariaLabel ??
    (hasProp
      ? "Mascota pulpito de Gradiente Lab interactuando con un concepto visual"
      : "Mascota pulpito de Gradiente Lab con gafas redondas");

  const useWideView = hasProp;

  return (
    <svg
      ref={svgRef}
      viewBox={useWideView ? "0 0 256 144" : "0 0 180 148"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label}
      className={className}
    >
      {/* Escenas con objeto temático (vista ancha) */}
      {hasProp && (
        <>
          <circle cx="32" cy="67" r="1.8" fill="var(--data-a)" />
          <circle
            cx="39"
            cy="79"
            r="2.3"
            fill="none"
            stroke="var(--data-b)"
            strokeWidth="1.5"
          />
          <Sparkle x={33} y={114} size={4.1} />

          <g transform="translate(-8, 0)">
            <OctopusBody
              baseTentacles={SIDE_BASE_TENTACLES}
              rightTentacle={
                resolvedPose === "thinking"
                  ? RIGHT_INTERACTIVE_TENTACLES.think
                  : resolvedPose === "eureka"
                    ? RIGHT_INTERACTIVE_TENTACLES.eureka
                    : RIGHT_INTERACTIVE_TENTACLES.pointing
              }
              perspective="threeQuarter"
              mood={
                resolvedPose === "thinking"
                  ? "thinking"
                  : resolvedPose === "eureka"
                    ? "happy"
                    : "smile"
              }
              gaze={effectiveGaze}
              rightOrigin="113px 90px"
              rightHoverClass="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-rotate-3"
            />
          </g>

          <PropGraphic prop={prop} />
        </>
      )}

      {/* Poses sin objeto temático */}
      {!hasProp && resolvedPose === "front" && (
        <>
          <circle cx="42" cy="68" r="1.9" fill="var(--data-a)" />
          <circle
            cx="49"
            cy="80"
            r="2.4"
            fill="none"
            stroke="var(--data-b)"
            strokeWidth="1.5"
          />
          <circle cx="138" cy="64" r="1.7" fill="var(--data-b)" />
          <circle cx="35" cy="112" r="1.5" fill="var(--data-a)" />
          <circle
            cx="134"
            cy="113"
            r="2.2"
            fill="none"
            stroke="var(--data-a)"
            strokeWidth="1.5"
          />
          <circle cx="145" cy="110" r="1.8" fill="var(--data-b)" />
          <Sparkle x={131} y={77} size={4.4} />
          <Sparkle x={46} y={114} size={4.2} />

          <OctopusBody
            baseTentacles={FRONT_TENTACLES.slice(0, 3)}
            rightTentacle={FRONT_TENTACLES[3]}
            perspective="front"
            gaze={effectiveGaze}
          />
        </>
      )}

      {!hasProp && resolvedPose === "side" && (
        <>
          <circle cx="39" cy="68" r="1.9" fill="var(--data-a)" />
          <circle
            cx="46"
            cy="80"
            r="2.4"
            fill="none"
            stroke="var(--data-b)"
            strokeWidth="1.5"
          />
          <circle cx="147" cy="41" r="1.7" fill="var(--data-b)" />
          <circle
            cx="148"
            cy="104"
            r="2.2"
            fill="none"
            stroke="var(--data-a)"
            strokeWidth="1.5"
          />
          <circle cx="155" cy="91" r="1.6" fill="var(--data-a)" />
          <Sparkle x={159} y={64} size={4.4} />
          <Sparkle x={42} y={115} size={4.2} />

          <OctopusBody
            baseTentacles={SIDE_BASE_TENTACLES}
            rightTentacle={RIGHT_INTERACTIVE_TENTACLES.wave}
            perspective="threeQuarter"
            gaze={effectiveGaze}
            rightOrigin="113px 90px"
            rightHoverClass="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-rotate-10"
          />
        </>
      )}

      {!hasProp && resolvedPose === "pointing" && (
        <>
          <circle cx="39" cy="68" r="1.9" fill="var(--data-a)" />
          <circle
            cx="46"
            cy="80"
            r="2.4"
            fill="none"
            stroke="var(--data-b)"
            strokeWidth="1.5"
          />
          <Sparkle x={160} y={56} size={4.4} color="var(--data-a)" />
          <Sparkle x={42} y={115} size={4.2} />

          <OctopusBody
            baseTentacles={SIDE_BASE_TENTACLES}
            rightTentacle={RIGHT_INTERACTIVE_TENTACLES.pointing}
            perspective="threeQuarter"
            gaze={effectiveGaze}
            rightOrigin="113px 90px"
            rightHoverClass="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-rotate-4"
          />
        </>
      )}

      {!hasProp && resolvedPose === "thinking" && (
        <>
          <circle cx="39" cy="68" r="1.9" fill="var(--data-a)" />
          <circle
            cx="46"
            cy="80"
            r="2.3"
            fill="none"
            stroke="var(--data-b)"
            strokeWidth="1.5"
          />
          <circle cx="155" cy="84" r="1.6" fill="var(--data-a)" />
          <Sparkle x={42} y={115} size={4.2} />
          <Sparkle x={156} y={54} size={4.1} />

          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1">
            <circle
              cx="138"
              cy="30"
              r="14"
              fill="var(--data-b-soft)"
              stroke="var(--data-b)"
              strokeWidth="1.8"
            />
            <path
              d="M134.2 26.2 C134.2 23.4 136.3 21.9 138.4 21.9 C140.8 21.9 142.4 23.5 142.4 25.5 C142.4 27.6 140 28.5 138.7 29.8 C138.2 30.3 138 31 138 32.1"
              stroke="var(--data-b)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle cx="138" cy="36.9" r="1.45" fill="var(--data-b)" />
            <circle
              cx="126"
              cy="47"
              r="2.5"
              fill="var(--bg-surface)"
              stroke="var(--ink-primary)"
              strokeWidth="1.5"
            />
          </g>

          <OctopusBody
            baseTentacles={SIDE_BASE_TENTACLES}
            rightTentacle={RIGHT_INTERACTIVE_TENTACLES.think}
            perspective="threeQuarter"
            mood="thinking"
            gaze={effectiveGaze}
            rightOrigin="113px 90px"
            rightHoverClass="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-rotate-5"
          />
        </>
      )}

      {!hasProp && resolvedPose === "eureka" && (
        <>
          <circle cx="39" cy="68" r="1.9" fill="var(--data-a)" />
          <circle
            cx="46"
            cy="80"
            r="2.3"
            fill="none"
            stroke="var(--data-b)"
            strokeWidth="1.5"
          />
          <Sparkle x={42} y={115} size={4.2} />
          <Sparkle x={156} y={40} size={4.8} color="var(--data-b)" />
          <Sparkle x={159} y={76} size={4.1} color="var(--data-ok)" />

          {/* Bombilla / idea "¡ajá!" en ámbar */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1.5">
            <circle
              cx="134"
              cy="28"
              r="11.5"
              fill="var(--data-b-soft)"
              stroke="var(--data-b)"
              strokeWidth="1.9"
            />
            <path
              d="M134 22 L134 29.5"
              stroke="var(--data-b)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="134" cy="34" r="1.45" fill="var(--data-b)" />
            <line
              x1="120"
              y1="20"
              x2="116"
              y2="17"
              stroke="var(--data-b)"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <line
              x1="148"
              y1="20"
              x2="152"
              y2="17"
              stroke="var(--data-b)"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </g>

          <OctopusBody
            baseTentacles={SIDE_BASE_TENTACLES}
            rightTentacle={RIGHT_INTERACTIVE_TENTACLES.eureka}
            perspective="threeQuarter"
            mood="happy"
            gaze={effectiveGaze}
            rightOrigin="113px 90px"
            rightHoverClass="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-rotate-8"
          />
        </>
      )}

      {!hasProp && resolvedPose === "celebrate" && (
        <>
          {/* Confeti editorial minimalista */}
          <Sparkle x={30} y={40} size={4.8} color="var(--data-ok)" />
          <Sparkle x={150} y={40} size={4.8} color="var(--data-b)" />
          <Sparkle x={90} y={12} size={4.2} color="var(--data-a)" />
          <circle cx="54" cy="24" r="2.2" fill="var(--data-b)" />
          <circle cx="126" cy="24" r="2.2" fill="var(--data-ok)" />
          <circle
            cx="26"
            cy="88"
            r="2.4"
            fill="none"
            stroke="var(--data-a)"
            strokeWidth="1.5"
          />
          <circle
            cx="154"
            cy="88"
            r="2.4"
            fill="none"
            stroke="var(--data-ok)"
            strokeWidth="1.5"
          />

          <OctopusBody
            baseTentacles={CELEBRATE_TENTACLES.slice(0, 3)}
            rightTentacle={CELEBRATE_TENTACLES[3]}
            perspective="front"
            mood="happy"
            gaze={effectiveGaze}
            leftOrigin="67px 90px"
            rightOrigin="113px 90px"
            leftHoverClass="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-10"
            rightHoverClass="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-rotate-10"
          />
        </>
      )}

      {!hasProp && resolvedPose === "search" && (
        <>
          <circle cx="38" cy="68" r="1.9" fill="var(--data-a)" />
          <circle
            cx="45"
            cy="80"
            r="2.3"
            fill="none"
            stroke="var(--data-b)"
            strokeWidth="1.5"
          />
          <Sparkle x={42} y={115} size={4.2} />
          <Sparkle x={171} y={24} size={4.1} color="var(--data-a)" />

          <OctopusBody
            baseTentacles={SIDE_BASE_TENTACLES}
            rightTentacle={RIGHT_INTERACTIVE_TENTACLES.search}
            perspective="threeQuarter"
            mood="search"
            gaze={effectiveGaze}
            rightOrigin="113px 90px"
            rightHoverClass="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-rotate-5"
          />

          {/* Lupa con cristal celeste sostenida en el tentáculo derecho */}
          <g
            style={{ transformOrigin: "147px 69px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-[-6deg]"
          >
            <line
              x1="145"
              y1="72"
              x2="152"
              y2="58"
              stroke="var(--ink-primary)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <line
              x1="145"
              y1="72"
              x2="152"
              y2="58"
              stroke="var(--data-b)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle
              cx="157"
              cy="46"
              r="14"
              fill="var(--data-a-soft)"
              fillOpacity="0.52"
              stroke="var(--ink-primary)"
              strokeWidth="2.3"
            />
            <path
              d="M149.5 41 C151.5 37.5 155.5 36 159.5 37"
              stroke="var(--bg-surface)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        </>
      )}
    </svg>
  );
}
