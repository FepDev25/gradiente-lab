"use client";

import { useMemo, useState } from "react";
import {
  SUPPORT_TICKETS,
  runTicketAttention,
  type TicketId,
} from "@/lib/cases/extended";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

export function AttentionSupportSimulator() {
  const [ticketId, setTicketId] = useState<TicketId>("caida");
  const [selectedTokIdx, setSelectedTokIdx] = useState(1);
  const [temperature, setTemperature] = useState(0.9);

  const res = useMemo(
    () => runTicketAttention(ticketId, temperature),
    [ticketId, temperature]
  );

  const safeIdx = Math.min(selectedTokIdx, res.ticket.tokens.length - 1);
  const rowWeights = res.weights[safeIdx] ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {SUPPORT_TICKETS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTicketId(t.id);
                setSelectedTokIdx(t.id === "negacion" ? 4 : 1);
              }}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                ticketId === t.id
                  ? "border-data-a bg-data-a/10 text-data-a"
                  : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-ink-muted">Temperatura T:</span>
          <input
            type="range"
            min={0.3}
            max={2.0}
            step={0.1}
            value={temperature}
            onChange={(e) => setTemperature(Number(e.target.value))}
            className="lab-slider w-28"
          />
          <span className="font-mono-tabular font-semibold text-data-b w-8">
            {temperature.toFixed(1).replace(".", ",")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-line bg-canvas p-4 space-y-4">
          <div className="text-xs font-semibold text-ink">
            Haz clic en cualquier palabra para ver a cuáles atiende más
          </div>
          <div className="flex flex-wrap gap-2">
            {res.ticket.tokens.map((tok, idx) => {
              const weight = rowWeights[idx] ?? 0;
              const isQuery = idx === safeIdx;
              return (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  onClick={() => setSelectedTokIdx(idx)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                    isQuery
                      ? "border-data-a bg-data-a text-white"
                      : "border-line text-ink"
                  }`}
                  style={
                    !isQuery
                      ? { backgroundColor: `rgba(217, 119, 6, ${weight * 0.65})` }
                      : undefined
                  }
                >
                  {tok}
                  {!isQuery && (
                    <span className="ml-1.5 font-mono-tabular text-[11px] opacity-80">
                      {(weight * 100).toFixed(0)}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-2 border-t border-line pt-3">
            <div className="text-xs text-ink-muted">
              Distribución de atención desde <strong className="text-ink">«{res.ticket.tokens[safeIdx]}»</strong>
            </div>
            {res.ticket.tokens.map((tok, idx) => {
              const w = rowWeights[idx] ?? 0;
              return (
                <div key={`${tok}-bar-${idx}`} className="flex items-center gap-2 text-xs">
                  <span className="w-24 truncate font-medium text-ink">{tok}</span>
                  <div className="h-2.5 flex-1 rounded-full bg-surface border border-line overflow-hidden">
                    <div
                      className="h-full rounded-full bg-data-b transition-all duration-200"
                      style={{ width: `${Math.max(2, w * 100)}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono-tabular text-ink-secondary">
                    {(w * 100).toFixed(0)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3 text-xs">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-1.5">
            <div className="text-ink-muted">Prioridad Self-Attention</div>
            <div
              className={`font-editorial text-2xl font-semibold ${
                res.priority === "Crítica" ? "text-data-err" : "text-data-ok"
              }`}
            >
              {res.priority}
            </div>
            <div className="font-mono-tabular text-ink-secondary">
              Score contextual: {(res.attentionScore * 100).toFixed(0)}% (real: {res.ticket.truePriority})
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4 space-y-1.5">
            <div className="text-ink-muted">Comparativa Bag-of-Words (sin contexto)</div>
            <div className="font-mono-tabular text-lg font-semibold text-ink">
              {(res.bowScore * 100).toFixed(0)}% · {res.bowPriority}
            </div>
            <p className="text-ink-secondary leading-relaxed">
              {res.ticket.id === "negacion"
                ? "BoW falla al ver «cobro» y «duplicado». Self-Attention atenúa la urgencia gracias a la presencia de «no»."
                : "Ambos detectan palabras fuertes, pero atención concentra la señal entre el problema y el marco temporal."}
            </p>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="resumen-atencion-soporte"
        missions={[
          {
            id: "att-m1-negation",
            title: "Inspecciona el efecto de la negación",
            goal: "Selecciona el ticket «Falsa alarma (negada)» y enfoca la palabra «cobro» o «duplicado» para ver cómo mira a «no».",
            hint: "Pulsa el chip «Falsa alarma (negada)» y haz clic en la palabra «cobro» o «duplicado».",
            satisfied:
              ticketId === "negacion" &&
              (res.ticket.tokens[safeIdx] === "cobro" ||
                res.ticket.tokens[safeIdx] === "duplicado"),
            progressLabel: `Ticket: ${res.ticket.label} · foco «${res.ticket.tokens[safeIdx]}»`,
          },
          {
            id: "att-m2-sharp",
            title: "Concentra la atención (T baja)",
            goal: "Reduce la temperatura a T ≤ 0,5 para afilar softmax y hacer que algún peso de atención supere el 35%.",
            hint: "Mueve el deslizador «Temperatura T» hacia la izquierda hasta 0,5 o menos.",
            satisfied: temperature <= 0.5 && res.maxWeight >= 0.35,
            progressLabel: `T = ${temperature.toFixed(1).replace(".", ",")} · peso máx ${(res.maxWeight * 100).toFixed(0)}%`,
          },
        ]}
      />
    </div>
  );
}
