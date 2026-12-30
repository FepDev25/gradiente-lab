"use client";

import { useConceptStore } from "@/store/useConceptStore";
import { getConceptById } from "@/data/concepts";
import type { ReactNode } from "react";

interface ConceptTermProps {
  id: string;
  children?: ReactNode;
}

export function ConceptTerm({ id, children }: ConceptTermProps) {
  const openConcept = useConceptStore((state) => state.openConcept);
  const concept = getConceptById(id);

  if (!concept) {
    return <span>{children ?? id}</span>;
  }

  return (
    <button
      type="button"
      onClick={() => openConcept(id)}
      className="concept-term inline text-left"
      aria-label={`Ver concepto: ${concept.term}`}
      title={`${concept.term} — ${concept.oneLiner}`}
    >
      {children ?? concept.term}
    </button>
  );
}
