"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Briefcase, CheckCircle2, Search } from "lucide-react";
import {
  CASE_STUDIES,
  INDUSTRIES,
  getCaseSolvedCount,
  getCaseTotalExercises,
  type IndustryId,
} from "@/data/cases";
import { MODULES } from "@/data/curriculum";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";
import { useHasHydrated, useProgressStore } from "@/store/useProgressStore";

export function CasesCatalog() {
  const [query, setQuery] = useState("");
  const [industryFilter, setIndustryFilter] = useState<IndustryId | "todas">(
    "todas"
  );
  const [moduleFilter, setModuleFilter] = useState<string>("todos");

  const hydrated = useHasHydrated();
  const completedCases = useProgressStore((state) => state.completedCases);
  const completedCaseChallenges = useProgressStore(
    (state) => state.completedCaseChallenges
  );
  const effectiveCompletedCount = hydrated ? completedCases.length : 0;

  const availableModules = useMemo(() => {
    const usedIds = new Set(CASE_STUDIES.map((c) => c.moduleId));
    return MODULES.filter((m) => usedIds.has(m.id));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CASE_STUDIES.filter((c) => {
      if (industryFilter !== "todas" && c.industry !== industryFilter) {
        return false;
      }
      if (moduleFilter !== "todos" && c.moduleId !== moduleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.businessQuestion.toLowerCase().includes(q) ||
        c.algorithmLabel.toLowerCase().includes(q) ||
        c.industryLabel.toLowerCase().includes(q) ||
        c.moduleLabel.toLowerCase().includes(q)
      );
    });
  }, [query, industryFilter, moduleFilter]);

  const resetFilters = () => {
    setQuery("");
    setIndustryFilter("todas");
    setModuleFilter("todos");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Encabezado */}
      <header className="group flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
              <Briefcase className="h-3.5 w-3.5 text-data-a" aria-hidden="true" />
              <span>Aplicaciones guiadas · {CASE_STUDIES.length} casos reales</span>
            </div>
            {effectiveCompletedCount > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-data-ok/35 bg-data-ok/10 px-3 py-1 text-xs font-medium font-mono-tabular text-data-ok">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {effectiveCompletedCount} / {CASE_STUDIES.length} completados
                </span>
              </div>
            )}
          </div>
          <h1 className="mt-4 font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-ink text-balance">
            Casos reales
          </h1>
          <p className="mt-3 text-base sm:text-lg text-ink-secondary leading-relaxed text-pretty">
            De la tabla cruda a la decisión explicada en vivo. Cada caso conecta
            un problema cotidiano con el algoritmo que lo resuelve, sus métricas de
            negocio y sus límites en producción.
          </p>
        </div>
        <OctopusMascot
          prop="briefcase"
          className="hidden h-24 w-40 shrink-0 sm:block"
          ariaLabel="Mascota de casos reales"
        />
      </header>

      {/* Barra de filtros */}
      <section className="mt-8 rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar caso real"
              placeholder="Buscar por problema, ámbito o algoritmo"
              className="w-full rounded-lg border border-line bg-canvas py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-data-a focus:outline-none focus:ring-2 focus:ring-data-a/15"
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="modulo-filter"
              className="text-xs font-medium text-ink-secondary whitespace-nowrap"
            >
              Módulo / algoritmo
            </label>
            <select
              id="modulo-filter"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs sm:text-sm font-medium text-ink focus:border-data-a focus:outline-none focus:ring-2 focus:ring-data-a/15"
            >
              <option value="todos">Todos los módulos</option>
              {availableModules.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  {mod.shortTitle}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Pills de industria */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setIndustryFilter("todas")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              industryFilter === "todas"
                ? "bg-ink text-white"
                : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
            }`}
          >
            Todas ({CASE_STUDIES.length})
          </button>
          {INDUSTRIES.map((ind) => {
            const count = CASE_STUDIES.filter(
              (c) => c.industry === ind.id
            ).length;
            const active = industryFilter === ind.id;
            return (
              <button
                key={ind.id}
                type="button"
                onClick={() => setIndustryFilter(ind.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-data-a text-white"
                    : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
                }`}
              >
                {ind.label} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Catálogo de tarjetas */}
      {filtered.length === 0 ? (
        <div className="group mt-10 rounded-2xl border border-line bg-surface p-12 text-center">
          <OctopusMascot
            pose="search"
            className="mx-auto mb-3 h-24 w-28"
            ariaLabel="Mascota buscando casos reales"
          />
          <p className="font-editorial text-xl font-semibold text-ink">
            No hay casos que coincidan con ese filtro
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Ajusta la búsqueda, cambia el ámbito o limpia los filtros activos.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg border border-line bg-canvas px-4 py-2 text-sm font-medium text-ink hover:bg-subtle"
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <section
          aria-label="Listado de casos reales"
          className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((c) => {
            const isDone = hydrated && completedCases.includes(c.slug);
            const totalEx = getCaseTotalExercises(c.slug);
            const solvedEx = hydrated
              ? getCaseSolvedCount(c.slug, completedCaseChallenges[c.slug])
              : 0;
            return (
            <Link
              key={c.slug}
              href={`/casos/${c.slug}`}
              className={`group flex h-full flex-col rounded-2xl border bg-surface p-5 transition-colors duration-200 ${
                isDone
                  ? "border-data-ok/40 hover:border-data-ok/60"
                  : "border-line hover:border-line-strong"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
                  <span className="font-mono-tabular text-ink-muted">
                    {String(c.order).padStart(2, "0")}
                  </span>
                  <span className="text-line-strong">·</span>
                  <span>{c.industryLabel}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {isDone && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-data-ok/35 bg-data-ok/10 px-2 py-0.5 text-[11px] font-medium text-data-ok">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Completado
                    </span>
                  )}
                  <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 font-medium text-ink-secondary">
                    {c.difficulty}
                  </span>
                </div>
              </div>

              <h2 className="mt-3 font-editorial text-2xl font-semibold leading-snug text-ink group-hover:text-data-a transition-colors">
                {c.title}
              </h2>

              <p className="mt-2 text-sm text-ink-secondary leading-relaxed text-pretty">
                {c.businessQuestion}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 text-xs">
                <span className="rounded-md border border-data-a/25 bg-data-a/5 px-2 py-0.5 font-medium text-data-a">
                  {c.algorithmLabel}
                </span>
                <span className="rounded-md border border-line bg-canvas px-2 py-0.5 text-ink-muted">
                  {c.moduleLabel}
                </span>
              </div>

              <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-line/70 text-xs font-medium">
                <span className="text-data-a group-hover:underline inline-flex items-center gap-1">
                  Explorar caso
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="font-mono-tabular text-ink-muted">
                  {solvedEx > 0
                    ? `${solvedEx}/${totalEx} ejercicios`
                    : `${totalEx} ejercicios`}
                </span>
              </div>
            </Link>
            );
          })}
        </section>
      )}
    </div>
  );
}
