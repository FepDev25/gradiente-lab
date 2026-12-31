"use client";

import { useMemo, useState } from "react";
import {
  predictChurn,
  trainChurnForest,
  type ChurnInput,
} from "@/lib/cases/supervised";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const PRESETS: { id: string; label: string; input: ChurnInput }[] = [
  {
    id: "consolidado",
    label: "Cliente consolidado",
    input: {
      tenureMonths: 28,
      supportTickets: 1,
      monthlyUsageHours: 19,
      isAnnualPlan: 1,
    },
  },
  {
    id: "friccion",
    label: "Cuenta en fricción",
    input: {
      tenureMonths: 8,
      supportTickets: 5,
      monthlyUsageHours: 5.5,
      isAnnualPlan: 0,
    },
  },
  {
    id: "nuevo",
    label: "Nuevo con bajo uso",
    input: {
      tenureMonths: 2,
      supportTickets: 2,
      monthlyUsageHours: 2.5,
      isAnnualPlan: 0,
    },
  },
];

export function ChurnSimulator() {
  const [input, setInput] = useState<ChurnInput>(PRESETS[1].input);
  const forest = useMemo(() => trainChurnForest(15), []);
  const pred = useMemo(() => predictChurn(forest, input), [forest, input]);

  const maxAbsImpact = Math.max(
    0.1,
    ...pred.factorImpacts.map((f) => Math.abs(f.deltaProb))
  );

  const tierStyle =
    pred.riskTier === "Alto"
      ? {
          box: "border-data-err/35 bg-data-err/5",
          text: "text-data-err",
        }
      : pred.riskTier === "Moderado"
        ? {
            box: "border-data-b/35 bg-data-b/5",
            text: "text-data-b",
          }
        : {
            box: "border-data-ok/35 bg-data-ok/5",
            text: "text-data-ok",
          };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted mr-1">
          Perfiles de cuenta:
        </span>
        {PRESETS.map((p) => {
          const active =
            input.tenureMonths === p.input.tenureMonths &&
            input.supportTickets === p.input.supportTickets &&
            input.monthlyUsageHours === p.input.monthlyUsageHours &&
            input.isAnnualPlan === p.input.isAnnualPlan;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setInput(p.input)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-data-a bg-data-a/10 text-data-a"
                  : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Controles */}
        <div className="lg:col-span-5 space-y-4 rounded-xl border border-line bg-canvas p-4">
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="c-tenure" className="font-medium text-ink">
                Antigüedad como cliente
              </label>
              <span className="font-mono-tabular font-semibold text-ink-secondary">
                {input.tenureMonths} meses
              </span>
            </div>
            <input
              id="c-tenure"
              type="range"
              min={1}
              max={36}
              step={1}
              value={input.tenureMonths}
              onChange={(e) =>
                setInput((s) => ({
                  ...s,
                  tenureMonths: Number(e.target.value),
                }))
              }
              className="lab-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="c-tickets" className="font-medium text-ink">
                Tickets de soporte / mes
              </label>
              <span className="font-mono-tabular font-semibold text-ink-secondary">
                {input.supportTickets} ud
              </span>
            </div>
            <input
              id="c-tickets"
              type="range"
              min={0}
              max={8}
              step={1}
              value={input.supportTickets}
              onChange={(e) =>
                setInput((s) => ({
                  ...s,
                  supportTickets: Number(e.target.value),
                }))
              }
              className="lab-slider"
              style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="c-usage" className="font-medium text-ink">
                Uso mensual efectivo
              </label>
              <span className="font-mono-tabular font-semibold text-ink-secondary">
                {input.monthlyUsageHours.toFixed(1).replace(".", ",")} h/mes
              </span>
            </div>
            <input
              id="c-usage"
              type="range"
              min={0.5}
              max={28}
              step={0.5}
              value={input.monthlyUsageHours}
              onChange={(e) =>
                setInput((s) => ({
                  ...s,
                  monthlyUsageHours: Number(e.target.value),
                }))
              }
              className="lab-slider"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2">
            <span className="text-xs font-medium text-ink">Tipo de plan</span>
            <div className="inline-flex rounded-md border border-line bg-canvas p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setInput((s) => ({ ...s, isAnnualPlan: 0 }))}
                className={`rounded px-2.5 py-1 font-medium transition-colors ${
                  input.isAnnualPlan === 0
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-muted"
                }`}
              >
                Mensual
              </button>
              <button
                type="button"
                onClick={() => setInput((s) => ({ ...s, isAnnualPlan: 1 }))}
                className={`rounded px-2.5 py-1 font-medium transition-colors ${
                  input.isAnnualPlan === 1
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-muted"
                }`}
              >
                Anual
              </button>
            </div>
          </div>
        </div>

        {/* Salida */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className={`rounded-xl border p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${tierStyle.box}`}
          >
            <div>
              <div className="text-xs font-medium text-ink-muted">
                Probabilidad de baja (Random Forest · 15 árboles)
              </div>
              <div className="mt-1 font-mono-tabular text-3xl sm:text-4xl font-semibold text-ink">
                {(pred.probability * 100).toFixed(1).replace(".", ",")}%
              </div>
              <div className={`text-xs font-semibold ${tierStyle.text}`}>
                Riesgo {pred.riskTier}
              </div>
            </div>
            <div className="space-y-1 sm:text-right text-xs">
              <div className="text-ink-muted">Votación del comité</div>
              <div className="font-mono-tabular text-lg font-semibold text-ink">
                {pred.treeVotes} / {pred.totalTrees} árboles
              </div>
              <div className="text-ink-secondary">predicen cancelación</div>
            </div>
          </div>

          {/* Impacto marginal por factor */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex flex-wrap justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                Impacto marginal frente a la cuenta mediana (
                {(forest.baseProbability * 100).toFixed(0)}%)
              </span>
              <span className="text-ink-muted">
                Exactitud del bosque:{" "}
                <span className="font-mono-tabular font-semibold text-ink">
                  {(forest.accuracy * 100).toFixed(0)}%
                </span>
              </span>
            </div>

            <div className="space-y-3">
              {pred.factorImpacts.map((f) => {
                const widthPct = (Math.abs(f.deltaProb) / maxAbsImpact) * 50;
                const raisesRisk = f.deltaProb >= 0;
                return (
                  <div key={f.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-ink">{f.label}</span>
                      <span
                        className={`font-mono-tabular font-semibold ${
                          raisesRisk ? "text-data-err" : "text-data-ok"
                        }`}
                      >
                        {raisesRisk ? "+" : "−"}
                        {Math.abs(f.deltaProb * 100).toFixed(1).replace(".", ",")}{" "}
                        pts
                      </span>
                    </div>
                    <div className="relative h-2.5 w-full rounded-full bg-subtle overflow-hidden">
                      <div className="absolute left-1/2 top-0 h-full w-px bg-line-strong" />
                      <div
                        className={`absolute top-0 h-full rounded-full ${
                          raisesRisk ? "bg-data-err" : "bg-data-ok"
                        }`}
                        style={{
                          left: raisesRisk ? "50%" : `${50 - widthPct}%`,
                          width: `${Math.max(1, widthPct)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="border-t border-line pt-3 text-xs text-ink-secondary leading-relaxed">
              {pred.riskTier === "Alto"
                ? "Acción sugerida: contacto proactivo del equipo de éxito del cliente antes de la próxima renovación para resolver fricciones."
                : pred.riskTier === "Moderado"
                  ? "Acción sugerida: seguimiento automatizado y revisión de tickets abiertos sin ofrecer descuentos todavía."
                  : "Acción sugerida: cuenta sana; mantener experiencia habitual sin gastar presupuesto de retención."}
            </p>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="riesgo-abandono-churn"
        missions={[
          {
            id: "churn-m1-rescue",
            title: "Protege una cuenta reciente",
            goal: "Configura un cliente nuevo (antigüedad ≤ 12 meses) con riesgo de baja inferior al 35%.",
            hint: "Reduce los tickets de soporte a 0–1, sube el uso mensual por encima de 15 h y activa el plan anual.",
            satisfied: input.tenureMonths <= 12 && pred.probability < 0.35,
            progressLabel: `${input.tenureMonths} meses · ${(pred.probability * 100).toFixed(1).replace(".", ",")}% riesgo`,
          },
          {
            id: "churn-m2-annual",
            title: "El plan anual no blinda por completo",
            goal: "Encuentra una cuenta en plan anual cuya probabilidad de cancelación siga siendo ≥ 40%.",
            hint: "Selecciona «Anual», dispara los tickets de soporte (6–8) y reduce el uso mensual a ≤ 3 h.",
            satisfied: input.isAnnualPlan === 1 && pred.probability >= 0.4,
            progressLabel: `${input.isAnnualPlan === 1 ? "Anual" : "Mensual"} · ${(pred.probability * 100).toFixed(1).replace(".", ",")}% riesgo`,
          },
        ]}
      />
    </div>
  );
}
