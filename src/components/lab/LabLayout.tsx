"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Circle,
  Lightbulb,
  Swords,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { ConceptChip } from "@/components/concepts/ConceptChip";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";
import { TheoryGuideModal } from "@/components/lab/TheoryGuideModal";
import { VerifiedReferencesList } from "@/components/references/VerifiedReferencesList";
import { getGuideBySlug } from "@/data/guides";
import { getCitationsForTopic } from "@/data/references";
import { getTopicBySlug, type DifficultyLevel } from "@/data/curriculum";
import { getNextTopicRecommendation } from "@/data/learning-paths";
import {
  getCasesForTopic,
  getVersusHrefForTopic,
  isVersusClassifier,
} from "@/lib/curriculum-links";
import { useHasHydrated, useProgressStore } from "@/store/useProgressStore";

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
  const topicCitations = resolvedGuideSlug
    ? getCitationsForTopic(resolvedGuideSlug)
    : [];
  const relatedCases = resolvedGuideSlug ? getCasesForTopic(resolvedGuideSlug) : [];
  const isVersus = resolvedGuideSlug ? isVersusClassifier(resolvedGuideSlug) : false;

  const hydrated = useHasHydrated();
  const completedSlugs = useProgressStore((state) => state.completedSlugs);
  const activePathId = useProgressStore((state) => state.activePathId);
  const toggleCompleted = useProgressStore((state) => state.toggleCompleted);
  const recordLastVisited = useProgressStore((state) => state.recordLastVisited);

  useEffect(() => {
    if (!hydrated || !resolvedGuideSlug) return;
    recordLastVisited({
      type: "lab",
      slug: resolvedGuideSlug,
      title,
    });
  }, [hydrated, resolvedGuideSlug, title, recordLastVisited]);

  const isCompleted =
    hydrated && resolvedGuideSlug
      ? completedSlugs.includes(resolvedGuideSlug)
      : false;
  const topicMeta = resolvedGuideSlug ? getTopicBySlug(resolvedGuideSlug) : undefined;
  const pendingPrereqs =
    hydrated && topicMeta && !isCompleted
      ? topicMeta.prerequisites
          .map((slug) => getTopicBySlug(slug))
          .filter(
            (p): p is NonNullable<typeof p> =>
              Boolean(p) &&
              p?.status === "disponible" &&
              !completedSlugs.includes(p.slug)
          )
      : [];
  const recommendation = resolvedGuideSlug
    ? getNextTopicRecommendation(
        resolvedGuideSlug,
        hydrated ? activePathId : null
      )
    : null;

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

      {pendingPrereqs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-data-b/35 bg-data-b/5 px-4 py-3 text-xs text-ink-secondary">
          <span className="font-semibold text-data-b">
            Base recomendada antes de este laboratorio:
          </span>
          {pendingPrereqs.map((pre) => (
            <Link
              key={pre.slug}
              href={`/tema/${pre.slug}`}
              className="rounded-full border border-data-b/30 bg-surface px-2.5 py-1 font-medium text-ink hover:border-data-b/60 hover:text-data-b transition-colors"
            >
              {pre.title} →
            </Link>
          ))}
        </div>
      )}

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
          <div className="group flex items-center gap-2.5">
            <OctopusMascot
              pose={activeChallengeId ? "eureka" : "thinking"}
              className="h-14 w-16 shrink-0"
              ariaLabel={
                activeChallengeId
                  ? "Mascota celebrando idea del reto"
                  : "Mascota pensando en los retos guiados"
              }
            />
            <div className="flex items-center gap-2">
              <Lightbulb className="size-6 shrink-0 text-data-b" />
              <h2 className="font-editorial text-3xl font-semibold text-ink">
                Retos guiados: ¿Qué pasa si…?
              </h2>
            </div>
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
            {topicCitations.length > 0 && (
              <div className="mt-6 border-t border-line pt-6">
                <VerifiedReferencesList citations={topicCitations} />
              </div>
            )}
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

          {isVersus && resolvedGuideSlug && (
            <Link
              href={getVersusHrefForTopic(resolvedGuideSlug)}
              className="inline-flex items-center gap-2 text-xs font-medium text-data-a hover:underline"
            >
              <Swords className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Comparar en Modo Versus →</span>
            </Link>
          )}
        </section>
      )}

      {/* Progreso local + siguiente tema recomendado */}
      {resolvedGuideSlug && (
        <section className="grid grid-cols-1 gap-4 border-t border-line pt-6 md:grid-cols-2">
          <div className="group flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <OctopusMascot
                pose={isCompleted ? "celebrate" : "side"}
                className="h-14 w-16 shrink-0"
                ariaLabel={
                  isCompleted
                    ? "Mascota celebrando tema comprendido"
                    : "Mascota saludando"
                }
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-ink">
                  {isCompleted ? "Tema comprendido" : "¿Dominas este laboratorio?"}
                </p>
                <p className="text-xs text-ink-secondary">
                  {recommendation?.path
                    ? `Paso ${recommendation.stepIndex} de ${recommendation.totalSteps} · Ruta: ${recommendation.path.title}`
                    : "Se guarda localmente en este navegador."}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-pressed={isCompleted}
              onClick={() => toggleCompleted(resolvedGuideSlug)}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-ok ${
                isCompleted
                  ? "border-data-ok bg-data-ok/10 text-data-ok hover:bg-data-ok/15"
                  : "border-line-strong bg-canvas text-ink hover:border-data-ok/50 hover:text-data-ok"
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isCompleted ? "Comprendido" : "Marcar como comprendido"}
              </span>
            </button>
          </div>

          {recommendation?.nextTopic ? (
            <Link
              href={`/tema/${recommendation.nextTopic.slug}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-data-a/50 hover:bg-data-a/5"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-data-a">
                  {recommendation.path
                    ? `Siguiente en tu ruta (${recommendation.stepIndex + 1}/${recommendation.totalSteps})`
                    : "Siguiente tema recomendado"}
                </p>
                <p className="truncate font-editorial text-xl font-semibold text-ink group-hover:text-data-a transition-colors">
                  {recommendation.nextTopic.title}
                </p>
              </div>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-ink-muted group-hover:text-data-a transition-colors"
                aria-hidden="true"
              />
            </Link>
          ) : recommendation?.isLastInPath ? (
            <Link
              href={
                relatedCases[0]
                  ? `/casos/${relatedCases[0].slug}`
                  : "/#mapa"
              }
              className="group flex items-center justify-between gap-4 rounded-2xl border border-data-ok/40 bg-data-ok/5 p-5 transition-colors hover:bg-data-ok/10"
            >
              <div className="flex min-w-0 items-center gap-3">
                {isCompleted && (
                  <OctopusMascot
                    pose="celebrate"
                    className="hidden h-12 w-14 shrink-0 sm:block"
                    ariaLabel="Mascota celebrando fin de ruta"
                  />
                )}
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-medium text-data-ok">
                    Último tema de tu ruta
                  </p>
                  <p className="truncate font-editorial text-xl font-semibold text-ink">
                    {relatedCases[0]
                      ? `Aplicar en caso real: ${relatedCases[0].shortTitle}`
                      : "Explorar otra ruta en Laboratorios"}
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-data-ok"
                aria-hidden="true"
              />
            </Link>
          ) : null}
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
