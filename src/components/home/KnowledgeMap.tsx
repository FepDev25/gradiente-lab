"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Briefcase, CheckCircle2, Route, Search } from "lucide-react";
import { MODULES, TOPICS } from "@/data/curriculum";
import { CASE_STUDIES } from "@/data/cases";
import { getConceptById } from "@/data/concepts";
import {
  LEARNING_PATHS,
  getLearningPathById,
} from "@/data/learning-paths";
import { ConceptChip } from "@/components/concepts/ConceptChip";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";
import { getMascotPropForTopic } from "@/lib/mascot";
import { useHasHydrated, useProgressStore } from "@/store/useProgressStore";

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function KnowledgeMap() {
  const [moduleId, setModuleId] = useState("");
  const [level, setLevel] = useState("");
  const [planned, setPlanned] = useState(false);
  const [query, setQuery] = useState("");

  const hydrated = useHasHydrated();
  const completedSlugs = useProgressStore((state) => state.completedSlugs);
  const activePathId = useProgressStore((state) => state.activePathId);
  const setActivePathId = useProgressStore((state) => state.setActivePathId);

  const effectivePathId = hydrated ? activePathId : null;
  const effectiveCompleted = hydrated ? completedSlugs : [];
  const activePath = getLearningPathById(effectivePathId);

  const search = normalize(query);
  const availableCount = TOPICS.filter((t) => t.status === "disponible").length;
  const completedSet = new Set(effectiveCompleted);

  const results = activePath
    ? activePath.topicSlugs
        .map((slug) => TOPICS.find((topic) => topic.slug === slug))
        .filter((topic): topic is (typeof TOPICS)[number] => Boolean(topic))
        .filter((topic) => {
          if (topic.status !== "disponible") return false;
          return (
            !search ||
            normalize(
              [
                topic.title,
                topic.shortDescription,
                topic.slug,
                ...topic.conceptIds.map((id) => getConceptById(id)?.term),
              ].join(" ")
            ).includes(search)
          );
        })
    : TOPICS.filter((topic) => {
        if (!planned && topic.status !== "disponible") return false;
        if (moduleId && topic.moduleId !== moduleId) return false;
        if (level && topic.difficulty !== level) return false;
        return (
          !search ||
          normalize(
            [
              topic.title,
              topic.shortDescription,
              topic.slug,
              ...topic.conceptIds.map((id) => getConceptById(id)?.term),
            ].join(" ")
          ).includes(search)
        );
      });

  const activePathCompletedCount = activePath
    ? activePath.topicSlugs.filter((slug) => completedSet.has(slug)).length
    : 0;
  const activePathTotal = activePath ? activePath.topicSlugs.length : 0;
  const activePathProgressPct =
    activePathTotal > 0
      ? Math.round((activePathCompletedCount / activePathTotal) * 100)
      : 0;
  const activePathCases = activePath
    ? activePath.relatedCaseSlugs
        .map((slug) => CASE_STUDIES.find((item) => item.slug === slug))
        .filter(
          (item): item is (typeof CASE_STUDIES)[number] => Boolean(item)
        )
    : [];

  const selectPath = (pathId: string | null) => {
    setActivePathId(pathId);
    if (pathId !== null) {
      setModuleId("");
      setLevel("");
      setPlanned(false);
      setQuery("");
    }
  };

  return (
    <section id="mapa" className="scroll-mt-26">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <h2 className="font-editorial text-4xl font-semibold tracking-tight sm:text-[2.75rem]">
            Laboratorios
          </h2>
          <p className="mt-2 text-ink-secondary sm:text-lg">
            Elige una ruta guiada o explora cualquier algoritmo del catálogo.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-4 top-3.5 text-ink-muted" size={19} />
          <input
            type="search"
            aria-label="Buscar laboratorio"
            placeholder="Buscar algoritmo o concepto"
            className="h-12 w-full rounded-xl border border-line-strong bg-surface pl-11 pr-3"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Selector discreto de rutas guiadas */}
      <div
        role="group"
        aria-label="Rutas de aprendizaje guiadas"
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
          <Route className="h-3.5 w-3.5 text-data-a" aria-hidden="true" />
          <span>Rutas</span>
        </span>
        <button
          type="button"
          aria-pressed={effectivePathId === null}
          onClick={() => selectPath(null)}
          className={`rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a ${
            effectivePathId === null
              ? "border-ink bg-ink text-white"
              : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
          }`}
        >
          Ver todo el catálogo
        </button>
        {LEARNING_PATHS.map((path) => {
          const isSelected = effectivePathId === path.id;
          return (
            <button
              key={path.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => selectPath(path.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a ${
                isSelected
                  ? "border-data-a bg-data-a text-white"
                  : "border-line bg-surface text-ink-secondary hover:border-data-a/50 hover:text-ink"
              }`}
            >
              {path.title}
            </button>
          );
        })}
        <Link
          href="/rutas"
          className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-data-a hover:underline whitespace-nowrap"
        >
          <span>Diagnóstico y mapa de rutas</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Tarjeta resumen de la ruta activa */}
      {activePath && (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-data-a">
                  {activePath.audience}
                </span>
                <span className="text-line-strong">·</span>
                <span className="font-mono-tabular text-ink-muted">
                  {activePath.estimatedLabel}
                </span>
              </div>
              <h3 className="font-editorial text-2xl font-semibold text-ink">
                {activePath.title}
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {activePath.description}
              </p>
            </div>

            <div className="min-w-44 space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="text-ink-secondary">Progreso local</span>
                <span className="font-mono-tabular font-semibold text-data-ok">
                  {activePathCompletedCount} / {activePathTotal} completados
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-subtle"
                role="progressbar"
                aria-valuenow={activePathProgressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Progreso en ${activePath.title}`}
              >
                <div
                  className="h-full rounded-full bg-data-ok transition-[width] duration-300"
                  style={{ width: `${activePathProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          {activePathCases.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink-muted">
                <Briefcase className="h-3.5 w-3.5 text-data-b" aria-hidden="true" />
                <span>Casos reales de esta ruta:</span>
              </span>
              {activePathCases.map((caseStudy) => (
                <Link
                  key={caseStudy.slug}
                  href={`/casos/${caseStudy.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border border-data-b/35 bg-data-b/8 px-2.5 py-1 font-medium text-ink hover:bg-data-b/14 transition-colors"
                >
                  <span>{caseStudy.shortTitle}</span>
                  <ArrowRight className="h-3 w-3 text-data-b" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Filtros de catálogo */}
      <div className="my-6 flex flex-wrap items-center gap-3 text-[15px]">
        {!activePath && (
          <>
            <select
              aria-label="Módulo"
              className="h-11 max-w-full rounded-lg border border-line bg-surface px-3"
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
            >
              <option value="">Todos los módulos</option>
              {MODULES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.order}. {m.shortTitle}
                </option>
              ))}
            </select>
            <select
              aria-label="Dificultad"
              className="h-11 rounded-lg border border-line bg-surface px-3"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="">Todos los niveles</option>
              {["Básico", "Intermedio", "Avanzado"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <label className="flex cursor-pointer items-center gap-2 text-ink-secondary sm:ml-2">
              <input
                className="size-4 accent-data-a"
                type="checkbox"
                checked={planned}
                onChange={(e) => setPlanned(e.target.checked)}
              />
              Incluir próximos temas
            </label>
          </>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-3 text-sm text-ink-secondary">
          {!activePath && effectiveCompleted.length > 0 && (
            <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-medium text-data-ok">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {effectiveCompleted.length} / {availableCount} completados
            </span>
          )}
          <span role="status">
            {results.length} {results.length === 1 ? "resultado" : "resultados"}
          </span>
        </div>
      </div>

      {!results.length && (
        <div className="group rounded-xl border border-line bg-surface p-8 text-center">
          <OctopusMascot
            pose="search"
            className="mx-auto mb-3 h-24 w-28"
            ariaLabel="Mascota buscando laboratorios"
          />
          <p>No hay temas que coincidan con estos filtros.</p>
          <button
            type="button"
            className="mt-3 font-medium text-data-a"
            onClick={() => {
              setQuery("");
              setModuleId("");
              setLevel("");
              setPlanned(false);
            }}
          >
            Restablecer filtros
          </button>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {results.map((topic) => {
          const mod = MODULES.find((m) => m.id === topic.moduleId)!;
          const available = topic.status === "disponible";
          const isCompleted = completedSet.has(topic.slug);
          const stepNumber = activePath
            ? activePath.topicSlugs.indexOf(topic.slug) + 1
            : 0;

          return (
            <article
              key={topic.id}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-surface p-6 transition-colors has-[a:hover]:border-data-a/50 ${
                isCompleted ? "border-data-ok/35" : "border-line"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-ink-secondary">
                  {activePath && stepNumber > 0 ? (
                    <span className="font-mono-tabular mr-2 inline-flex items-center rounded-md bg-data-a/10 px-2 py-0.5 font-semibold text-data-a">
                      Paso {String(stepNumber).padStart(2, "0")}
                    </span>
                  ) : (
                    <span className="font-mono-tabular mr-2 text-data-a">
                      0{mod.order}
                    </span>
                  )}
                  {mod.shortTitle}
                </span>
                <div className="flex items-center gap-1.5">
                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-data-ok/10 px-2.5 py-1 font-medium text-data-ok">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Comprendido
                    </span>
                  )}
                  <span className="rounded-full bg-subtle px-3 py-1 text-ink-secondary">
                    {topic.difficulty}
                  </span>
                </div>
              </div>
              <h3 className="mt-5 font-editorial text-2xl font-semibold leading-tight">
                {topic.title}
              </h3>
              <p className="mt-2 leading-relaxed text-ink-secondary">
                {topic.shortDescription}
              </p>
              <div className="mb-5 mt-4 flex max-w-[66%] flex-wrap gap-2 [&>button]:relative [&>button]:z-10">
                {topic.conceptIds.slice(0, 3).map((id) => (
                  <ConceptChip key={id} id={id} />
                ))}
              </div>
              {available ? (
                <Link
                  href={`/tema/${topic.slug}`}
                  aria-label={`Abrir laboratorio: ${topic.title}`}
                  className="mt-auto flex w-fit items-center gap-2 font-medium text-data-a after:absolute after:inset-0"
                >
                  Abrir laboratorio <ArrowRight size={17} />
                </Link>
              ) : (
                <p className="mt-auto text-ink-muted">Próximamente</p>
              )}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute right-2 bottom-2 flex h-24 w-36 select-none items-end justify-end motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1 ${
                  available ? "" : "opacity-60"
                }`}
              >
                <OctopusMascot
                  prop={getMascotPropForTopic(topic.slug, topic.moduleId)}
                  className="h-full w-full"
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
