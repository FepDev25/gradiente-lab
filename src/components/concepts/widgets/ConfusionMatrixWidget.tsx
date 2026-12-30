"use client";

import { useMemo, useState } from "react";

// Deterministic synthetic scores for negative (0) and positive (1) cases
const NEG_SCORES = [0.06, 0.11, 0.15, 0.18, 0.21, 0.24, 0.27, 0.3, 0.33, 0.36, 0.4, 0.44, 0.48, 0.54, 0.62];
const POS_SCORES = [0.38, 0.46, 0.52, 0.56, 0.6, 0.64, 0.68, 0.71, 0.75, 0.79, 0.82, 0.86, 0.89, 0.92, 0.96];

export function ConfusionMatrixWidget() {
  const [threshold, setThreshold] = useState(0.5);

  const stats = useMemo(() => {
    let tp = 0;
    let fn = 0;
    let fp = 0;
    let tn = 0;
    for (const s of POS_SCORES) {
      if (s >= threshold) tp++;
      else fn++;
    }
    for (const s of NEG_SCORES) {
      if (s >= threshold) fp++;
      else tn++;
    }
    const precision = tp + fp > 0 ? tp / (tp + fp) : 1;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    return { tp, fn, fp, tn, precision, recall, f1 };
  }, [threshold]);

  return (
    <div className="space-y-3">
      {/* 1D score strip with threshold line */}
      <div className="relative rounded-lg border border-line bg-surface px-3 py-3">
        <div className="space-y-2 relative">
          <div className="flex items-center gap-2 text-[10px] text-ink-muted">
            <span className="w-12">Neg.</span>
            <div className="relative flex-1 h-4">
              {NEG_SCORES.map((s, i) => (
                <span
                  key={`n-${i}`}
                  className="absolute top-1 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-white"
                  style={{
                    left: `${s * 100}%`,
                    backgroundColor: s >= threshold ? "#DC2626" : "#2563EB",
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-ink-muted">
            <span className="w-12">Pos.</span>
            <div className="relative flex-1 h-4">
              {POS_SCORES.map((s, i) => (
                <span
                  key={`p-${i}`}
                  className="absolute top-1 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-white"
                  style={{
                    left: `${s * 100}%`,
                    backgroundColor: s >= threshold ? "#059669" : "#D97706",
                  }}
                />
              ))}
            </div>
          </div>
          {/* Threshold bar */}
          <div
            className="pointer-events-none absolute inset-y-0 left-14 right-0"
          >
            <div
              className="absolute inset-y-0 w-0.5 bg-ink"
              style={{ left: `${threshold * 100}%` }}
            />
          </div>
        </div>
      </div>

      <label className="block space-y-1">
        <span className="flex justify-between text-[11px] text-ink-secondary">
          <span>Umbral de decisión</span>
          <span className="font-mono-tabular font-semibold text-ink">{threshold.toFixed(2)}</span>
        </span>
        <input
          type="range"
          min={0.15}
          max={0.85}
          step={0.02}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="lab-slider"
          style={{ "--slider-accent": "#111827" } as React.CSSProperties}
        />
      </label>

      {/* 2x2 matrix */}
      <div className="grid grid-cols-2 gap-1.5 text-center text-xs">
        <div className="rounded-lg border border-data-ok/30 bg-data-ok/10 py-1.5">
          <div className="font-mono-tabular text-sm font-semibold text-data-ok">{stats.tp}</div>
          <div className="text-[10px] text-ink-secondary">TP (Acierto +)</div>
        </div>
        <div className="rounded-lg border border-data-err/30 bg-data-err/10 py-1.5">
          <div className="font-mono-tabular text-sm font-semibold text-data-err">{stats.fp}</div>
          <div className="text-[10px] text-ink-secondary">FP (Falsa alarma)</div>
        </div>
        <div className="rounded-lg border border-data-b/30 bg-data-b/10 py-1.5">
          <div className="font-mono-tabular text-sm font-semibold text-data-b">{stats.fn}</div>
          <div className="text-[10px] text-ink-secondary">FN (Omitido)</div>
        </div>
        <div className="rounded-lg border border-data-a/30 bg-data-a/10 py-1.5">
          <div className="font-mono-tabular text-sm font-semibold text-data-a">{stats.tn}</div>
          <div className="text-[10px] text-ink-secondary">TN (Acierto −)</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
        <div className="rounded-md bg-subtle px-2 py-1">
          <span className="text-ink-muted block">Precision</span>
          <span className="font-mono-tabular font-semibold text-ink">{(stats.precision * 100).toFixed(0)}%</span>
        </div>
        <div className="rounded-md bg-subtle px-2 py-1">
          <span className="text-ink-muted block">Recall</span>
          <span className="font-mono-tabular font-semibold text-ink">{(stats.recall * 100).toFixed(0)}%</span>
        </div>
        <div className="rounded-md bg-subtle px-2 py-1">
          <span className="text-ink-muted block">F1</span>
          <span className="font-mono-tabular font-semibold text-ink">{(stats.f1 * 100).toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );
}
