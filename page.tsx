import Link from "next/link";
import { notFound } from "next/navigation";
import { Carousel } from "@/components/Carousel";
import { Icon, LinkedInIcon } from "@/components/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { AttorneyCard, Portrait } from "@/components/ui";
import { getAttorney, getAttorneys, getServices } from "@/lib/data";
import { getDictionary, pick } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { dirOf, isLocale, locales, site } from "@/lib/site";

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const attorneys = await getAttorneys();
  return locales.flatMap((locale) => attorneys.map((a) => ({ locale, slug: a.slug })));
}

export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const a = await getAttorney(slug);
  if (!a) return {};
  const name = pick(a, "name", locale);
  return buildMetadata(locale, `/attorneys/${slug}`, `${name} — ${pick(a, "role", locale)}`, pick(a, "bio", locale).slice(0, 160), {
    openGraph: { type: "profile", title: name, description: pick(a, "bio", locale).slice(0, 160), ...(a.photo_url ? { images: [a.photo_url] } : {}) },
  });
}

const list = (ar: string[], en: string[], locale: string) => (locale === "en" && en.length ? en : ar);

export default async function AttorneyProfile({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [a, attorneys, services] = await Promise.all([getAttorney(slug), getAttorneys(), getServices()]);
  if (!a) notFound();

  const name = pick(a, "name", locale);
  const specialties = list(a.specialties_ar, a.specialties_en, locale);
  const qualifications = list(a.qualifications_ar, a.qualifications_en, locale);
  const languages = list(a.languages_ar, a.languages_en, locale);
  const areas = services.filter((s) => a.specialties_ar.includes(s.title_ar) || a.specialties_en.includes(s.title_en));
  const others = attorneys.filter((x) => x.id !== a.id);

  // Structured data includes only what the firm has actually entered.
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Person", name, jobTitle: pick(a, "role", locale),
    worksFor: { "@type": "LegalService", name: site.name[locale], url: `${site.url}/${locale}` },
    url: `${site.url}/${locale}/attorneys/${a.slug}`, knowsAbout: specialties,
    ...(a.photo_url && { image: a.photo_url }), ...(languages.length && { knowsLanguage: languages }),
    ...(a.linkedin_url && { sameAs: [a.linkedin_url] }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="grain relative isolate overflow-hidden bg-ink pt-32 text-white md:pt-36">
        <div className="pattern-bg absolute inset-0 -z-10 opacity-40" />
        <div className="absolute -top-40 end-0 -z-10 h-[36rem] w-[36rem] rounded-full bg-gold-500/10 blur-3xl" />
        <div className="container grid items-end gap-12 lg:grid-cols-12">
          <Reveal className="group relative lg:col-span-5">
            <Portrait a={a} locale={locale} priority sizes="(min-width:1024px) 40vw, 100vw" className="aspect-[4/5] w-full" />
            <div className="absolute -bottom-px inset-x-0 h-24 bg-gradient-to-t from-ink to-transparent" />
          </Reveal>
          <div className="pb-14 lg:col-span-7 lg:pb-20">
            <nav aria-label="breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-navy-200">
              <Link href={`/${locale}/attorneys`} className="inline-flex items-center gap-2 transition hover:text-gold-300">
                <Icon name="arrow" className="h-4 w-4 rotate-180 rtl:rotate-0" />{t.attorneys.back}
              </Link>
            </nav>
            <p className="animate-fade-up text-sm font-semibold uppercase tracking-[0.25em] text-gold-300">{pick(a, "role", locale)}</p>
            <h1 className="mt-4 animate-fade-up text-5xl font-bold leading-tight [animation-delay:.1s] md:text-7xl">{name}</h1>
            <div className="mt-8 flex animate-fade-up flex-wrap gap-2 [animation-delay:.2s]">
              {specialties.map((s) => <span key={s} className="border border-gold-400/30 bg-white/5 px-4 py-2 text-sm text-gold-100 backdrop-blur">{s}</span>)}
            </div>
            <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-4 [animation-delay:.3s]">
              <Link href={`/${locale}/appointments?attorney=${a.id}`} className="btn-gold">
                <Icon name="calendar" className="h-4 w-4" />{t.attorneys.bookWithName} {name.split(" ")[0]}
              </Link>
              {a.email && <a href={`mailto:${a.email}`} className="btn-outline"><Icon name="mail" className="h-4 w-4" />{a.email}</a>}
              {a.linkedin_url && <a href={a.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex h-12 w-12 items-center justify-center border border-white/15 transition hover:border-gold-400 hover:text-gold-300" aria-label="LinkedIn"><LinkedInIcon /></a>}
            </div>
            {a.years_experience != null && (
              <div className="mt-12 inline-flex items-end gap-3 border-s-2 border-gold-400 ps-5">
                <span className="font-display text-6xl leading-none text-gold-300" dir="ltr">{a.years_experience}</span>
                <span className="pb-1 text-sm text-navy-200">{t.attorneys.experience}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <span className="eyebrow">{t.attorneys.about}</span>
            <p className="mt-6 font-display text-2xl leading-[1.9] text-foreground md:text-3xl">{pick(a, "bio", locale)}</p>
          </Reveal>
          <aside className="space-y-10 lg:col-span-5">
            {areas.length > 0 && (
              <Reveal>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-accent">{t.attorneys.practiceAreas}</h2>
                <ul className="mt-5 divide-y divide-line border-y border-line">
                  {areas.map((s) => (
                    <li key={s.id}>
                      <Link href={`/${locale}/services/${s.slug}`} className="group flex items-center gap-4 py-4 transition hover:text-accent">
                        <Icon name={s.icon} className="h-5 w-5 text-accent" />
                        <span className="flex-1 font-medium">{pick(s, "title", locale)}</span>
                        <Icon name="arrow-up" className="h-4 w-4 opacity-40 transition group-hover:opacity-100 rtl:-scale-x-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {qualifications.length > 0 && (
              <Reveal>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-accent">{t.attorneys.qualifications}</h2>
                <Stagger className="mt-5 space-y-3">
                  {qualifications.map((q) => (
                    <StaggerItem key={q} className="flex gap-3 text-foreground/85"><Icon name="graduation" className="mt-0.5 h-5 w-5 shrink-0 text-accent" />{q}</StaggerItem>
                  ))}
                </Stagger>
              </Reveal>
            )}
            {languages.length > 0 && (
              <Reveal>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-accent">{t.attorneys.languages}</h2>
                <p className="mt-4 flex items-center gap-3 text-foreground/85"><Icon name="languages" className="h-5 w-5 text-accent" />{languages.join(" · ")}</p>
              </Reveal>
            )}
            <Reveal className="border border-line bg-surface p-8">
              <Icon name="shield" className="h-8 w-8 text-accent" />
              <p className="mt-4 leading-relaxed text-muted">{t.booking.sidePoints[3]}</p>
              <Link href={`/${locale}/appointments?attorney=${a.id}`} className="btn-navy mt-6 w-full">{t.attorneys.bookWith}</Link>
            </Reveal>
          </aside>
        </div>
      </section>

      {others.length > 0 && (
        <section className="border-t border-line bg-surface py-20 md:py-28">
          <div className="container">
            <Reveal><h2 className="mb-12 text-4xl font-bold md:text-5xl">{t.attorneys.others}</h2></Reveal>
            <Carousel dir={dirOf(locale)} labels={{ prev: t.booking.prev, next: t.booking.next }} perView={[1.2, 2.3, 3]}
              slides={others.map((o) => <AttorneyCard key={o.id} a={o} locale={locale} />)} />
          </div>
        </section>
      )}
    </>
  );
}
