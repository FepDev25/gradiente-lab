"use client";

import { SlidersHorizontal } from "lucide-react";
import type { CaseStudyDefinition } from "@/data/cases/types";
import { HousingSimulator } from "./simulators/HousingSimulator";
import { FraudSimulator } from "./simulators/FraudSimulator";
import { TriageSimulator } from "./simulators/TriageSimulator";
import { ChurnSimulator } from "./simulators/ChurnSimulator";
import { SegmentationSimulator } from "./simulators/SegmentationSimulator";
import { RecommenderSimulator } from "./simulators/RecommenderSimulator";
import { EnergySimulator } from "./simulators/EnergySimulator";
import { BanditsSimulator } from "./simulators/BanditsSimulator";
import { SpamSimulator } from "./simulators/SpamSimulator";
import { CreditSvmSimulator } from "./simulators/CreditSvmSimulator";
import { SensorAnomalySimulator } from "./simulators/SensorAnomalySimulator";
import { VisionCnnSimulator } from "./simulators/VisionCnnSimulator";
import { WarehouseRlSimulator } from "./simulators/WarehouseRlSimulator";
import { AttentionSupportSimulator } from "./simulators/AttentionSupportSimulator";

interface CaseSimulatorRendererProps {
  caseStudy: CaseStudyDefinition;
}

export function CaseSimulatorRenderer({
  caseStudy,
}: CaseSimulatorRendererProps) {
  switch (caseStudy.slug) {
    case "tasacion-viviendas":
      return <HousingSimulator />;
    case "deteccion-fraude":
      return <FraudSimulator />;
    case "triaje-medico":
      return <TriageSimulator />;
    case "riesgo-abandono-churn":
      return <ChurnSimulator />;
    case "segmentacion-clientes":
      return <SegmentationSimulator />;
    case "recomendacion-contenido":
      return <RecommenderSimulator />;
    case "demanda-energetica":
      return <EnergySimulator />;
    case "campanas-ab-bandits":
      return <BanditsSimulator />;
    case "filtro-spam-resenas":
      return <SpamSimulator />;
    case "scoring-credito-svm":
      return <CreditSvmSimulator />;
    case "anomalias-sensores":
      return <SensorAnomalySimulator />;
    case "control-calidad-vision":
      return <VisionCnnSimulator />;
    case "rutas-almacen-rl":
      return <WarehouseRlSimulator />;
    case "resumen-atencion-soporte":
      return <AttentionSupportSimulator />;
    default: {
      const inputFeatures = caseStudy.features.filter(
        (f) => f.role === "feature"
      );

      return (
        <div className="rounded-xl border border-dashed border-line-strong bg-canvas p-6 sm:p-8 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-data-a">
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-editorial text-2xl font-semibold text-ink">
            Simulador interactivo en preparación
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-secondary leading-relaxed text-pretty">
            Este panel ejecutará en vivo el motor{" "}
            <span className="font-medium text-ink">
              {caseStudy.algorithmLabel}
            </span>{" "}
            en el navegador con unidades del mundo real y desglose explicable de
            la predicción.
          </p>

          {inputFeatures.length > 0 && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {inputFeatures.map((feat) => (
                <span
                  key={feat.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink-secondary"
                >
                  <span className="font-medium text-ink">{feat.name}</span>
                  <span className="font-mono-tabular text-ink-muted">
                    ({feat.unit})
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }
  }
}
