"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

const N = 10;

// Deterministic PRNG (Mulberry32) so renders are pure and SSR-safe
function drawBootstrapCounts(seed: number): number[] {
  let state = (seed * 2654435761) >>> 0;
  const counts = Array.from({ length: N }, () => 0);
  for (let i = 0; i < N; i++) {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const u = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    const idx = Math.min(N - 1, Math.floor(u * N));
    counts[idx] += 1;
  }
  return counts;
}

export function BootstrapWidget() {
  const [seed, setSeed] = useState(1);

  const counts = useMemo(() => drawBootstrapCounts(seed), [seed]);
  const uniqueCount = counts.filter((c) => c > 0).length;
  const oobCount = N - uniqueCount;
  const uniquePct = (uniqueCount / N) * 100;
  const oobPct = (oobCount / N) * 100;

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-line bg-surface p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-ink-secondary">
            10 extracciones con reemplazo (muestra #{seed})
          </span>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink hover:border-line-strong hover:bg-subtle transition-colors"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Nueva muestra</span>
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {counts.map((count, i) => {
            const inBag = count > 0;
            return (
              <div
                key={i}
                className={`flex flex-col items-center justify-center rounded-lg border py-1.5 px-1 transition-colors ${
                  inBag
                    ? "border-data-a/35 bg-data-a/10 text-data-a"
                    : "border-data-b/35 bg-data-b/10 text-data-b"
                }`}
              >
                <span className="font-mono-tabular text-xs font-semibold">
                  #{i + 1}
                </span>
                <span className="font-mono-tabular text-[10px] font-medium">
                  {inBag ? `×${count}` : "OOB"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-data-a/30 bg-data-a/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">Únicos</span>
          <span className="font-mono-tabular font-semibold text-data-a">
            {uniqueCount}/10 ({uniquePct.toFixed(0)}%)
          </span>
        </div>
        <div className="rounded-lg border border-data-b/30 bg-data-b/10 px-3 py-1.5 flex items-center justify-between">
          <span className="text-ink-secondary">OOB</span>
          <span className="font-mono-tabular font-semibold text-data-b">
            {oobCount}/10 ({oobPct.toFixed(0)}%)
          </span>
        </div>
      </div>

      <p className="text-[11px] text-ink-muted">
        Con N grande, cada muestra incluye ~<span className="font-mono-tabular">63.2%</span> únicos y deja ~<span className="font-mono-tabular">36.8%</span> fuera (Out-of-Bag).
      </p>
    </div>
  );
}
