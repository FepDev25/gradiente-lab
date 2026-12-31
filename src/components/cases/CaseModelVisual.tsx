"use client";

import type { CaseStudyDefinition } from "@/data/cases/types";
import {
  ChurnModelVisual,
  FraudModelVisual,
  HousingModelVisual,
  TriageModelVisual,
} from "./model/SupervisedModelVisuals";
import {
  BanditsModelVisual,
  EnergyModelVisual,
  RecommenderModelVisual,
  SegmentationModelVisual,
} from "./model/UnsupervisedModelVisuals";

interface CaseModelVisualProps {
  caseStudy: CaseStudyDefinition;
}

export function CaseModelVisual({ caseStudy }: CaseModelVisualProps) {
  switch (caseStudy.slug) {
    case "tasacion-viviendas":
      return <HousingModelVisual />;
    case "deteccion-fraude":
      return <FraudModelVisual />;
    case "triaje-medico":
      return <TriageModelVisual />;
    case "riesgo-abandono-churn":
      return <ChurnModelVisual />;
    case "segmentacion-clientes":
      return <SegmentationModelVisual />;
    case "recomendacion-contenido":
      return <RecommenderModelVisual />;
    case "demanda-energetica":
      return <EnergyModelVisual />;
    case "campanas-ab-bandits":
      return <BanditsModelVisual />;
    default:
      return null;
  }
}
