import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButtons } from "@/components/ShareButtons";
import { Stagger, StaggerItem } from "@/components/motion";
import { ArticleCard, CtaBand, PageHero, formatDate } from "@/components/ui";
import { articleImage } from "@/lib/images";
import { getArticle, getArticles, getCategories, readingMinutes } from "@/lib/data";
import { getDictionary, pick } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { isLocale, site } from "@/lib/site";

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.flatMap((a) => [{ locale: "ar", slug: a.slug }, ...(a.title_en ? [{ locale: "en", slug: a.slug }] : [])]);
}

export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const a = await getArticle(slug);
  if (!a) return {};
  return buildMetadata(locale, `/blog/${slug}`, pick(a, "title", locale), pick(a, "excerpt", locale), {
    openGraph: { type: "article", publishedTime: a.published_at, title: pick(a, "title", locale), description: pick(a, "excerpt", locale), images: [articleImage(a)] },
  });
}

/** Renders the simple article format: blank-line paragraphs, "## " headings. Text only — no HTML injection. */
function Body({ text }: { text: string }) {
  return (
    <div className="prose-legal text-lg">
      {text.split("\n").reduce<React.ReactNode[]>((acc, line, i) => {
        const l = line.trim();
        if (!l) return acc;
        acc.push(l.startsWith("## ") ? <h2 key={i}>{l.slice(3)}</h2> : <p key={i}>{l}</p>);
        return acc;
      }, [])}
    </div>
  );
}

export default async function ArticlePage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const a = await getArticle(slug);
  if (!a || (locale === "en" && !a.title_en)) notFound();
  const [articles, categories] = await Promise.all([getArticles(), getCategories()]);
  const cat = categories.find((c) => c.id === a.category_id);
  const related = articles.filter((x) => x.id !== a.id && (locale === "ar" || x.title_en)).slice(0, 3);
  const content = pick(a, "content", locale);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Article",
    headline: pick(a, "title", locale), description: pick(a, "excerpt", locale),
    datePublished: a.published_at, inLanguage: locale, image: articleImage(a),
    publisher: { "@type": "Organization", name: site.name[locale] },
    mainEntityOfPage: `${site.url}/${locale}/blog/${a.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero image={articleImage(a)} title={pick(a, "title", locale)} crumbs={[{ href: `/${locale}`, label: t.nav.home }, { href: `/${locale}/blog`, label: t.nav.blog }]} />
      <article className="py-16 md:py-24">
        <div className="container max-w-3xl">
          <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
            {cat && <Link href={`/${locale}/blog?category=${cat.slug}`} className="bg-gold-400 px-3 py-1 font-semibold text-navy-950">{pick(cat, "name", locale)}</Link>}
            <time dateTime={a.published_at}>{formatDate(a.published_at, locale)}</time>
            <span>· {readingMinutes(content)} {t.common.minutes}</span>
          </p>
          <p className="mt-10 font-display text-2xl leading-loose text-foreground md:text-3xl">{pick(a, "excerpt", locale)}</p>
          <div className="mt-10"><Body text={content} /></div>
          <p className="mt-12 flex gap-3 border border-line bg-surface p-6 text-sm leading-relaxed text-muted">{t.common.disclaimer}</p>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
            <ShareButtons url={`${site.url}/${locale}/blog/${a.slug}`} title={pick(a, "title", locale)} labels={{ share: t.blog.share, copy: t.blog.copy, copied: t.blog.copied }} />
            <Link href={`/${locale}/blog`} className="font-semibold text-accent hover:underline">{t.common.backToBlog}</Link>
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section className="border-t border-line bg-surface py-20 md:py-28">
          <div className="container">
            <h2 className="text-4xl font-bold">{t.blog.related}</h2>
            <Stagger className="mt-12 grid gap-6 md:grid-cols-3">
              {related.map((r) => <StaggerItem key={r.id}><ArticleCard a={r} locale={locale} categories={categories} /></StaggerItem>)}
            </Stagger>
          </div>
        </section>
      )}
      <CtaBand locale={locale} />
    </>
  );
}
