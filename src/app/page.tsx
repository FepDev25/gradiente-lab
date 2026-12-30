import Link from "next/link";
import { ArrowRight, BookOpen, Eye, Sliders } from "lucide-react";
import { HeroPlayground } from "@/components/home/HeroPlayground";
import { KnowledgeMap } from "@/components/home/KnowledgeMap";
import { LexiconPreview } from "@/components/home/LexiconPreview";

const PILLARS = [
  {
    icon: Sliders,
    title: "Manipulación en vivo",
    body: "Cambia hiperparámetros, añade puntos propios y prueba datasets contrastantes viendo recalcularse la frontera al instante.",
  },
  {
    icon: BookOpen,
    title: "Léxico Visual integrado",
    body: "Cada término matemático subrayado abre un panel contextual con su micro-laboratorio, sin cerrar ni reiniciar el ejercicio.",
  },
  {
    icon: Eye,
    title: "Sin cajas negras",
    body: "Los algoritmos se ejecutan en TypeScript puro en tu navegador para exponer cada distancia, voto, residuo y gradiente paso a paso.",
  },
];

export default function HomePage() {
  return (
    <div className="bg-canvas">
      {/* Hero section */}
      <section className="border-b border-line bg-surface bg-tech-grid">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Editorial pitch */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
                <span className="h-2 w-2 rounded-full bg-data-ok" aria-hidden="true" />
                <span>16 laboratorios interactivos · 8 módulos cubiertos</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight text-ink leading-[1.08] text-balance max-w-[680px]">
                Aprende Inteligencia Artificial manipulando su geometría.
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-ink-secondary leading-relaxed text-pretty">
                Gradiente Lab reúne desde los conceptos matemáticos básicos hasta
                algoritmos de Machine Learning y redes neuronales. Dibuja datos,
                mueve parámetros y observa por qué cada modelo acierta o se equivoca.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/#mapa"
                  className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-ink/90 active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a focus-visible:ring-offset-2"
                >
                  <span>Explorar laboratorios</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/versus"
                  className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:bg-subtle hover:border-line-strong transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
                >
                  <span>Modo Versus</span>
                </Link>
                <Link
                  href="/conceptos"
                  className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:bg-subtle hover:border-line-strong transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
                >
                  <span>Léxico Visual</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-line pt-6 max-w-md">
                <div>
                  <p className="font-mono-tabular text-2xl font-semibold text-data-ok">16</p>
                  <p className="text-xs text-ink-muted">Labs activos</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-2xl font-semibold text-ink">38</p>
                  <p className="text-xs text-ink-muted">Temas en ruta</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-2xl font-semibold text-ink">24</p>
                  <p className="text-xs text-ink-muted">Conceptos base</p>
                </div>
              </div>
            </div>

            {/* Signature Move: Live interactive playground */}
            <div className="lg:col-span-6">
              <HeroPlayground />
            </div>
          </div>
        </div>
      </section>

      {/* Main content container */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 space-y-20">
        {/* Three concrete didactic pillars */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-line bg-surface p-6 space-y-2.5"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-ink">
                  <Icon className="h-4 w-4" />
                </span>
                <h2 className="font-editorial text-xl font-semibold text-ink">
                  {pillar.title}
                </h2>
                <p className="text-sm text-ink-secondary leading-relaxed text-pretty">
                  {pillar.body}
                </p>
              </div>
            );
          })}
        </section>

        {/* Full Knowledge Map */}
        <KnowledgeMap />

        {/* Visual Lexicon live preview */}
        <LexiconPreview />
      </div>
    </div>
  );
}
