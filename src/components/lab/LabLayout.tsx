"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  ChevronDown,
  Lightbulb,
  Swords,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { ConceptChip } from "@/components/concepts/ConceptChip";
import { TheoryGuideModal } from "@/components/lab/TheoryGuideModal";
import type { DifficultyLevel } from "@/data/curriculum";
import { getGuideBySlug } from "@/data/guides";
import { getCasesForTopic, isVersusClassifier } from "@/lib/curriculum-links";

export interface GuidedChallenge {
  id: string;
  title: string;
  description: string;
  observation: string;
  apply: () => void;
}

interface LabLayoutProps {
  moduleLabel: string;
  title: string;
  difficulty: DifficultyLevel;
  intuition: ReactNode;
  conceptIds: string[];
  canvasSlot: ReactNode;
  controlsSlot: ReactNode;
  challenges: GuidedChallenge[];
  underTheHoodSlot: ReactNode;
  guideSlug?: string;
}

export function LabLayout({
  moduleLabel,
  title,
  difficulty,
  intuition,
  conceptIds,
  canvasSlot,
  controlsSlot,
  challenges,
  underTheHoodSlot,
  guideSlug,
}: LabLayoutProps) {
  const pathname = usePathname();
  const routeSlug = pathname?.match(/^\/tema\/([^/?#]+)/)?.[1];
  const resolvedGuideSlug = guideSlug ?? routeSlug;
  const guide = resolvedGuideSlug ? getGuideBySlug(resolvedGuideSlug) : undefined;
  const relatedCases = resolvedGuideSlug ? getCasesForTopic(resolvedGuideSlug) : [];
  const isVersus = resolvedGuideSlug ? isVersusClassifier(resolvedGuideSlug) : false;

  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);
  const [hoodOpen, setHoodOpen] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const activeChallenge = challenges.find((c) => c.id === activeChallengeId);

  return (
    <div className="experiment mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 sm:py-9 space-y-8">
      {/* CAPA 1: Intuición en 30 segundos + Conceptos clave */}
      <header className="grid gap-4 lg:grid-cols-[2fr_1fr] lg:gap-x-12">
        <div className="flex flex-wrap items-center gap-2 text-xs lg:col-span-2">
          <Link
            href="/#mapa"
            className="inline-flex items-center gap-1.5 font-medium text-ink-secondary hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Laboratorios</span>
          </Link>
          <span className="text-line-strong">/</span>
          <span className="text-ink-muted">{moduleLabel}</span>
          <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-medium text-ink-secondary">
            {difficulty}
          </span>
        </div>

        <div className="max-w-3xl">
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-ink text-balance">
            {title}
          </h1>
          <div className="mt-3 text-base sm:text-lg text-ink-secondary leading-relaxed text-pretty">
            {intuition}
          </div>
        </div>

        {(conceptIds.length > 0 || Boolean(guide)) && (
          <aside className="self-center space-y-4">
            {guide && (
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="inline-flex w-full sm:w-auto items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 text-left text-sm font-medium text-ink transition-colors duration-200 hover:border-data-a/50 hover:bg-data-a/5 hover:text-data-a active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4 shrink-0 text-data-a" aria-hidden="true" />
                  <span>Guía teórica paso a paso</span>
                </span>
                <span className="font-mono-tabular text-xs text-ink-muted">
                  ~{guide.readingMinutes} min
                </span>
              </button>
            )}
            {conceptIds.length > 0 && (
              <div>
                <button className="inline-flex min-h-10 items-center gap-2 font-medium text-data-a sm:hidden"
                  aria-expanded={showTerms} onClick={() => setShowTerms(!showTerms)}>
                  Conceptos clave ({conceptIds.length}) <ChevronDown size={18} className={showTerms ? "rotate-180" : ""}/>
                </button>
                <h2 className="hidden font-semibold sm:block">Conceptos clave</h2>
                <div className={`${showTerms ? "flex" : "hidden"} mt-3 flex-wrap gap-2 sm:flex`}>
                  {conceptIds.map(id => <ConceptChip key={id} id={id}/>)}
                </div>
              </div>
            )}
          </aside>
        )}
      </header>

      {/* CAPA 2: Laboratorio principal (Split-Screen) */}
      <section id="experimento" className="scroll-mt-24 grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {activeChallenge && (
          <div role="status" className="rounded-xl border border-data-a/25 bg-data-a/5 px-4 py-3 leading-relaxed lg:col-span-12">
            <strong className="text-data-a">{activeChallenge.title} · Qué observar:</strong>{" "}
            {activeChallenge.observation}
          </div>
        )}
        <div className="min-w-0 lg:col-span-7">{canvasSlot}</div>
        <div className="min-w-0 lg:col-span-5">{controlsSlot}</div>
      </section>

      {/* CAPA 3: Retos guiados ("¿Qué pasa si...?") */}
      {challenges.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="size-6 shrink-0 text-data-b" />
            <h2 className="font-editorial text-3xl font-semibold text-ink">
              Retos guiados: ¿Qué pasa si…?
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {challenges.map((ch) => {
              const isSelected = ch.id === activeChallengeId;
              return (
                <button
                  key={ch.id}
                  aria-pressed={isSelected}
                  type="button"
                  onClick={() => {
                    ch.apply();
                    setActiveChallengeId(ch.id);
                    document.getElementById("experimento")?.scrollIntoView();
                  }}
                  className={`flex flex-col rounded-2xl border p-4 text-left transition-colors duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a ${
                    isSelected
                      ? "border-data-a bg-data-a/5"
                      : "border-line bg-surface hover:border-line-strong"
                  }`}
                >
                  <span className="text-lg font-semibold text-ink">{ch.title}</span>
                  <span className="mt-1.5 text-ink-secondary leading-relaxed text-pretty">
                    {ch.description}
                  </span>
                  <span
                    className={`mt-auto pt-4 text-xs font-medium ${
                      isSelected ? "text-data-a" : "text-ink-muted"
                    }`}
                  >
                    {isSelected ? "Volver a aplicar →" : "Probar reto →"}
                  </span>
                </button>
              );
            })}
          </div>

        </section>
      )}

      {/* CAPA 4: Bajo el Capó (Desplegable) */}
      <section className="rounded-2xl border border-line bg-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setHoodOpen((v) => !v)}
          aria-expanded={hoodOpen}
          className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-subtle/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-data-a"
        >
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              Bajo el capó
            </h2>
            <p className="text-base text-ink-secondary mt-0.5">
              Cómo funciona el algoritmo, sus fórmulas y cuándo usarlo.
            </p>
          </div>
          <ChevronDown
            className={`h-5 w-5 text-ink-muted transition-transform duration-300 ${
              hoodOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {hoodOpen && (
          <div className="border-t border-line px-6 py-6 bg-canvas/60">
            {underTheHoodSlot}
            {guide && (
              <div className="mt-6 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-data-a hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a rounded-md"
                >
                  <span>¿Primera vez con este tema? Abrir guía teórica completa</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {(relatedCases.length > 0 || isVersus) && (
        <section className="rounded-2xl border border-line bg-surface p-5 space-y-3">
          {relatedCases.length === 1 ? (
            <Link
              href={`/casos/${relatedCases[0].slug}`}
              className="group flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-4 py-3 transition-colors hover:border-data-b/50 hover:bg-data-b/5"
            >
              <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-ink group-hover:text-data-b transition-colors">
                <Briefcase className="h-4 w-4 shrink-0 text-data-b" aria-hidden="true" />
                <span className="text-pretty">
                  Ver {title} aplicado a un caso real: {relatedCases[0].title}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 text-xs text-ink-secondary">
                <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-medium">
                  {relatedCases[0].industryLabel}
                </span>
                <ArrowRight
                  className="h-4 w-4 text-ink-muted group-hover:text-data-b transition-colors"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ) : relatedCases.length > 1 ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Briefcase className="h-4 w-4 shrink-0 text-data-b" aria-hidden="true" />
                <span>Ver {title} aplicado a casos reales</span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {relatedCases.map((caseStudy) => (
                  <Link
                    key={caseStudy.slug}
                    href={`/casos/${caseStudy.slug}`}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-4 py-3 transition-colors hover:border-data-b/50 hover:bg-data-b/5"
                  >
                    <div className="min-w-0">
                      <span className="block text-xs text-ink-muted">
                        {caseStudy.industryLabel}
                      </span>
                      <span className="block truncate text-sm font-medium text-ink group-hover:text-data-b transition-colors">
                        {caseStudy.title}
                      </span>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-data-b transition-colors"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {isVersus && (
            <Link
              href="/versus"
              className="inline-flex items-center gap-2 text-xs font-medium text-data-a hover:underline"
            >
              <Swords className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Comparar en Modo Versus →</span>
            </Link>
          )}
        </section>
      )}

      {guide && (
        <TheoryGuideModal
          guide={guide}
          topicTitle={title}
          moduleLabel={moduleLabel}
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
        />
      )}
    </div>
  );
}
