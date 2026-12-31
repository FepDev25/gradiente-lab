"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  FlaskConical,
  Swords,
} from "lucide-react";
import { ConceptChip } from "@/components/concepts/ConceptChip";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { MathFormula } from "@/components/ui/MathFormula";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";
import {
  CASE_STUDIES,
  getAdjacentCases,
  getCaseSolvedCount,
  getCaseTotalExercises,
  type CaseStudyDefinition,
} from "@/data/cases";
import {
  getAvailableTopicsForCase,
  getVersusHrefForCase,
  hasVersusClassifierInCase,
} from "@/lib/curriculum-links";
import { useHasHydrated, useProgressStore } from "@/store/useProgressStore";
import { CaseDatasetPreview } from "./CaseDatasetPreview";
import { CaseModelVisual } from "./CaseModelVisual";
import { CasePreparationVisual } from "./CasePreparationVisual";
import { CaseProductionQuiz } from "./CaseProductionQuiz";
import { CaseSimulatorRenderer } from "./CaseSimulatorRenderer";

interface CaseStudyLayoutProps {
  caseStudy: CaseStudyDefinition;
}

const METRIC_TONE_CLASSES: Record<
  NonNullable<CaseStudyDefinition["businessMetrics"][number]["tone"]>,
  string
> = {
  neutral: "text-ink",
  positive: "text-data-ok",
  warning: "text-data-b",
  danger: "text-data-err",
};

export function CaseStudyLayout({ caseStudy }: CaseStudyLayoutProps) {
  const { prev, next } = getAdjacentCases(caseStudy.slug);
  const relatedLabs = getAvailableTopicsForCase(caseStudy);
  const showVersusLink = hasVersusClassifierInCase(caseStudy);

  const hydrated = useHasHydrated();
  const completedCases = useProgressStore((state) => state.completedCases);
  const caseChallenges = useProgressStore(
    (state) => state.completedCaseChallenges[caseStudy.slug]
  );
  const toggleCompletedCase = useProgressStore(
    (state) => state.toggleCompletedCase
  );
  const recordLastVisited = useProgressStore(
    (state) => state.recordLastVisited
  );

  useEffect(() => {
    if (!hydrated) return;
    recordLastVisited({
      type: "case",
      slug: caseStudy.slug,
      title: caseStudy.title,
    });
  }, [hydrated, caseStudy.slug, caseStudy.title, recordLastVisited]);

  const isCompleted = hydrated && completedCases.includes(caseStudy.slug);
  const totalExercises = getCaseTotalExercises(caseStudy.slug);
  const solvedExercises = hydrated
    ? getCaseSolvedCount(caseStudy.slug, caseChallenges)
    : 0;

  return (
    <article className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 space-y-12">
      {/* Cabecera editorial */}
      <header className="grid gap-6 lg:grid-cols-[2fr_1fr] lg:gap-x-12">
        <div className="flex flex-wrap items-center gap-2 text-xs lg:col-span-2">
          <Link
            href="/casos"
            className="inline-flex items-center gap-1.5 font-medium text-ink-secondary hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Casos reales</span>
          </Link>
          <span className="text-line-strong">/</span>
          <span className="text-ink-muted">{caseStudy.industryLabel}</span>
          <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-medium text-ink-secondary">
            {caseStudy.difficulty}
          </span>
          <span className="rounded-full border border-data-a/25 bg-data-a/5 px-2.5 py-0.5 font-medium text-data-a">
            {caseStudy.algorithmLabel}
          </span>
        </div>

        <div className="max-w-3xl">
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-ink text-balance">
            {caseStudy.title}
          </h1>
          <p className="mt-3 text-lg sm:text-xl font-medium text-ink-secondary leading-snug text-pretty">
            {caseStudy.businessQuestion}
          </p>
          <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed text-pretty">
            {caseStudy.summary}
          </p>
        </div>

        <aside className="self-center space-y-3 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-ink">
              Módulo: {caseStudy.moduleLabel}
            </span>
            <span className="font-mono-tabular text-ink-muted">
              Caso {String(caseStudy.order).padStart(2, "0")} /{" "}
              {String(CASE_STUDIES.length).padStart(2, "0")}
            </span>
          </div>
          {totalExercises > 0 && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-2 text-xs">
              <span className="text-ink-secondary">Ejercicios resueltos</span>
              <span
                className={`font-mono-tabular font-semibold ${
                  solvedExercises === totalExercises
                    ? "text-data-ok"
                    : "text-ink"
                }`}
              >
                {solvedExercises} / {totalExercises}
              </span>
            </div>
          )}
          {caseStudy.conceptIds.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-xs font-medium text-ink-secondary">
                Conceptos del léxico aplicados
              </p>
              <div className="flex flex-wrap gap-2">
                {caseStudy.conceptIds.map((id) => (
                  <ConceptChip key={id} id={id} />
                ))}
              </div>
            </div>
          )}
        </aside>
      </header>

      {/* Paso 1: El escenario y los datos reales */}
      <section id="escenario" className="scroll-mt-24 space-y-5">
        <StepHeading
          step="01"
          title="El escenario y los datos reales"
          subtitle="Qué decisión se toma y cómo se traduce a variables numéricas y categóricas."
        />

        <p className="max-w-3xl text-sm sm:text-base text-ink-secondary leading-relaxed text-pretty">
          {caseStudy.decisionContext}
        </p>

        <CaseDatasetPreview
          columns={caseStudy.sampleColumns}
          rows={caseStudy.sampleRows}
          caption={caseStudy.sampleCaption}
        />

        <div className="space-y-2.5">
          <p className="text-sm text-ink-secondary">
            Cada columna cumple un papel distinto: las{" "}
            <ConceptTerm id="dato-feature">features</ConceptTerm> alimentan al
            modelo y el <strong className="font-medium text-ink">target</strong>{" "}
            es la respuesta que queremos estimar o descubrir.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {caseStudy.features.map((feat) => (
              <div
                key={feat.name}
                className="flex flex-col rounded-2xl border border-line bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-ink">{feat.name}</span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${
                      feat.role === "target"
                        ? "border-data-b/30 bg-data-b/10 text-data-b"
                        : "border-data-a/30 bg-data-a/10 text-data-a"
                    }`}
                  >
                    {feat.role === "target" ? "Target" : "Feature"}
                  </span>
                </div>
                <span className="mt-1 font-mono-tabular text-xs text-ink-muted">
                  Unidad: {feat.unit}
                </span>
                <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                  {feat.description}
                </p>
                {feat.conceptId && (
                  <div className="mt-auto pt-3 text-xs">
                    <ConceptTerm id={feat.conceptId} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Paso 2: Preparación visual de los datos */}
      <section id="preparacion" className="scroll-mt-24 space-y-5">
        <StepHeading
          step="02"
          title="Preparación visual de los datos"
          subtitle="Qué errores silenciosos ocurren si entregas la tabla cruda al algoritmo."
        />
        <CasePreparationVisual caseStudy={caseStudy} />
      </section>

      {/* Paso 3: El modelo en acción y métricas de negocio */}
      <section id="modelo" className="scroll-mt-24 space-y-5">
        <StepHeading
          step="03"
          title="El modelo en acción y métricas de negocio"
          subtitle="Cómo resuelve el problema el algoritmo y qué significa su error en dinero, tiempo o riesgo."
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 lg:col-span-7 space-y-4">
            <h3 className="font-editorial text-2xl font-semibold text-ink">
              {caseStudy.modelTitle}
            </h3>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed text-pretty">
              {caseStudy.modelSummary}
            </p>
            {caseStudy.formulaLatex && (
              <div className="rounded-xl border border-line bg-canvas p-4 text-center space-y-2">
                <div className="overflow-x-auto">
                  <MathFormula latex={caseStudy.formulaLatex} display />
                </div>
                {caseStudy.formulaCaption && (
                  <p className="text-xs text-ink-muted">
                    {caseStudy.formulaCaption}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 lg:col-span-5">
            {caseStudy.businessMetrics.map((metric) => {
              const toneClass =
                METRIC_TONE_CLASSES[metric.tone ?? "neutral"];
              return (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-line bg-surface p-4 flex flex-col justify-center"
                >
                  <span className="text-xs font-medium text-ink-muted">
                    {metric.label}
                  </span>
                  <span
                    className={`mt-1 font-mono-tabular text-2xl font-semibold tracking-tight ${toneClass}`}
                  >
                    {metric.value}
                  </span>
                  <span className="mt-1 text-xs text-ink-secondary leading-relaxed">
                    {metric.detail}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <CaseModelVisual caseStudy={caseStudy} />
      </section>

      {/* Paso 4: Simulador de predicción en vivo */}
      <section id="simulador" className="scroll-mt-24 space-y-5">
        <StepHeading
          step="04"
          title="Simulador de predicción en vivo"
          subtitle="Prueba distintos escenarios con unidades cotidianas y observa el razonamiento del modelo."
        />

        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="font-editorial text-2xl font-semibold text-ink">
              {caseStudy.simulatorTitle}
            </h3>
            <p className="text-sm text-ink-secondary leading-relaxed max-w-3xl">
              {caseStudy.simulatorSubtitle}
            </p>
          </div>
          <CaseSimulatorRenderer caseStudy={caseStudy} />
        </div>
      </section>

      {/* Paso 5: Límites en producción y conexión con la plataforma */}
      <section id="limites" className="scroll-mt-24 space-y-5">
        <StepHeading
          step="05"
          title="Límites en producción y conexión con la plataforma"
          subtitle="Qué puede fallar fuera del cuaderno y dónde profundizar en el mecanismo matemático."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {caseStudy.productionLimits.map((limit) => (
            <div
              key={limit.title}
              className="rounded-2xl border border-line bg-surface p-5 space-y-2"
            >
              <div className="flex items-center gap-2 text-data-b">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-ink">
                  {limit.title}
                </h3>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {limit.description}
              </p>
            </div>
          ))}
        </div>

        <CaseProductionQuiz caseSlug={caseStudy.slug} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <h3 className="font-editorial text-xl font-semibold text-ink">
              Practica el algoritmo por dentro
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {relatedLabs.map((lab) => (
                <Link
                  key={lab.slug}
                  href={`/tema/${lab.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-line bg-canvas p-3.5 transition-colors hover:border-data-a/50 hover:bg-data-a/5"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-data-a">
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Laboratorio interactivo</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink group-hover:text-data-a transition-colors">
                      {lab.title}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-data-a transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
            {showVersusLink && (
              <Link
                href={getVersusHrefForCase(caseStudy)}
                className="inline-flex items-center gap-2 pt-1 text-xs font-medium text-data-a hover:underline"
              >
                <Swords className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Comparar este clasificador frente a otros en Modo Versus →
                </span>
              </Link>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <h3 className="font-editorial text-xl font-semibold text-ink">
              Conceptos relacionados en el Léxico
            </h3>
            <p className="text-sm text-ink-secondary">
              Abre cualquier ficha para repasar su intuición visual sin salir de
              este caso.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {caseStudy.conceptIds.map((id) => (
                <ConceptChip key={id} id={id} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Progreso local del caso */}
      <section className="group flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <OctopusMascot
            pose={isCompleted ? "celebrate" : "side"}
            className="h-14 w-16 shrink-0"
            ariaLabel={
              isCompleted
                ? "Mascota celebrando caso completado"
                : "Mascota saludando"
            }
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink">
              {isCompleted
                ? "Caso real completado"
                : "¿Terminaste de explorar este caso?"}
            </p>
            <p className="text-xs text-ink-secondary">
              {totalExercises > 0
                ? `${solvedExercises} / ${totalExercises} ejercicios resueltos · `
                : ""}
              El progreso se guarda localmente en este navegador.
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-pressed={isCompleted}
          onClick={() => toggleCompletedCase(caseStudy.slug)}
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
            {isCompleted ? "Caso completado" : "Marcar caso como completado"}
          </span>
        </button>
      </section>

      {/* Navegación anterior / siguiente */}
      <nav
        aria-label="Navegación entre casos reales"
        className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"
      >
        {prev ? (
          <Link
            href={`/casos/${prev.slug}`}
            className="group inline-flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 transition-colors hover:border-line-strong"
          >
            <ArrowLeft
              className="h-4 w-4 text-ink-muted group-hover:text-ink transition-colors"
              aria-hidden="true"
            />
            <div>
              <div className="text-xs text-ink-muted">Caso anterior</div>
              <div className="text-sm font-semibold text-ink">
                {prev.title}
              </div>
            </div>
          </Link>
        ) : (
          <Link
            href="/casos"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver al catálogo</span>
          </Link>
        )}

        {next && (
          <Link
            href={`/casos/${next.slug}`}
            className="group inline-flex items-center justify-end gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-right transition-colors hover:border-line-strong"
          >
            <div>
              <div className="text-xs text-ink-muted">Siguiente caso</div>
              <div className="text-sm font-semibold text-ink">
                {next.title}
              </div>
            </div>
            <ArrowRight
              className="h-4 w-4 text-ink-muted group-hover:text-ink transition-colors"
              aria-hidden="true"
            />
          </Link>
        )}
      </nav>
    </article>
  );
}

function StepHeading({
  step,
  title,
  subtitle,
}: {
  step: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="border-b border-line pb-3">
      <div className="flex flex-wrap items-baseline gap-2.5">
        <span className="font-mono-tabular text-xs font-semibold text-data-a">
          Paso {step}
        </span>
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-ink">
          {title}
        </h2>
      </div>
      <p className="mt-1 text-sm text-ink-secondary">{subtitle}</p>
    </div>
  );
}
