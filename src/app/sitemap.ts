import type { MetadataRoute } from "next";
import { TOPICS } from "@/data/curriculum";
import { CASE_STUDIES } from "@/data/cases";

export const dynamic = "force-static";

const BASE_URL = "https://gradientelab.fepdev.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/rutas`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/casos`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/conceptos`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/versus`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/referencias`, changeFrequency: "monthly", priority: 0.85 },
  ];

  const caseRoutes: MetadataRoute.Sitemap = CASE_STUDIES.map((c) => ({
    url: `${BASE_URL}/casos/${c.slug}`,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const labRoutes: MetadataRoute.Sitemap = TOPICS.filter(
    (t) => t.status === "disponible"
  ).map((t) => ({
    url: `${BASE_URL}/tema/${t.slug}`,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...caseRoutes, ...labRoutes];
}
