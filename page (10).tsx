import Image from "next/image";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Parallax, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { CtaBand, PageHero, SectionHeading } from "@/components/ui";
import { getDictionary } from "@/lib/i18n";
import { images } from "@/lib/images";
import { buildMetadata } from "@/lib/seo";
import { isLocale } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildMetadata(locale, "/about", t.about.title, t.about.subtitle);
}

const valueIcons = ["shield", "eye", "target", "chat"];

export default async function AboutPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <>
      <PageHero image={images.about} title={t.about.title} subtitle={t.about.subtitle}
        crumbs={[{ href: `/${locale}`, label: t.nav.home }, { href: `/${locale}/about`, label: t.about.title }]} />

      <section className="py-24 md:py-32">
        <div className="container grid items-center gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading eyebrow={t.about.title} title={t.about.profileTitle} />
            <Reveal delay={120} className="mt-8 space-y-6 text-lg leading-loose text-muted">
              {t.about.profile.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            </Reveal>
          </div>
          <Reveal className="relative lg:col-span-6">
            <div className="grid grid-cols-5 gap-4">
              <Parallax className="col-span-3 aspect-[3/4]" amount={40}>
                <Image src={images.library} alt="" fill sizes="(min-width:1024px) 30vw, 60vw" className="object-cover" />
              </Parallax>
              <Parallax className="col-span-2 mt-16 aspect-[2/3]" amount={70}>
                <Image src={images.justice} alt="" fill sizes="(min-width:1024px) 20vw, 40vw" className="object-cover" />
              </Parallax>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="grain relative overflow-hidden bg-ink py-24 text-white md:py-32">
        <div className="pattern-bg absolute inset-0 opacity-50" />
        <div className="container relative grid gap-px bg-white/10 md:grid-cols-2">
          {[{ title: t.about.visionTitle, body: t.about.vision, icon: "eye" }, { title: t.about.missionTitle, body: t.about.mission, icon: "target" }].map((b, i) => (
            <Reveal key={b.title} delay={i * 120} className="bg-ink p-10 md:p-14">
              <Icon name={b.icon} className="h-10 w-10 text-gold-400" />
              <h2 className="mt-8 text-4xl font-bold">{b.title}</h2>
              <p className="mt-5 text-lg leading-loose text-navy-200">{b.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="container">
          <SectionHeading eyebrow={t.about.valuesTitle} title={t.about.valuesTitle} center />
          <Stagger className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.about.values.map((v, i) => (
              <StaggerItem key={v.title}>
                <div className="card group h-full p-10">
                  <span className="flex h-16 w-16 items-center justify-center border border-gold-400/40 text-accent transition duration-500 group-hover:bg-gold-400 group-hover:text-navy-950">
                    <Icon name={valueIcons[i]} className="h-7 w-7" />
                  </span>
                  <h3 className="mt-8 text-2xl font-bold">{v.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{v.body}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-24 md:py-32">
        <div className="container">
          <SectionHeading eyebrow={t.home.processEyebrow} title={t.about.approachTitle} />
          <ol className="relative mt-16 grid gap-10 md:grid-cols-4">
            <div className="absolute inset-x-0 top-7 hidden h-px bg-gradient-to-l from-transparent via-gold-400/60 to-transparent md:block" />
            {t.about.approach.map((s, i) => (
              <Reveal key={s.title} delay={i * 110}>
                <li className="relative">
                  <span className="relative z-10 flex h-14 w-14 items-center justify-center border border-gold-400 bg-surface font-display text-xl text-accent" dir="ltr">0{i + 1}</span>
                  <h3 className="mt-6 text-2xl font-bold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
      <CtaBand locale={locale} />
    </>
  );
}
