import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CASE_STUDIES, getCaseBySlug } from "@/data/cases";
import { CaseStudyLayout } from "@/components/cases/CaseStudyLayout";

interface CasePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: CasePageProps): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = getCaseBySlug(slug);
  if (!caseStudy) {
    return {
      title: "Caso no encontrado | Gradiente Lab",
    };
  }

  return {
    title: `${caseStudy.title} · Casos reales | Gradiente Lab`,
    description: `${caseStudy.businessQuestion} ${caseStudy.summary}`,
  };
}

export default async function CasoDetailPage({ params }: CasePageProps) {
  const { slug } = await params;
  const caseStudy = getCaseBySlug(slug);
  if (!caseStudy) {
    notFound();
  }

  return <CaseStudyLayout caseStudy={caseStudy} />;
}
