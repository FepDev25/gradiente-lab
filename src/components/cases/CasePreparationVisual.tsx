"use client";

import { CheckCircle2 } from "lucide-react";
import type { CaseStudyDefinition } from "@/data/cases/types";

interface CasePreparationVisualProps {
  caseStudy: CaseStudyDefinition;
}

export function CasePreparationVisual({
  caseStudy,
}: CasePreparationVisualProps) {
  switch (caseStudy.slug) {
    // Las visualizaciones SVG antes/después se añaden en las Fases 4.2 y 4.3.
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
