import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { AttorneyCard, CtaBand, PageHero } from "@/components/ui";
import { attorneysForService, getAttorneys, getService, getServices } from "@/lib/data";
import { getDictionary, pick } from "@/lib/i18n";
import { serviceImage } from "@/lib/images";
import { buildMetadata } from "@/lib/seo";
import { isLocale, locales, site } from "@/lib/site";

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const services = await getServices();
  return locales.flatMap((locale) => services.map((s) => ({ locale, slug: s.slug })));
}

export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const s = await getService(slug);
  if (!s) return {};
  return buildMetadata(locale, `/services/${slug}`, pick(s, "title", locale), pick(s, "summary", locale));
}

export default async function ServicePage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [s, services, attorneys] = await Promise.all([getService(slug), getServices(), getAttorneys()]);
  if (!s) notFound();
  const team = attorneysForService(attorneys, s);
  const others = services.filter((x) => x.id !== s.id);
  const title = pick(s, "title", locale);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Service", name: title, description: pick(s, "summary", locale),
    serviceType: title, areaServed: "SA", provider: { "@type": "LegalService", name: site.name[locale], url: `${site.url}/${locale}` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero image={serviceImage(s)} title={title} subtitle={pick(s, "summary", locale)}
        crumbs={[{ href: `/${locale}`, label: t.nav.home }, { href: `/${locale}/services`, label: t.nav.services }, { href: `/${locale}/services/${s.slug}`, label: title }]}>
        <Link href={`/${locale}/appointments?service=${s.id}`} className="btn-gold mt-10">{t.services.bookThis}<Icon name="arrow" className="h-4 w-4 rtl:rotate-180" /></Link>
      </PageHero>

      <section className="py-20 md:py-28">
        <div className="container grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal><span className="eyebrow">{t.services.includes}</span></Reveal>
            <Stagger className="mt-8 grid gap-px bg-line sm:grid-cols-2">
              {pick(s, "body", locale).split("\n").filter(Boolean).map((item, i) => (
                <StaggerItem key={item} className="group flex gap-5 bg-background p-7 transition-colors duration-500 hover:bg-surface">
                  <span className="font-display text-3xl text-gold-400/70" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pt-2 text-lg font-medium leading-relaxed">{item}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              <Reveal className="bg-ink p-8 text-white">
                <Icon name={s.icon} className="h-10 w-10 text-gold-300" />
                <h2 className="mt-5 text-2xl font-bold">{t.home.heroCard}</h2>
                <p className="mt-3 text-sm leading-relaxed text-navy-200">{t.home.heroCardBody}</p>
                <Link href={`/${locale}/appointments?service=${s.id}`} className="btn-gold mt-7 w-full">{t.nav.book}</Link>
              </Reveal>
              <Reveal className="border border-line bg-surface p-8">
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-accent">{t.services.other}</h2>
                <ul className="mt-4 divide-y divide-line">
                  {others.map((o) => (
                    <li key={o.id}>
                      <Link href={`/${locale}/services/${o.slug}`} className="group flex items-center gap-3 py-3 text-sm transition hover:text-accent">
                        <Icon name={o.icon} className="h-4 w-4 text-accent" /><span className="flex-1">{pick(o, "title", locale)}</span>
                        <Icon name="arrow" className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 rtl:rotate-180" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </aside>
        </div>
      </section>

      {team.length > 0 && (
        <section className="border-t border-line bg-surface py-20 md:py-28">
          <div className="container">
            <Reveal><h2 className="mb-12 text-4xl font-bold md:text-5xl">{t.services.relatedAttorneys}</h2></Reveal>
            <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((a) => <StaggerItem key={a.id}><AttorneyCard a={a} locale={locale} /></StaggerItem>)}
            </Stagger>
          </div>
        </section>
      )}
      <CtaBand locale={locale} />
    </>
  );
}
