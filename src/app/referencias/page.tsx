import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";
import { ReferencesCatalog } from "@/components/references/ReferencesCatalog";
import {
  CONCEPT_CITATIONS,
  SOURCES,
  TOPIC_CITATIONS,
} from "@/data/references";

export const metadata: Metadata = {
  title: "Referencias y bibliografía verificada — Gradiente Lab",
  description:
    "Catálogo completo de libros de texto, recurso web abierto y papers fundacionales verificados que respaldan los 39 laboratorios y 43 conceptos de Gradiente Lab.",
};

export default function ReferenciasPage() {
  const topicEntries = Object.keys(TOPIC_CITATIONS);
  const conceptEntries = Object.keys(CONCEPT_CITATIONS);
  const totalTopicCitations = Object.values(TOPIC_CITATIONS).reduce(
    (acc, list) => acc + list.length,
    0
  );
  const totalConceptCitations = Object.values(CONCEPT_CITATIONS).reduce(
    (acc, list) => acc + list.length,
    0
  );
  const totalCitations = totalTopicCitations + totalConceptCitations;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 sm:py-12 space-y-10">
      {/* Cabecera editorial */}
      <header className="space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inicio</span>
        </Link>

        <div className="group flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-data-a">
              Trazabilidad científica
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-ink text-balance">
              Referencias y bibliografía verificada
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-ink-secondary text-pretty">
              Cada laboratorio, guía teórica y concepto del Léxico Visual cita
              directamente los libros de texto y artículos fundacionales contra
              los que fue auditado.
            </p>
          </div>
          <OctopusMascot
            prop="references"
            followCursor
            className="hidden h-24 w-40 shrink-0 sm:block"
            ariaLabel="Mascota pulpito de Referencias con libros y sello de bibliografía verificada"
          />
        </div>

        {/* Resumen numérico */}
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <dt className="text-xs text-ink-muted">Obras citadas</dt>
            <dd className="mt-1 font-mono-tabular text-2xl font-semibold text-ink">
              {SOURCES.length}
            </dd>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4">
            <dt className="text-xs text-ink-muted">Citas verificadas</dt>
            <dd className="mt-1 font-mono-tabular text-2xl font-semibold text-data-a">
              {totalCitations}
            </dd>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4">
            <dt className="text-xs text-ink-muted">Laboratorios</dt>
            <dd className="mt-1 font-mono-tabular text-2xl font-semibold text-data-ok">
              {topicEntries.length}
            </dd>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4">
            <dt className="text-xs text-ink-muted">Conceptos del léxico</dt>
            <dd className="mt-1 font-mono-tabular text-2xl font-semibold text-data-b">
              {conceptEntries.length}
            </dd>
          </div>
        </dl>
      </header>

      {/* Nota metodológica */}
      <section className="rounded-2xl border border-line bg-subtle/60 p-5 sm:p-6 flex items-start gap-3.5">
        <ShieldCheck
          className="h-5 w-5 shrink-0 text-data-ok mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1.5 text-sm leading-relaxed text-ink-secondary text-pretty">
          <h2 className="font-semibold text-ink">Cómo verificamos cada cita</h2>
          <p>
            Los capítulos, secciones y rangos de página fueron contrastados
            directamente contra las ediciones impresas o digitales indicadas en
            cada ficha. Todo el texto de Gradiente Lab es redacción pedagógica
            propia en español —nunca copia literal de los originales— y las citas
            indican qué fórmula, supuesto o propiedad respalda cada fuente.
          </p>
        </div>
      </section>

      {/* Catálogo interactivo */}
      <section aria-label="Catálogo de fuentes bibliográficas">
        <ReferencesCatalog />
      </section>
    </div>
  );
}
