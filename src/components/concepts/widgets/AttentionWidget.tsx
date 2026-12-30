"use client";

import { useState } from "react";

const TOKENS = ["El", "gato", "duerme", "tranquilo"] as const;

// Attention weights per Query row (each row sums to 100%)
const ATTENTION_MATRIX: ReadonlyArray<ReadonlyArray<number>> = [
  [0.24, 0.56, 0.12, 0.08], // El -> gato
  [0.14, 0.34, 0.38, 0.14], // gato -> duerme, gato
  [0.06, 0.48, 0.18, 0.28], // duerme -> gato, tranquilo
  [0.04, 0.26, 0.52, 0.18], // tranquilo -> duerme, gato
];

export function AttentionWidget() {
  const [queryIdx, setQueryIdx] = useState(2); // "duerme"
  const weights = ATTENTION_MATRIX[queryIdx];
  const topIdx = weights.reduce(
    (best, val, idx) => (val > weights[best] ? idx : best),
    0
  );

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-3 space-y-3">
        <div className="space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-ink-muted">
            Elige la palabra Query (Q)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {TOKENS.map((tok, i) => {
              const active = i === queryIdx;
              return (
                <button
                  key={tok}
                  type="button"
                  onClick={() => setQueryIdx(i)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink hover:border-line-strong"
                  }`}
                >
                  {tok}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          {TOKENS.map((tok, i) => {
            const pct = weights[i] * 100;
            const isTop = i === topIdx;
            return (
              <div key={tok} className="flex items-center gap-2 text-xs">
                <span
                  className={`w-20 shrink-0 font-mono-tabular text-[11px] ${
                    isTop ? "font-semibold text-data-ok" : "text-ink-secondary"
                  }`}
                >
                  {tok}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-line bg-subtle">
                  <div
                    className={`h-full transition-[width] duration-200 ${
                      isTop ? "bg-data-ok" : "bg-data-a/70"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 shrink-0 text-right font-mono-tabular text-[11px] font-semibold text-ink">
                  {pct.toFixed(0)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-data-ok/30 bg-data-ok/10 px-3 py-1.5 flex items-center justify-between text-xs">
        <span className="text-ink-secondary">
          Foco principal de «{TOKENS[queryIdx]}»
        </span>
        <span className="font-mono-tabular font-semibold text-data-ok">
          «{TOKENS[topIdx]}» ({(weights[topIdx] * 100).toFixed(0)}%)
        </span>
      </div>

      <p className="text-[11px] text-ink-muted">
        Cada palabra reparte 100% de atención entre las Keys para ponderar cuánto Value incorporar.
      </p>
    </div>
  );
}
