"use client";

import type { ReactNode } from "react";
import type { GuideDiagramId } from "@/data/guides/types";

const DIAGRAM_RENDERERS: Partial<Record<GuideDiagramId, () => ReactNode>> = {};

export function hasGuideDiagram(diagramId: GuideDiagramId): boolean {
  return Boolean(DIAGRAM_RENDERERS[diagramId]);
}

interface GuideDiagramProps {
  diagramId: GuideDiagramId;
  caption?: string;
}

export function GuideDiagram({ diagramId, caption }: GuideDiagramProps) {
  const renderDiagram = DIAGRAM_RENDERERS[diagramId];
  if (!renderDiagram) return null;

  return (
    <figure className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="w-full overflow-x-auto">{renderDiagram()}</div>
      {caption && (
        <figcaption className="mt-3 text-xs leading-relaxed text-ink-secondary">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
