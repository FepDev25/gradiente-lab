"use client";

import { useMemo, useState } from "react";
import {
  ACTION_ARROWS,
  isWarehouseCongested,
  trainWarehouseQLearning,
} from "@/lib/cases/extended";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

export function WarehouseRlSimulator() {
  const [episodes, setEpisodes] = useState(40);
  const [gamma, setGamma] = useState(0.9);
  const [congested, setCongested] = useState(true);

  const res = useMemo(
    () => trainWarehouseQLearning({ episodes, gamma, congested }),
    [episodes, gamma, congested]
  );

  const pathSet = new Set(res.path.map(([r, c]) => `${r},${c}`));
  const minVal = Math.min(...res.values.flat());
  const maxVal = Math.max(...res.values.flat());

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-xl border border-line bg-canvas p-4 space-y-3">
          <div className="text-xs font-semibold text-ink">
            Mapa de valores V(s) y política aprendida (5×5)
          </div>
          <div className="grid grid-cols-5 gap-1.5 max-w-[300px] mx-auto">
            {Array.from({ length: 5 }, (_, r) =>
              Array.from({ length: 5 }, (_, c) => {
                const isStart = r === 0 && c === 0;
                const isGoal = r === 4 && c === 4;
                const isJam = isWarehouseCongested(r, c);
                const onPath = pathSet.has(`${r},${c}`);
                const norm =
                  maxVal > minVal
                    ? (res.values[r][c] - minVal) / (maxVal - minVal)
                    : 0;
                return (
                  <div
                    key={`${r}-${c}`}
                    className={`aspect-square rounded-lg border flex flex-col items-center justify-center text-xs ${
                      isGoal
                        ? "border-data-ok bg-data-ok/20 text-data-ok font-semibold"
                        : isJam && congested
                          ? "border-data-err/50 bg-data-err/12 text-data-err"
                          : onPath
                            ? "border-data-a bg-data-a/15 text-data-a font-semibold"
                            : "border-line bg-surface text-ink"
                    }`}
                    style={
                      !isGoal && !(isJam && congested) && !onPath
                        ? { backgroundColor: `rgba(37, 99, 235, ${norm * 0.14})` }
                        : undefined
                    }
                  >
                    <span className="text-base leading-none">
                      {isGoal ? "★" : ACTION_ARROWS[res.policy[r][c]]}
                    </span>
                    <span className="font-mono-tabular text-[10px] opacity-80 mt-0.5">
                      {isStart ? "INI" : isGoal ? "+20" : res.values[r][c].toFixed(0)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
          <p className="text-[11px] text-ink-muted text-center">
            Azul = ruta aprendida · Rojo = pasillo congestionado ({congested ? "−7" : "−2"}) · ★ = meta (+20)
          </p>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-3.5 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-ink">Episodios de entrenamiento</span>
                <span className="font-mono-tabular font-semibold text-data-a">{episodes}</span>
              </div>
              <input type="range" min={10} max={200} step={10} value={episodes} onChange={(e) => setEpisodes(Number(e.target.value))} className="lab-slider" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-ink">Factor de descuento (γ)</span>
                <span className="font-mono-tabular font-semibold text-data-b">{gamma.toFixed(2).replace(".", ",")}</span>
              </div>
              <input type="range" min={0.4} max={0.98} step={0.02} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} className="lab-slider" style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties} />
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3">
              <span className="font-medium text-ink">Congestión central activa</span>
              <button
                type="button"
                aria-pressed={congested}
                onClick={() => setCongested((v) => !v)}
                className={`rounded-md border px-2.5 py-1 font-medium ${
                  congested
                    ? "border-data-err bg-data-err/10 text-data-err"
                    : "border-line bg-surface text-ink-secondary"
                }`}
              >
                {congested ? "Alta (−7)" : "Leve (−2)"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="text-ink-muted">Retorno política aprendida</div>
              <div className={`mt-1 font-mono-tabular text-2xl font-semibold ${res.reachedGoal && res.pathReward > res.naiveReward ? "text-data-ok" : "text-ink"}`}>
                {res.reachedGoal ? `${res.pathReward >= 0 ? "+" : ""}${res.pathReward} pts` : "Sin meta"}
              </div>
              <div className="text-ink-muted mt-0.5">{res.pathSteps} pasos</div>
            </div>
            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="text-ink-muted">Retorno ruta miope</div>
              <div className="mt-1 font-mono-tabular text-2xl font-semibold text-data-err">
                {res.naiveReward >= 0 ? "+" : ""}{res.naiveReward} pts
              </div>
              <div className="text-ink-muted mt-0.5">8 pasos (cruza atasco)</div>
            </div>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="rutas-almacen-rl"
        missions={[
          {
            id: "rl-m1-converge",
            title: "Supera a la ruta miope",
            goal: "Con congestión activa (−7), entrena episodios y γ hasta llegar a la meta logrando más retorno que la ruta miope.",
            hint: "Sube los episodios a ≥ 120 y mantén γ cerca de 0,90–0,96.",
            satisfied: congested && res.reachedGoal && res.pathReward > res.naiveReward,
            progressLabel: res.reachedGoal
              ? `Aprendida: ${res.pathReward} vs miope: ${res.naiveReward}`
              : "Aún no alcanza (4,4)",
          },
          {
            id: "rl-m2-gamma",
            title: "Explora la miopía (γ bajo)",
            goal: "Baja el factor de descuento a γ ≤ 0,55 para ver cómo se debilita la propagación de la meta hacia el inicio.",
            hint: "Desliza γ hacia la izquierda por debajo de 0,55.",
            satisfied: gamma <= 0.55,
            progressLabel: `γ = ${gamma.toFixed(2).replace(".", ",")}`,
          },
        ]}
      />
    </div>
  );
}
