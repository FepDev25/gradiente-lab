import Link from "next/link";
import { ArrowRight, BookOpen, Briefcase, FlaskConical, Layers, Swords } from "lucide-react";
import { CasesPreview } from "@/components/home/CasesPreview";
import { ContinueBanner } from "@/components/home/ContinueBanner";
import { HeroPlayground } from "@/components/home/HeroPlayground";
import { KnowledgeMap } from "@/components/home/KnowledgeMap";
import { LexiconPreview } from "@/components/home/LexiconPreview";
import { CASE_STUDIES } from "@/data/cases";
import { MODULES, TOPICS } from "@/data/curriculum";
import { CONCEPTS } from "@/data/concepts";

export default function HomePage() {
  return (
    <>
      <section className="intro border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[0.91fr_1.09fr] lg:px-8 lg:py-16 xl:gap-16">
          <div>
            <h1 className="font-editorial text-[clamp(2.8rem,13vw,5rem)] lg:text-[min(6.1vw,5.2rem)] leading-[1.01] font-semibold tracking-[-0.045em]">
              Aprende IA de<br/><em className="text-data-a">forma visual.</em>
            </h1>
            <p className="mt-5 max-w-[48ch] text-lg leading-relaxed text-ink-secondary sm:text-xl">
              Descubre cómo aprenden los modelos de inteligencia artificial. Añade datos, ajusta parámetros y observa los resultados en tiempo real.
            </p>
            <div className="mt-7 flex flex-wrap gap-3 font-medium max-sm:[&>a]:justify-center max-sm:[&>a]:px-3 max-sm:[&>a]:text-xs max-sm:[&>a]:gap-1.5">
              <Link href="#mapa" className="inline-flex min-h-13 items-center gap-3 rounded-xl bg-ink px-5 text-white hover:bg-ink/85">
                Explorar laboratorios <ArrowRight size={19}/>
              </Link>
              <Link href="/versus" className="inline-flex min-h-13 items-center gap-2 rounded-xl border border-line-strong bg-surface px-5 hover:bg-subtle">
                <Swords size={19}/> Modo Versus
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-secondary sm:text-[15px] max-sm:[&_svg]:hidden">
              {[
                { icon: FlaskConical, value: TOPICS.filter(t => t.status === "disponible").length, label: "laboratorios" },
                { icon: Briefcase, value: CASE_STUDIES.length, label: "casos reales" },
                { icon: Layers, value: MODULES.length, label: "módulos" },
                { icon: BookOpen, value: CONCEPTS.length, label: "conceptos" },
              ].map(({icon: Icon, value, label}) => (
                <span key={label} className="inline-flex items-center gap-1">
                  <Icon className="mr-1" size={17}/><strong className="text-ink">{value}</strong> {label}
                </span>
              ))}
            </div>
          </div>
          <HeroPlayground/>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-18 px-4 py-12 sm:px-6 lg:px-8">
        <ContinueBanner/>
        <KnowledgeMap/>
        <CasesPreview/>
        <LexiconPreview/>
      </div>
    </>
  );
}
