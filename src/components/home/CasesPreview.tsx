import Link from "next/link";
import { ArrowRight, Briefcase } from "lucide-react";
import { CASE_STUDIES } from "@/data/cases";

const FEATURED_SLUGS = [
  "tasacion-viviendas",
  "deteccion-fraude",
  "segmentacion-clientes",
] as const;

export function CasesPreview() {
  const featured = FEATURED_SLUGS.map((slug) =>
    CASE_STUDIES.find((item) => item.slug === slug)
  ).filter((item): item is (typeof CASE_STUDIES)[number] => Boolean(item));

  return (
    <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink-secondary">
            <Briefcase className="h-3.5 w-3.5 text-data-b" aria-hidden="true" />
            <span>
              Casos reales · {CASE_STUDIES.length} escenarios de industria
            </span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-ink text-balance">
            Del algoritmo aislado a decisiones reales.
          </h2>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed text-pretty">
            Recorre datos en unidades cotidianas, preparación visual, métricas
            con impacto económico y simuladores en vivo antes de volver a la
            fórmula.
          </p>
        </div>

        <Link
          href="/casos"
          className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-canvas px-4 py-2.5 text-sm font-medium text-ink hover:bg-subtle transition-colors"
        >
          <span>Explorar los {CASE_STUDIES.length} casos reales</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
        {featured.map((caseStudy) => (
          <Link
            key={caseStudy.slug}
            href={`/casos/${caseStudy.slug}`}
            className="group flex flex-col rounded-xl border border-line bg-canvas p-5 transition-colors hover:border-data-b/50 hover:bg-data-b/5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-data-b">
                {caseStudy.industryLabel}
              </span>
              <span className="font-mono-tabular text-ink-muted">
                {String(caseStudy.order).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-3 font-editorial text-xl font-semibold leading-snug text-ink group-hover:text-data-b transition-colors">
              {caseStudy.title}
            </h3>
            <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
              {caseStudy.algorithmLabel}
            </p>
            <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary group-hover:text-data-b transition-colors">
              <span>Abrir caso</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
