import type { MetadataRoute } from "next";
import { getArticles, getAttorneys, getServices } from "@/lib/data";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/services", "/attorneys", "/appointments", "/blog", "/contact", "/privacy"];
  const entry = (path: string, lastModified?: string, priority = 0.7) => ({
    url: `${site.url}/ar${path}`,
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    priority,
    alternates: { languages: { ar: `${site.url}/ar${path}`, en: `${site.url}/en${path}` } },
  });
  const [articles, attorneys, services] = await Promise.all([getArticles(), getAttorneys(), getServices()]);
  return [
    ...pages.map((p) => entry(p, undefined, p === "" ? 1 : 0.8)),
    ...services.map((s) => entry(`/services/${s.slug}`, undefined, 0.8)),
    ...attorneys.map((a) => entry(`/attorneys/${a.slug}`, undefined, 0.8)),
    ...articles.map((a) => entry(`/blog/${a.slug}`, a.published_at, 0.6)),
  ];
}
