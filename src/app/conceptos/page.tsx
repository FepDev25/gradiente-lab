"use client";

import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import {
  CONCEPT_FAMILIES,
  CONCEPTS,
  type ConceptFamilyId,
} from "@/data/concepts";
import { getTopicBySlug } from "@/data/curriculum";
import { useConceptStore } from "@/store/useConceptStore";
import { MathFormula } from "@/components/ui/MathFormula";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";
import { ConceptWidgetRenderer } from "@/components/concepts/widgets/ConceptWidgetRenderer";

export default function ConceptosPage() {
  const openConcept = useConceptStore((state) => state.openConcept);
  const [query, setQuery] = useState("");
  const [familyFilter, setFamilyFilter] = useState<ConceptFamilyId | "todas">("todas");
  const [onlyInteractive, setOnlyInteractive] = useState(false);
  const [sortMode, setSortMode] = useState<"familia" | "az">("familia");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = CONCEPTS.filter((c) => {
      if (familyFilter !== "todas" && c.family !== familyFilter) return false;
      if (onlyInteractive && !c.widgetId) return false;
      if (!q) return true;
      return (
        c.term.toLowerCase().includes(q) ||
        c.englishTerm.toLowerCase().includes(q) ||
        c.oneLiner.toLowerCase().includes(q) ||
        c.intuition.toLowerCase().includes(q)
      );
    });
    if (sortMode === "az") {
      return [...list].sort((a, b) => a.term.localeCompare(b.term, "es"));
    }
    return list;
  }, [query, familyFilter, onlyInteractive, sortMode]);

  const interactiveCount = useMemo(
    () => CONCEPTS.filter((c) => Boolean(c.widgetId)).length,
    []
  );

  return (
    <div className="lexicon mx-auto max-w-7xl px-4 py-8 sm:py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="group flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
            <BookOpen className="h-3.5 w-3.5 text-data-a" />
            <span>Vocabulario interactivo · {CONCEPTS.length} conceptos</span>
          </div>
          <h1 className="mt-4 font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-ink text-balance">
            Léxico Visual
          </h1>
          <p className="mt-3 text-base sm:text-lg text-ink-secondary leading-relaxed text-pretty">
            Busca un término, prueba su ejemplo y descubre en qué algoritmos se usa.
          </p>
        </div>
        <OctopusMascot
          prop="book"
          className="hidden h-24 w-40 shrink-0 sm:block"
          ariaLabel="Mascota del Léxico Visual"
        />
      </header>

      {/* Filters bar */}
      <section className="mt-8 rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="buscar"
              style={{ scrollMarginTop: "8rem" }}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar concepto"
              placeholder="Buscar concepto o término en inglés"
              className="w-full rounded-lg border border-line bg-canvas py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-data-a focus:outline-none focus:ring-2 focus:ring-data-a/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyInteractive((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                onlyInteractive
                  ? "border-data-b/50 bg-data-b/10 text-data-b"
                  : "border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Solo con demo ({interactiveCount})</span>
            </button>

            <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSortMode("familia")}
                className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  sortMode === "familia"
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Por familia
              </button>
              <button
                type="button"
                onClick={() => setSortMode("az")}
                className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  sortMode === "az"
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                A–Z
              </button>
            </div>
          </div>
        </div>

        {/* Family pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setFamilyFilter("todas")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              familyFilter === "todas"
                ? "bg-ink text-white"
                : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
            }`}
          >
            Todas ({CONCEPTS.length})
          </button>
          {CONCEPT_FAMILIES.map((family) => {
            const count = CONCEPTS.filter((c) => c.family === family.id).length;
            const active = familyFilter === family.id;
            return (
              <button
                key={family.id}
                type="button"
                onClick={() => setFamilyFilter(family.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-data-a text-white"
                    : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
                }`}
              >
                {family.shortTitle} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="group mt-10 rounded-2xl border border-line bg-surface p-12 text-center">
          <OctopusMascot
            pose="search"
            className="mx-auto mb-3 h-24 w-28"
            ariaLabel="Mascota buscando conceptos"
          />
          <p className="font-editorial text-xl font-semibold text-ink">
            No encontramos conceptos con ese filtro
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Prueba otro término o limpia los filtros activos.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFamilyFilter("todas");
              setOnlyInteractive(false);
            }}
            className="mt-4 rounded-lg border border-line bg-canvas px-4 py-2 text-sm font-medium text-ink hover:bg-subtle"
          >
            Restablecer filtros
          </button>
        </div>
      ) : sortMode === "familia" && familyFilter === "todas" ? (
        <div className="mt-10 space-y-12">
          {CONCEPT_FAMILIES.map((family) => {
            const items = filtered.filter((c) => c.family === family.id);
            if (items.length === 0) return null;
            return (
              <section key={family.id} className="space-y-4">
                <div className="flex flex-col gap-1 border-b border-line pb-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="font-editorial text-3xl font-semibold text-ink">
                      {family.title}
                    </h2>
                    <p className="text-sm text-ink-secondary">{family.description}</p>
                  </div>
                  <span className="font-mono-tabular text-xs text-ink-muted">
                    {items.length} términos
                  </span>
                </div>
                <ConceptList
                  items={items}
                  onOpen={(id) => openConcept(id)}
                  preserveOrder={false}
                />
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-8">
          <ConceptList
            items={filtered}
            onOpen={(id) => openConcept(id)}
            preserveOrder={sortMode === "az"}
          />
        </div>
      )}
    </div>
  );
}

function ConceptList({
  items,
  onOpen,
  preserveOrder,
}: {
  items: (typeof CONCEPTS)[number][];
  onOpen: (id: string) => void;
  preserveOrder: boolean;
}) {
  if (preserveOrder) {
    return (
      <div className="columns-1 gap-4 md:columns-2">
        {items.map((concept) => (
          <div key={concept.id} className="mb-4 break-inside-avoid">
            <ConceptCard concept={concept} onOpen={() => onOpen(concept.id)} />
          </div>
        ))}
      </div>
    );
  }

  const interactive = items.filter((c) => Boolean(c.widgetId));
  const reference = items.filter((c) => !c.widgetId);

  return (
    <div className="space-y-6">
      {interactive.length > 0 && (
        <div className="space-y-2.5">
          {reference.length > 0 && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Micro-laboratorios interactivos ({interactive.length})
            </p>
          )}
          <div className="columns-1 gap-4 md:columns-2">
            {interactive.map((concept) => (
              <div key={concept.id} className="mb-4 break-inside-avoid">
                <ConceptCard
                  concept={concept}
                  onOpen={() => onOpen(concept.id)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {reference.length > 0 && (
        <div className="space-y-2.5">
          {interactive.length > 0 && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Conceptos de referencia ({reference.length})
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reference.map((concept) => (
              <ConceptCard
                key={concept.id}
                concept={concept}
                onOpen={() => onOpen(concept.id)}
                fillHeight
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ConceptCard({
  concept,
  onOpen,
  fillHeight = false,
}: {
  concept: (typeof CONCEPTS)[number];
  onOpen: () => void;
  fillHeight?: boolean;
}) {
  const family = CONCEPT_FAMILIES.find((f) => f.id === concept.family);
  const firstAvailableSlug = concept.relatedAlgorithms.find(
    (s) => getTopicBySlug(s)?.status === "disponible"
  );

  return (
    <article
      className={`flex flex-col rounded-2xl border border-line bg-surface p-5 transition-colors duration-200 hover:border-line-strong ${
        fillHeight ? "h-full" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-medium text-ink-muted">
            {family?.shortTitle} ·{" "}
            <span className="font-mono-tabular">{concept.englishTerm}</span>
          </span>
          <h3 className="mt-1 font-editorial text-2xl font-semibold text-ink leading-snug">
            {concept.term}
          </h3>
        </div>
        {concept.widgetId && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-data-b/12 px-2.5 py-0.5 text-[11px] font-medium text-data-b">
            <Sparkles className="h-3 w-3" />
            Demo
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-ink-secondary leading-relaxed text-pretty">
        {concept.oneLiner}
      </p>

      {concept.widgetId ? (
        <div className="mt-4 mb-4 rounded-xl border border-line bg-canvas p-3">
          <ConceptWidgetRenderer widgetId={concept.widgetId} />
        </div>
      ) : (
        <div className="mt-4 mb-4 space-y-2.5">
          {concept.formula && (
            <div className="overflow-x-auto rounded-xl border border-line bg-canvas px-3 py-2.5 text-center">
              <MathFormula latex={concept.formula} display />
            </div>
          )}
          {concept.example ? (
            <div className="rounded-xl border border-line bg-canvas px-3 py-2 font-mono-tabular text-xs text-ink-secondary leading-relaxed">
              {concept.example}
            </div>
          ) : (
            <p className="line-clamp-3 text-xs text-ink-muted leading-relaxed">
              {concept.intuition}
            </p>
          )}
        </div>
      )}

      <div className="mt-auto pt-3.5 flex items-center justify-between gap-3 border-t border-line/70">
        <button
          type="button"
          onClick={onOpen}
          className="text-xs font-medium text-data-a hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a rounded"
        >
          Ver explicación completa
        </button>
        {firstAvailableSlug && (
          <Link
            href={`/tema/${firstAvailableSlug}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-data-ok hover:underline"
          >
            <span>Probar en {getTopicBySlug(firstAvailableSlug)?.title.split(" (")[0]}</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
    </article>
  );
}
