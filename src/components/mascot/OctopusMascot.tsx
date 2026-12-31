"use client";

import { useEffect, useRef, useState } from "react";
import type { OctopusPose, OctopusProp } from "@/lib/mascot";
import { OctopusPropGraphic } from "./OctopusProps";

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

          <OctopusPropGraphic prop={prop} />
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
