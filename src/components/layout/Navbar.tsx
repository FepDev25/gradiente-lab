"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FlaskConical, Menu, Search, X } from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/#mapa", label: "Laboratorios (13)", match: "/" },
  { href: "/versus", label: "Modo Versus", match: "/versus" },
  { href: "/conceptos", label: "Léxico Visual", match: "/conceptos" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (item.match === "/") return pathname === "/";
    return pathname.startsWith(item.match);
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-subtle transition-colors duration-200 group-hover:border-data-a/50">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 6C7.5 16.5 16.5 16.5 21 6"
                stroke="#111827"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <circle cx="8.2" cy="12.2" r="2.1" fill="#2563EB" />
              <path
                d="M8.2 12.2L14 16.2M14 16.2L11.2 16.1M14 16.2L13.5 13.5"
                stroke="#D97706"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-editorial text-xl font-semibold tracking-tight text-ink">
              Gradiente
            </span>
            <span className="font-mono-tabular text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Lab
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a ${
                  active
                    ? "bg-subtle text-ink"
                    : "text-ink-secondary hover:bg-subtle/70 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/conceptos"
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink-secondary transition-colors duration-200 hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
          >
            <Search className="h-3.5 w-3.5 text-ink-muted" />
            <span>Buscar concepto</span>
          </Link>
          <Link
            href="/#mapa"
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-1.5 text-sm font-medium text-white transition-transform duration-150 hover:bg-ink/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a focus-visible:ring-offset-2"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Explorar labs</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-b border-line bg-surface px-4 pb-4 pt-2">
          <nav className="flex flex-col gap-1" aria-label="Navegación móvil">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active ? "bg-subtle text-ink" : "text-ink-secondary hover:bg-subtle/70"
                  }`}
                >
                  {item.match === "/conceptos" && <BookOpen className="h-4 w-4 text-ink-muted" />}
                  {item.match === "/tema" && <FlaskConical className="h-4 w-4 text-ink-muted" />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
