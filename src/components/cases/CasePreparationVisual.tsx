"use client";

import { CheckCircle2 } from "lucide-react";
import type { CaseStudyDefinition } from "@/data/cases/types";
import {
  ChurnPrepVisual,
  FraudPrepVisual,
  HousingPrepVisual,
  TriagePrepVisual,
} from "./prep/SupervisedPrepVisuals";
import {
  BanditsPrepVisual,
  EnergyPrepVisual,
  RecommenderPrepVisual,
  SegmentationPrepVisual,
} from "./prep/UnsupervisedPrepVisuals";
import {
  AttentionPrepVisual,
  CreditSvmPrepVisual,
  SensorPrepVisual,
  SpamPrepVisual,
  VisionPrepVisual,
  WarehousePrepVisual,
} from "./prep/ExtendedPrepVisuals";

interface CasePreparationVisualProps {
  caseStudy: CaseStudyDefinition;
}

export function CasePreparationVisual({
  caseStudy,
}: CasePreparationVisualProps) {
  switch (caseStudy.slug) {
    case "tasacion-viviendas":
      return <HousingPrepVisual caseStudy={caseStudy} />;
    case "deteccion-fraude":
      return <FraudPrepVisual caseStudy={caseStudy} />;
    case "triaje-medico":
      return <TriagePrepVisual caseStudy={caseStudy} />;
    case "riesgo-abandono-churn":
      return <ChurnPrepVisual caseStudy={caseStudy} />;
    case "segmentacion-clientes":
      return <SegmentationPrepVisual caseStudy={caseStudy} />;
    case "recomendacion-contenido":
      return <RecommenderPrepVisual caseStudy={caseStudy} />;
    case "demanda-energetica":
      return <EnergyPrepVisual caseStudy={caseStudy} />;
    case "campanas-ab-bandits":
      return <BanditsPrepVisual caseStudy={caseStudy} />;
    case "filtro-spam-resenas":
      return <SpamPrepVisual caseStudy={caseStudy} />;
    case "scoring-credito-svm":
      return <CreditSvmPrepVisual caseStudy={caseStudy} />;
    case "anomalias-sensores":
      return <SensorPrepVisual caseStudy={caseStudy} />;
    case "control-calidad-vision":
      return <VisionPrepVisual caseStudy={caseStudy} />;
    case "rutas-almacen-rl":
      return <WarehousePrepVisual caseStudy={caseStudy} />;
    case "resumen-atencion-soporte":
      return <AttentionPrepVisual caseStudy={caseStudy} />;
    default:
      return (
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <h3 className="font-editorial text-2xl font-semibold text-ink">
              {caseStudy.preparationTitle}
            </h3>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed text-pretty max-w-3xl">
              {caseStudy.preparationSummary}
            </p>
          </div>

          <ul className="grid grid-cols-1 gap-3 md:grid-cols-3 pt-1">
            {caseStudy.preparationBullets.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink-secondary leading-relaxed"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-data-ok"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      );
  }
}
