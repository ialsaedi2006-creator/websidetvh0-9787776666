import "server-only";
import { cache } from "react";
import { createPublicClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";
import { seedArticles, seedAttorneys, seedCategories, seedServices, seedTestimonials } from "./seed";
import type { Article, Attorney, Category, Service, Testimonial } from "./types";
import { site } from "./site";

/**
 * Public read layer. Reads published rows from Supabase (RLS only exposes
 * published content to anonymous users). If Supabase is not configured,
 * or a request fails, it falls back to the bundled seed content so public
 * pages never break.
 */
async function read<T>(table: string, fallback: T[], order: string, ascending = true): Promise<T[]> {
  if (!isSupabaseConfigured) return fallback;
  try {
    const { data, error } = await createPublicClient()
      .from(table)
      .select("*")
      .eq("is_published", true)
      .order(order, { ascending });
    if (error) throw error;
    return (data ?? []) as T[];
  } catch (e) {
    console.error(`[data] ${table}:`, (e as Error).message);
    return fallback;
  }
}

export const getServices = cache(() => read<Service>("services", seedServices, "sort_order"));
export const getAttorneys = cache(() => read<Attorney>("attorneys", seedAttorneys, "sort_order"));
export const getTestimonials = cache(() => read<Testimonial>("testimonials", seedTestimonials, "sort_order"));
export const getArticles = cache(() =>
  read<Article>("articles", seedArticles, "published_at", false).then((rows) =>
    rows.filter((a) => new Date(a.published_at) <= new Date())
  )
);

export const getCategories = cache(async (): Promise<Category[]> => {
  if (!isSupabaseConfigured) return seedCategories;
  try {
    const { data, error } = await createPublicClient().from("categories").select("*").order("name_ar");
    if (error) throw error;
    return (data ?? []) as Category[];
  } catch {
    return seedCategories;
  }
});

export async function getArticle(slug: string) {
  return (await getArticles()).find((a) => a.slug === slug) ?? null;
}

export function readingMinutes(text: string) {
  return Math.max(1, Math.round(text.split(/\s+/).length / 180));
}

export async function getAttorney(slug: string) {
  return (await getAttorneys()).find((a) => a.slug === slug) ?? null;
}

export async function getService(slug: string) {
  return (await getServices()).find((s) => s.slug === slug) ?? null;
}

/** Attorneys whose listed specialties include the service title (either language). */
export function attorneysForService(attorneys: Attorney[], s: Service) {
  return attorneys.filter((a) => a.specialties_ar.includes(s.title_ar) || (s.title_en && a.specialties_en.includes(s.title_en)));
}

export type SiteInfo = {
  phone: string; phoneHref: string; whatsapp: string; email: string;
  address: { ar: string; en: string }; hours: { ar: string; en: string };
  mapQuery: string; social: { x: string; linkedin: string };
};

/** Office details: database values (edited in the dashboard) over the defaults in site.ts. */
export const getSiteInfo = cache(async (): Promise<SiteInfo> => {
  const base: SiteInfo = {
    phone: site.phone, phoneHref: site.phoneHref, whatsapp: site.whatsapp, email: site.email,
    address: { ...site.address }, hours: { ...site.hours }, mapQuery: site.mapQuery, social: { ...site.social },
  };
  if (!isSupabaseConfigured) return base;
  try {
    const { data, error } = await createPublicClient().from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (error || !data) return base;
    const or = (v: unknown, d: string) => (typeof v === "string" && v.trim() ? v.trim() : d);
    const phone = or(data.phone, base.phone);
    return {
      phone, phoneHref: `tel:${phone.replace(/[^\d+]/g, "")}`,
      whatsapp: or(data.whatsapp, base.whatsapp), email: or(data.email, base.email),
      address: { ar: or(data.address_ar, base.address.ar), en: or(data.address_en, base.address.en) },
      hours: { ar: or(data.hours_ar, base.hours.ar), en: or(data.hours_en, base.hours.en) },
      mapQuery: or(data.map_query, base.mapQuery),
      social: { x: or(data.x_url, base.social.x), linkedin: or(data.linkedin_url, base.social.linkedin) },
    };
  } catch {
    return base;
  }
});
