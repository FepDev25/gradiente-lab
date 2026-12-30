"use client";

import { useState } from "react";

const INPUT_GRID: ReadonlyArray<ReadonlyArray<number>> = [
  [10, 10, 0, 0],
  [10, 10, 0, 0],
  [10, 10, 0, 0],
  [10, 10, 0, 0],
];

const FILTERS = {
  borde: {
    label: "Borde vertical",
    kernel: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
    scale: 1,
  },
  suavizado: {
    label: "Suavizado (media)",
    kernel: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
    scale: 1 / 9,
  },
} as const;

type FilterId = keyof typeof FILTERS;

function computeOutput(filterId: FilterId, r0: number, c0: number) {
  const { kernel, scale } = FILTERS[filterId];
  let sum = 0;
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      sum += INPUT_GRID[r0 + dr][c0 + dc] * kernel[dr][dc];
    }
  }
  return sum * scale;
}

export function ConvolutionWidget() {
  const [filterId, setFilterId] = useState<FilterId>("borde");
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [pr, pc] = pos;

  const activeValue = computeOutput(filterId, pr, pc);
  const interpretation =
    filterId === "borde"
      ? Math.abs(activeValue) >= 15
        ? "Borde detectado"
        : "Zona uniforme"
      : "Promedio local";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5 text-[11px]">
          {(["borde", "suavizado"] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilterId(id)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                filterId === id
                  ? "bg-surface text-data-a shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              {FILTERS[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-line bg-surface p-3 flex flex-wrap items-center justify-center gap-4">
        {/* Input 4x4 */}
        <div className="space-y-1">
          <p className="text-[10px] font-medium uppercase tracking-wider text-ink-muted text-center">
            Entrada 4×4
          </p>
          <div className="grid grid-cols-4 gap-1">
            {INPUT_GRID.flatMap((row, r) =>
              row.map((val, c) => {
                const inside = r >= pr && r < pr + 3 && c >= pc && c < pc + 3;
                return (
                  <div
                    key={`${r}-${c}`}
                    className={`flex h-7 w-7 items-center justify-center rounded border font-mono-tabular text-[10px] font-semibold transition-colors ${
                      inside
                        ? "border-data-a bg-data-a/15 text-ink"
                        : val > 0
                          ? "border-line bg-subtle text-ink-secondary"
                          : "border-line bg-canvas text-ink-muted"
                    }`}
                  >
                    {val}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <span className="font-mono-tabular text-sm text-ink-muted">→</span>

        {/* Output 2x2 clickable */}
        <div className="space-y-1">
          <p className="text-[10px] font-medium uppercase tracking-wider text-ink-muted text-center">
            Salida 2×2
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {[0, 1].flatMap((r) =>
              [0, 1].map((c) => {
                const v = computeOutput(filterId, r, c);
                const selected = r === pr && c === pc;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => setPos([r, c])}
                    className={`flex h-10 w-11 items-center justify-center rounded-lg border font-mono-tabular text-[11px] font-semibold transition-colors ${
                      selected
                        ? "border-data-a bg-data-a text-white"
                        : "border-line bg-canvas text-ink hover:border-line-strong"
                    }`}
                  >
                    {Number.isInteger(v) ? v : v.toFixed(1)}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-data-a/30 bg-data-a/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Activación</span>
          <span className="font-mono-tabular font-semibold text-data-a">
            {Number.isInteger(activeValue) ? activeValue : activeValue.toFixed(1)}
          </span>
        </div>
        <div className="rounded-lg border border-line bg-subtle/60 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Lectura</span>
          <span className="font-medium text-data-ok">{interpretation}</span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        Haz clic en cualquier celda de salida 2×2 para deslizar la ventana 3×3 sobre la imagen.
      </p>
    </div>
  );
}
