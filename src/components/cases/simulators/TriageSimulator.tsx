"use client";

import { useMemo, useState } from "react";
import { ArrowDown, CheckCircle2 } from "lucide-react";
import {
  traceClinicalTree,
  trainClinicalTree,
  type TriageInput,
} from "@/lib/cases/supervised";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const PRESETS: { id: string; label: string; input: TriageInput }[] = [
  {
    id: "estable",
    label: "Joven estable",
    input: { age: 29, systolicBp: 116, biomarker: 2.1 },
  },
  {
    id: "media",
    label: "Observación intermedia",
    input: { age: 56, systolicBp: 142, biomarker: 8.4 },
  },
  {
    id: "urgencia",
    label: "Urgencia prioritaria",
    input: { age: 71, systolicBp: 162, biomarker: 14.5 },
  },
];

const PRIORITY_STYLE = {
  Baja: {
    box: "border-data-ok/35 bg-data-ok/5",
    badge: "bg-data-ok/15 text-data-ok border-data-ok/30",
    bar: "bg-data-ok",
  },
  Media: {
    box: "border-data-b/35 bg-data-b/5",
    badge: "bg-data-b/15 text-data-b border-data-b/30",
    bar: "bg-data-b",
  },
  Alta: {
    box: "border-data-err/35 bg-data-err/5",
    badge: "bg-data-err/15 text-data-err border-data-err/30",
    bar: "bg-data-err",
  },
} as const;

export function TriageSimulator() {
  const [input, setInput] = useState<TriageInput>(PRESETS[1].input);
  const { tree } = useMemo(() => trainClinicalTree(3, 8), []);
  const trace = useMemo(() => traceClinicalTree(tree, input), [tree, input]);

  const style = PRIORITY_STYLE[trace.priority];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted mr-1">
          Casos de ejemplo:
        </span>
        {PRESETS.map((p) => {
          const active =
            input.age === p.input.age &&
            input.systolicBp === p.input.systolicBp &&
            input.biomarker === p.input.biomarker;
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
              <label htmlFor="t-age" className="font-medium text-ink">
                Edad del paciente
              </label>
              <span className="font-mono-tabular font-semibold text-ink-secondary">
                {input.age} años
              </span>
            </div>
            <input
              id="t-age"
              type="range"
              min={18}
              max={88}
              step={1}
              value={input.age}
              onChange={(e) =>
                setInput((s) => ({ ...s, age: Number(e.target.value) }))
              }
              className="lab-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="t-bp" className="font-medium text-ink">
                Presión arterial sistólica
              </label>
              <span className="font-mono-tabular font-semibold text-ink-secondary">
                {input.systolicBp} mmHg
              </span>
            </div>
            <input
              id="t-bp"
              type="range"
              min={95}
              max={190}
              step={1}
              value={input.systolicBp}
              onChange={(e) =>
                setInput((s) => ({ ...s, systolicBp: Number(e.target.value) }))
              }
              className="lab-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="t-bio" className="font-medium text-ink">
                Biomarcador inflamatorio
              </label>
              <span className="font-mono-tabular font-semibold text-ink-secondary">
                {input.biomarker.toFixed(1).replace(".", ",")} mg/L
              </span>
            </div>
            <input
              id="t-bio"
              type="range"
              min={0.5}
              max={20}
              step={0.5}
              value={input.biomarker}
              onChange={(e) =>
                setInput((s) => ({ ...s, biomarker: Number(e.target.value) }))
              }
              className="lab-slider"
              style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
            />
          </div>

          <p className="border-t border-line pt-3 text-xs text-ink-muted leading-relaxed">
            Simulación educativa basada en un árbol CART real entrenado con 180
            registros sintéticos (profundidad máxima 3). No sustituye una
            evaluación clínica real.
          </p>
        </div>

        {/* Ruta recorrida */}
        <div className="lg:col-span-7 space-y-4">
          <div className={`rounded-xl border p-4 sm:p-5 ${style.box}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-ink-muted">
                  Prioridad asignada por la hoja
                </div>
                <div className="mt-1 flex items-center gap-2.5">
                  <span className="font-editorial text-3xl font-semibold text-ink">
                    {trace.priority}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium font-mono-tabular ${style.badge}`}
                  >
                    n = {trace.leafSamples} casos similares
                  </span>
                </div>
              </div>
              <div className="space-y-1 text-xs font-mono-tabular">
                {(["Baja", "Media", "Alta"] as const).map((lbl, idx) => (
                  <div key={lbl} className="flex items-center gap-2">
                    <span className="w-11 text-ink-secondary">{lbl}</span>
                    <div className="h-2 w-24 rounded-full bg-surface border border-line overflow-hidden">
                      <div
                        className={`h-full ${PRIORITY_STYLE[lbl].bar}`}
                        style={{ width: `${trace.probabilities[idx] * 100}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-ink">
                      {(trace.probabilities[idx] * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="text-xs font-semibold text-ink">
              Ruta exacta seguida en el árbol ({trace.steps.length}{" "}
              {trace.steps.length === 1 ? "regla" : "reglas"})
            </div>

            <ol className="space-y-2">
              {trace.steps.map((step, idx) => (
                <li key={idx} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-data-a/12 font-mono-tabular font-semibold text-data-a">
                        {idx + 1}
                      </span>
                      <span className="font-medium text-ink">
                        ¿{step.featureLabel} {step.direction}{" "}
                        <span className="font-mono-tabular">
                          {step.threshold} {step.unit}
                        </span>
                        ?
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono-tabular">
                      <span className="text-ink-secondary">
                        Paciente: <strong className="text-ink">{step.patientValue}</strong>{" "}
                        {step.unit}
                      </span>
                      <span className="rounded bg-surface border border-line px-1.5 py-0.5 text-ink-muted">
                        Gini {step.gini.toFixed(2).replace(".", ",")}
                      </span>
                    </div>
                  </div>
                  {idx < trace.steps.length - 1 && (
                    <div className="flex justify-center text-ink-muted">
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  )}
                </li>
              ))}
              <li className="pt-1">
                <div className="flex items-center gap-2 rounded-lg border border-line bg-subtle/60 px-3.5 py-2.5 text-xs font-medium text-ink">
                  <CheckCircle2 className="h-4 w-4 text-data-ok shrink-0" />
                  <span>
                    Hoja final: prioridad <strong>{trace.priority}</strong>{" "}
                    basada en {trace.leafSamples} registros de entrenamiento.
                  </span>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="triaje-medico"
        missions={[
          {
            id: "triage-m1-alta",
            title: "Cruza al nivel de urgencia Alta",
            goal: "Ajusta edad, presión o biomarcador hasta que la hoja final clasifique al paciente como prioridad «Alta».",
            hint: "Prueba a elevar la presión arterial por encima de 155 mmHg y el biomarcador por encima de 12 mg/L.",
            satisfied: trace.priority === "Alta",
            progressLabel: `Prioridad: ${trace.priority}`,
          },
          {
            id: "triage-m2-baja",
            title: "Paciente joven con riesgo bajo",
            goal: "Encuentra un perfil de paciente de al menos 40 años que siga siendo clasificado como prioridad «Baja».",
            hint: "Mantén la presión sistólica controlada (~115 mmHg) y el biomarcador bajo (~2,0 mg/L) aunque subas la edad.",
            satisfied: input.age >= 40 && trace.priority === "Baja",
            progressLabel: `${input.age} años · ${trace.priority}`,
          },
        ]}
      />
    </div>
  );
}
