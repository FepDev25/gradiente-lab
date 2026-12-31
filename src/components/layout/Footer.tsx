import Link from "next/link";
import { ArrowUpRight, Globe, Mail } from "lucide-react";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";

const navLinks = [
  { href: "/#mapa", label: "Laboratorios" },
  { href: "/rutas", label: "Rutas de aprendizaje" },
  { href: "/casos", label: "Casos reales" },
  { href: "/versus", label: "Modo Versus" },
  { href: "/conceptos", label: "Léxico visual" },
  { href: "/referencias", label: "Referencias" },
];

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

const contactLinks = [
  {
    href: "https://me.fepdev.app/",
    label: "Sitio web",
    value: "me.fepdev.app",
    external: true,
    icon: "globe" as const,
  },
  {
    href: "https://github.com/FepDev25",
    label: "GitHub",
    value: "github.com/FepDev25",
    external: true,
    icon: "github" as const,
  },
  {
    href: "mailto:feliebluesdev@gmail.com",
    label: "Correo",
    value: "feliebluesdev@gmail.com",
    external: false,
    icon: "mail" as const,
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-start gap-3">
              <OctopusMascot
                pose="front"
                followCursor
                className="h-16 w-20 shrink-0"
                ariaLabel="Mascota pulpito de Gradiente Lab"
              />
              <div>
                <Link
                  href="/"
                  className="font-editorial text-2xl font-semibold tracking-tight text-ink"
                >
                  Gradiente <span className="text-data-a">Lab</span>
                </Link>
                <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-ink-secondary">
                  Plataforma interactiva para aprender Inteligencia Artificial y
                  Machine Learning desde la geometría y los fundamentos
                  matemáticos.
                </p>
              </div>
            </div>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1 font-mono-tabular text-[12px] text-ink-secondary">
              <span
                className="size-1.5 rounded-full bg-data-ok"
                aria-hidden="true"
              />
              100% en tu navegador · Sin servidor
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">
              Explorar
            </h2>
            <nav
              aria-label="Pie de página"
              className="mt-4 flex flex-col gap-2.5"
            >
              {navLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="w-fit text-sm text-ink-secondary transition-colors hover:text-data-a"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">
              Autor y contacto
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-ink-secondary">
              Diseñado y desarrollado por FepDev. ¿Sugerencias, correcciones o
              colaboración?
            </p>
            <ul className="mt-4 space-y-2.5">
              {contactLinks.map(({ href, label, value, external, icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas/60 px-3.5 py-2.5 transition-colors hover:border-line-strong hover:bg-subtle/70"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="shrink-0 text-ink-muted transition-colors group-hover:text-data-a">
                        {icon === "globe" && (
                          <Globe size={16} aria-hidden="true" />
                        )}
                        {icon === "github" && <GitHubIcon />}
                        {icon === "mail" && (
                          <Mail size={16} aria-hidden="true" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[12px] font-medium text-ink-muted">
                          {label}
                        </span>
                        <span className="block truncate font-mono-tabular text-[13px] text-ink">
                          {value}
                        </span>
                      </span>
                    </span>
                    {external && (
                      <ArrowUpRight
                        size={15}
                        aria-hidden="true"
                        className="shrink-0 text-ink-muted transition-colors group-hover:text-data-a"
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-line bg-canvas/40">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-5 text-[13px] text-ink-muted sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>© 2026 Gradiente Lab · Laboratorio editorial de IA y Machine Learning.</p>
          <p>
            Hecho por{" "}
            <a
              href="https://me.fepdev.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink-secondary transition-colors hover:text-data-a"
            >
              FepDev
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
