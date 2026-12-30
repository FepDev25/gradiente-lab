"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { ArrowUpRight, Crosshair, PlusCircle, RotateCcw } from "lucide-react";
import { InteractiveCanvas2D, type CanvasMode, type ProbeCoord } from "@/components/lab/InteractiveCanvas2D";
import { generateDataset } from "@/lib/ml/datasets";
import { predictKnn } from "@/lib/ml/knn";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

const start = { x: 0.03, y: 0.05 };

function sample(preset: DatasetId) {
  return generateDataset(preset, 64, 0, 19).map(p => ({
    ...p,
    x: preset === "moons" ? p.x * 1.1 : p.x * 0.48,
    y: preset === "moons" ? (p.y - .04) * .59 + (p.label ? -.07 : .07) : p.y * .48,
  }));
}

export function HeroPlayground() {
  const [preset, setPreset] = useState<DatasetId>("moons");
  const [added, setAdded] = useState<DataPoint[]>([]);
  const [k, setK] = useState(5);
  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState(start);
  const points = useMemo(() => [...sample(preset), ...added], [preset, added]);
  const predict = useCallback((x: number, y: number, neighbors = false) =>
    predictKnn(points, x, y, { k, metric: "euclidean", weighted: true }, neighbors), [points, k]);
  const probability = useCallback((x: number, y: number) => predict(x, y).probabilityClass1, [predict]);
  const result = predict(probe.x, probe.y, true);
  const amber = result.predictedLabel === 1;
  const percent = Math.round(100 * (amber ? result.probabilityClass1 : 1-result.probabilityClass1));

  function reset(id: DatasetId) {
    setPreset(id);
    setAdded([]);
    setMode("probe");
    setProbe(start);
  }

  return (
    <section aria-label="Demostración interactiva de KNN" className="demo min-w-0 rounded-3xl border border-line bg-surface p-3 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link href="/tema/knn" className="inline-flex items-center gap-2 font-semibold hover:text-data-a sm:text-lg">
          K vecinos más cercanos <ArrowUpRight size={18}/>
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-emerald-800">
            <span className="size-2 rounded-full bg-data-ok"/>En vivo
          </span>
          <button aria-label="Reiniciar demostración" title="Reiniciar demostración" className="rounded-lg p-2 text-ink-secondary hover:bg-subtle" onClick={() => { reset("moons"); setK(5); }}>
            <RotateCcw size={18}/>
          </button>
        </div>
      </div>
      <div className="relative">
        <InteractiveCanvas2D panoramic points={points} predictProb1={probability} mode={mode}
          probe={mode === "probe" ? probe : null}
          onProbeChange={p => p && setProbe(p)}
          onAddPoint={p => setAdded(prev => [...prev, p])}
          gridResolution={112} heatmapKey={`${preset}-${k}-${added.length}`}
          drawOverlay={(ctx, toPx, size, current: ProbeCoord) => {
            const origin = toPx(current.x, current.y);
            const neighbors = result.neighbors ?? [];
            ctx.save();
            ctx.strokeStyle = "#111827ab";
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.arc(origin.x, origin.y, (neighbors.at(-1)?.distance ?? 0)*size/2, 0, Math.PI*2);
            ctx.stroke();
            ctx.setLineDash([]);
            for (const {point} of neighbors) {
              const pos = toPx(point.x, point.y);
              ctx.beginPath();
              ctx.moveTo(origin.x, origin.y);
              ctx.lineTo(pos.x, pos.y);
              ctx.stroke();
            }
            ctx.restore();
          }}
        />
        {mode === "probe" && (
          <div className="pointer-events-none absolute flex items-center gap-2 rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-white shadow-md"
            style={{left: `clamp(4px, ${50+probe.x*50}% + 12px, 100% - 148px)`, top: `clamp(4px, ${50-probe.y*100}% ${probe.y > .31 ? "+ 12px" : "- 48px"}, 100% - 38px)`}}>
            <span className={`size-2.5 rounded-full ${amber ? "bg-data-b" : "bg-data-a"}`}/>
            Clase {amber ? "B" : "A"} · {percent}%
          </div>
        )}
      </div>
      <div className="my-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-xl border border-line bg-canvas p-1">
          {(["probe", "add-0", "add-1"] as const).map((id,i) => (
            <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}
              className={`flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium sm:px-3 ${mode === id ? "bg-white text-ink shadow-sm ring-1 ring-line" : "text-ink-secondary hover:bg-subtle"}`}>
              {i ? <PlusCircle size={16} className={i === 1 ? "text-data-a" : "text-data-b"}/> : <Crosshair size={16}/>}
              {["Probar", "Clase A", "Clase B"][i]}
            </button>
          ))}
        </div>
        <select aria-label="Distribución de los datos" value={preset} onChange={e => reset(e.target.value as DatasetId)}
          className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium">
          <option value="moons">Dos lunas</option>
          <option value="circles">Círculos</option>
          <option value="xor">XOR</option>
        </select>
      </div>
      <label className="flex items-center gap-4 text-[15px] font-medium">
        Vecinos (K)
        <input type="range" min={1} max={15} step={2} value={k} onChange={e => setK(Number(e.target.value))} className="lab-slider min-w-0 flex-1"/>
        <span className="font-mono-tabular rounded-md bg-data-a/10 px-2.5 py-1 text-data-a">{k}</span>
      </label>
      <p className="mt-3 text-xs text-ink-secondary">
        {mode === "probe" ? "Mueve la sonda para ver cómo sus vecinos predicen la clase." : "Toca la gráfica para añadir puntos y cambiar la frontera."}
      </p>
    </section>
  );
}
