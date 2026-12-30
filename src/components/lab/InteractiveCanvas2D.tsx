"use client";

import { useCallback, useEffect, useRef } from "react";
import type { DataPoint } from "@/lib/ml/types";

export interface ProbeCoord {
  x: number;
  y: number;
}

export type CanvasMode = "probe" | "add-0" | "add-1";

interface InteractiveCanvas2DProps {
  points: DataPoint[];
  /** Returns probability of Class 1 (Amber), from 0 to 1 */
  predictProb1: (x: number, y: number) => number;
  mode: CanvasMode;
  probe: ProbeCoord | null;
  onProbeChange?: (coord: ProbeCoord | null) => void;
  onAddPoint?: (point: DataPoint) => void;
  /** Optional custom overlay renderer (e.g. KNN neighbor rays) */
  drawOverlay?: (
    ctx: CanvasRenderingContext2D,
    toPx: (x: number, y: number) => { x: number; y: number },
    size: number,
    probe: ProbeCoord
  ) => void;
  gridResolution?: number;
  /** Dependency key that triggers heatmap recomputation */
  heatmapKey: string | number;
  className?: string;
  panoramic?: boolean;
}

const CANVAS_BG = { r: 247, g: 248, b: 250 }; // #F7F8FA
const COLOR_A = { r: 37, g: 99, b: 235 }; // #2563EB Cobalt
const COLOR_B = { r: 217, g: 119, b: 6 }; // #D97706 Amber

export function InteractiveCanvas2D({
  points,
  predictProb1,
  mode,
  probe,
  onProbeChange,
  onAddPoint,
  drawOverlay,
  gridResolution = 68,
  heatmapKey,
  className = "",
  panoramic = false,
}: InteractiveCanvas2DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const boundary = useRef<Path2D | null>(null);

  // Compute decision heatmap onto offscreen canvas only when model/data changes
  useEffect(() => {
    if (typeof document === "undefined") return;
    let off = offscreenRef.current;
    if (!off) {
      off = document.createElement("canvas");
      offscreenRef.current = off;
    }
    off.width = gridResolution;
    off.height = gridResolution;
    const octx = off.getContext("2d");
    if (!octx) return;

    const img = octx.createImageData(gridResolution, gridResolution);
    const data = img.data;
    const classes = new Uint8Array(gridResolution ** 2);
    boundary.current = null;

    if (points.length === 0) {
      for (let i = 0; i < data.length; i += 4) {
        data[i] = CANVAS_BG.r;
        data[i + 1] = CANVAS_BG.g;
        data[i + 2] = CANVAS_BG.b;
        data[i + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      return;
    }

    for (let gy = 0; gy < gridResolution; gy++) {
      const y = 1 - (gy + 0.5) / gridResolution * 2;
      for (let gx = 0; gx < gridResolution; gx++) {
        const x = (gx + 0.5) / gridResolution * 2 - 1;
        const p1 = predictProb1(x, y);
        classes[gy * gridResolution + gx] = Number(p1 >= 0.5);
        const distFromBoundary = Math.abs(p1 - 0.5);
        const target = p1 >= 0.5 ? COLOR_B : COLOR_A;
        // Soft tint strongest away from boundary, fading cleanly toward crisp neutral near 0.5
        const strength = panoramic ? 0.13 : Math.min(0.22, 0.05 + distFromBoundary * 0.34);
        const idx = (gy * gridResolution + gx) * 4;

        const r = CANVAS_BG.r + (target.r - CANVAS_BG.r) * strength;
        const g = CANVAS_BG.g + (target.g - CANVAS_BG.g) * strength;
        const b = CANVAS_BG.b + (target.b - CANVAS_BG.b) * strength;

        data[idx] = Math.round(r);
        data[idx + 1] = Math.round(g);
        data[idx + 2] = Math.round(b);
        data[idx + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    // Connect midpoints where the predicted class changes between grid samples.
    const contour = new Path2D();
    const n = gridResolution;
    for (let y = 1; y < n; y++) {
      for (let x = 1; x < n; x++) {
        const i = y * n + x;
        const a = classes[i-n-1], b = classes[i-n], c = classes[i], d = classes[i-1];
        if (a === b && b === c && c === d) continue;
        const edges = [];
        if (a !== b) edges.push([x, y-.5]);
        if (b !== c) edges.push([x+.5, y]);
        if (c !== d) edges.push([x, y+.5]);
        if (d !== a) edges.push([x-.5, y]);
        for (let j = 0; j < edges.length; j += 2) {
          contour.moveTo(edges[j][0], edges[j][1]);
          contour.lineTo(edges[j+1][0], edges[j+1][1]);
        }
      }
    }
    boundary.current = contour;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heatmapKey, gridResolution, points.length, panoramic]);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const size = container.clientWidth;
    const height = container.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== size * dpr || canvas.height !== height * dpr) {
      canvas.width = size * dpr;
      canvas.height = height * dpr;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.translate(0, (height-size)/2);

    // Draw cached heatmap with smooth interpolation
    if (offscreenRef.current) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(offscreenRef.current, 0, 0, size, size);
    } else {
      ctx.fillStyle = "#F7F8FA";
      ctx.fillRect(0, 0, size, size);
    }

    const toPx = (x: number, y: number) => ({
      x: ((x + 1) / 2) * size,
      y: ((1 - y) / 2) * size,
    });

    // Subtle technical grid
    ctx.strokeStyle = "rgba(17, 24, 39, 0.06)";
    ctx.lineWidth = 1;
    const divisions = panoramic ? 20 : 10;
    for (let i = 1; i < divisions; i++) {
      const pos = (i / divisions) * size;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }

    // Main axes
    ctx.strokeStyle = "rgba(17, 24, 39, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    if (boundary.current) {
      ctx.save();
      ctx.scale(size/gridResolution, size/gridResolution);
      ctx.lineCap = "round";
      ctx.lineWidth = 1.6 * gridResolution / size;
      ctx.strokeStyle = "#526482";
      ctx.stroke(boundary.current);
      ctx.restore();
    }

    // Custom overlay (drawn beneath points for crisp legibility)
    if (probe && drawOverlay) {
      drawOverlay(ctx, toPx, size, probe);
    }

    // Data points
    for (const p of points) {
      const pos = toPx(p.x, p.y);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, panoramic ? Math.max(4, size/93) : 5.2, 0, Math.PI * 2);
      ctx.fillStyle = p.label === 1 ? "#D97706" : "#2563EB";
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();
    }

    // Empty canvas helper message
    if (points.length === 0) {
      ctx.fillStyle = "#6B7280";
      ctx.font = "500 13px 'IBM Plex Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        "Toca para añadir puntos de clase A o B",
        size / 2,
        size / 2,
        size - 20
      );
    }

    // Active probe marker
    if (probe && points.length > 0) {
      const pPos = toPx(probe.x, probe.y);
      const p1 = predictProb1(probe.x, probe.y);
      ctx.beginPath();
      ctx.arc(pPos.x, pPos.y, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = p1 >= 0.5 ? "#D97706" : "#2563EB";
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = "#111827";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(pPos.x, pPos.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
    }
  }, [points, probe, drawOverlay, predictProb1, panoramic, gridResolution]);

  useEffect(() => {
    paint();
  }, [paint, heatmapKey]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => paint());
    ro.observe(container);
    return () => ro.disconnect();
  }, [paint]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>): ProbeCoord | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = (rect.height - 2 * (e.clientY - rect.top)) / rect.width;
    return {
      x: Math.max(-0.98, Math.min(0.98, nx)),
      y: Math.max(-0.98, Math.min(0.98, ny)),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode !== "probe" || !onProbeChange) return;
    const coord = getCoords(e);
    if (coord) onProbeChange(coord);
  };

  const handleClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coord = getCoords(e);
    if (!coord) return;
    if (mode === "probe") {
      onProbeChange?.(coord);
      return;
    }
    onAddPoint?.({
      x: coord.x,
      y: coord.y,
      label: mode === "add-1" ? 1 : 0,
    });
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${panoramic ? "aspect-[2/1]" : "aspect-square"} overflow-hidden rounded-xl border border-line bg-canvas ${className}`}
    >
      <canvas
        ref={canvasRef}
        tabIndex={mode === "probe" && onProbeChange ? 0 : undefined}
        onKeyDown={event => {
          if (mode !== "probe" || !onProbeChange) return;
          const dx = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
          const dy = Number(event.key === "ArrowUp") - Number(event.key === "ArrowDown");
          if (!dx && !dy) return;
          event.preventDefault();
          const limit = panoramic ? .46 : .96;
          onProbeChange({
            x: Math.max(-.96, Math.min(.96, (probe?.x ?? 0) + dx * .04)),
            y: Math.max(-limit, Math.min(limit, (probe?.y ?? 0) + dy * .04)),
          });
        }}
        onPointerMove={handlePointerMove}
        onClick={handleClick}
        className={`absolute inset-0 block h-full w-full touch-pan-y focus-visible:outline-offset-[-3px] ${
          mode === "probe" ? "cursor-crosshair" : "cursor-cell"
        }`}
        aria-label={mode === "probe" ? "Frontera de decisión. Usa las flechas para mover la sonda." : "Toca para añadir un punto."}
      />
    </div>
  );
}
