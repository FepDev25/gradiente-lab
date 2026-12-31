"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  FlaskConical,
  History,
  Route,
  Search,
  Swords,
  X,
} from "lucide-react";
import { CASE_STUDIES } from "@/data/cases";
import { CONCEPTS } from "@/data/concepts";
import { TOPICS } from "@/data/curriculum";
import { LEARNING_PATHS } from "@/data/learning-paths";
import { useConceptStore } from "@/store/useConceptStore";
import { useHasHydrated, useProgressStore } from "@/store/useProgressStore";

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

type ResultKind = "lab" | "case" | "concept" | "path" | "section";

interface SearchResultItem {
  key: string;
  kind: ResultKind;
  title: string;
  subtitle: string;
  badge: string;
  onSelect: () => void;
}

function normalize(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

const KIND_ICON: Record<ResultKind, typeof Search> = {
  lab: FlaskConical,
  case: Briefcase,
  concept: BookOpen,
  path: Route,
  section: Swords,
};

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const openConcept = useConceptStore((s) => s.openConcept);
  const setActivePathId = useProgressStore((s) => s.setActivePathId);
  const lastVisited = useProgressStore((s) => s.lastVisited);
  const hydrated = useHasHydrated();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [open]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = normalize(query);
    const go = (href: string) => {
      onClose();
      setQuery("");
      router.push(href);
    };

    if (!q) {
      const quick: SearchResultItem[] = [];
      if (hydrated && lastVisited) {
        quick.push({
          key: `recent-${lastVisited.type}-${lastVisited.slug}`,
          kind: lastVisited.type === "case" ? "case" : "lab",
          title: lastVisited.title,
          subtitle: "Retomar último recurso visitado",
          badge: "Reciente",
          onSelect: () =>
            go(
              lastVisited.type === "case"
                ? `/casos/${lastVisited.slug}`
                : `/tema/${lastVisited.slug}`
            ),
        });
      }
      quick.push(
        {
          key: "sec-rutas",
          kind: "path",
          title: "Rutas guiadas y diagnóstico",
          subtitle: "5 rutas mixtas y mapa de prerrequisitos de los 38 temas",
          badge: "Sección",
          onSelect: () => go("/rutas"),
        },
        {
          key: "sec-casos",
          kind: "case",
          title: "Catálogo de casos reales",
          subtitle: `${CASE_STUDIES.length} aplicaciones con simuladores y ejercicios`,
          badge: "Sección",
          onSelect: () => go("/casos"),
        },
        {
          key: "sec-versus",
          kind: "section",
          title: "Modo Versus (comparador 2 a 2)",
          subtitle: "Enfrenta dos clasificadores sobre los mismos datos",
          badge: "Sección",
          onSelect: () => go("/versus"),
        },
        {
          key: "sec-conceptos",
          kind: "concept",
          title: "Léxico visual completo",
          subtitle: `${CONCEPTS.length} conceptos con micro-visualizaciones`,
          badge: "Sección",
          onSelect: () => go("/conceptos"),
        }
      );
      for (const path of LEARNING_PATHS.slice(0, 3)) {
        quick.push({
          key: `path-${path.id}`,
          kind: "path",
          title: path.title,
          subtitle: `${path.audience} · ${path.estimatedLabel}`,
          badge: "Ruta",
          onSelect: () => {
            setActivePathId(path.id);
            go("/#mapa");
          },
        });
      }
      return quick;
    }

    const items: SearchResultItem[] = [];

    for (const t of TOPICS) {
      if (t.status !== "disponible") continue;
      if (normalize(`${t.title} ${t.shortDescription} ${t.slug}`).includes(q)) {
        items.push({
          key: `lab-${t.slug}`,
          kind: "lab",
          title: t.title,
          subtitle: t.shortDescription,
          badge: "Laboratorio",
          onSelect: () => go(`/tema/${t.slug}`),
        });
      }
    }

    for (const c of CASE_STUDIES) {
      if (
        normalize(
          `${c.title} ${c.businessQuestion} ${c.algorithmLabel} ${c.industryLabel}`
        ).includes(q)
      ) {
        items.push({
          key: `case-${c.slug}`,
          kind: "case",
          title: c.title,
          subtitle: c.algorithmLabel,
          badge: "Caso real",
          onSelect: () => go(`/casos/${c.slug}`),
        });
      }
    }

    for (const concept of CONCEPTS) {
      if (
        normalize(
          `${concept.term} ${concept.englishTerm} ${concept.oneLiner} ${concept.id}`
        ).includes(q)
      ) {
        items.push({
          key: `concept-${concept.id}`,
          kind: "concept",
          title: concept.term,
          subtitle: concept.oneLiner,
          badge: "Concepto",
          onSelect: () => {
            onClose();
            setQuery("");
            openConcept(concept.id);
          },
        });
      }
    }

    for (const path of LEARNING_PATHS) {
      if (normalize(`${path.title} ${path.description} ${path.audience}`).includes(q)) {
        items.push({
          key: `path-${path.id}`,
          kind: "path",
          title: path.title,
          subtitle: path.audience,
          badge: "Ruta",
          onSelect: () => {
            setActivePathId(path.id);
            go("/#mapa");
          },
        });
      }
    }

    return items.slice(0, 12);
  }, [query, hydrated, lastVisited, onClose, router, openConcept, setActivePathId]);

  const safeIndex = Math.min(activeIndex, Math.max(0, results.length - 1));

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length === 0 ? 0 : (prev + 1) % results.length
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length === 0 ? 0 : (prev - 1 + results.length) % results.length
        );
      } else if (e.key === "Enter" && results[safeIndex]) {
        e.preventDefault();
        results[safeIndex].onSelect();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, results, safeIndex]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center px-3 pt-3 sm:px-4 sm:pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Buscador global"
    >
      <div
        className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Buscar laboratorio, caso real, concepto o ruta…"
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar buscador"
            className="rounded-md p-1 text-ink-muted hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[70dvh] sm:max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-ink-muted">
              No se encontraron resultados para «{query}».
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon =
                item.badge === "Reciente" ? History : KIND_ICON[item.kind];
              const active = idx === safeIndex;
              return (
                <button
                  key={item.key}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.onSelect}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    active ? "bg-data-a/10 text-ink" : "hover:bg-subtle text-ink"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${
                        active
                          ? "border-data-a/30 bg-surface text-data-a"
                          : "border-line bg-canvas text-ink-muted"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-ink">
                        {item.title}
                      </div>
                      <div className="truncate text-xs text-ink-muted">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                      {item.badge}
                    </span>
                    {active && (
                      <ArrowRight
                        className="h-3.5 w-3.5 text-data-a"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="hidden sm:flex items-center justify-between border-t border-line bg-canvas px-4 py-2 text-[11px] text-ink-muted font-mono-tabular">
          <span>↑↓ navegar · Enter abrir · Esc cerrar</span>
          <span>⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
