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
import { DotProductWidget } from "./DotProductWidget";
import { CorrelationWidget } from "./CorrelationWidget";
import { CrossEntropyWidget } from "./CrossEntropyWidget";
import { SigmoidSoftmaxWidget } from "./SigmoidSoftmaxWidget";
import { R2Widget } from "./R2Widget";
import { BootstrapWidget } from "./BootstrapWidget";
import { KernelTrickWidget } from "./KernelTrickWidget";
import { CurseOfDimensionalityWidget } from "./CurseOfDimensionalityWidget";
import { VanishingGradientWidget } from "./VanishingGradientWidget";
import { ConvolutionWidget } from "./ConvolutionWidget";
import { AttentionWidget } from "./AttentionWidget";
import { ExplorationExploitationWidget } from "./ExplorationExploitationWidget";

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
    case "dot-product":
      return <DotProductWidget />;
    case "correlation":
      return <CorrelationWidget />;
    case "cross-entropy":
      return <CrossEntropyWidget />;
    case "sigmoid-softmax":
      return <SigmoidSoftmaxWidget />;
    case "r2-rmse":
      return <R2Widget />;
    case "bootstrap":
      return <BootstrapWidget />;
    case "kernel-trick":
      return <KernelTrickWidget />;
    case "curse-dimensionality":
      return <CurseOfDimensionalityWidget />;
    case "vanishing-gradient":
      return <VanishingGradientWidget />;
    case "convolution":
      return <ConvolutionWidget />;
    case "attention-qkv":
      return <AttentionWidget />;
    case "exploration-exploitation":
      return <ExplorationExploitationWidget />;
  }
}
