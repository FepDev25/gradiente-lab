"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, HelpCircle, Target } from "lucide-react";
import { useHasHydrated, useProgressStore } from "@/store/useProgressStore";

export interface LiveMissionItem {
  id: string;
  title: string;
  goal: string;
  hint: string;
  satisfied: boolean;
  progressLabel: string;
}

interface CaseMissionChecklistProps {
  caseSlug: string;
  missions: LiveMissionItem[];
}

export function CaseMissionChecklist({
  caseSlug,
  missions,
}: CaseMissionChecklistProps) {
  const hydrated = useHasHydrated();
  const completedIds = useProgressStore(
    (state) => state.completedCaseChallenges[caseSlug]
  );
  const markCompleted = useProgressStore(
    (state) => state.markCaseChallengeCompleted
  );
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});

  // Marcar automáticamente misiones cumplidas (sin desmarcarlas si el usuario sigue explorando)
  useEffect(() => {
    if (!hydrated) return;
    for (const m of missions) {
      if (m.satisfied && !completedIds?.includes(m.id)) {
        markCompleted(caseSlug, m.id);
      }
    }
  }, [hydrated, missions, completedIds, markCompleted, caseSlug]);

  const effectiveSolved = new Set(hydrated ? (completedIds ?? []) : []);
  const solvedCount = missions.filter(
    (m) => effectiveSolved.has(m.id) || (hydrated && m.satisfied)
  ).length;

  return (
    <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
          <Target className="h-4 w-4 text-data-a shrink-0" aria-hidden="true" />
          <span>Misiones prácticas en vivo</span>
        </div>
        <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono-tabular text-xs font-medium text-ink-secondary">
          {solvedCount} / {missions.length} resueltas
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {missions.map((m) => {
          const isSolved =
            effectiveSolved.has(m.id) || (hydrated && m.satisfied);
          const hintOpen = Boolean(openHints[m.id]);
          return (
            <div
              key={m.id}
              className={`flex flex-col rounded-xl border p-3.5 transition-colors ${
                isSolved
                  ? "border-data-ok/40 bg-data-ok/5"
                  : "border-line bg-surface"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  {isSolved ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-data-ok"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                      aria-hidden="true"
                    />
                  )}
                  <span className="text-xs font-semibold text-ink">
                    {m.title}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                    isSolved
                      ? "border-data-ok/35 bg-data-ok/10 text-data-ok"
                      : "border-line bg-canvas text-ink-muted"
                  }`}
                >
                  {isSolved ? "Resuelta" : "En curso"}
                </span>
              </div>

              <p className="mt-2 text-xs text-ink-secondary leading-relaxed">
                {m.goal}
              </p>

              <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md border border-line bg-canvas px-2 py-1 font-mono-tabular text-[11px] text-ink">
                  {m.progressLabel}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setOpenHints((prev) => ({
                      ...prev,
                      [m.id]: !prev[m.id],
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-data-a transition-colors"
                >
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{hintOpen ? "Ocultar pista" : "Ver pista"}</span>
                </button>
              </div>

              {hintOpen && (
                <p className="mt-2 rounded-lg border border-line bg-canvas px-2.5 py-2 text-[11px] text-ink-secondary leading-relaxed">
                  {m.hint}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
