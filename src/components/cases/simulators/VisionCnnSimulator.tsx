"use client";

import { useMemo, useState } from "react";
import {
  VISION_KERNELS,
  createVisionPreset,
  runInspectionCnn,
  type KernelId,
  type VisionPresetId,
} from "@/lib/cases/extended";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const PRESETS: { id: VisionPresetId; label: string }[] = [
  { id: "sana", label: "Pieza sana" },
  { id: "grieta-vertical", label: "Grieta vertical" },
  { id: "mancha-borde", label: "Mancha en borde" },
];

export function VisionCnnSimulator() {
  const [grid, setGrid] = useState<number[][]>(() => createVisionPreset("grieta-vertical"));
  const [kernelId, setKernelId] = useState<KernelId>("suavizado");
  const [applyRelu, setApplyRelu] = useState(true);
  const [editedPixels, setEditedPixels] = useState(0);

  const out = useMemo(
    () => runInspectionCnn(grid, kernelId, applyRelu),
    [grid, kernelId, applyRelu]
  );

  const loadPreset = (id: VisionPresetId) => {
    setGrid(createVisionPreset(id));
  };

  const toggleCell = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((v, ci) => (ci === c ? (v > 0.5 ? 0 : 1) : v)) : row
      )
    );
    setEditedPixels((n) => n + 1);
  };

  const maxMap = Math.max(0.5, ...out.featureMap.flat().map(Math.abs));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPreset(p.id)}
              className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink"
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {(Object.keys(VISION_KERNELS) as KernelId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setKernelId(id)}
              className={`rounded-lg border px-2.5 py-1.5 font-medium transition-colors ${
                kernelId === id
                  ? "border-data-a bg-data-a/10 text-data-a"
                  : "border-line bg-canvas text-ink-secondary"
              }`}
            >
              {VISION_KERNELS[id].label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={applyRelu}
            onClick={() => setApplyRelu((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 font-mono-tabular font-medium ${
              applyRelu
                ? "border-data-ok bg-data-ok/10 text-data-ok"
                : "border-line bg-canvas text-ink-muted"
            }`}
          >
            ReLU: {applyRelu ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Entrada editable 10x10 */}
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
          <div className="text-xs font-semibold text-ink">
            1. Pieza 10×10 (clic para editar)
          </div>
          <div className="grid grid-cols-10 gap-0.5 aspect-square max-w-[240px] mx-auto">
            {grid.map((row, r) =>
              row.map((val, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  aria-label={`Píxel ${r},${c}`}
                  onClick={() => toggleCell(r, c)}
                  className="rounded-[2px] border border-line/60 transition-colors"
                  style={{
                    backgroundColor: val > 0 ? `rgba(17, 24, 39, ${0.2 + val * 0.8})` : "#ffffff",
                  }}
                />
              ))
            )}
          </div>
        </div>

        {/* Mapa de características 8x8 */}
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
          <div className="text-xs font-semibold text-ink">
            2. Convolución 8×8 ({VISION_KERNELS[kernelId].label})
          </div>
          <div className="grid grid-cols-8 gap-0.5 aspect-square max-w-[240px] mx-auto">
            {out.featureMap.map((row, r) =>
              row.map((val, c) => {
                const intensity = Math.min(1, Math.abs(val) / maxMap);
                const bg =
                  val >= 0
                    ? `rgba(37, 99, 235, ${intensity * 0.9})`
                    : `rgba(220, 38, 38, ${intensity * 0.85})`;
                return (
                  <div
                    key={`${r}-${c}`}
                    className="rounded-[2px] border border-line/40"
                    style={{ backgroundColor: bg }}
                    title={val.toFixed(2)}
                  />
                );
              })
            )}
          </div>
        </div>

        {/* MaxPool 4x4 + Veredicto */}
        <div className="rounded-xl border border-line bg-canvas p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-ink">
              3. Max-Pooling 4×4
            </div>
            <div className="grid grid-cols-4 gap-1 max-w-[180px] mx-auto">
              {out.pooledMap.map((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="aspect-square rounded border border-line flex items-center justify-center font-mono-tabular text-[11px] font-semibold"
                    style={{
                      backgroundColor:
                        val >= 1.2
                          ? "rgba(217, 119, 6, 0.25)"
                          : `rgba(37, 99, 235, ${Math.min(0.85, Math.max(0.05, val / maxMap))})`,
                      color: val >= 1.2 ? "#92400e" : val / maxMap > 0.55 ? "#ffffff" : "#111827",
                    }}
                  >
                    {val.toFixed(1)}
                  </div>
                ))
              )}
            </div>
          </div>

          <div
            className={`rounded-lg border p-3 text-center text-xs ${
              out.isDefective
                ? "border-data-err/35 bg-data-err/5 text-data-err"
                : "border-data-ok/35 bg-data-ok/5 text-data-ok"
            }`}
          >
            <div className="font-semibold">
              {out.isDefective ? "Pieza DEFECTUOSA" : "Pieza APTA"}
            </div>
            <div className="font-mono-tabular text-ink-secondary mt-0.5">
              Máx: {out.maxActivation.toFixed(2).replace(".", ",")} (umbral 1,20)
            </div>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="control-calidad-vision"
        missions={[
          {
            id: "vision-m1-detect",
            title: "Activa el detector adecuado",
            goal: "Cambia del kernel de suavizado a un detector de bordes o puntos que eleve la activación máxima ≥ 1,20.",
            hint: "Pulsa «Borde vertical» o «Detector de puntos» sobre la pieza con grieta.",
            satisfied: out.isDefective && kernelId !== "suavizado",
            progressLabel: `${VISION_KERNELS[kernelId].label} · máx ${out.maxActivation.toFixed(2).replace(".", ",")}`,
          },
          {
            id: "vision-m2-draw",
            title: "Pinta un defecto propio",
            goal: "Haz clic en al menos 2 píxeles de la pieza 10×10 para crear o modificar un defecto manualmente.",
            hint: "Pulsa cualquier celda blanca u oscura del primer cuadrado 10×10.",
            satisfied: editedPixels >= 2,
            progressLabel: `${editedPixels} / 2 píxeles editados`,
          },
        ]}
      />
    </div>
  );
}
