import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ConceptDrawer } from "@/components/concepts/ConceptDrawer";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-ibm-plex-sans",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://gradientelab.fepdev.app"),
  title: {
    default: "Gradiente Lab — Inteligencia Artificial y Machine Learning Visual",
    template: "%s | Gradiente Lab",
  },
  description:
    "Plataforma interactiva para aprender Inteligencia Artificial y Machine Learning desde sus fundamentos matemáticos hasta redes neuronales, CNN, Transformers y aprendizaje por refuerzo.",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Gradiente Lab",
    title: "Gradiente Lab — Inteligencia Artificial y Machine Learning Visual",
    description:
      "38 laboratorios interactivos, 14 casos reales con ejercicios, Modo Versus comparador y Léxico Visual ejecutados 100% en tu navegador.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${newsreader.variable} ${ibmPlexSans.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-dvh flex flex-col bg-canvas text-ink antialiased">
        <Navbar />
        <main className="flex-1 min-h-[calc(100dvh-64px)]">{children}</main>
        <Footer />
        <ConceptDrawer />
      </body>
    </html>
  );
}
