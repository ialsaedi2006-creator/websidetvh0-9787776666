import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Carousel } from "@/components/Carousel";
import { Counter, HeroTimeline } from "@/components/gsap";
import { Icon } from "@/components/Icon";
import { Parallax, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ArticleCard, AttorneyCard, CtaBand, SectionHeading, ServiceCard } from "@/components/ui";
import { getArticles, getAttorneys, getCategories, getServices, getTestimonials , getSiteInfo } from "@/lib/data";
import { getDictionary, pick } from "@/lib/i18n";
import { images } from "@/lib/images";
import { buildMetadata } from "@/lib/seo";
import { dirOf, isLocale, site } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildMetadata(locale, "", site.name[locale], t.home.subtitle, { title: { absolute: site.name[locale] } });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const dir = dirOf(locale);
  const [services, attorneys, testimonials, articles, categories] = await Promise.all([
    getServices(), getAttorneys(), getTestimonials(), getArticles(), getCategories(),
  ]);
  const info = await getSiteInfo();
  const latest = articles.filter((a) => locale === "ar" || a.title_en).slice(0, 3);
  const arrow = <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LegalService",
    name: site.name[locale],
    url: `${site.url}/${locale}`,
    image: images.hero,
    telephone: info.phone,
    email: info.email,
    address: { "@type": "PostalAddress", streetAddress: info.address[locale], addressLocality: locale === "ar" ? "الرياض" : "Riyadh", addressCountry: "SA" },
    openingHours: "Su-Th 09:00-17:00",
    areaServed: "SA",
    knowsAbout: services.map((s) => pick(s, "title", locale)),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ───────── HERO (GSAP) ───────── */}
      <HeroTimeline className="grain relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink text-white">
        <div data-hero-bg className="absolute inset-0 -z-20">
          <Image src={images.hero} alt={locale === "ar" ? "مدينة الرياض ليلًا" : "Riyadh at night"} fill priority sizes="100vw" className="object-cover opacity-55" />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-ink/90 via-ink/40 to-transparent ltr:bg-gradient-to-r" />

        <div data-hero-content className="container relative grid items-end gap-14 pb-28 pt-40 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p data-hero-fade className="eyebrow">{t.home.eyebrow}</p>
            <h1 className="mt-7 text-5xl font-bold leading-[1.25] md:text-7xl lg:text-8xl">
              {t.home.title.split(" ").map((w, i) => (
                <span key={i} className="inline-block overflow-hidden pb-2 align-bottom">
                  <span data-hero-word className={`inline-block ${i >= 2 ? "gold-text" : ""}`}>{w}</span>
                  {" "}
                </span>
              ))}
            </h1>
            <div data-hero-line className="mt-8 h-px w-40 origin-[100%] bg-gradient-to-l from-gold-400 to-transparent ltr:origin-[0%] ltr:bg-gradient-to-r" />
            <p data-hero-fade className="mt-8 max-w-2xl text-lg leading-loose text-navy-100/90 md:text-xl">{t.home.subtitle}</p>
            <div data-hero-fade className="mt-11 flex flex-wrap gap-4">
              <Link href={`/${locale}/appointments`} className="btn-gold">{t.home.ctaPrimary}{arrow}</Link>
              <Link href={`/${locale}/services`} className="btn-outline">{t.home.ctaSecondary}</Link>
            </div>
          </div>
          <div data-hero-fade className="hidden lg:col-span-4 lg:block">
            <div className="border border-white/10 bg-ink/50 p-8 backdrop-blur-xl">
              <Icon name="shield" className="h-9 w-9 text-gold-300" />
              <p className="mt-5 font-display text-2xl leading-snug">{t.home.heroCard}</p>
              <p className="mt-3 text-sm leading-relaxed text-navy-200">{t.home.heroCardBody}</p>
              <div className="mt-6 space-y-3 border-t border-white/10 pt-6">
                {t.home.introPoints.map((p) => (
                  <p key={p} className="flex gap-3 text-sm text-navy-100"><Icon name="check" className="h-4 w-4 shrink-0 text-gold-400" />{p}</p>
                ))}
              </div>
            </div>
          </div>
        </div>

        <a href="#intro" className="absolute bottom-8 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-xs tracking-[0.25em] text-navy-200 md:flex rtl:translate-x-1/2">
          {t.home.scroll}
          <span className="flex h-10 w-6 justify-center rounded-full border border-white/30 pt-2"><span className="h-2 w-px animate-scroll-dot bg-gold-300" /></span>
        </a>
      </HeroTimeline>

      {/* ───────── PRACTICE MARQUEE ───────── */}
      <div className="overflow-hidden border-y border-line bg-surface py-6" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-12 rtl:[animation-direction:reverse]">
          {[...services, ...services].map((s, i) => (
            <span key={i} className="flex items-center gap-12 whitespace-nowrap font-display text-2xl text-foreground/70 md:text-3xl">
              {pick(s, "title", locale)}<Icon name="sparkles" className="h-4 w-4 text-gold-400" />
            </span>
          ))}
        </div>
      </div>

      {/* ───────── INTRO ───────── */}
      <section id="intro" className="py-24 md:py-36">
        <div className="container grid items-center gap-16 lg:grid-cols-2">
          <Reveal className="relative">
            <Parallax className="aspect-[4/5] md:aspect-[5/6]" amount={50}>
              <Image src={images.about} alt={locale === "ar" ? "برج المملكة في الرياض" : "Kingdom Centre, Riyadh"} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </Parallax>
            <div className="absolute -bottom-8 -end-8 -z-10 hidden h-full w-full border border-gold-400/60 md:block" />
            <div className="absolute -bottom-10 start-6 w-64 bg-ink p-7 text-white shadow-luxe md:start-auto md:-end-10">
              <p className="font-display text-5xl text-gold-300"><Counter value={String(services.length)} /></p>
              <p className="mt-2 text-sm text-navy-200">{t.home.stats[0].label}</p>
            </div>
          </Reveal>
          <div className="pt-10 lg:pt-0">
            <SectionHeading eyebrow={t.home.introEyebrow} title={t.home.introTitle} />
            <Reveal delay={120}>
              <p className="mt-7 text-lg leading-loose text-muted">{t.home.introBody}</p>
              <Stagger className="mt-9 space-y-4">
                {t.home.introPoints.map((p) => (
                  <StaggerItem key={p} className="flex items-center gap-4 font-medium">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-gold-400/50 text-accent"><Icon name="check" className="h-4 w-4" /></span>{p}
                  </StaggerItem>
                ))}
              </Stagger>
              <Link href={`/${locale}/about`} className="btn-navy mt-11">{t.nav.about}{arrow}</Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────── SERVICES ───────── */}
      <section className="bg-surface py-24 md:py-36">
        <div className="container">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow={t.home.servicesEyebrow} title={t.home.servicesTitle} />
            <Link href={`/${locale}/services`} className="inline-flex items-center gap-2 font-semibold text-accent hover:underline">{t.common.allServices}{arrow}</Link>
          </div>
          <Stagger className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => <StaggerItem key={s.id}><ServiceCard s={s} locale={locale} /></StaggerItem>)}
          </Stagger>
        </div>
      </section>

      {/* ───────── STATS (GSAP counters) ───────── */}
      <section className="grain relative overflow-hidden bg-ink py-24 text-white">
        <div className="pattern-bg absolute inset-0 opacity-60" />
        <div className="container relative">
          <h2 className="sr-only">{t.home.statsTitle}</h2>
          <div className="grid grid-cols-2 gap-y-14 lg:grid-cols-4">
            {t.home.stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 100} className="px-4 text-center lg:border-e lg:border-gold-400/15 lg:last:border-0">
                <p className="font-display text-6xl font-bold text-gold-300 md:text-7xl"><Counter value={s.value} /></p>
                <p className="mt-4 text-sm tracking-wide text-navy-200">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── ATTORNEYS (Swiper) ───────── */}
      {attorneys.length > 0 && (
        <section className="py-24 md:py-36">
          <div className="container">
            <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow={t.home.attorneysEyebrow} title={t.home.attorneysTitle} intro={t.attorneys.subtitle} />
              <Link href={`/${locale}/attorneys`} className="inline-flex items-center gap-2 font-semibold text-accent hover:underline">{t.common.allAttorneys}{arrow}</Link>
            </div>
            <Reveal>
              <Carousel dir={dir} labels={{ prev: t.booking.prev, next: t.booking.next }} perView={[1.15, 2.2, 3.3]}
                slides={attorneys.map((a, i) => <AttorneyCard key={a.id} a={a} locale={locale} priority={i < 2} />)} />
            </Reveal>
          </div>
        </section>
      )}

      {/* ───────── PROCESS ───────── */}
      <section className="border-y border-line bg-surface py-24 md:py-32">
        <div className="container">
          <SectionHeading eyebrow={t.home.processEyebrow} title={t.home.processTitle} center />
          <Stagger className="mt-16 grid gap-px bg-line md:grid-cols-2 lg:grid-cols-4">
            {t.about.approach.map((s, i) => (
              <StaggerItem key={s.title} className="group bg-surface p-10 transition-colors duration-500 hover:bg-ink hover:text-white">
                <span className="font-display text-6xl text-gold-300/60 transition-colors group-hover:text-gold-300" dir="ltr">0{i + 1}</span>
                <h3 className="mt-6 text-2xl font-bold">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-muted transition-colors group-hover:text-navy-200">{s.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ───────── TESTIMONIALS — appear only after genuine, approved feedback is published ───────── */}
      {testimonials.length > 0 && (
        <section className="py-24 md:py-36">
          <div className="container">
            <SectionHeading eyebrow={t.home.testimonialsEyebrow} title={t.home.testimonialsTitle} center />
            <div className="mt-16">
              <Carousel dir={dir} autoplay labels={{ prev: t.booking.prev, next: t.booking.next }} perView={[1, 2, 3]}
                slides={testimonials.map((q) => (
                  <figure key={q.id} className="flex h-full flex-col border border-line bg-surface p-10">
                    <Icon name="quote" className="h-10 w-10 text-gold-400" />
                    <blockquote className="mt-6 flex-1 font-display text-xl leading-loose">{pick(q, "quote", locale)}</blockquote>
                    <figcaption className="mt-8 border-t border-line pt-5 text-sm font-semibold text-accent">{pick(q, "client_label", locale)}</figcaption>
                  </figure>
                ))} />
            </div>
          </div>
        </section>
      )}

      {/* ───────── INSIGHTS ───────── */}
      {latest.length > 0 && (
        <section className="bg-surface py-24 md:py-36">
          <div className="container">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow={t.home.blogEyebrow} title={t.home.blogTitle} />
              <Link href={`/${locale}/blog`} className="inline-flex items-center gap-2 font-semibold text-accent hover:underline">{t.common.viewAll}{arrow}</Link>
            </div>
            <Stagger className="mt-16 grid gap-6 md:grid-cols-3">
              {latest.map((a) => <StaggerItem key={a.id}><ArticleCard a={a} locale={locale} categories={categories} /></StaggerItem>)}
            </Stagger>
          </div>
        </section>
      )}

      <CtaBand locale={locale} />
    </>
  );
}
