import type { GuideDefinition } from "./types";
import { FUNDAMENTOS_GUIDES } from "./fundamentos";
import { REGRESION_GUIDES } from "./regresion";
import { CLASIFICACION_GUIDES } from "./clasificacion";
import { CORE_EXTRA_GUIDES } from "./core-extra";
import { ENSEMBLES_GUIDES } from "./ensembles";
import { UNSUPERVISED_GUIDES } from "./unsupervised";
import { NEURAL_GUIDES } from "./neural";
import { DEEP_GUIDES } from "./deep";
import { RL_TIMESERIES_GUIDES } from "./rl-timeseries";

export type {
  FormulaPart,
  GuideColorHex,
  GuideDefinition,
  GuideDiagramId,
  GuideWorkedStep,
} from "./types";

const ALL_GUIDES: GuideDefinition[] = [
  ...FUNDAMENTOS_GUIDES,
  ...REGRESION_GUIDES,
  ...CLASIFICACION_GUIDES,
  ...ENSEMBLES_GUIDES,
  ...UNSUPERVISED_GUIDES,
  ...NEURAL_GUIDES,
  ...DEEP_GUIDES,
  ...RL_TIMESERIES_GUIDES,
  ...CORE_EXTRA_GUIDES,
];

const GUIDES_BY_SLUG = new Map<string, GuideDefinition>(
  ALL_GUIDES.map((guide) => [guide.slug, guide]),
);

export function getGuideBySlug(slug: string): GuideDefinition | undefined {
  return GUIDES_BY_SLUG.get(slug);
}

export function hasGuide(slug: string): boolean {
  return GUIDES_BY_SLUG.has(slug);
}

export function getAllGuides(): GuideDefinition[] {
  return ALL_GUIDES;
}
