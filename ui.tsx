import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/site";
import type { Article, Attorney, Category, Service } from "@/lib/types";
import { getDictionary, pick } from "@/lib/i18n";
import { readingMinutes } from "@/lib/data";
import { articleImage, images, serviceImage, unoptimized } from "@/lib/images";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";
import { Reveal } from "./motion";

export function SectionHeading({ eyebrow, title, intro, center = false, light = false }: { eyebrow: string; title: string; intro?: string; center?: boolean; light?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      <span className={cn("eyebrow", center && "justify-center")}>{eyebrow}</span>
      <h2 className={cn("mt-5 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl", light ? "text-white" : "text-foreground")}>{title}</h2>
      {intro && <p className={cn("mt-5 text-lg leading-relaxed", light ? "text-navy-200" : "text-muted")}>{intro}</p>}
    </Reveal>
  );
}

/** Inner-page hero with photograph, navy overlay and breadcrumb. */
export function PageHero({ title, subtitle, crumbs, image = images.library, children }: {
  title: string; subtitle?: string; crumbs?: { href: string; label: string }[]; image?: string; children?: React.ReactNode;
}) {
  return (
    <section className="grain relative isolate overflow-hidden bg-ink pb-20 pt-44 text-white md:pb-28 md:pt-52">
      <Image src={image} unoptimized={unoptimized(image)} alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-40" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/80 to-ink/40" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-transparent via-transparent to-navy-950/60" />
      <div className="container relative">
        {crumbs && (
          <nav aria-label="breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-navy-200">
            {crumbs.map((c, i) => (
              <span key={c.href} className="flex items-center gap-2">
                {i > 0 && <span className="h-px w-4 bg-gold-400/60" />}
                <Link href={c.href} className="transition hover:text-gold-300">{c.label}</Link>
              </span>
            ))}
          </nav>
        )}
        <h1 className="max-w-4xl animate-fade-up text-4xl font-bold leading-tight md:text-6xl lg:text-7xl">{title}</h1>
        {subtitle && <p className="mt-6 max-w-2xl animate-fade-up text-lg leading-relaxed text-navy-100/90 [animation-delay:.15s]">{subtitle}</p>}
        <div className="mt-10 h-px w-28 origin-[100%] animate-fade-up bg-gradient-to-l from-gold-400 to-transparent [animation-delay:.3s] ltr:origin-[0%] ltr:bg-gradient-to-r" />
        {children}
      </div>
    </section>
  );
}

export function ServiceCard({ s, locale }: { s: Service; locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <Link href={`/${locale}/services/${s.slug}`} className="group relative block h-[26rem] overflow-hidden bg-ink text-white">
      <Image src={serviceImage(s)} unoptimized={unoptimized(serviceImage(s))} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="img-luxe object-cover opacity-50 transition-opacity duration-700 group-hover:opacity-35" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
      <div className="absolute inset-0 border border-white/10 transition duration-700 group-hover:inset-3 group-hover:border-gold-400/60" />
      <div className="relative flex h-full flex-col justify-end p-8">
        <span className="mb-auto flex h-14 w-14 items-center justify-center border border-gold-400/50 bg-ink/40 text-gold-300 backdrop-blur transition duration-500 group-hover:bg-gold-400 group-hover:text-navy-950">
          <Icon name={s.icon} className="h-6 w-6" />
        </span>
        <h3 className="text-2xl font-bold md:text-3xl">{pick(s, "title", locale)}</h3>
        <p className="mt-3 line-clamp-3 max-h-0 text-sm leading-relaxed text-navy-100 opacity-0 transition-all duration-700 ease-luxe group-hover:max-h-24 group-hover:opacity-100 group-focus-visible:max-h-24 group-focus-visible:opacity-100">
          {pick(s, "summary", locale)}
        </p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold-300">
          {t.services.explore}
          <Icon name="arrow" className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1.5 rtl:rotate-180 rtl:group-hover:-translate-x-1.5" />
        </span>
      </div>
    </Link>
  );
}

function initials(name: string) {
  return name.split(/\s+/).map((w) => w.replace(/^ال/, "")[0]).filter(Boolean).slice(0, 2).join(" ");
}

/** Attorney portrait. Shows the uploaded photo, or an elegant monogram until a real photo is added. */
export function Portrait({ a, locale, sizes, priority, className }: { a: Attorney; locale: Locale; sizes: string; priority?: boolean; className?: string }) {
  const name = pick(a, "name", locale);
  if (a.photo_url) {
    return (
      <div className={cn("relative overflow-hidden bg-navy-900", className)}>
        <Image src={a.photo_url} unoptimized={unoptimized(a.photo_url)} alt={name} fill sizes={sizes} priority={priority} className="img-luxe object-cover object-top grayscale-[35%] transition-[filter,transform] duration-1000 group-hover:grayscale-0" />
      </div>
    );
  }
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-navy-800 via-navy-900 to-ink", className)} role="img" aria-label={name}>
      <div className="pattern-bg absolute inset-0 opacity-70" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(207,166,63,.16),transparent_60%)]" />
      <div className="absolute inset-6 border border-gold-400/20 transition-all duration-700 group-hover:inset-4 group-hover:border-gold-400/40" />
      <span className="relative flex flex-col items-center gap-5">
        <span className="font-display text-6xl tracking-widest text-gold-300 drop-shadow md:text-7xl">{initials(name)}</span>
        <span className="h-px w-12 bg-gold-400/60 transition-all duration-700 group-hover:w-20" />
      </span>
    </div>
  );
}

export function AttorneyCard({ a, locale, priority }: { a: Attorney; locale: Locale; priority?: boolean }) {
  const t = getDictionary(locale);
  const name = pick(a, "name", locale);
  const specialties = locale === "en" && a.specialties_en.length ? a.specialties_en : a.specialties_ar;
  return (
    <Link href={`/${locale}/attorneys/${a.slug}`} className="group relative block overflow-hidden bg-ink">
      <Portrait a={a} locale={locale} priority={priority} sizes="(min-width:1280px) 25vw, (min-width:768px) 40vw, 85vw" className="aspect-[3/4] w-full" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
        <div className="mb-4 h-px w-10 bg-gold-400 transition-all duration-700 group-hover:w-20" />
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">{pick(a, "role", locale)}</p>
        <h3 className="mt-2 text-2xl font-bold md:text-3xl">{name}</h3>
        <div className="grid grid-rows-[0fr] transition-all duration-700 ease-luxe group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
          <div className="overflow-hidden">
            <div className="flex flex-wrap gap-2 pt-4">
              {specialties.slice(0, 3).map((s) => <span key={s} className="border border-white/20 bg-white/5 px-2.5 py-1 text-xs backdrop-blur">{s}</span>)}
            </div>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold-300">
              {t.attorneys.viewProfile}<Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function formatDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

export function ArticleCard({ a, locale, categories, featured = false }: { a: Article; locale: Locale; categories: Category[]; featured?: boolean }) {
  const t = getDictionary(locale);
  const cat = categories.find((c) => c.id === a.category_id);
  return (
    <Link href={`/${locale}/blog/${a.slug}`} className={cn("card group flex h-full flex-col overflow-hidden", featured && "lg:flex-row")}>
      <div className={cn("relative overflow-hidden bg-navy-900", featured ? "aspect-[16/10] lg:aspect-auto lg:w-3/5" : "aspect-[16/10]")}>
        <Image src={articleImage(a)} unoptimized={unoptimized(articleImage(a))} alt="" fill sizes={featured ? "(min-width:1024px) 60vw, 100vw" : "(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"} className="img-luxe object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
        {cat && <span className="absolute start-4 top-4 bg-gold-400 px-3 py-1 text-xs font-semibold text-navy-950">{pick(cat, "name", locale)}</span>}
      </div>
      <div className={cn("flex flex-1 flex-col p-7", featured && "lg:justify-center lg:p-12")}>
        {featured && <span className="eyebrow mb-4">{t.blog.featured}</span>}
        <p className="text-xs text-subtle">
          {formatDate(a.published_at, locale)} · {readingMinutes(pick(a, "content", locale))} {t.common.minutes}
        </p>
        <h3 className={cn("mt-3 font-bold leading-snug transition-colors group-hover:text-accent", featured ? "text-3xl md:text-4xl" : "text-xl")}>{pick(a, "title", locale)}</h3>
        <p className={cn("mt-3 flex-1 text-sm leading-relaxed text-muted", !featured && "line-clamp-3")}>{pick(a, "excerpt", locale)}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent">
          {t.common.readMore}<Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export function CtaBand({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <section className="grain relative isolate overflow-hidden bg-ink py-24 text-white md:py-32">
      <Image src={images.contact} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-30" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-ink via-ink/85 to-navy-950/70" />
      <div className="container relative flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">{t.nav.book}</span>
          <h2 className="mt-5 text-4xl font-bold md:text-5xl">{t.home.ctaTitle}</h2>
          <p className="mt-4 text-lg text-navy-200">{t.home.ctaBody}</p>
        </Reveal>
        <Reveal delay={150} className="flex flex-wrap gap-4">
          <Link href={`/${locale}/appointments`} className="btn-gold">{t.home.ctaPrimary}<Icon name="arrow" className="h-4 w-4 rtl:rotate-180" /></Link>
          <Link href={`/${locale}/contact`} className="btn-outline">{t.nav.contact}</Link>
        </Reveal>
      </div>
    </section>
  );
}
