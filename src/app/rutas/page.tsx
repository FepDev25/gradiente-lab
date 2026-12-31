import type { Metadata } from "next";
import { LearningPathsView } from "@/components/paths/LearningPathsView";

export const metadata: Metadata = {
  title: "Rutas de aprendizaje guiadas",
  description:
    "5 rutas curadas que combinan laboratorios interactivos, casos reales y duelos en Modo Versus, más diagnóstico rápido y mapa de prerrequisitos.",
};

export default function RutasPage() {
  return <LearningPathsView />;
}
