"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FileText,
  Globe,
} from "lucide-react";
import { ConceptChip } from "@/components/concepts/ConceptChip";
import { getConceptById } from "@/data/concepts";
import { getTopicBySlug } from "@/data/curriculum";
import {
  SOURCES,
  getConceptIdsForSource,
  getTopicSlugsForSource,
  type SourceKind,
} from "@/data/references";

type FilterValue = "all" | SourceKind;

const KIND_LABELS: Record<SourceKind, string> = {
  book: "Libro de texto",
  "web-book": "Libro web abierto",
  paper: "Paper fundacional",
};

const KIND_FILTER_OPTIONS: { id: FilterValue; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "book", label: "Libros de texto" },
  { id: "web-book", label: "Libro web abierto" },
  { id: "paper", label: "Papers fundacionales" },
];

function KindIcon({ kind }: { kind: SourceKind }) {
  if (kind === "book") {
    return <BookOpen className="h-3.5 w-3.5 shrink-0 text-data-a" aria-hidden="true" />;
  }
  if (kind === "web-book") {
    return <Globe className="h-3.5 w-3.5 shrink-0 text-data-ok" aria-hidden="true" />;
  }
  return <FileText className="h-3.5 w-3.5 shrink-0 text-data-b" aria-hidden="true" />;
}

export function ReferencesCatalog() {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const counts = useMemo(() => {
    const result: Record<FilterValue, number> = {
      all: SOURCES.length,
      book: 0,
      "web-book": 0,
      paper: 0,
    };
    for (const source of SOURCES) {
      result[source.kind] += 1;
    }
    return result;
  }, []);

  const filteredSources = useMemo(
    () =>
      activeFilter === "all"
        ? SOURCES
        : SOURCES.filter((source) => source.kind === activeFilter),
    [activeFilter]
  );

  return (
    <div className="space-y-6">
      {/* Filtros por tipo de obra */}
      <div
        role="tablist"
        aria-label="Filtrar referencias por tipo de fuente"
        className="flex flex-wrap gap-2"
      >
        {KIND_FILTER_OPTIONS.map((option) => {
          const isSelected = activeFilter === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveFilter(option.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a ${
                isSelected
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`font-mono-tabular text-xs ${
                  isSelected ? "text-white/75" : "text-ink-muted"
                }`}
              >
                {counts[option.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Lista editorial de fuentes */}
      <div className="space-y-4">
        {filteredSources.map((source) => {
          const topics = getTopicSlugsForSource(source.id)
            .map((slug) => getTopicBySlug(slug))
            .filter((topic): topic is NonNullable<typeof topic> => Boolean(topic));
          const concepts = getConceptIdsForSource(source.id)
            .map((id) => getConceptById(id))
            .filter((concept): concept is NonNullable<typeof concept> => Boolean(concept));

          return (
            <article
              key={source.id}
              id={source.id}
              className="scroll-mt-24 rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-4 transition-colors target:border-data-a target:bg-data-a/5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-2.5 py-0.5 font-medium text-ink-secondary">
                      <KindIcon kind={source.kind} />
                      <span>{KIND_LABELS[source.kind]}</span>
                    </span>
                    <span className="font-mono-tabular text-ink-muted">
                      {source.year}
                      {source.edition ? ` · ${source.edition}` : ""}
                    </span>
                  </div>

                  <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-ink leading-snug text-balance">
                    {source.title}
                  </h2>

                  <p className="text-sm text-ink-secondary">
                    <span className="font-medium text-ink">{source.authors}</span>
                    <span className="text-ink-muted">
                      {" "}
                      — {source.publisherOrVenue}
                    </span>
                  </p>
                </div>

                {source.url && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-data-a transition-colors hover:border-data-a/50 hover:bg-data-a/5"
                  >
                    <span>Fuente oficial</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>

              <p className="text-sm leading-relaxed text-ink-secondary text-pretty">
                {source.summary}
              </p>

              {(source.doi || source.isbn || source.accessNote) && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                  {source.doi && (
                    <span className="font-mono-tabular">DOI: {source.doi}</span>
                  )}
                  {source.isbn && (
                    <span className="font-mono-tabular">ISBN: {source.isbn}</span>
                  )}
                  {source.accessNote && <span>{source.accessNote}</span>}
                </div>
              )}

              {(topics.length > 0 || concepts.length > 0) && (
                <div className="border-t border-line pt-4 space-y-3">
                  {topics.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Laboratorios respaldados ({topics.length})
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {topics.map((topic) => (
                          <Link
                            key={topic.slug}
                            href={`/tema/${topic.slug}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-data-a/50 hover:bg-data-a/5 hover:text-data-a"
                          >
                            <span>{topic.title}</span>
                            <ArrowRight className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {concepts.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Conceptos del léxico ({concepts.length})
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {concepts.map((concept) => (
                          <ConceptChip key={concept.id} id={concept.id} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
