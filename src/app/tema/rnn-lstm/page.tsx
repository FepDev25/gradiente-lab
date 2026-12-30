"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  SEQUENCE_PRESETS,
  simulateRnnVsLstm,
  type SequencePresetId,
} from "@/lib/ml/deep";

export default function RnnLstmLabPage() {
  const [presetId, setPresetId] = useState<SequencePresetId>("memoria-larga");
  const [activeStep, setActiveStep] = useState(9);
  const [rnnDecay, setRnnDecay] = useState(0.68);
  const [forgetBias, setForgetBias] = useState(1.2);

  const preset = useMemo(
    () => SEQUENCE_PRESETS.find((p) => p.id === presetId) ?? SEQUENCE_PRESETS[0],
    [presetId]
  );

  const trace = useMemo(
    () => simulateRnnVsLstm(presetId, { rnnDecay, forgetBias }),
    [presetId, rnnDecay, forgetBias]
  );

  const safeIdx = Math.max(0, Math.min(trace.length - 1, activeStep));
  const current = trace[safeIdx];
  const lastStep = trace[trace.length - 1];

  const stepNums = useMemo(() => trace.map((s) => s.step + 1), [trace]);
  const rnnRetSeries = useMemo(() => trace.map((s) => s.rnnRetention), [trace]);
  const lstmRetSeries = useMemo(() => trace.map((s) => s.lstmRetention), [trace]);

  const challenges: GuidedChallenge[] = [
    {
      id: "amnesia-rnn",
      title: "Amnesia en RNN simple",
      description:
        "En Memoria larga, compara el recuerdo de «Madrid» al llegar al final de la oración.",
      observation:
        "Al multiplicarse repetidamente por un factor menor que 1, la memoria de la RNN simple cae cerca de 0 % mientras la celda LSTM conserva gran parte del contexto.",
      apply: () => {
        setPresetId("memoria-larga");
        setRnnDecay(0.62);
        setForgetBias(1.4);
        setActiveStep(9);
      },
    },
    {
      id: "cerrar-forget",
      title: "Cerrar la compuerta Forget",
      description:
        "Baja el sesgo de olvido LSTM a −1.2 para ver qué pasa si la compuerta se cierra.",
      observation:
        "Si Forget queda cerca de 0, incluso una LSTM borra su cinta transportadora. Por eso en la práctica se inicializa con sesgo positivo.",
      apply: () => {
        setPresetId("memoria-larga");
        setForgetBias(-1.2);
        setActiveStep(9);
      },
    },
    {
      id: "cambio-tema",
      title: "Olvido selectivo con «pero»",
      description:
        "Cambia a Cambio de tema e inspecciona el token «pero» en el paso 6.",
      observation:
        "La compuerta Forget cae justo en la conjunción para descartar la valoración negativa del hotel y dejar espacio al nuevo contexto del servicio.",
      apply: () => {
        setPresetId("cambio-tema");
        setForgetBias(1.0);
        setActiveStep(5);
      },
    },
  ];

  const gateBars = [
    { label: "Forget (fₜ) — qué conservar", value: current.forgetGate, color: "#D97706" },
    { label: "Input (iₜ) — cuánto escribir", value: current.inputGate, color: "#2563EB" },
    { label: "Output (oₜ) — qué exponer", value: current.outputGate, color: "#059669" },
  ];

  return (
    <LabLayout
      moduleLabel="Deep Learning"
      title="RNN y LSTM"
      difficulty="Avanzado"
      conceptIds={["vanishing-gradient", "regla-cadena", "gradiente", "vector-espacio"]}
      challenges={challenges}
      intuition={
        <p>
          Una RNN simple sobrescribe su memoria en cada palabra y sufre el{" "}
          <ConceptTerm id="vanishing-gradient">desvanecimiento del gradiente</ConceptTerm>. Una <strong>LSTM</strong> protege
          el <ConceptTerm id="vector-espacio">estado de celda cₜ</ConceptTerm> mediante tres
          compuertas que deciden qué olvidar, qué añadir y qué mostrar en cada paso.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {SEQUENCE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={presetId === p.id}
                  onClick={() => setPresetId(p.id)}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                    presetId === p.id
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-ink-secondary">{preset.description}</p>

            {/* Tira de tokens clicables */}
            <div className="flex flex-wrap gap-1.5">
              {preset.tokens.map((tok, i) => {
                const isActive = i === safeIdx;
                const isKey = i === preset.keyTokenIdx;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveStep(i)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "border-ink bg-ink text-white"
                        : isKey
                        ? "border-data-b bg-data-b/12 text-ink"
                        : i < safeIdx
                        ? "border-data-a/25 bg-data-a/5 text-ink-secondary"
                        : "border-line bg-canvas text-ink-muted"
                    }`}
                  >
                    {tok}
                    {isKey && !isActive && <span className="ml-1 text-data-b">★</span>}
                  </button>
                );
              })}
            </div>

            {/* Compuertas LSTM en el paso actual */}
            <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-ink">
                  Compuertas LSTM en paso {safeIdx + 1}: «{current.token}»
                </h2>
                <span className="font-mono-tabular text-xs text-ink-muted">
                  cₜ = {current.cellC.toFixed(2)} · hₜ = {current.lstmH.toFixed(2)}
                </span>
              </div>
              <div className="space-y-2.5">
                {gateBars.map((g) => (
                  <div key={g.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-ink-secondary">{g.label}</span>
                      <span className="font-mono-tabular font-semibold text-ink">
                        {(g.value * 100).toFixed(0)} %
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${g.value * 100}%`, backgroundColor: g.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <MetricCurve
              title="Retención del token clave (★) a lo largo de la oración"
              xLabel="Paso (token)"
              yLabel="Memoria %"
              xValues={stepNums}
              highlightX={safeIdx + 1}
              height={175}
              formatY={(v) => `${v.toFixed(0)}%`}
              series={[
                { id: "lstm", label: "LSTM", color: "#059669", values: lstmRetSeries },
                { id: "rnn", label: "RNN simple", color: "#DC2626", values: rnnRetSeries },
              ]}
            />
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          <div className="space-y-2.5">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-ink">Paso de la secuencia</span>
              <span className="font-mono-tabular font-bold text-data-a">
                {safeIdx + 1} / {trace.length}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={safeIdx <= 0}
                onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-canvas px-3 py-2 text-sm font-medium disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Anterior
              </button>
              <button
                type="button"
                disabled={safeIdx >= trace.length - 1}
                onClick={() => setActiveStep((s) => Math.min(trace.length - 1, s + 1))}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-canvas px-3 py-2 text-sm font-medium disabled:opacity-40"
              >
                Siguiente <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="rnn-decay" className="font-medium text-ink">
                  Retención recurrente RNN (wₕ)
                </label>
                <span className="font-mono-tabular font-semibold text-data-err">
                  {rnnDecay.toFixed(2)}
                </span>
              </div>
              <input
                id="rnn-decay"
                type="range"
                min={0.35}
                max={0.95}
                step={0.02}
                value={rnnDecay}
                onChange={(e) => setRnnDecay(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-err)" } as React.CSSProperties}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="lstm-bias" className="font-medium text-ink">
                  Sesgo de olvido LSTM (b_f)
                </label>
                <span className="font-mono-tabular font-semibold text-data-b">
                  {forgetBias >= 0 ? "+" : ""}
                  {forgetBias.toFixed(1)}
                </span>
              </div>
              <input
                id="lstm-bias"
                type="range"
                min={-1.5}
                max={2.5}
                step={0.1}
                value={forgetBias}
                onChange={(e) => setForgetBias(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Recuerdo final RNN</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold text-data-err">
                {lastStep.rnnRetention.toFixed(1)} %
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Recuerdo final LSTM</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold text-data-ok">
                {lastStep.lstmRetention.toFixed(1)} %
              </div>
            </div>
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Actualización de la celda LSTM</h3>
            <MathFormula display latex={"c_t = f_t \\odot c_{t-1} + i_t \\odot \\tilde{c}_t"} />
            <MathFormula display latex={"h_t = o_t \\odot \\tanh(c_t)"} />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Por qué aparecieron los Transformers</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Aunque LSTM resolvió gran parte de la memoria larga, procesa las palabras{" "}
              <strong>en fila</strong> (una tras otra). Self-Attention procesa todas las palabras
              en paralelo y conecta dos tokens lejanos en un solo salto.
            </p>
          </div>
        </div>
      }
    />
  );
}
