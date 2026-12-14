import { notFound } from "next/navigation";
import { AttorneyFilter } from "@/components/AttorneyFilter";
import { AttorneyCard, CtaBand, PageHero } from "@/components/ui";
import { getAttorneys } from "@/lib/data";
import { getDictionary, pick } from "@/lib/i18n";
import { images } from "@/lib/images";
import { buildMetadata } from "@/lib/seo";
import { isLocale } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildMetadata(locale, "/attorneys", t.attorneys.title, t.attorneys.subtitle);
}

export default async function AttorneysPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const attorneys = await getAttorneys();
  const items = attorneys.map((a, i) => ({
    id: a.id,
    tags: locale === "en" && a.specialties_en.length ? a.specialties_en : a.specialties_ar,
    node: <AttorneyCard a={a} locale={locale} priority={i < 3} />,
  }));
  return (
    <>
      <PageHero image={images.library} title={t.attorneys.title} subtitle={t.attorneys.subtitle}
        crumbs={[{ href: `/${locale}`, label: t.nav.home }, { href: `/${locale}/attorneys`, label: t.nav.attorneys }]} />
      <section className="py-20 md:py-28">
        <div className="container">
          {attorneys.length === 0
            ? <p className="text-center text-muted">{t.attorneys.empty}</p>
            : <AttorneyFilter items={items} allLabel={t.attorneys.filterAll} />}
          <p className="sr-only">{attorneys.map((a) => pick(a, "name", locale)).join("، ")}</p>
        </div>
      </section>
      <CtaBand locale={locale} />
    </>
  );
}
