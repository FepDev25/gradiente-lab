"use client";

import Link from "next/link";
import { ArrowLeft, ChevronDown, Lightbulb } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ConceptChip } from "@/components/concepts/ConceptChip";
import type { DifficultyLevel } from "@/data/curriculum";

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
}: LabLayoutProps) {
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);
  const [hoodOpen, setHoodOpen] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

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

        {conceptIds.length > 0 && (
          <aside className="self-center">
            <button className="inline-flex min-h-10 items-center gap-2 font-medium text-data-a sm:hidden"
              aria-expanded={showTerms} onClick={() => setShowTerms(!showTerms)}>
              Conceptos clave ({conceptIds.length}) <ChevronDown size={18} className={showTerms ? "rotate-180" : ""}/>
            </button>
            <h2 className="hidden font-semibold sm:block">Conceptos clave</h2>
            <div className={`${showTerms ? "flex" : "hidden"} mt-3 flex-wrap gap-2 sm:flex`}>
              {conceptIds.map(id => <ConceptChip key={id} id={id}/>)}
            </div>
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
          </div>
        )}
      </section>
    </div>
  );
}
