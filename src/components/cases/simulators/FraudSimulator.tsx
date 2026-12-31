"use client";

import { useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import {
  evaluateFraudThreshold,
  fitFraudLogistic,
  predictFraud,
  type FraudInput,
} from "@/lib/cases/supervised";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const PRESETS: { id: string; label: string; input: FraudInput }[] = [
  {
    id: "cotidiana",
    label: "Compra cotidiana",
    input: { amount: 42, hour: 15, distanceKm: 3, isIntl: 0 },
  },
  {
    id: "sospechosa",
    label: "Pago nocturno sospechoso",
    input: { amount: 1180, hour: 3, distanceKm: 420, isIntl: 1 },
  },
  {
    id: "viaje",
    label: "Viaje internacional",
    input: { amount: 240, hour: 13, distanceKm: 180, isIntl: 1 },
  },
];

export function FraudSimulator() {
  const [input, setInput] = useState<FraudInput>(PRESETS[1].input);
  const [threshold, setThreshold] = useState<number>(0.3);

  const model = useMemo(() => fitFraudLogistic(), []);
  const bestThresholdCost = useMemo(() => {
    let min = Infinity;
    for (let t = 5; t <= 95; t += 5) {
      const m = evaluateFraudThreshold(model, t / 100, 15, 650);
      if (m.totalCost < min) min = m.totalCost;
    }
    return min;
  }, [model]);
  const metrics = useMemo(
    () => evaluateFraudThreshold(model, threshold, 15, 650),
    [model, threshold]
  );
  const pred = useMemo(
    () => predictFraud(model, input, threshold, 15, 650),
    [model, input, threshold]
  );

  const savings = metrics.allApproveCost - metrics.totalCost;

  return (
    <div className="space-y-5">
      {/* Perfiles en 1 clic */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted mr-1">
          Operaciones de prueba:
        </span>
        {PRESETS.map((p) => {
          const active =
            input.amount === p.input.amount &&
            input.hour === p.input.hour &&
            input.distanceKm === p.input.distanceKm &&
            input.isIntl === p.input.isIntl;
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
              <label htmlFor="f-amount" className="font-medium text-ink">
                Monto de la compra
              </label>
              <span className="font-mono-tabular font-semibold text-ink-secondary">
                {input.amount.toLocaleString("es-ES")} €
              </span>
            </div>
            <input
              id="f-amount"
              type="range"
              min={10}
              max={2500}
              step={10}
              value={input.amount}
              onChange={(e) =>
                setInput((s) => ({ ...s, amount: Number(e.target.value) }))
              }
              className="lab-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="f-hour" className="font-medium text-ink">
                Hora local
              </label>
              <span className="font-mono-tabular font-semibold text-ink-secondary">
                {String(input.hour).padStart(2, "0")}:00 h
              </span>
            </div>
            <input
              id="f-hour"
              type="range"
              min={0}
              max={23}
              step={1}
              value={input.hour}
              onChange={(e) =>
                setInput((s) => ({ ...s, hour: Number(e.target.value) }))
              }
              className="lab-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="f-dist" className="font-medium text-ink">
                Distancia al patrón habitual
              </label>
              <span className="font-mono-tabular font-semibold text-ink-secondary">
                {input.distanceKm} km
              </span>
            </div>
            <input
              id="f-dist"
              type="range"
              min={0}
              max={1200}
              step={10}
              value={input.distanceKm}
              onChange={(e) =>
                setInput((s) => ({ ...s, distanceKm: Number(e.target.value) }))
              }
              className="lab-slider"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2">
            <span className="text-xs font-medium text-ink">
              ¿Comercio internacional?
            </span>
            <button
              type="button"
              aria-pressed={input.isIntl === 1}
              onClick={() =>
                setInput((s) => ({ ...s, isIntl: s.isIntl === 1 ? 0 : 1 }))
              }
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                input.isIntl === 1
                  ? "border-data-b bg-data-b/12 text-data-b"
                  : "border-line bg-canvas text-ink-secondary"
              }`}
            >
              {input.isIntl === 1 ? "Sí" : "No"}
            </button>
          </div>

          <div className="border-t border-line pt-3 space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="f-tau" className="font-medium text-ink">
                Umbral de alerta (τ)
              </label>
              <span className="font-mono-tabular font-semibold text-data-b">
                {(threshold * 100).toFixed(0)}%
              </span>
            </div>
            <input
              id="f-tau"
              type="range"
              min={0.05}
              max={0.95}
              step={0.05}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="lab-slider"
              style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
            />
            <p className="text-xs text-ink-muted">
              Costes usados: falsa alarma (FP) = 15 € · fraude aprobado (FN) =
              650 €.
            </p>
          </div>
        </div>

        {/* Salida y matriz de confusión */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className={`rounded-xl border p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
              pred.alert
                ? "border-data-err/35 bg-data-err/5"
                : "border-data-ok/35 bg-data-ok/5"
            }`}
          >
            <div className="flex items-start gap-3">
              {pred.alert ? (
                <ShieldAlert className="h-6 w-6 shrink-0 text-data-err mt-0.5" />
              ) : (
                <ShieldCheck className="h-6 w-6 shrink-0 text-data-ok mt-0.5" />
              )}
              <div>
                <div className="text-xs font-medium text-ink-muted">
                  Probabilidad estimada de fraude
                </div>
                <div className="font-mono-tabular text-3xl font-semibold text-ink">
                  {(pred.probability * 100).toFixed(1).replace(".", ",")}%
                </div>
                <div
                  className={`text-xs font-semibold ${
                    pred.alert ? "text-data-err" : "text-data-ok"
                  }`}
                >
                  {pred.alert
                    ? `Alerta / revisión (supera τ = ${(threshold * 100).toFixed(0)}%)`
                    : `Aprobada automáticamente (< τ = ${(threshold * 100).toFixed(0)}%)`}
                </div>
              </div>
            </div>
            <div className="text-xs sm:text-right space-y-1 font-mono-tabular">
              <div className="text-ink-secondary">
                Coste esp. aprobar:{" "}
                <strong className="text-ink">
                  {pred.expectedCostApprove.toFixed(0)} €
                </strong>
              </div>
              <div className="text-ink-secondary">
                Coste esp. revisar:{" "}
                <strong className="text-ink">
                  {pred.expectedCostBlock.toFixed(1).replace(".", ",")} €
                </strong>
              </div>
            </div>
          </div>

          {/* Factores en log-odds */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-2.5">
            <div className="text-xs font-semibold text-ink">
              Contribución de cada señal (en log-odds)
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {pred.contributions.map((c) => (
                <div
                  key={c.label}
                  className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2 text-xs"
                >
                  <span className="text-ink-secondary">{c.label}</span>
                  <span
                    className={`font-mono-tabular font-semibold ${
                      c.logOdds >= 0 ? "text-data-err" : "text-data-ok"
                    }`}
                  >
                    {c.logOdds >= 0 ? "+" : "−"}
                    {Math.abs(c.logOdds).toFixed(2).replace(".", ",")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Impacto global del umbral en las 500 operaciones */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                Impacto de τ = {(threshold * 100).toFixed(0)}% en las 500
                transacciones (15 fraudes reales)
              </span>
              <span className="font-mono-tabular text-data-ok font-semibold">
                Ahorro vs aprobar todo:{" "}
                {savings >= 0 ? "+" : "−"}
                {Math.abs(savings).toLocaleString("es-ES")} €
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
              <MetricMini label="VP (frenados)" value={`${metrics.tp}`} tone="text-data-ok" />
              <MetricMini label="FN (escapados)" value={`${metrics.fn}`} tone="text-data-err" />
              <MetricMini label="FP (falsas alarmas)" value={`${metrics.fp}`} tone="text-data-b" />
              <MetricMini
                label="Coste total"
                value={`${metrics.totalCost.toLocaleString("es-ES")} €`}
                tone="text-ink"
              />
            </div>
            <div className="flex flex-wrap gap-4 border-t border-line pt-2.5 text-xs font-mono-tabular text-ink-secondary">
              <span>Accuracy: {(metrics.accuracy * 100).toFixed(1)}%</span>
              <span>Precisión: {(metrics.precision * 100).toFixed(1)}%</span>
              <span>Recall: {(metrics.recall * 100).toFixed(1)}%</span>
              <span>F1: {metrics.f1.toFixed(2).replace(".", ",")}</span>
            </div>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="deteccion-fraude"
        missions={[
          {
            id: "fraud-m1-cost",
            title: "Encuentra el umbral eficiente en costes",
            goal: `Mueve τ hasta acercarte a ≤ 500 € del coste mínimo posible (${bestThresholdCost.toLocaleString("es-ES")} €) en las 500 operaciones.`,
            hint: "Como un fraude escapado (650 €) cuesta mucho más que una falsa alarma (15 €), el óptimo suele estar muy por debajo de τ = 50%.",
            satisfied:
              metrics.totalCost <= bestThresholdCost + 500 &&
              metrics.totalCost < metrics.allApproveCost,
            progressLabel: `Coste: ${metrics.totalCost.toLocaleString("es-ES")} € (mín. ${bestThresholdCost.toLocaleString("es-ES")} €)`,
          },
          {
            id: "fraud-m2-borderline",
            title: "Construye una operación en zona gris",
            goal: "Ajusta monto, hora o distancia para que la probabilidad estimada de fraude quede entre 30% y 60%.",
            hint: "Parte de «Viaje internacional» y sube un poco el monto o acerca la hora a la madrugada.",
            satisfied: pred.probability >= 0.3 && pred.probability <= 0.6,
            progressLabel: `Probabilidad: ${(pred.probability * 100).toFixed(1).replace(".", ",")}%`,
          },
        ]}
      />
    </div>
  );
}

function MetricMini({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-lg border border-line bg-canvas px-3 py-2">
      <div className="text-ink-muted">{label}</div>
      <div className={`mt-0.5 font-mono-tabular text-base font-semibold ${tone}`}>
        {value}
      </div>
    </div>
  );
}
