"use client";

import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { DistanceWidget } from "@/components/concepts/widgets/DistanceWidget";
import { CONCEPTS } from "@/data/concepts";

export function LexiconPreview() {
  return (
    <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink-secondary">
            <BookOpen className="h-3.5 w-3.5 text-data-a" />
            <span>Léxico Visual · {CONCEPTS.length} conceptos</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-ink text-balance">
            Antes de los algoritmos, entiende el vocabulario viéndolo moverse.
          </h2>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed text-pretty">
            Cada término previo —distancia Euclidiana, gradiente, normalización,
            overfitting o matriz de confusión— tiene una definición en una frase y
            vive conectado dentro de cada laboratorio para consultarlo sin perder el hilo.
          </p>
          <div className="pt-1 flex flex-wrap gap-3">
            <Link
              href="/conceptos"
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white hover:bg-ink/90 active:scale-[0.98] transition-transform"
            >
              <span>Explorar Léxico Visual</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-line bg-canvas p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-ink">
              Demo: Euclidiana vs. Manhattan vs. Coseno
            </span>
            <span className="font-mono-tabular text-[11px] text-ink-muted">
              Arrastra A y B
            </span>
          </div>
          <DistanceWidget />
        </div>
      </div>
    </section>
  );
}
