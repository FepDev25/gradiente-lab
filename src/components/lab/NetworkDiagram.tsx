"use client";

import type { MlpState } from "@/lib/ml/mlp";

export interface SelectedNeuron {
  layerIdx: number; // 1..numLayers-1 (hidden layer index in activations)
  neuronIdx: number;
}

interface NetworkDiagramProps {
  state: MlpState;
  selected: SelectedNeuron | null;
  onSelectNeuron: (neuron: SelectedNeuron | null) => void;
}

const W = 560;
const H = 190;
const PAD_X = 56;
const PAD_Y = 28;

export function NetworkDiagram({
  state,
  selected,
  onSelectNeuron,
}: NetworkDiagramProps) {
  const { layerSizes, weights } = state;
  const numLayers = layerSizes.length;

  const positions: Array<Array<{ x: number; y: number }>> = [];
  for (let l = 0; l < numLayers; l++) {
    const count = layerSizes[l];
    const x =
      numLayers === 1
        ? W / 2
        : PAD_X + (l / (numLayers - 1)) * (W - PAD_X * 2);
    const layerPts: Array<{ x: number; y: number }> = [];
    const usableH = H - PAD_Y * 2;
    for (let i = 0; i < count; i++) {
      const y =
        count === 1
          ? H / 2
          : PAD_Y + (i / (count - 1)) * usableH;
      layerPts.push({ x, y });
    }
    positions.push(layerPts);
  }

  const maxW = Math.max(
    0.5,
    ...weights.flatMap((lw) => lw.flatMap((row) => row.map((v) => Math.abs(v))))
  );

  return (
    <div className="rounded-xl border border-line bg-canvas p-2.5 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-ink-muted">
        <span className="font-semibold text-ink-secondary">
          Arquitectura {layerSizes.join(" → ")}
        </span>
        <span className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-0.5 w-3 bg-data-a inline-block" /> w &gt; 0
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-0.5 w-3 bg-data-b inline-block" /> w &lt; 0
          </span>
          {selected ? (
            <button
              type="button"
              onClick={() => onSelectNeuron(null)}
              className="font-medium text-data-a hover:underline"
            >
              Ver salida final
            </button>
          ) : (
            <span>Haz clic en una neurona oculta</span>
          )}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        role="img"
        aria-label="Diagrama de pesos de la red neuronal MLP"
      >
        {/* Edges */}
        {weights.map((lw, l) =>
          lw.map((row, o) =>
            row.map((w, i) => {
              const p1 = positions[l][i];
              const p2 = positions[l + 1][o];
              const mag = Math.min(1, Math.abs(w) / maxW);
              const isConnectedToSelected =
                selected &&
                ((selected.layerIdx === l + 1 && selected.neuronIdx === o) ||
                  (selected.layerIdx === l && selected.neuronIdx === i));
              const dim = selected && !isConnectedToSelected;
              return (
                <line
                  key={`e-${l}-${i}-${o}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={w >= 0 ? "#2563EB" : "#D97706"}
                  strokeWidth={0.7 + mag * 2.8}
                  opacity={dim ? 0.14 : 0.35 + mag * 0.6}
                  strokeLinecap="round"
                />
              );
            })
          )
        )}

        {/* Nodes */}
        {positions.map((layerPts, l) =>
          layerPts.map((pt, idx) => {
            const isInput = l === 0;
            const isOutput = l === numLayers - 1;
            const isHidden = !isInput && !isOutput;
            const isSelected =
              selected?.layerIdx === l && selected?.neuronIdx === idx;

            return (
              <g
                key={`n-${l}-${idx}`}
                className={isHidden ? "cursor-pointer" : ""}
                onClick={() => {
                  if (!isHidden) {
                    if (isOutput) onSelectNeuron(null);
                    return;
                  }
                  if (isSelected) onSelectNeuron(null);
                  else onSelectNeuron({ layerIdx: l, neuronIdx: idx });
                }}
              >
                {isSelected && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="14"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHidden ? 10 : 11}
                  fill={isOutput ? "#111827" : isSelected ? "#2563EB" : "#FFFFFF"}
                  stroke={isSelected ? "#2563EB" : isInput ? "#4B5563" : "#111827"}
                  strokeWidth="1.6"
                />
                {isInput && (
                  <text
                    x={pt.x}
                    y={pt.y + 3.5}
                    textAnchor="middle"
                    className="font-mono-tabular text-[9px] font-semibold fill-ink"
                  >
                    x{idx + 1}
                  </text>
                )}
                {isOutput && (
                  <text
                    x={pt.x}
                    y={pt.y + 3.5}
                    textAnchor="middle"
                    className="font-mono-tabular text-[9px] font-semibold fill-white"
                  >
                    ŷ
                  </text>
                )}
              </g>
            );
          })
        )}

        {/* Layer labels */}
        <text x={positions[0][0].x} y={H - 5} textAnchor="middle" className="text-[9px] fill-ink-muted">
          Entrada
        </text>
        <text
          x={positions[numLayers - 1][0].x}
          y={H - 5}
          textAnchor="middle"
          className="text-[9px] fill-ink-muted"
        >
          Salida
        </text>
      </svg>
    </div>
  );
}
