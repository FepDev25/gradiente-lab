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

export function hasVersusClassifierInCase(
  caseStudy: CaseStudyDefinition
): boolean {
  return caseStudy.relatedLabSlugs.some((slug) => isVersusClassifier(slug));
}
