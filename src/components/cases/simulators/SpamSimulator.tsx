"use client";

import { useMemo, useState } from "react";
import { SPAM_VOCAB, predictSpamNaiveBayes } from "@/lib/cases/extended";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const PRESETS = [
  { id: "legit", label: "Reseña genuina", words: ["calidad", "envío", "excelente", "recomiendo"] },
  { id: "spam", label: "Spam claro", words: ["gratis", "premio", "urgente", "enlace", "clic"] },
  { id: "trampa", label: "Reseña con «oferta»", words: ["calidad", "envío", "excelente", "oferta"] },
] as const;

export function SpamSimulator() {
  const [selected, setSelected] = useState<string[]>([...PRESETS[2].words]);
  const [alpha, setAlpha] = useState<number>(0);

  const pred = useMemo(
    () => predictSpamNaiveBayes(selected, alpha),
    [selected, alpha]
  );

  const toggleWord = (word: string) => {
    setSelected((prev) =>
      prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word]
    );
  };

  const hasUnseenWord = selected.some(
    (w) => SPAM_VOCAB.find((t) => t.word === w)?.kind === "unseen"
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted mr-1">
          Mensajes de ejemplo:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelected([...p.words])}
            className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-xl border border-line bg-canvas p-4 space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-ink">
              Pulsa para activar o quitar palabras de la reseña
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SPAM_VOCAB.map((tok) => {
                const active = selected.includes(tok.word);
                const tone =
                  tok.kind === "spam"
                    ? active
                      ? "border-data-err bg-data-err/12 text-data-err"
                      : "border-line bg-surface text-ink-secondary"
                    : tok.kind === "ham"
                      ? active
                        ? "border-data-ok bg-data-ok/12 text-data-ok"
                        : "border-line bg-surface text-ink-secondary"
                      : active
                        ? "border-data-b bg-data-b/12 text-data-b"
                        : "border-line bg-surface text-ink-secondary";
                return (
                  <button
                    key={tok.word}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleWord(tok.word)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${tone}`}
                  >
                    {tok.word}
                    {tok.kind === "unseen" && (
                      <span className="ml-1 text-[10px] opacity-80">★</span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-ink-muted">
              ★ Palabras con conteo 0 en una de las clases (disparan colapso si α = 0).
            </p>
          </div>

          <div className="border-t border-line pt-3 space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="spam-alpha" className="font-medium text-ink">
                Suavizado de Laplace (α)
              </label>
              <span className="font-mono-tabular font-semibold text-data-a">
                α = {alpha.toFixed(1).replace(".", ",")}
              </span>
            </div>
            <input
              id="spam-alpha"
              type="range"
              min={0}
              max={3}
              step={0.5}
              value={alpha}
              onChange={(e) => setAlpha(Number(e.target.value))}
              className="lab-slider"
            />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div
            className={`rounded-xl border p-4 sm:p-5 ${
              pred.isSpam
                ? "border-data-err/35 bg-data-err/5"
                : "border-data-ok/35 bg-data-ok/5"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-ink-muted">
                  Probabilidad de spam
                </div>
                <div className="font-mono-tabular text-3xl sm:text-4xl font-semibold text-ink">
                  {(pred.probSpam * 100).toFixed(1).replace(".", ",")}%
                </div>
                <div
                  className={`text-xs font-semibold ${
                    pred.isSpam ? "text-data-err" : "text-data-ok"
                  }`}
                >
                  {pred.collapsedByZero
                    ? "Colapso por probabilidad cero (α = 0)"
                    : pred.isSpam
                      ? "Clasificada como SPAM"
                      : "Clasificada como LEGÍTIMA"}
                </div>
              </div>
              <div className="text-right font-mono-tabular text-xs text-ink-secondary">
                <div>Prior log-odds: {pred.logPriorOdds.toFixed(2).replace(".", ",")}</div>
                <div>Total log-odds: {pred.totalLogOdds.toFixed(2).replace(".", ",")}</div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4 space-y-2">
            <div className="text-xs font-semibold text-ink">
              Contribución por palabra (log-odds)
            </div>
            {pred.contributions.length === 0 ? (
              <p className="text-xs text-ink-muted">Activa al menos una palabra.</p>
            ) : (
              <div className="space-y-1.5">
                {pred.contributions.map((c) => (
                  <div
                    key={c.word}
                    className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs"
                  >
                    <span className="font-medium text-ink">«{c.word}»</span>
                    <span
                      className={`font-mono-tabular font-semibold ${
                        c.logOdds >= 0 ? "text-data-err" : "text-data-ok"
                      }`}
                    >
                      {c.hasZero && alpha === 0
                        ? "0 en una clase (colapso)"
                        : `${c.logOdds >= 0 ? "+" : "−"}${Math.abs(c.logOdds).toFixed(2).replace(".", ",")}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="filtro-spam-resenas"
        missions={[
          {
            id: "spam-m1-laplace",
            title: "Rescata el filtro con Laplace",
            goal: "Incluye una palabra rara (★ como «oferta» o «factura») y sube α ≥ 1,0 para eliminar el colapso por cero.",
            hint: "Usa el preset «Reseña con oferta» y desliza α hasta 1,0 o más.",
            satisfied: hasUnseenWord && alpha >= 1 && !pred.collapsedByZero,
            progressLabel: `α = ${alpha.toFixed(1).replace(".", ",")} · ★: ${hasUnseenWord ? "Sí" : "No"}`,
          },
          {
            id: "spam-m2-borderline",
            title: "Mensaje ambiguo (zona gris)",
            goal: "Combina palabras de spam y legítimas (con α ≥ 0,5) hasta que la probabilidad quede entre 25% y 75%.",
            hint: "Prueba a mezclar 1 palabra de spam (ej. «gratis») con 1 palabra positiva (ej. «calidad»).",
            satisfied: alpha >= 0.5 && pred.probSpam >= 0.25 && pred.probSpam <= 0.75,
            progressLabel: `Prob. spam: ${(pred.probSpam * 100).toFixed(1).replace(".", ",")}%`,
          },
        ]}
      />
    </div>
  );
}
