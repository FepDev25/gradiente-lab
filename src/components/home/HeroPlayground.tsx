"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { ArrowRight, Crosshair, PlusCircle } from "lucide-react";
import {
  InteractiveCanvas2D,
  type CanvasMode,
  type ProbeCoord,
} from "@/components/lab/InteractiveCanvas2D";
import { generateDataset } from "@/lib/ml/datasets";
import { predictKnn } from "@/lib/ml/knn";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

const HERO_PRESETS: Array<{ id: DatasetId; label: string }> = [
  { id: "moons", label: "Lunas" },
  { id: "circles", label: "Círculos" },
  { id: "xor", label: "XOR" },
];

export function HeroPlayground() {
  const [preset, setPreset] = useState<DatasetId>("moons");
  const [added, setAdded] = useState<DataPoint[]>([]);
  const [k, setK] = useState(5);
  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.04, y: 0.08 });

  const points = useMemo(() => {
    const base = generateDataset(preset, 84, 0.14, 19);
    return added.length > 0 ? [...base, ...added] : base;
  }, [preset, added]);

  const predictProb1 = useCallback(
    (x: number, y: number) =>
      predictKnn(points, x, y, { k, metric: "euclidean", weighted: true })
        .probabilityClass1,
    [points, k]
  );

  const probeResult = useMemo(() => {
    if (!probe || points.length === 0) return null;
    return predictKnn(
      points,
      probe.x,
      probe.y,
      { k, metric: "euclidean", weighted: true },
      true
    );
  }, [probe, points, k]);

  const drawOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      toPx: (x: number, y: number) => { x: number; y: number },
      _size: number,
      currentProbe: ProbeCoord
    ) => {
      const res = predictKnn(
        points,
        currentProbe.x,
        currentProbe.y,
        { k, metric: "euclidean", weighted: true },
        true
      );
      if (!res.neighbors) return;
      const pPos = toPx(currentProbe.x, currentProbe.y);
      ctx.save();
      for (const n of res.neighbors) {
        const nPos = toPx(n.point.x, n.point.y);
        ctx.strokeStyle =
          n.point.label === 1
            ? "rgba(217, 119, 6, 0.55)"
            : "rgba(37, 99, 235, 0.55)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(pPos.x, pPos.y);
        ctx.lineTo(nPos.x, nPos.y);
        ctx.stroke();
      }
      ctx.restore();
    },
    [points, k]
  );

  const heatmapKey = `hero-${preset}-${k}-${added.length}`;
  const isClassB = (probeResult?.probabilityClass1 ?? 0) >= 0.5;
  const probPct = probeResult
    ? Math.round(
        (isClassB
          ? probeResult.probabilityClass1
          : 1 - probeResult.probabilityClass1) * 100
      )
    : 0;

  return (
    <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 shadow-sm space-y-3">
      {/* Top strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-lg border border-line bg-subtle p-0.5 text-xs">
          {HERO_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPreset(p.id);
                setAdded([]);
              }}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                preset === p.id
                  ? "bg-surface text-ink shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-2 text-xs">
          <span className="text-ink-muted">Vecinos</span>
          <input
            type="range"
            min={1}
            max={15}
            step={2}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            aria-label="Número de vecinos K en demostración"
            className="lab-slider w-20"
            style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
          />
          <span className="font-mono-tabular font-semibold text-data-a w-7 text-right">
            K={k}
          </span>
        </div>
      </div>

      {/* Live canvas */}
      <InteractiveCanvas2D
        points={points}
        predictProb1={predictProb1}
        mode={mode}
        probe={mode === "probe" ? probe : null}
        onProbeChange={setProbe}
        onAddPoint={(pt) => setAdded((prev) => [...prev, pt])}
        drawOverlay={drawOverlay}
        gridResolution={56}
        heatmapKey={heatmapKey}
      />

      {/* Bottom toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("probe")}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors ${
              mode === "probe"
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <Crosshair className="h-3 w-3" />
            Probar
          </button>
          <button
            type="button"
            onClick={() => setMode("add-0")}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors ${
              mode === "add-0"
                ? "bg-surface text-data-a shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <PlusCircle className="h-3 w-3 text-data-a" />
            Azul
          </button>
          <button
            type="button"
            onClick={() => setMode("add-1")}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors ${
              mode === "add-1"
                ? "bg-surface text-data-b shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <PlusCircle className="h-3 w-3 text-data-b" />
            Ámbar
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {probeResult && (
            <span className="font-mono-tabular text-ink-secondary">
              Predice:{" "}
              <strong className={isClassB ? "text-data-b" : "text-data-a"}>
                {isClassB ? "B" : "A"} ({probPct}%)
              </strong>
            </span>
          )}
          <Link
            href="/tema/knn"
            className="inline-flex items-center gap-1 font-medium text-ink hover:text-data-a transition-colors"
          >
            <span>Abrir completo</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
