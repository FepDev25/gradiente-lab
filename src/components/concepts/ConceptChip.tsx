"use client";

import { Sparkles } from "lucide-react";
import { getConceptById } from "@/data/concepts";
import { useConceptStore } from "@/store/useConceptStore";

interface ConceptChipProps {
  id: string;
}

export function ConceptChip({ id }: ConceptChipProps) {
  const openConcept = useConceptStore((state) => state.openConcept);
  const concept = getConceptById(id);

  if (!concept) return null;

  return (
    <button
      type="button"
      onClick={() => openConcept(id)}
      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-secondary transition-colors duration-200 hover:border-data-a/50 hover:bg-data-a/5 hover:text-data-a active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a"
    >
      {concept.widgetId && (
        <Sparkles className="h-3 w-3 text-data-b shrink-0" aria-hidden="true" />
      )}
      <span>{concept.term}</span>
    </button>
  );
}
