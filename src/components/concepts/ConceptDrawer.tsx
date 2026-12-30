"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, X } from "lucide-react";
import { useConceptStore } from "@/store/useConceptStore";
import { getConceptById, getFamilyById } from "@/data/concepts";
import { getTopicBySlug } from "@/data/curriculum";
import { MathFormula } from "@/components/ui/MathFormula";
import { ConceptWidgetRenderer } from "@/components/concepts/widgets/ConceptWidgetRenderer";

export function ConceptDrawer() {
  const activeConceptId = useConceptStore((state) => state.activeConceptId);
  const closeConcept = useConceptStore((state) => state.closeConcept);

  const concept = activeConceptId ? getConceptById(activeConceptId) : undefined;
  const family = concept ? getFamilyById(concept.family) : undefined;

  useEffect(() => {
    if (!activeConceptId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeConcept();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeConceptId, closeConcept]);

  return (
    <AnimatePresence>
      {concept && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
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
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
              <div>
                {family && (
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-data-a">
                    {family.title}
                  </p>
                )}
                <h2
                  id="concept-drawer-title"
                  className="mt-1 font-editorial text-3xl font-semibold text-ink leading-tight"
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
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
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
                  <div className="rounded-xl border border-line bg-canvas px-4 py-3 text-center">
                    <MathFormula latex={concept.formula} display />
                  </div>
                </section>
              )}

              {concept.relatedAlgorithms.length > 0 && (
                <section className="space-y-2.5">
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
                            onClick={closeConcept}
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
            </div>

            <div className="border-t border-line bg-canvas px-6 py-3.5 flex items-center justify-between">
              <Link
                href="/conceptos"
                onClick={closeConcept}
                className="text-xs font-medium text-data-a hover:underline"
              >
                Abrir Léxico Visual completo →
              </Link>
              <span className="font-mono-tabular text-[11px] text-ink-muted">Esc</span>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
