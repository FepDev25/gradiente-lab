"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Briefcase, FlaskConical, Menu, Route, Search, Swords, X } from "lucide-react";
import { useEffect, useState } from "react";
import { GlobalSearchModal } from "./GlobalSearchModal";

const links = [
  { href: "/#mapa", label: "Laboratorios", icon: FlaskConical },
  { href: "/rutas", label: "Rutas", icon: Route },
  { href: "/casos", label: "Casos reales", icon: Briefcase },
  { href: "/versus", label: "Modo Versus", icon: Swords },
  { href: "/conceptos", label: "Léxico visual", icon: BookOpen },
];

export function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-17 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:h-19 lg:px-8">
        <Link href="/" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-2">
          <svg width="41" height="41" viewBox="0 0 42 42" fill="none" aria-hidden="true">
            {[0, 1, 2, 3].map(i => (
              <path key={i} d={`M3 ${13+i*6} Q12 ${36+i*2} 38 ${4+i*6}`} stroke="var(--data-a)" strokeWidth="2.6" strokeLinecap="round"/>
            ))}
            <circle cx="19" cy="15" r="4.3" fill="var(--data-b)" stroke="white" strokeWidth="1.5"/>
          </svg>
          <span className="font-editorial pt-1 text-[1.55rem] sm:text-[1.7rem] font-semibold tracking-tight whitespace-nowrap">Gradiente <span className="text-data-a">Lab</span></span>
        </Link>
        <nav aria-label="Principal" className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-b border-line bg-surface p-4 shadow-md lg:static lg:flex lg:flex-row lg:gap-1 xl:gap-2 lg:border-b-0 lg:p-0 lg:shadow-none`}>
          {links.map(({href, label, icon: Icon}) => {
            const active =
              href === "/#mapa"
                ? path === "/" || path.startsWith("/tema/")
                : href === "/casos"
                  ? path === "/casos" || path.startsWith("/casos/")
                  : href === "/rutas"
                    ? path === "/rutas" || path.startsWith("/rutas/")
                    : path === href;
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-3 text-sm font-medium lg:px-2.5 xl:px-3.5 xl:text-[15px] ${active ? "bg-data-a/7 text-data-a" : "text-ink-secondary hover:bg-subtle"}`}>
                <Icon size={18} className="shrink-0"/>{label}
              </Link>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Buscar en Gradiente Lab"
            onClick={() => {
              setOpen(false);
              setSearchOpen(true);
            }}
            className="flex size-11 items-center justify-center gap-2 rounded-xl border border-line text-ink-secondary hover:border-line-strong sm:w-auto sm:px-3 xl:px-4 whitespace-nowrap transition-colors"
          >
            <Search size={18} className="shrink-0"/>
            <span className="hidden sm:inline text-sm">Buscar</span>
            <kbd className="hidden xl:inline rounded border border-line bg-canvas px-1.5 py-0.5 font-mono-tabular text-[11px] text-ink-muted">
              ⌘K
            </kbd>
          </button>
          <button className="grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}>
            {open ? <X/> : <Menu/>}
          </button>
        </div>
      </div>
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
