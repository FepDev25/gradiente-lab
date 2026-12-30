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
}: InteractiveCanvas2DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);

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
        const distFromBoundary = Math.abs(p1 - 0.5);
        const target = p1 >= 0.5 ? COLOR_B : COLOR_A;
        // Soft tint strongest away from boundary, fading cleanly toward crisp neutral near 0.5
        const strength = Math.min(0.28, 0.08 + distFromBoundary * 0.42);
        const idx = (gy * gridResolution + gx) * 4;

        let r = CANVAS_BG.r + (target.r - CANVAS_BG.r) * strength;
        let g = CANVAS_BG.g + (target.g - CANVAS_BG.g) * strength;
        let b = CANVAS_BG.b + (target.b - CANVAS_BG.b) * strength;

        // Subtle boundary contour line near p = 0.5
        if (distFromBoundary < 0.032) {
          r = r * 0.72 + 17 * 0.28;
          g = g * 0.72 + 24 * 0.28;
          b = b * 0.72 + 39 * 0.28;
        }

        data[idx] = Math.round(r);
        data[idx + 1] = Math.round(g);
        data[idx + 2] = Math.round(b);
        data[idx + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heatmapKey, gridResolution, points.length]);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const size = Math.max(220, Math.floor(container.clientWidth));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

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
    for (let i = 1; i < 8; i++) {
      const pos = (i / 8) * size;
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

    // Custom overlay (drawn beneath points for crisp legibility)
    if (probe && drawOverlay) {
      drawOverlay(ctx, toPx, size, probe);
    }

    // Data points
    for (const p of points) {
      const pos = toPx(p.x, p.y);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 5.2, 0, Math.PI * 2);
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
        "Haz clic para añadir puntos de Clase A o Clase B",
        size / 2,
        size / 2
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
  }, [points, probe, drawOverlay, predictProb1]);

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
    const ny = 1 - ((e.clientY - rect.top) / rect.height) * 2;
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
      className={`relative w-full aspect-square overflow-hidden rounded-xl border border-line bg-canvas ${className}`}
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onClick={handleClick}
        className={`block h-full w-full touch-none ${
          mode === "probe" ? "cursor-crosshair" : "cursor-cell"
        }`}
        aria-label="Lienzo interactivo de frontera de decisión 2D"
      />
    </div>
  );
}
