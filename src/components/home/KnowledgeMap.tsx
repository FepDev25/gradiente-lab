"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, FlaskConical, Search } from "lucide-react";
import {
  MODULES,
  TOPICS,
  type DifficultyLevel,
} from "@/data/curriculum";
import { getConceptById } from "@/data/concepts";
import { useConceptStore } from "@/store/useConceptStore";

const ACCENT_DOT: Record<string, string> = {
  "data-a": "bg-data-a",
  "data-b": "bg-data-b",
  "data-ok": "bg-data-ok",
  "data-err": "bg-data-err",
};

export function KnowledgeMap() {
  const openConcept = useConceptStore((state) => state.openConcept);
  const [selectedModule, setSelectedModule] = useState<string>("todos");
  const [difficulty, setDifficulty] = useState<DifficultyLevel | "todas">("todas");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [query, setQuery] = useState("");

  const visibleModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MODULES.filter(
      (m) => selectedModule === "todos" || m.id === selectedModule
    ).map((m) => ({
      module: m,
      topics: TOPICS.filter((t) => {
        if (t.moduleId !== m.id) return false;
        if (difficulty !== "todas" && t.difficulty !== difficulty) return false;
        if (onlyAvailable && t.status !== "disponible") return false;
        if (!q) return true;
        const conceptText = t.conceptIds
          .map((id) => getConceptById(id)?.term ?? "")
          .join(" ")
          .toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.shortDescription.toLowerCase().includes(q) ||
          conceptText.includes(q)
        );
      }),
    })).filter((entry) => entry.topics.length > 0);
  }, [selectedModule, difficulty, onlyAvailable, query]);

  const availableCount = TOPICS.filter((t) => t.status === "disponible").length;

  return (
    <section id="mapa" className="scroll-mt-20 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-data-a">
            Ruta progresiva · 8 módulos · {TOPICS.length} temas
          </p>
          <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-ink text-balance">
            Mapa de Conocimiento
          </h2>
          <p className="mt-2 text-sm sm:text-base text-ink-secondary leading-relaxed text-pretty">
            Cada módulo se apoya en el anterior, desde la geometría básica de los datos
            hasta árboles potenciados, redes neuronales y atención en Transformers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnlyAvailable((v) => !v)}
          className={`self-start lg:self-auto inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
            onlyAvailable
              ? "border-data-ok/50 bg-data-ok/10 text-data-ok"
              : "border-line bg-surface text-ink-secondary hover:text-ink hover:border-line-strong"
          }`}
        >
          <FlaskConical className="h-3.5 w-3.5" />
          <span>Solo disponibles ahora ({availableCount})</span>
        </button>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-line bg-surface p-3 sm:p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar algoritmo o concepto (ej. SVM, boosting, CNN, atención, Q-learning...)"
            aria-label="Buscar tema en el Mapa de Conocimiento"
            className="w-full rounded-lg border border-line bg-canvas py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-data-a focus:outline-none focus:ring-2 focus:ring-data-a/15"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedModule("todos")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              selectedModule === "todos"
                ? "bg-ink text-white"
                : "border border-line bg-canvas text-ink-secondary hover:text-ink"
            }`}
          >
            Todos
          </button>
          {MODULES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedModule(m.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                selectedModule === m.id
                  ? "bg-data-a text-white"
                  : "border border-line bg-canvas text-ink-secondary hover:text-ink"
              }`}
            >
              <span className="font-mono-tabular opacity-75">{m.order}.</span>
              <span>{m.shortTitle}</span>
            </button>
          ))}
        </div>

        <div className="inline-flex shrink-0 rounded-lg border border-line bg-subtle p-0.5 text-xs">
          {(["todas", "Básico", "Intermedio", "Avanzado"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficulty(lvl)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                difficulty === lvl
                  ? "bg-surface text-ink shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              {lvl === "todas" ? "Nivel" : lvl}
            </button>
          ))}
        </div>
        </div>
      </div>

      {/* Empty state */}
      {visibleModules.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <p className="font-editorial text-xl font-semibold text-ink">
            No encontramos temas con ese filtro
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Prueba otro término o limpia los filtros activos.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedModule("todos");
              setDifficulty("todas");
              setOnlyAvailable(false);
            }}
            className="mt-4 rounded-lg border border-line bg-canvas px-4 py-2 text-sm font-medium text-ink hover:bg-subtle"
          >
            Restablecer filtros
          </button>
        </div>
      ) : null}

      {/* Modules grid */}
      <div className="space-y-8">
        {visibleModules.map(({ module: mod, topics }) => (
          <div key={mod.id} className="space-y-3">
            <div className="flex flex-col gap-1 border-b border-line pb-2.5 sm:flex-row sm:items-baseline sm:justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${ACCENT_DOT[mod.accent] ?? "bg-data-a"}`}
                  aria-hidden="true"
                />
                <span className="font-mono-tabular text-xs font-semibold text-ink-muted">
                  0{mod.order}
                </span>
                <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
                  {mod.title}
                </h3>
              </div>
              <p className="text-xs text-ink-muted sm:max-w-md sm:text-right">
                {mod.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {topics.map((topic) => {
                const isAvailable = topic.status === "disponible";
                return (
                  <article
                    key={topic.id}
                    className={`flex flex-col rounded-2xl border p-4 transition-colors duration-200 ${
                      isAvailable
                        ? "border-data-ok/45 bg-surface hover:border-data-ok"
                        : "border-line bg-surface hover:border-line-strong"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] font-medium text-ink-muted">
                        {topic.difficulty}
                      </span>
                      {isAvailable ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-data-ok/12 px-2.5 py-0.5 text-[11px] font-semibold text-data-ok">
                          Disponible
                        </span>
                      ) : (
                        <span className="rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                          Próximamente
                        </span>
                      )}
                    </div>

                    <h4 className="mt-2 font-editorial text-lg font-semibold text-ink leading-snug">
                      {topic.title}
                    </h4>
                    <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed text-pretty">
                      {topic.shortDescription}
                    </p>

                    {topic.conceptIds.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {topic.conceptIds.slice(0, 3).map((cid) => {
                          const concept = getConceptById(cid);
                          if (!concept) return null;
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => openConcept(cid)}
                              className="rounded-md border border-line bg-canvas px-2 py-0.5 text-[10px] font-medium text-ink-secondary hover:border-data-a/50 hover:text-data-a transition-colors"
                            >
                              {concept.term.split(" (")[0]}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-auto pt-4">
                      {isAvailable ? (
                        <Link
                          href={`/tema/${topic.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-white hover:bg-ink/90 active:scale-[0.98] transition-transform"
                        >
                          <span>Abrir laboratorio</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span className="text-[11px] text-ink-muted">
                          En hoja de ruta
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
