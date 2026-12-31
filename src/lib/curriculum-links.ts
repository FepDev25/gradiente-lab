import { CASE_STUDIES, type CaseStudyDefinition } from "@/data/cases";
import { getTopicBySlug, type TopicDefinition } from "@/data/curriculum";

export const VERSUS_CLASSIFIER_SLUGS = [
  "knn",
  "regresion-logistica",
  "naive-bayes",
  "svm",
  "arboles-decision",
  "random-forest",
  "gradient-boosting",
] as const;

const VERSUS_CLASSIFIER_SET = new Set<string>(VERSUS_CLASSIFIER_SLUGS);

export function isVersusClassifier(slug: string): boolean {
  return VERSUS_CLASSIFIER_SET.has(slug);
}

export function getCasesForTopic(topicSlug: string): CaseStudyDefinition[] {
  return CASE_STUDIES.filter((caseStudy) =>
    caseStudy.relatedLabSlugs.includes(topicSlug)
  );
}

export function getCasesForConcept(conceptId: string): CaseStudyDefinition[] {
  return CASE_STUDIES.filter((caseStudy) =>
    caseStudy.conceptIds.includes(conceptId)
  );
}

export function getAvailableTopicsForCase(
  caseStudy: CaseStudyDefinition
): TopicDefinition[] {
  return caseStudy.relatedLabSlugs
    .map((slug) => getTopicBySlug(slug))
    .filter(
      (topic): topic is TopicDefinition =>
        Boolean(topic) && topic?.status === "disponible"
    );
}

export type VersusAlgoId =
  | "knn"
  | "logistic"
  | "naive-bayes"
  | "svm"
  | "tree"
  | "random-forest"
  | "gboost";

const TOPIC_VERSUS_PRESETS: Record<
  string,
  { a: VersusAlgoId; b: VersusAlgoId; dataset: string }
> = {
  knn: { a: "knn", b: "tree", dataset: "moons" },
  "regresion-logistica": { a: "logistic", b: "svm", dataset: "circles" },
  "naive-bayes": { a: "naive-bayes", b: "knn", dataset: "xor" },
  svm: { a: "svm", b: "logistic", dataset: "circles" },
  "arboles-decision": { a: "tree", b: "random-forest", dataset: "moons" },
  "random-forest": { a: "random-forest", b: "tree", dataset: "moons" },
  "gradient-boosting": { a: "gboost", b: "random-forest", dataset: "spiral" },
};

export function getVersusHrefForTopic(slug: string): string {
  const preset = TOPIC_VERSUS_PRESETS[slug];
  if (!preset) return "/versus";
  return `/versus?a=${preset.a}&b=${preset.b}&dataset=${preset.dataset}`;
}

export function getVersusHrefForCase(caseStudy: CaseStudyDefinition): string {
  for (const slug of caseStudy.relatedLabSlugs) {
    if (TOPIC_VERSUS_PRESETS[slug]) {
      return getVersusHrefForTopic(slug);
    }
  }
  return "/versus";
}

export function hasVersusClassifierInCase(
  caseStudy: CaseStudyDefinition
): boolean {
  return caseStudy.relatedLabSlugs.some((slug) => isVersusClassifier(slug));
}
