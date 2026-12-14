import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ArticleCard, PageHero } from "@/components/ui";
import { getArticles, getCategories } from "@/lib/data";
import { getDictionary, pick } from "@/lib/i18n";
import { images } from "@/lib/images";
import { buildMetadata } from "@/lib/seo";
import { isLocale } from "@/lib/site";
import { cn } from "@/lib/utils";

type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string; category?: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildMetadata(locale, "/blog", t.blog.title, t.blog.subtitle);
}

const norm = (s: string) => s.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[ً-ْ]/g, "");

export default async function BlogPage({ params, searchParams }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { q = "", category = "" } = await searchParams;
  const t = getDictionary(locale);
  const [articles, categories] = await Promise.all([getArticles(), getCategories()]);
  const query = norm(q.trim().slice(0, 100));
  const cat = categories.find((c) => c.slug === category);
  const list = articles
    .filter((a) => locale === "ar" || a.title_en) // English page lists translated articles only
    .filter((a) => !cat || a.category_id === cat.id)
    .filter((a) => !query || norm(`${pick(a, "title", locale)} ${pick(a, "excerpt", locale)} ${pick(a, "content", locale)}`).includes(query));
  const filtering = Boolean(query || cat);
  const [featured, ...rest] = list;
  const href = (c: string) => `/${locale}/blog?${new URLSearchParams({ ...(c && { category: c }), ...(q && { q }) })}`;
  const chip = (active: boolean) => cn("px-5 py-2.5 text-sm transition duration-300", active ? "bg-ink text-gold-300 dark:bg-gold-400 dark:text-navy-950" : "border border-line text-muted hover:border-gold-400 hover:text-foreground");

  return (
    <>
      <PageHero image={images.library} title={t.blog.title} subtitle={t.blog.subtitle}
        crumbs={[{ href: `/${locale}`, label: t.nav.home }, { href: `/${locale}/blog`, label: t.nav.blog }]} />
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="flex flex-col gap-6 border-b border-line pb-10 lg:flex-row lg:items-center lg:justify-between">
            <nav className="flex flex-wrap gap-2" aria-label="categories">
              <Link href={href("")} className={chip(!cat)} aria-current={!cat ? "page" : undefined}>{t.blog.all}</Link>
              {categories.map((c) => (
                <Link key={c.id} href={href(c.slug)} className={chip(cat?.id === c.id)} aria-current={cat?.id === c.id ? "page" : undefined}>{pick(c, "name", locale)}</Link>
              ))}
            </nav>
            <form role="search" className="flex w-full max-w-md" action={`/${locale}/blog`}>
              {category && <input type="hidden" name="category" value={category} />}
              <label htmlFor="q" className="sr-only">{t.blog.search}</label>
              <input id="q" name="q" type="search" defaultValue={q} maxLength={100} placeholder={t.blog.search} className="field" />
              <button type="submit" className="bg-ink px-5 text-gold-300 transition hover:bg-navy-800 dark:bg-gold-400 dark:text-navy-950" aria-label={t.blog.searchBtn}><Icon name="search" className="h-5 w-5" /></button>
            </form>
          </div>
          {list.length === 0 ? (
            <p className="py-24 text-center text-muted">{t.blog.noResults}</p>
          ) : (
            <>
              {!filtering && featured && (
                <Reveal className="mt-14"><ArticleCard a={featured} locale={locale} categories={categories} featured /></Reveal>
              )}
              <Stagger className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {(filtering ? list : rest).map((a) => <StaggerItem key={a.id}><ArticleCard a={a} locale={locale} categories={categories} /></StaggerItem>)}
              </Stagger>
            </>
          )}
        </div>
      </section>
    </>
  );
}
