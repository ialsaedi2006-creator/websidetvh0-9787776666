import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero } from "@/components/ui";
import { getServices } from "@/lib/data";
import { getDictionary, pick } from "@/lib/i18n";
import { images, serviceImage, unoptimized } from "@/lib/images";
import { buildMetadata } from "@/lib/seo";
import { isLocale } from "@/lib/site";
import { cn } from "@/lib/utils";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildMetadata(locale, "/services", t.services.title, t.services.subtitle);
}

export default async function ServicesPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const services = await getServices();
  return (
    <>
      <PageHero image={images.justice} title={t.services.title} subtitle={t.services.subtitle}
        crumbs={[{ href: `/${locale}`, label: t.nav.home }, { href: `/${locale}/services`, label: t.nav.services }]} />
      <section className="py-20 md:py-28">
        <div className="container space-y-24 md:space-y-32">
          {services.map((s, i) => {
            const img = serviceImage(s);
            return (
              <article key={s.id} id={s.slug} className="grid scroll-mt-32 items-center gap-10 lg:grid-cols-12 lg:gap-16">
                <Reveal className={cn("lg:col-span-6", i % 2 === 1 && "lg:order-2")}>
                  <Link href={`/${locale}/services/${s.slug}`} className="group relative block aspect-[4/3] overflow-hidden bg-ink" tabIndex={-1} aria-hidden="true">
                    <Image src={img} unoptimized={unoptimized(img)} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="img-luxe object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                    <span className="absolute bottom-6 start-6 font-display text-7xl text-white/90" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                  </Link>
                </Reveal>
                <Reveal delay={120} className="lg:col-span-6">
                  <span className="flex h-14 w-14 items-center justify-center bg-ink text-gold-300"><Icon name={s.icon} /></span>
                  <h2 className="mt-6 text-4xl font-bold md:text-5xl">{pick(s, "title", locale)}</h2>
                  <p className="mt-5 text-lg leading-loose text-muted">{pick(s, "summary", locale)}</p>
                  <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                    {pick(s, "body", locale).split("\n").filter(Boolean).slice(0, 4).map((item) => (
                      <li key={item} className="flex gap-3 text-sm text-foreground/80"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{item}</li>
                    ))}
                  </ul>
                  <div className="mt-9 flex flex-wrap gap-4">
                    <Link href={`/${locale}/services/${s.slug}`} className="btn-navy">{t.services.explore}<Icon name="arrow" className="h-4 w-4 rtl:rotate-180" /></Link>
                    <Link href={`/${locale}/appointments?service=${s.id}`} className="btn-ghost">{t.nav.book}</Link>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>
      <CtaBand locale={locale} />
    </>
  );
}
