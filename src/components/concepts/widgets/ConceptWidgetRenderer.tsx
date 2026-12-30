"use client";

import type { ConceptWidgetId } from "@/data/concepts";
import { DistanceWidget } from "./DistanceWidget";
import { GradientWidget } from "./GradientWidget";
import { NormalizationWidget } from "./NormalizationWidget";
import { OverfittingWidget } from "./OverfittingWidget";
import { ConfusionMatrixWidget } from "./ConfusionMatrixWidget";
import { LossFunctionWidget } from "./LossFunctionWidget";
import { CosineSimilarityWidget } from "./CosineSimilarityWidget";
import { NormalDistributionWidget } from "./NormalDistributionWidget";
import { EntropyGiniWidget } from "./EntropyGiniWidget";
import { DecisionBoundaryWidget } from "./DecisionBoundaryWidget";

interface ConceptWidgetRendererProps {
  widgetId: ConceptWidgetId;
}

export function ConceptWidgetRenderer({ widgetId }: ConceptWidgetRendererProps) {
  switch (widgetId) {
    case "distances":
      return <DistanceWidget />;
    case "gradient":
      return <GradientWidget />;
    case "normalization":
      return <NormalizationWidget />;
    case "overfitting":
      return <OverfittingWidget />;
    case "confusion-matrix":
      return <ConfusionMatrixWidget />;
    case "loss-function":
      return <LossFunctionWidget />;
    case "cosine-similarity":
      return <CosineSimilarityWidget />;
    case "normal-distribution":
      return <NormalDistributionWidget />;
    case "entropy-gini":
      return <EntropyGiniWidget />;
    case "decision-boundary":
      return <DecisionBoundaryWidget />;
  }
}
