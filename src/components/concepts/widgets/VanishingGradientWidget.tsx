"use client";

import { useState } from "react";

export function VanishingGradientWidget() {
  const [activation, setActivation] = useState<"sigmoid" | "relu">("sigmoid");
  const [layers, setLayers] = useState(6);

  const factor = activation === "sigmoid" ? 0.25 : 1.0;
  const firstLayerGrad = Math.pow(factor, layers - 1);
  const fullChainGrad = Math.pow(factor, layers);
  const isVanishing = activation === "sigmoid" && layers >= 4;

  const bars = Array.from({ length: layers }, (_, i) => {
    const layerNum = i + 1;
    // Gradient travels backwards from layer L to layer 1
    const magnitude = Math.pow(factor, layers - layerNum);
    return { layerNum, magnitude };
  });

  const formatGrad = (v: number) => {
    if (v >= 0.01) return v.toFixed(2);
    if (v >= 0.0001) return v.toFixed(5);
    return v.toExponential(1);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setActivation("sigmoid")}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              activation === "sigmoid"
                ? "bg-surface text-data-err shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            Sigmoide (f&apos; = 0.25)
          </button>
          <button
            type="button"
            onClick={() => setActivation("relu")}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              activation === "relu"
                ? "bg-surface text-data-ok shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            ReLU (f&apos; = 1.0)
          </button>
        </div>
        <span className="font-mono-tabular text-[11px] font-semibold text-ink-secondary">
          ← hacia atrás
        </span>
      </div>

      <div className="rounded-lg border border-line bg-surface p-3">
        <div className="flex h-28 items-end gap-1.5">
          {bars.map((bar) => {
            const heightPct = Math.max(3, bar.magnitude * 100);
            const barColor =
              bar.magnitude >= 0.5
                ? "bg-data-ok"
                : bar.magnitude >= 0.06
                  ? "bg-data-b"
                  : "bg-data-err";
            return (
              <div
                key={bar.layerNum}
                className="flex flex-1 flex-col items-center justify-end h-full gap-1"
              >
                <div className="w-full flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-sm transition-[height] duration-200 ${barColor}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="font-mono-tabular text-[9px] text-ink-muted">
                  C{bar.layerNum}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <label className="block space-y-1">
        <span className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-secondary">
            Profundidad de la red (L capas)
          </span>
          <span className="font-mono-tabular font-semibold text-data-a">
            {layers} capas
          </span>
        </span>
        <input
          type="range"
          min={1}
          max={12}
          step={1}
          value={layers}
          onChange={(e) => setLayers(Number(e.target.value))}
          className="lab-slider"
          style={
            {
              "--slider-accent": activation === "sigmoid" ? "#DC2626" : "#059669",
            } as React.CSSProperties
          }
        />
      </label>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div
          className={`rounded-lg border px-3 py-1.5 flex items-center justify-between ${
            isVanishing
              ? "border-data-err/30 bg-data-err/10"
              : "border-data-ok/30 bg-data-ok/10"
          }`}
        >
          <span className="text-ink-secondary">En C1</span>
          <span
            className={`font-mono-tabular font-semibold ${
              isVanishing ? "text-data-err" : "text-data-ok"
            }`}
          >
            {formatGrad(fullChainGrad)}
          </span>
        </div>
        <div className="rounded-lg border border-line bg-subtle/60 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">f&apos;^({layers - 1})</span>
          <span className="font-mono-tabular font-semibold text-ink">
            {formatGrad(firstLayerGrad)}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        Multiplicar derivadas menores que 1 reduce la señal exponencialmente hacia las primeras capas.
      </p>
    </div>
  );
}
