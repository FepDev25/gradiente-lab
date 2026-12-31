import type { DifficultyLevel } from "@/data/curriculum";

export type IndustryId =
  | "vivienda"
  | "finanzas"
  | "salud"
  | "comercio"
  | "energia"
  | "contenido"
  | "marketing"
  | "industria"
  | "logistica";

export const INDUSTRIES: readonly { id: IndustryId; label: string }[] = [
  { id: "vivienda", label: "Vivienda" },
  { id: "finanzas", label: "Finanzas" },
  { id: "salud", label: "Salud" },
  { id: "comercio", label: "Comercio" },
  { id: "energia", label: "Energía" },
  { id: "contenido", label: "Contenido" },
  { id: "marketing", label: "Marketing" },
  { id: "industria", label: "Industria" },
  { id: "logistica", label: "Logística" },
];

export interface SampleColumn {
  key: string;
  label: string;
  unit?: string;
  role: "feature" | "target" | "id";
  align?: "left" | "right";
}

export type SampleRow = Record<string, string | number>;

export interface FeatureExplanation {
  name: string;
  unit: string;
  role: "feature" | "target";
  description: string;
  conceptId?: string;
}

export interface BusinessMetric {
  label: string;
  value: string;
  detail: string;
  tone?: "neutral" | "positive" | "warning" | "danger";
}

export interface ProductionLimit {
  title: string;
  description: string;
}

export interface CaseQuizOption {
  id: string;
  label: string;
}

export interface CaseQuizQuestion {
  id: string;
  prompt: string;
  options: CaseQuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface CaseStudyDefinition {
  slug: string;
  order: number;
  title: string;
  shortTitle: string;
  industry: IndustryId;
  industryLabel: string;
  moduleId: string;
  moduleLabel: string;
  algorithmLabel: string;
  difficulty: DifficultyLevel;
  businessQuestion: string;
  summary: string;
  decisionContext: string;
  sampleCaption: string;
  sampleColumns: SampleColumn[];
  sampleRows: SampleRow[];
  features: FeatureExplanation[];
  preparationTitle: string;
  preparationSummary: string;
  preparationBullets: string[];
  modelTitle: string;
  modelSummary: string;
  formulaLatex?: string;
  formulaCaption?: string;
  businessMetrics: BusinessMetric[];
  simulatorTitle: string;
  simulatorSubtitle: string;
  productionLimits: ProductionLimit[];
  conceptIds: string[];
  relatedLabSlugs: string[];
  simulatorReady: boolean;
}
