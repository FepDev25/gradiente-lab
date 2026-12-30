import type { ConceptDefinition } from "./concepts";

export type ConceptDeepDiveData = Pick<
  ConceptDefinition,
  | "deepDive"
  | "workedExample"
  | "commonMistakes"
  | "visualTakeaway"
  | "prerequisites"
>;

export const CONCEPT_DEEP_DIVES: Record<string, ConceptDeepDiveData> = {};
