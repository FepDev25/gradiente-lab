import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <section className="group w-full rounded-2xl border border-line bg-surface p-8 text-center sm:p-12">
        <OctopusMascot
          pose="search"
          className="mx-auto h-32 w-40"
          ariaLabel="Mascota buscando la página solicitada"
        />
        <p className="mt-4 font-mono-tabular text-xs font-semibold uppercase tracking-wider text-data-a">
          Error 404
        </p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          No encontramos esta página
        </h1>
        <p className="mx-auto mt-3 max-w-[46ch] text-base leading-relaxed text-ink-secondary">
          Puede que el enlace haya cambiado o que el laboratorio no exista.
          Vuelve al catálogo para seguir explorando de forma visual.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/#mapa"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-white hover:bg-ink/85 transition-colors"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explorar laboratorios</span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface px-5 text-sm font-medium text-ink hover:bg-subtle transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver al inicio</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
