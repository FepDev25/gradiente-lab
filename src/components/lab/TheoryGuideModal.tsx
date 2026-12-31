"use client";

import { useEffect, useMemo, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FlaskConical,
  X,
} from "lucide-react";
import type { GuideDefinition } from "@/data/guides";
import { MathFormula } from "@/components/ui/MathFormula";
import { ConceptChip } from "@/components/concepts/ConceptChip";
import { GuideDiagram, hasGuideDiagram } from "@/components/lab/GuideDiagram";
import { VerifiedReferencesList } from "@/components/references/VerifiedReferencesList";
import { getCitationsForTopic } from "@/data/references";
import { useConceptStore } from "@/store/useConceptStore";

interface TheoryGuideModalProps {
  guide: GuideDefinition;
  topicTitle: string;
  moduleLabel: string;
  open: boolean;
  onClose: () => void;
}

const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function TheoryGuideModal({
  guide,
  topicTitle,
  moduleLabel,
  open,
  onClose,
}: TheoryGuideModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const showDiagram = Boolean(guide.diagramId && hasGuideDiagram(guide.diagramId));
  const citations = useMemo(() => getCitationsForTopic(guide.slug), [guide.slug]);

  const sections = useMemo(() => {
    const items = [
      { id: "guia-problema", label: "Problema" },
      { id: "guia-pasos", label: "Paso a paso" },
      { id: "guia-formula", label: "Fórmula" },
    ];
    if (showDiagram) {
      items.push({ id: "guia-diagrama", label: "Diagrama" });
    }
    items.push(
      { id: "guia-errores", label: "Errores" },
      { id: "guia-laboratorio", label: "Al laboratorio" },
    );
    if (citations.length > 0) {
      items.push({ id: "guia-referencias", label: "Referencias" });
    }
    return items;
  }, [showDiagram, citations.length]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (useConceptStore.getState().activeConceptId) return;
      onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const scrollToSection = (sectionId: string) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`#${sectionId}`);
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="theory-guide-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: EASE_EDITORIAL,
            }}
            className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]"
            onClick={onClose}
          />

          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.985 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.99 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.28,
              ease: EASE_EDITORIAL,
            }}
            className="relative z-10 flex h-dvh sm:h-auto sm:max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-none sm:rounded-2xl border-0 sm:border border-line bg-surface shadow-2xl"
          >
            {/* Cabecera fija compacta */}
            <div className="shrink-0 border-b border-line bg-surface px-4 pt-3 pb-2 sm:px-7 sm:pt-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2 text-xs">
                  <span className="truncate font-semibold uppercase tracking-wider text-data-a">
                    {moduleLabel} · Guía teórica
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-canvas px-2.5 py-0.5 font-mono-tabular text-xs text-ink-secondary">
                    <Clock className="h-3 w-3 text-ink-muted" aria-hidden="true" />
                    ~{guide.readingMinutes} min
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar guía teórica"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav
                aria-label="Secciones de la guía"
                className="-mx-1 mt-2.5 flex items-center gap-1 overflow-x-auto px-1 pb-0.5"
              >
                {sections.map((section, index) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
                  >
                    <span className="font-mono-tabular text-ink-muted">
                      {index + 1}.
                    </span>
                    <span>{section.label}</span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Cuerpo scrollable */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6 space-y-8 sm:space-y-10"
            >
              <header className="border-b border-line pb-5 space-y-2">
                <h2
                  id="theory-guide-title"
                  className="font-editorial text-2xl sm:text-4xl font-semibold text-ink leading-tight text-balance"
                >
                  {topicTitle}
                </h2>
                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed text-pretty">
                  {guide.subtitle}
                </p>
              </header>
              {/* Sección 1: ¿Qué problema resuelve? */}
              <section id="guia-problema" className="scroll-mt-4 space-y-3">
                <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
                  1. ¿Qué problema resuelve?
                </h3>
                <div className="space-y-3 text-base leading-relaxed text-ink-secondary text-pretty">
                  {guide.problemStory.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </section>

              {/* Sección 2: Cómo funciona paso a paso */}
              <section id="guia-pasos" className="scroll-mt-4 space-y-4">
                <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
                  2. Cómo funciona paso a paso
                </h3>
                <p className="text-base leading-relaxed text-ink-secondary text-pretty">
                  {guide.stepByStep.intro}
                </p>

                <div className="rounded-xl border border-line bg-canvas px-4 py-3 font-mono-tabular text-xs leading-relaxed text-ink">
                  {guide.stepByStep.datasetSummary}
                </div>

                <ol className="space-y-3">
                  {guide.stepByStep.steps.map((step, index) => (
                    <li
                      key={index}
                      className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-2.5"
                    >
                      <div className="flex items-start gap-3">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-data-a/30 bg-data-a/10 font-mono-tabular text-xs font-semibold text-data-a">
                          {index + 1}
                        </span>
                        <h4 className="text-base font-semibold text-ink leading-snug pt-0.5">
                          {step.title}
                        </h4>
                      </div>
                      {step.latex && (
                        <div className="overflow-x-auto rounded-lg border border-line bg-canvas px-3 py-2 text-ink">
                          <MathFormula latex={step.latex} display />
                        </div>
                      )}
                      <p className="text-sm leading-relaxed text-ink-secondary sm:pl-9 text-pretty">
                        {step.detail}
                      </p>
                    </li>
                  ))}
                </ol>

                <div className="flex items-start gap-3 rounded-xl border border-data-ok/30 bg-data-ok/5 px-4 py-3.5 text-sm leading-relaxed text-ink">
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-data-ok mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-pretty">{guide.stepByStep.conclusion}</p>
                </div>
              </section>

              {/* Sección 3: La fórmula desarmada */}
              <section id="guia-formula" className="scroll-mt-4 space-y-4">
                <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
                  3. La fórmula desarmada pieza por pieza
                </h3>

                <div className="overflow-x-auto rounded-2xl border border-line bg-canvas px-4 py-5 sm:px-6 text-ink">
                  <MathFormula latex={guide.formulaBreakdown.mainLatex} display />
                </div>

                <ul className="divide-y divide-line rounded-2xl border border-line bg-surface overflow-hidden">
                  {guide.formulaBreakdown.parts.map((part, index) => (
                    <li
                      key={index}
                      className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <div className="flex items-center gap-2.5 sm:w-44 shrink-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: part.colorHex }}
                          aria-hidden="true"
                        />
                        <span
                          className="overflow-x-auto text-sm font-medium"
                          style={{ color: part.colorHex }}
                        >
                          <MathFormula latex={part.symbolLatex} />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-sm font-semibold text-ink">{part.name}</p>
                        <p className="text-xs leading-relaxed text-ink-secondary">
                          {part.meaning}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                {guide.formulaBreakdown.note && (
                  <p className="text-xs leading-relaxed text-ink-muted text-pretty">
                    {guide.formulaBreakdown.note}
                  </p>
                )}
              </section>

              {/* Sección 4: Diagrama visual editorial */}
              {showDiagram && guide.diagramId && (
                <section id="guia-diagrama" className="scroll-mt-4 space-y-4">
                  <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
                    4. Diagrama visual
                  </h3>
                  <GuideDiagram
                    diagramId={guide.diagramId}
                    caption={guide.diagramCaption}
                  />
                </section>
              )}

              {/* Sección 5: Errores típicos y cuándo NO usarlo */}
              <section id="guia-errores" className="scroll-mt-4 space-y-4">
                <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
                  {showDiagram ? "5." : "4."} Errores típicos y cuándo NO usarlo
                </h3>

                <div className="space-y-3">
                  {guide.pitfalls.map((pitfall, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-line bg-surface p-4 space-y-2"
                    >
                      <div className="flex items-start gap-2.5 text-sm">
                        <AlertTriangle
                          className="h-4 w-4 shrink-0 text-data-err mt-0.5"
                          aria-hidden="true"
                        />
                        <p className="text-ink font-medium leading-relaxed">
                          <span className="text-data-err font-semibold">
                            Error común:{" "}
                          </span>
                          {pitfall.mistake}
                        </p>
                      </div>
                      <p className="pl-6.5 text-sm leading-relaxed text-ink-secondary text-pretty">
                        <span className="text-data-ok font-semibold">
                          Realidad:{" "}
                        </span>
                        {pitfall.reality}
                      </p>
                    </div>
                  ))}
                </div>

                {guide.whenNotToUse.length > 0 && (
                  <div className="rounded-2xl border border-line bg-canvas p-4 sm:p-5 space-y-2.5">
                    <h4 className="text-sm font-semibold text-ink">
                      Cuándo elegir otra herramienta
                    </h4>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-ink-secondary">
                      {guide.whenNotToUse.map((item, index) => (
                        <li key={index} className="text-pretty">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* Sección 6: Puente de regreso al laboratorio */}
              <section id="guia-laboratorio" className="scroll-mt-4 space-y-4">
                <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
                  {showDiagram ? "6." : "5."} Compruébalo en el laboratorio
                </h3>

                <div className="rounded-2xl border border-data-a/25 bg-data-a/5 p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <FlaskConical
                      className="h-5 w-5 shrink-0 text-data-a mt-0.5"
                      aria-hidden="true"
                    />
                    <p className="text-sm leading-relaxed text-ink text-pretty">
                      {guide.tryInLab}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-lg bg-data-a px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a focus-visible:ring-offset-2"
                  >
                    <span>Volver al experimento</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {guide.relatedConceptIds && guide.relatedConceptIds.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Conceptos relacionados (se abren encima de esta guía)
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {guide.relatedConceptIds.map((id) => (
                        <ConceptChip key={id} id={id} />
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {citations.length > 0 && (
                <section
                  id="guia-referencias"
                  className="scroll-mt-4 border-t border-line pt-6"
                >
                  <VerifiedReferencesList
                    citations={citations}
                    onNavigate={onClose}
                  />
                </section>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
