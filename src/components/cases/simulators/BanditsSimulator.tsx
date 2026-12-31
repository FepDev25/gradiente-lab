"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  BANDIT_CAMPAIGN_SCENARIOS,
  BANDIT_VARIANTS,
  computeUcbScores,
  createInitialBanditState,
  stepBanditCampaign,
  type BanditCampaignScenarioId,
  type BanditCampaignState,
  type BanditPolicy,
} from "@/lib/cases/unsupervised-rl";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

export function BanditsSimulator() {
  const [scenarioId, setScenarioId] =
    useState<BanditCampaignScenarioId>("claro");
  const [strategy, setStrategy] = useState<BanditPolicy>("ucb1");
  const [epsilon, setEpsilon] = useState<number>(0.15);
  const [ucbC, setUcbC] = useState<number>(0.6);
  const [state, setState] = useState<BanditCampaignState>(() =>
    createInitialBanditState(4308)
  );

  const scenario = useMemo(
    () =>
      BANDIT_CAMPAIGN_SCENARIOS.find((s) => s.id === scenarioId) ??
      BANDIT_CAMPAIGN_SCENARIOS[0],
    [scenarioId]
  );

  const ucbScores = useMemo(
    () => computeUcbScores(state, ucbC),
    [state, ucbC]
  );

  const runSteps = (steps: number) => {
    setState((prev) =>
      stepBanditCampaign(prev, {
        strategy,
        epsilon,
        ucbC,
        steps,
        trueCtrs: scenario.trueCtrs,
      })
    );
  };

  const reset = (nextScenario?: BanditCampaignScenarioId) => {
    if (nextScenario) setScenarioId(nextScenario);
    setState(createInitialBanditState(4308));
  };

  const totalDiff = state.totalClicks - state.abBaselineClicks;

  // Curva de arrepentimiento acumulado
  const history = state.regretHistory;
  const maxStep = Math.max(100, state.step);
  const maxRegret = Math.max(5, ...history.map((h) => h.regret));
  const regretPath = history
    .map((h, i) => {
      const x = 28 + (h.step / maxStep) * 290;
      const y = 84 - (h.regret / maxRegret) * 66;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="space-y-5">
      {/* Selector de escenario */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-muted mr-1">
            Escenario:
          </span>
          {BANDIT_CAMPAIGN_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => reset(sc.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                scenarioId === sc.id
                  ? "border-data-a bg-data-a/10 text-data-a"
                  : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-lg border border-line bg-canvas p-0.5 text-xs">
          {(
            [
              { id: "ucb1", label: "UCB1" },
              { id: "epsilon-greedy", label: "ε-greedy" },
            ] as const
          ).map((pol) => (
            <button
              key={pol.id}
              type="button"
              onClick={() => setStrategy(pol.id)}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                strategy === pol.id
                  ? "bg-surface text-ink shadow-xs"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {pol.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Controles y ejecución */}
        <div className="lg:col-span-5 space-y-4 rounded-xl border border-line bg-canvas p-4">
          <p className="text-xs text-ink-secondary leading-relaxed">
            {scenario.description}
          </p>

          {strategy === "epsilon-greedy" ? (
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="b-eps" className="font-medium text-ink">
                  Exploración aleatoria (ε)
                </label>
                <span className="font-mono-tabular font-semibold text-data-b">
                  {(epsilon * 100).toFixed(0)}%
                </span>
              </div>
              <input
                id="b-eps"
                type="range"
                min={0.05}
                max={0.4}
                step={0.05}
                value={epsilon}
                onChange={(e) => setEpsilon(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
              />
            </div>
          ) : (
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="b-c" className="font-medium text-ink">
                  Peso de incertidumbre (c)
                </label>
                <span className="font-mono-tabular font-semibold text-data-a">
                  {ucbC.toFixed(2).replace(".", ",")}
                </span>
              </div>
              <input
                id="b-c"
                type="range"
                min={0.1}
                max={1.5}
                step={0.1}
                value={ucbC}
                onChange={(e) => setUcbC(Number(e.target.value))}
                className="lab-slider"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => runSteps(20)}
              className="rounded-lg border border-data-a bg-data-a px-3 py-2 text-xs font-semibold text-white hover:bg-data-a/90"
            >
              +20 impresiones
            </button>
            <button
              type="button"
              onClick={() => runSteps(100)}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-subtle"
            >
              +100
            </button>
            <button
              type="button"
              onClick={() => runSteps(600)}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-subtle"
            >
              Simular 600
            </button>
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:text-ink"
              aria-label="Reiniciar simulación"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar
            </button>
          </div>

          {/* Resumen frente a test A/B fijo */}
          <div className="grid grid-cols-2 gap-2 border-t border-line pt-3 text-xs">
            <div className="rounded-lg border border-line bg-surface p-2.5">
              <div className="text-ink-muted">Clics bandido</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-semibold text-ink">
                {state.totalClicks}
              </div>
              <div className="text-ink-muted font-mono-tabular">
                en {state.step} imp.
              </div>
            </div>
            <div className="rounded-lg border border-line bg-surface p-2.5">
              <div className="text-ink-muted">vs A/B fijo (33/33/33)</div>
              <div
                className={`mt-0.5 font-mono-tabular text-lg font-semibold ${
                  totalDiff >= 0 ? "text-data-ok" : "text-data-err"
                }`}
              >
                {totalDiff >= 0 ? "+" : "−"}
                {Math.abs(totalDiff)} clics
              </div>
              <div className="text-ink-muted font-mono-tabular">
                A/B: {state.abBaselineClicks} clics
              </div>
            </div>
          </div>
        </div>

        {/* Reparto de presupuesto y regret */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex flex-wrap justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                Reparto actual del presupuesto entre variantes
              </span>
              <span className="font-mono-tabular text-ink-muted">
                Total: {state.step} impresiones
              </span>
            </div>

            <div className="space-y-3">
              {BANDIT_VARIANTS.map((v, idx) => {
                const pulls = state.pulls[idx];
                const clicks = state.clicks[idx];
                const share = state.step > 0 ? (pulls / state.step) * 100 : 0;
                const ctr = pulls > 0 ? (clicks / pulls) * 100 : 0;
                const ucb = ucbScores[idx];
                return (
                  <div key={v.id} className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-ink">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full mr-1.5"
                          style={{ backgroundColor: v.color }}
                        />
                        {v.id} · {v.name}
                      </span>
                      <span className="font-mono-tabular text-ink-secondary">
                        {pulls} imp. ({share.toFixed(0)}%) · CTR{" "}
                        <strong className="text-ink">
                          {ctr.toFixed(1).replace(".", ",")}%
                        </strong>
                        {strategy === "ucb1" && pulls > 0 && (
                          <span className="text-ink-muted">
                            {" "}
                            · UCB {(ucb * 100).toFixed(1).replace(".", ",")}%
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${share}%`,
                          backgroundColor: v.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-ink">
                Arrepentimiento acumulado (regret)
              </span>
              <span className="font-mono-tabular text-data-b font-semibold">
                {state.cumulativeRegret.toFixed(1).replace(".", ",")} clics
                perdidos vs oráculo
              </span>
            </div>
            <svg
              viewBox="0 0 330 100"
              className="w-full h-auto"
              role="img"
              aria-label="Curva de arrepentimiento acumulado a lo largo de las impresiones"
            >
              <line x1="28" y1="18" x2="318" y2="18" stroke="#eef2f6" />
              <line x1="28" y1="51" x2="318" y2="51" stroke="#eef2f6" />
              <line x1="28" y1="84" x2="318" y2="84" stroke="#cbd5e1" />
              {history.length > 1 ? (
                <path
                  d={regretPath}
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              ) : (
                <text
                  x="173"
                  y="54"
                  textAnchor="middle"
                  fontSize="11"
                  fill="#6b7280"
                >
                  Pulsa «+20 impresiones» o «Simular 600» para iniciar
                </text>
              )}
              <text x="173" y="97" textAnchor="middle" fontSize="10" fill="#6b7280">
                Impresiones acumuladas (hasta {maxStep})
              </text>
            </svg>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="campanas-ab-bandits"
        missions={[
          {
            id: "bandit-m1-beat-ab",
            title: "Supera al test A/B clásico",
            goal: "Acumula al menos 100 impresiones logrando más clics totales que el reparto fijo 33/33/33.",
            hint: "Usa UCB1 (c = 0,60) o ε-greedy bajo en el escenario «Ganador claro» y pulsa «+100» o «Simular 600».",
            satisfied:
              state.step >= 100 && state.totalClicks > state.abBaselineClicks,
            progressLabel: `${state.step} imp. · diff vs A/B: ${totalDiff >= 0 ? "+" : "−"}${Math.abs(totalDiff)}`,
          },
          {
            id: "bandit-m2-trampa",
            title: "Pon a prueba el «Anuncio trampa»",
            goal: "Cambia al escenario «Anuncio trampa» y ejecuta al menos 200 impresiones para ver si descubre la variante C.",
            hint: "Selecciona el chip «Anuncio trampa» arriba y pulsa «Simular 600» o dos veces «+100».",
            satisfied: scenarioId === "trampa" && state.step >= 200,
            progressLabel: `Escenario: ${scenario.label} · ${state.step}/200 imp.`,
          },
        ]}
      />
    </div>
  );
}
