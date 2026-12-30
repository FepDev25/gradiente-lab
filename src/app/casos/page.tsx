import type { Metadata } from "next";
import { CasesCatalog } from "@/components/cases/CasesCatalog";

export const metadata: Metadata = {
  title: "Casos reales | Gradiente Lab",
  description:
    "Explora 8 problemas reales de vivienda, finanzas, salud, comercio, energía, contenido y marketing resueltos paso a paso con Machine Learning interactivo.",
};

export default function CasosPage() {
  return <CasesCatalog />;
}
