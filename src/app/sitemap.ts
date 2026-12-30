import type { MetadataRoute } from "next";
import { TOPICS } from "@/data/curriculum";

const BASE_URL = "https://gradientelab.es";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/conceptos`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/versus`, changeFrequency: "weekly", priority: 0.9 },
  ];

  const labRoutes: MetadataRoute.Sitemap = TOPICS.filter(
    (t) => t.status === "disponible"
  ).map((t) => ({
    url: `${BASE_URL}/tema/${t.slug}`,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...labRoutes];
}
