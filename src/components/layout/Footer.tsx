import Link from "next/link";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <OctopusMascot
            pose="front"
            followCursor
            className="h-16 w-20 shrink-0"
            ariaLabel="Mascota pulpito de Gradiente Lab"
          />
          <div>
            <Link href="/" className="font-editorial text-2xl font-semibold">Gradiente Lab</Link>
            <p className="mt-1 text-ink-secondary">Los modelos se ejecutan en tu navegador.</p>
          </div>
        </div>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-5 text-ink-secondary hover:[&>a]:text-data-a">
          <Link href="/#mapa">Laboratorios</Link>
          <Link href="/versus">Modo Versus</Link>
          <Link href="/conceptos">Léxico visual</Link>
          <Link href="/referencias">Referencias</Link>
        </nav>
      </div>
    </footer>
  );
}
