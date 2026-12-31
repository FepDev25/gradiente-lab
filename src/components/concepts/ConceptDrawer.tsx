"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Briefcase, X } from "lucide-react";
import { useConceptStore } from "@/store/useConceptStore";
import { useProgressStore } from "@/store/useProgressStore";
import {
  getConceptById,
  getFamilyById,
  type ConceptDefinition,
} from "@/data/concepts";
import { getTopicBySlug } from "@/data/curriculum";
import { getCitationsForConcept } from "@/data/references";
import { getCasesForConcept } from "@/lib/curriculum-links";
import { MathFormula } from "@/components/ui/MathFormula";
import { ConceptWidgetRenderer } from "@/components/concepts/widgets/ConceptWidgetRenderer";
import { VerifiedReferencesList } from "@/components/references/VerifiedReferencesList";

type DrawerTab = "resumen" | "a-fondo";

export function ConceptDrawer() {
  const activeConceptId = useConceptStore((state) => state.activeConceptId);
  const history = useConceptStore((state) => state.history);
  const navigateToConcept = useConceptStore((state) => state.navigateToConcept);
  const goBack = useConceptStore((state) => state.goBack);
  const closeConcept = useConceptStore((state) => state.closeConcept);
  const markConceptExplored = useProgressStore(
    (state) => state.markConceptExplored
  );

  const concept = activeConceptId ? getConceptById(activeConceptId) : undefined;
  const family = concept ? getFamilyById(concept.family) : undefined;
  const previousId = history.length > 0 ? history[history.length - 1] : undefined;
  const previousConcept = previousId ? getConceptById(previousId) : undefined;

  useEffect(() => {
    if (!activeConceptId) return;
    markConceptExplored(activeConceptId);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeConcept();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeConceptId, closeConcept, markConceptExplored]);

  return (
    <AnimatePresence>
      {concept && (
        <div
          className="fixed inset-0 z-[60] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="concept-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 bg-ink/25 backdrop-blur-[2px]"
            onClick={closeConcept}
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="lexicon relative z-10 flex h-full w-full max-w-xl flex-col border-l border-line bg-surface shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-3.5 sm:px-6 sm:py-5">
              <div className="min-w-0">
                {previousConcept && (
                  <button
                    type="button"
                    onClick={goBack}
                    className="mb-2 inline-flex items-center gap-1 rounded-md text-xs font-medium text-data-a hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      Volver a {previousConcept.term}
                    </span>
                  </button>
                )}
                {family && (
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-data-a">
                    {family.title}
                  </p>
                )}
                <h2
                  id="concept-drawer-title"
                  className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-ink leading-tight"
                >
                  {concept.term}
                </h2>
                <p className="mt-0.5 font-mono-tabular text-xs text-ink-muted">
                  {concept.englishTerm}
                </p>
              </div>
              <button
                type="button"
                onClick={closeConcept}
                aria-label="Cerrar panel de concepto"
                className="inline-flex h-9 w-9 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ConceptDrawerBody
              key={concept.id}
              concept={concept}
              onNavigateConcept={navigateToConcept}
              onClose={closeConcept}
            />

            <div className="border-t border-line bg-canvas px-4 py-3 sm:px-6 sm:py-3.5 flex items-center justify-between">
              <Link
                href="/conceptos"
                onClick={closeConcept}
                className="text-xs font-medium text-data-a hover:underline"
              >
                Abrir Léxico Visual completo →
              </Link>
              <span className="hidden sm:inline font-mono-tabular text-[11px] text-ink-muted">
                Esc
              </span>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

function ConceptDrawerBody({
  concept,
  onNavigateConcept,
  onClose,
}: {
  concept: ConceptDefinition;
  onNavigateConcept: (id: string) => void;
  onClose: () => void;
}) {
  const hasDeepDive = Boolean(
    (concept.deepDive && concept.deepDive.length > 0) ||
      concept.workedExample ||
      (concept.commonMistakes && concept.commonMistakes.length > 0) ||
      concept.visualTakeaway
  );
  const [activeTab, setActiveTab] = useState<DrawerTab>("resumen");
  const resumenTabRef = useRef<HTMLButtonElement>(null);
  const deepDiveTabRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const selectTab = (tab: DrawerTab) => {
    setActiveTab(tab);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next: DrawerTab = activeTab === "resumen" ? "a-fondo" : "resumen";
      selectTab(next);
      if (next === "resumen") {
        resumenTabRef.current?.focus();
      } else {
        deepDiveTabRef.current?.focus();
      }
    }
  };

  const prerequisites = (concept.prerequisites ?? [])
    .map((id) => getConceptById(id))
    .filter((item): item is ConceptDefinition => Boolean(item));
  const relatedCases = getCasesForConcept(concept.id);
  const citations = getCitationsForConcept(concept.id);

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-6"
    >
      {hasDeepDive && (
        <div
          role="tablist"
          aria-label="Modo de lectura"
          className="grid grid-cols-2 rounded-xl border border-line bg-subtle p-1"
        >
          <button
            ref={resumenTabRef}
            id="concept-tab-resumen"
            role="tab"
            type="button"
            aria-selected={activeTab === "resumen"}
            aria-controls="concept-panel-resumen"
            tabIndex={activeTab === "resumen" ? 0 : -1}
            onClick={() => selectTab("resumen")}
            onKeyDown={handleTabKeyDown}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a ${
              activeTab === "resumen"
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            Resumen
          </button>
          <button
            ref={deepDiveTabRef}
            id="concept-tab-a-fondo"
            role="tab"
            type="button"
            aria-selected={activeTab === "a-fondo"}
            aria-controls="concept-panel-a-fondo"
            tabIndex={activeTab === "a-fondo" ? 0 : -1}
            onClick={() => selectTab("a-fondo")}
            onKeyDown={handleTabKeyDown}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a ${
              activeTab === "a-fondo"
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            A fondo
          </button>
        </div>
      )}

      {activeTab === "resumen" || !hasDeepDive ? (
        <div
          id="concept-panel-resumen"
          role={hasDeepDive ? "tabpanel" : undefined}
          aria-labelledby={hasDeepDive ? "concept-tab-resumen" : undefined}
          className="space-y-6"
        >
          <div>
            <p className="text-sm font-medium text-ink leading-relaxed text-pretty">
              {concept.oneLiner}
            </p>
            <p className="mt-3 text-sm text-ink-secondary leading-relaxed text-pretty">
              {concept.intuition}
            </p>
            {concept.example && (
              <div className="mt-3 rounded-lg border border-line bg-subtle/60 px-3.5 py-2.5 text-xs text-ink-secondary font-mono-tabular">
                {concept.example}
              </div>
            )}
          </div>

          {concept.widgetId && (
            <section className="rounded-xl border border-line bg-canvas p-3.5 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Micro-laboratorio interactivo
              </h3>
              <ConceptWidgetRenderer widgetId={concept.widgetId} />
            </section>
          )}

          {concept.formula && (
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Expresión matemática
              </h3>
              <div className="min-w-0 overflow-x-auto rounded-xl border border-line bg-canvas px-4 py-3 text-center">
                <MathFormula latex={concept.formula} display />
              </div>
            </section>
          )}

          {hasDeepDive && (
            <button
              type="button"
              onClick={() => selectTab("a-fondo")}
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-left text-xs font-medium text-data-a hover:border-line-strong hover:bg-subtle transition-colors flex items-center justify-between gap-2"
            >
              <span>Leer explicación a fondo con ejemplo numérico</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          )}
        </div>
      ) : (
        <div
          id="concept-panel-a-fondo"
          role="tabpanel"
          aria-labelledby="concept-tab-a-fondo"
          className="space-y-6"
        >
          {concept.deepDive && concept.deepDive.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                ¿Por qué existe este concepto?
              </h3>
              <div className="space-y-3">
                {concept.deepDive.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm text-ink-secondary leading-relaxed text-pretty"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          )}

          {concept.workedExample && (
            <section className="rounded-xl border border-line bg-canvas p-4 space-y-3">
              <div className="space-y-1">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Cálculo con números reales
                </h3>
                <p className="font-editorial text-lg font-semibold text-ink leading-snug">
                  {concept.workedExample.title}
                </p>
                <p className="text-xs text-ink-secondary leading-relaxed text-pretty">
                  {concept.workedExample.setup}
                </p>
              </div>

              <div className="space-y-2.5">
                {concept.workedExample.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-line bg-surface p-3 space-y-1.5"
                  >
                    <p className="text-xs font-semibold text-ink">
                      {step.label}
                    </p>
                    {step.latex && (
                      <div className="min-w-0 overflow-x-auto py-0.5 text-center">
                        <MathFormula latex={step.latex} display />
                      </div>
                    )}
                    <p className="text-xs text-ink-secondary leading-relaxed text-pretty">
                      {step.explanation}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-data-ok/30 bg-data-ok/8 px-3.5 py-2.5">
                <p className="text-xs font-medium text-ink leading-relaxed text-pretty">
                  {concept.workedExample.result}
                </p>
              </div>
            </section>
          )}

          {concept.commonMistakes && concept.commonMistakes.length > 0 && (
            <section className="rounded-xl border border-data-err/25 bg-data-err/5 p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-data-err">
                Errores frecuentes
              </h3>
              <ul className="space-y-2 text-xs text-ink-secondary leading-relaxed">
                {concept.commonMistakes.map((mistake, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-data-err"
                    />
                    <span className="text-pretty">{mistake}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {concept.visualTakeaway && (
            <section className="rounded-xl border border-line bg-subtle/60 px-4 py-3.5 space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Para recordarlo en una frase
              </h3>
              <p className="font-editorial text-base font-medium text-ink leading-snug text-pretty">
                “{concept.visualTakeaway}”
              </p>
            </section>
          )}

          {prerequisites.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Conceptos previos relacionados
              </h3>
              <div className="flex flex-wrap gap-2">
                {prerequisites.map((prereq) => (
                  <button
                    key={prereq.id}
                    type="button"
                    onClick={() => onNavigateConcept(prereq.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink hover:border-data-a hover:bg-data-a/8 hover:text-data-a transition-colors"
                  >
                    <span>{prereq.term}</span>
                    <ArrowRight className="h-3 w-3 shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {concept.relatedAlgorithms.length > 0 && (
        <section className="space-y-2.5 border-t border-line/70 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            ¿Dónde aparece?
          </h3>
          <div className="flex flex-wrap gap-2">
            {concept.relatedAlgorithms.map((slug) => {
              const topic = getTopicBySlug(slug);
              if (!topic) return null;
              if (topic.status === "disponible") {
                return (
                  <Link
                    key={slug}
                    href={`/tema/${topic.slug}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-data-ok/40 bg-data-ok/10 px-3 py-1.5 text-xs font-medium text-data-ok hover:bg-data-ok/15 transition-colors"
                  >
                    <span>{topic.title}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                );
              }
              return (
                <span
                  key={slug}
                  className="inline-flex items-center rounded-lg border border-line bg-subtle/70 px-3 py-1.5 text-xs text-ink-secondary"
                >
                  {topic.title}
                </span>
              );
            })}
          </div>
        </section>
      )}

      {relatedCases.length > 0 && (
        <section className="space-y-2.5 border-t border-line/70 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Casos reales donde importa
          </h3>
          <div className="flex flex-wrap gap-2">
            {relatedCases.map((caseStudy) => (
              <Link
                key={caseStudy.slug}
                href={`/casos/${caseStudy.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg border border-data-b/35 bg-data-b/8 px-3 py-1.5 text-xs font-medium text-ink hover:bg-data-b/14 transition-colors"
              >
                <Briefcase className="h-3 w-3 shrink-0 text-data-b" aria-hidden="true" />
                <span>{caseStudy.shortTitle}</span>
                <ArrowRight className="h-3 w-3 shrink-0 text-data-b" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {citations.length > 0 && (
        <section className="border-t border-line/70 pt-5">
          <VerifiedReferencesList
            citations={citations}
            title="Fuentes de referencia"
            compact
            onNavigate={onClose}
          />
        </section>
      )}
    </div>
  );
}
