"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { MODULES, TOPICS } from "@/data/curriculum";
import { getConceptById } from "@/data/concepts";
import { ConceptChip } from "@/components/concepts/ConceptChip";

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function KnowledgeMap() {
  const [moduleId, setModuleId] = useState("");
  const [level, setLevel] = useState("");
  const [planned, setPlanned] = useState(false);
  const [query, setQuery] = useState("");
  const search = normalize(query);
  const results = TOPICS.filter(topic => {
    if (!planned && topic.status !== "disponible") return false;
    if (moduleId && topic.moduleId !== moduleId) return false;
    if (level && topic.difficulty !== level) return false;
    return !search || normalize([
      topic.title, topic.shortDescription, topic.slug,
      ...topic.conceptIds.map(id => getConceptById(id)?.term),
    ].join(" ")).includes(search);
  });

  return (
    <section id="mapa" className="scroll-mt-26">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <h2 className="font-editorial text-4xl font-semibold tracking-tight sm:text-[2.75rem]">
            Laboratorios
          </h2>
          <p className="mt-2 text-ink-secondary sm:text-lg">Sigue los módulos en orden o elige un algoritmo para experimentar.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-4 top-3.5 text-ink-muted" size={19}/>
          <input type="search" aria-label="Buscar laboratorio" placeholder="Buscar algoritmo o concepto"
            className="h-12 w-full rounded-xl border border-line-strong bg-surface pl-11 pr-3"
            value={query} onChange={e => setQuery(e.target.value)}/>
        </div>
      </div>
      <div className="my-6 flex flex-wrap items-center gap-3 text-[15px]">
        <select aria-label="Módulo" className="h-11 max-w-full rounded-lg border border-line bg-surface px-3" value={moduleId} onChange={e => setModuleId(e.target.value)}>
          <option value="">Todos los módulos</option>
          {MODULES.map(m => <option key={m.id} value={m.id}>{m.order}. {m.shortTitle}</option>)}
        </select>
        <select aria-label="Dificultad" className="h-11 rounded-lg border border-line bg-surface px-3" value={level} onChange={e => setLevel(e.target.value)}>
          <option value="">Todos los niveles</option>
          {["Básico","Intermedio","Avanzado"].map(l => <option key={l}>{l}</option>)}
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-ink-secondary sm:ml-2">
          <input className="size-4 accent-data-a" type="checkbox" checked={planned} onChange={e => setPlanned(e.target.checked)}/>
          Incluir próximos temas
        </label>
        <span role="status" className="ml-auto text-ink-secondary">{results.length} {results.length === 1 ? "resultado" : "resultados"}</span>
      </div>
      {!results.length && (
        <div className="rounded-xl border border-line bg-surface p-8 text-center">
          <p>No hay temas que coincidan con estos filtros.</p>
          <button className="mt-3 font-medium text-data-a" onClick={() => {
            setQuery(""); setModuleId(""); setLevel(""); setPlanned(false);
          }}>Restablecer filtros</button>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {results.map(topic => {
          const mod = MODULES.find(m => m.id === topic.moduleId)!;
          const available = topic.status === "disponible";
          return (
            <article key={topic.id} className="relative flex flex-col rounded-2xl border border-line bg-surface p-6 has-[a:hover]:border-data-a/50">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-ink-secondary">
                  <span className="font-mono-tabular mr-2 text-data-a">0{mod.order}</span>{mod.shortTitle}
                </span>
                <span className="rounded-full bg-subtle px-3 py-1 text-ink-secondary">{topic.difficulty}</span>
              </div>
              <h3 className="mt-5 font-editorial text-2xl font-semibold leading-tight">{topic.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-secondary">{topic.shortDescription}</p>
              <div className="mb-5 mt-4 flex flex-wrap gap-2 [&>button]:relative [&>button]:z-10">
                {topic.conceptIds.slice(0,3).map(id => <ConceptChip key={id} id={id}/>)}
              </div>
              {available ? (
                <Link href={`/tema/${topic.slug}`} aria-label={`Abrir laboratorio: ${topic.title}`}
                  className="mt-auto flex items-center gap-2 font-medium text-data-a after:absolute after:inset-0">
                  Abrir laboratorio <ArrowRight size={17}/>
                </Link>
              ) : <p className="mt-auto text-ink-muted">Próximamente</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
