"use client";

import { useState } from "react";
import { CheckCircle2, ClipboardCheck, RotateCcw, XCircle } from "lucide-react";
import { getCaseQuizQuestions } from "@/data/cases/exercises";
import { useHasHydrated, useProgressStore } from "@/store/useProgressStore";

interface CaseProductionQuizProps {
  caseSlug: string;
}

export function CaseProductionQuiz({ caseSlug }: CaseProductionQuizProps) {
  const questions = getCaseQuizQuestions(caseSlug);
  const hydrated = useHasHydrated();
  const completedIds = useProgressStore(
    (state) => state.completedCaseChallenges[caseSlug]
  );
  const markCompleted = useProgressStore(
    (state) => state.markCaseChallengeCompleted
  );

  const [selected, setSelected] = useState<Record<string, string>>({});

  if (questions.length === 0) return null;

  const solvedSet = new Set(hydrated ? (completedIds ?? []) : []);
  const solvedCount = questions.filter((q) => solvedSet.has(q.id)).length;

  const handleSelect = (questionId: string, optionId: string, correctId: string) => {
    setSelected((prev) => ({ ...prev, [questionId]: optionId }));
    if (optionId === correctId) {
      markCompleted(caseSlug, questionId);
    }
  };

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-data-b">
            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Mini-reto de criterio en producción</span>
          </div>
          <h3 className="font-editorial text-2xl font-semibold text-ink">
            ¿Qué harías si esto ocurre en un despliegue real?
          </h3>
        </div>
        <span className="rounded-full border border-line bg-canvas px-3 py-1 font-mono-tabular text-xs font-medium text-ink-secondary">
          {solvedCount} / {questions.length} superadas
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {questions.map((q, qIdx) => {
          const picked = selected[q.id];
          const isPersistedSolved = solvedSet.has(q.id);
          const isCorrect = picked === q.correctOptionId || (!picked && isPersistedSolved);
          const isWrong = Boolean(picked && picked !== q.correctOptionId);

          return (
            <div
              key={q.id}
              className="flex flex-col rounded-xl border border-line bg-canvas p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono-tabular text-xs font-semibold text-data-a">
                  Pregunta {qIdx + 1}
                </span>
                {isPersistedSolved && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-data-ok/35 bg-data-ok/10 px-2 py-0.5 text-[11px] font-medium text-data-ok">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Superada
                  </span>
                )}
              </div>

              <p className="text-sm font-medium text-ink leading-relaxed">
                {q.prompt}
              </p>

              <div className="space-y-2">
                {q.options.map((opt) => {
                  const isThisPicked = picked === opt.id;
                  const isThisRight = opt.id === q.correctOptionId;
                  let style =
                    "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink";
                  if (isThisPicked && isThisRight) {
                    style = "border-data-ok bg-data-ok/10 text-ink";
                  } else if (isThisPicked && !isThisRight) {
                    style = "border-data-err bg-data-err/10 text-ink";
                  } else if (!picked && isPersistedSolved && isThisRight) {
                    style = "border-data-ok/50 bg-data-ok/5 text-ink";
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelect(q.id, opt.id, q.correctOptionId)}
                      className={`w-full rounded-lg border px-3 py-2.5 text-left text-xs leading-relaxed transition-colors ${style}`}
                    >
                      <span className="font-mono-tabular font-semibold uppercase mr-2 text-ink-muted">
                        {opt.id}.
                      </span>
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {(isCorrect || isWrong) && (
                <div
                  className={`mt-auto rounded-lg border p-3 text-xs leading-relaxed space-y-1.5 ${
                    isCorrect
                      ? "border-data-ok/35 bg-data-ok/5 text-ink-secondary"
                      : "border-data-err/35 bg-data-err/5 text-ink-secondary"
                  }`}
                >
                  <div
                    className={`flex items-center justify-between gap-2 font-semibold ${
                      isCorrect ? "text-data-ok" : "text-data-err"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      {isCorrect
                        ? "Criterio correcto"
                        : "Revisa esta suposición"}
                    </span>
                    {isWrong && (
                      <button
                        type="button"
                        onClick={() =>
                          setSelected((prev) => {
                            const next = { ...prev };
                            delete next[q.id];
                            return next;
                          })
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-secondary hover:text-ink"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Reintentar
                      </button>
                    )}
                  </div>
                  <p>{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
