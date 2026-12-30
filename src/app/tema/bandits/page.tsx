"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  BANDIT_SCENARIOS,
  runBanditSimulation,
  type BanditScenarioId,
  type BanditStrategy,
} from "@/lib/ml/rl";

export default function BanditsLabPage() {
  const [scenarioId, setScenarioId] = useState<BanditScenarioId>("claro");
  const [strategy, setStrategy] = useState<BanditStrategy>("ucb1");
  const [steps, setSteps] = useState(120);
  const [epsilon, setEpsilon] = useState(0.12);
  const [ucbC, setUcbC] = useState(1.2);
  const [revealTruth, setRevealTruth] = useState(true);

  const scenario = useMemo(
    () => BANDIT_SCENARIOS.find((s) => s.id === scenarioId) ?? BANDIT_SCENARIOS[0],
    [scenarioId]
  );

  const simEps = useMemo(
    () =>
      runBanditSimulation({
        trueMeans: scenario.trueMeans,
        strategy: "epsilon-greedy",
        epsilon,
        ucbC,
        steps,
        seed: 101,
      }),
    [scenario.trueMeans, epsilon, ucbC, steps]
  );

  const simUcb = useMemo(
    () =>
      runBanditSimulation({
        trueMeans: scenario.trueMeans,
        strategy: "ucb1",
        epsilon,
        ucbC,
        steps,
        seed: 101,
      }),
    [scenario.trueMeans, epsilon, ucbC, steps]
  );

  const simTh = useMemo(
    () =>
      runBanditSimulation({
        trueMeans: scenario.trueMeans,
        strategy: "thompson",
        epsilon,
        ucbC,
        steps,
        seed: 101,
      }),
    [scenario.trueMeans, epsilon, ucbC, steps]
  );

  const activeSim =
    strategy === "epsilon-greedy" ? simEps : strategy === "ucb1" ? simUcb : simTh;

  const challenges: GuidedChallenge[] = [
    {
      id: "explotacion-pura",
      title: "Explotación pura (ε = 0)",
      description:
        "Carga Trampa inicial con ε-greedy y ε = 0.00 para observar el riesgo de no explorar.",
      observation:
        "El agente prueba una vez el brazo 1 (mediocre), tiene suerte al inicio y se queda atrapado allí mientras el regret acumulado crece en línea recta.",
      apply: () => {
        setScenarioId("trampa");
        setStrategy("epsilon-greedy");
        setEpsilon(0);
        setSteps(140);
        setRevealTruth(true);
      },
    },
    {
      id: "mucha-exploracion",
      title: "Explorar demasiado sale caro",
      description:
        "Sube ε a 0.40 en Ganador claro y mira el porcentaje de tiradas óptimas.",
      observation:
        "Aunque ya sabe cuál es el mejor brazo, gasta el 40 % del tiempo probando opciones malas y dispara su regret innecesariamente.",
      apply: () => {
        setScenarioId("claro");
        setStrategy("epsilon-greedy");
        setEpsilon(0.4);
        setSteps(160);
      },
    },
    {
      id: "ucb-thompson",
      title: "UCB1 y Thompson se autorregulan",
      description:
        "Compara las 3 curvas de regret en Brazos parejos tras 180 tiradas.",
      observation:
        "Thompson Sampling y UCB1 reducen su exploración conforme ganan confianza, aplanando su curva de regret frente al gasto constante de ε-greedy.",
      apply: () => {
        setScenarioId("parejo");
        setStrategy("thompson");
        setEpsilon(0.15);
        setSteps(180);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Refuerzo y Series"
      title="Multi-Armed Bandits"
      difficulty="Básico"
      conceptIds={["exploracion-explotacion", "parametro-hiperparametro", "distribucion-normal"]}
      challenges={challenges}
      intuition={
        <p>
          Tienes 4 botones con recompensas desconocidas. ¿Pruebas uno nuevo para aprender
          (<ConceptTerm id="exploracion-explotacion">explorar</ConceptTerm>) o repites el que mejor te fue (<strong>explotar</strong>)?
          Ajusta el <ConceptTerm id="parametro-hiperparametro">hiperparámetro</ConceptTerm> ε o
          compara el enfoque probabilístico de <strong>UCB1</strong> y{" "}
          <strong>Thompson Sampling</strong>.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {BANDIT_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    aria-pressed={scenarioId === sc.id}
                    onClick={() => setScenarioId(sc.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                      scenarioId === sc.id
                        ? "border-data-a bg-data-a text-white"
                        : "border-line bg-canvas text-ink-secondary"
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setRevealTruth((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary"
              >
                {revealTruth ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {revealTruth ? "Ocultar medias reales" : "Revelar medias reales"}
              </button>
            </div>
            <p className="text-sm text-ink-secondary">{scenario.description}</p>

            {/* 4 brazos visuales */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {activeSim.arms.map((arm) => {
                const isBest =
                  arm.trueMean === Math.max(...scenario.trueMeans);
                return (
                  <div
                    key={arm.arm}
                    className="rounded-xl border border-line bg-canvas p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-ink">
                        Brazo {arm.arm + 1}
                      </span>
                      {revealTruth && isBest && (
                        <span className="rounded-full bg-data-ok/15 px-2 py-0.5 text-xs font-semibold text-data-ok">
                          Óptimo
                        </span>
                      )}
                    </div>
                    <div className="relative h-28 rounded-lg border border-line bg-surface overflow-hidden">
                      <div
                        className="absolute bottom-0 inset-x-0 bg-data-a/75 transition-all duration-300"
                        style={{ height: `${arm.estimatedMean * 100}%` }}
                      />
                      {revealTruth && (
                        <div
                          className="absolute inset-x-0 border-t-2 border-dashed border-data-b"
                          style={{ bottom: `${arm.trueMean * 100}%` }}
                        />
                      )}
                    </div>
                    <div className="space-y-0.5 text-xs font-mono-tabular">
                      <div className="flex justify-between">
                        <span className="text-ink-muted">Est.</span>
                        <span className="font-semibold text-ink">
                          {arm.estimatedMean.toFixed(2)}
                        </span>
                      </div>
                      {revealTruth && (
                        <div className="flex justify-between">
                          <span className="text-ink-muted">Real</span>
                          <span className="font-semibold text-data-b">
                            {arm.trueMean.toFixed(2)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-ink-muted">Tiradas</span>
                        <span className="text-ink">{arm.pulls}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <MetricCurve
              title="Regret acumulado (más bajo es mejor)"
              xLabel="Tirada"
              yLabel="Regret"
              height={175}
              series={[
                { id: "eps", label: "ε-greedy", color: "#DC2626", values: simEps.regretCurve },
                { id: "ucb", label: "UCB1", color: "#2563EB", values: simUcb.regretCurve },
                { id: "th", label: "Thompson", color: "#059669", values: simTh.regretCurve },
              ]}
            />
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-ink">Estrategia inspeccionada</h2>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "epsilon-greedy", label: "ε-greedy" },
                  { id: "ucb1", label: "UCB1" },
                  { id: "thompson", label: "Thompson" },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={strategy === st.id}
                  onClick={() => setStrategy(st.id)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-semibold ${
                    strategy === st.id
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bd-steps" className="font-medium text-ink">Horizonte de tiradas</label>
                <span className="font-mono-tabular font-semibold text-ink">{steps}</span>
              </div>
              <input id="bd-steps" type="range" min={20} max={200} step={10} value={steps} onChange={(e) => setSteps(Number(e.target.value))} className="lab-slider" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bd-eps" className="font-medium text-ink">Exploración (ε-greedy)</label>
                <span className="font-mono-tabular font-semibold text-data-err">{epsilon.toFixed(2)}</span>
              </div>
              <input id="bd-eps" type="range" min={0} max={0.4} step={0.02} value={epsilon} onChange={(e) => setEpsilon(Number(e.target.value))} className="lab-slider" style={{ "--slider-accent": "var(--data-err)" } as React.CSSProperties} />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bd-c" className="font-medium text-ink">Confianza UCB1 (c)</label>
                <span className="font-mono-tabular font-semibold text-data-a">{ucbC.toFixed(1)}</span>
              </div>
              <input id="bd-c" type="range" min={0.4} max={2.8} step={0.2} value={ucbC} onChange={(e) => setUcbC(Number(e.target.value))} className="lab-slider" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-line bg-canvas p-2.5">
              <div className="text-xs text-ink-muted">Recomp.</div>
              <div className="mt-1 font-mono-tabular text-lg font-bold text-data-ok">
                {activeSim.totalReward}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-2.5">
              <div className="text-xs text-ink-muted">Regret</div>
              <div className="mt-1 font-mono-tabular text-lg font-bold text-data-err">
                {activeSim.totalRegret.toFixed(1)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-2.5">
              <div className="text-xs text-ink-muted">% Óptimo</div>
              <div className="mt-1 font-mono-tabular text-lg font-bold text-data-a">
                {(activeSim.optimalRate * 100).toFixed(0)} %
              </div>
            </div>
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Criterio UCB1</h3>
            <MathFormula
              display
              latex={"a_t = \\arg\\max_a \\left( Q_t(a) + c\\,\\sqrt{\\frac{2\\ln t}{N_t(a)}} \\right)"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Aplicaciones reales</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Los bandits reemplazan pruebas A/B lentas en selección de anuncios, recomendaciones
              de noticias y optimización clínica, reduciendo las pérdidas mientras siguen
              aprendiendo qué opción funciona mejor.
            </p>
          </div>
        </div>
      }
    />
  );
}
