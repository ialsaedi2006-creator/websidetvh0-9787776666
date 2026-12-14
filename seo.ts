import type { Metadata } from "next";
import { site, type Locale } from "./site";

export function buildMetadata(locale: Locale, path: string, title: string, description: string, extra: Partial<Metadata> = {}): Metadata {
  const url = `${site.url}/${locale}${path}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ar: `${site.url}/ar${path}`, en: `${site.url}/en${path}`, "x-default": `${site.url}/ar${path}` },
    },
    openGraph: {
      title, description, url, type: "website",
      siteName: site.name[locale],
      locale: locale === "ar" ? "ar_SA" : "en_US",
    },
    twitter: { card: "summary_large_image", title, description },
    ...extra,
  };
}
