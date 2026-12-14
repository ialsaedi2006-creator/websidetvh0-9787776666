import Link from "next/link";
import { site, type Locale } from "@/lib/site";
import { getDictionary, pick } from "@/lib/i18n";
import type { Service } from "@/lib/types";
import { getSiteInfo } from "@/lib/data";
import { Emblem, Icon, LinkedInIcon, WhatsAppIcon, XIcon } from "./Icon";

export async function Footer({ locale, services }: { locale: Locale; services: Service[] }) {
  const t = getDictionary(locale);
  const info = await getSiteInfo();
  const year = new Date().getFullYear();
  const social = [
    { href: info.social.x, label: "X", icon: <XIcon /> },
    { href: info.social.linkedin, label: "LinkedIn", icon: <LinkedInIcon className="h-4 w-4" /> },
    { href: `https://wa.me/${info.whatsapp}`, label: "WhatsApp", icon: <WhatsAppIcon className="h-4 w-4" /> },
  ];
  return (
    <footer className="relative overflow-hidden bg-ink text-navy-200">
      <div className="h-px bg-gradient-to-l from-transparent via-gold-500 to-transparent" />
      <div className="container border-b border-white/5 py-16">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <p className="max-w-2xl font-display text-3xl leading-snug text-white md:text-5xl">
            {t.home.title}
          </p>
          <Link href={`/${locale}/appointments`} className="btn-gold shrink-0">{t.nav.book}<Icon name="arrow" className="h-4 w-4 rtl:rotate-180" /></Link>
        </div>
      </div>
      <div className="container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3 text-white">
            <Emblem className="h-12 w-12" />
            <span className="font-display text-2xl font-bold">{site.shortName[locale]}</span>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed">{t.footer.about}</p>
          <div className="mt-6 flex gap-3">
            {social.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                className="flex h-10 w-10 items-center justify-center border border-white/10 transition duration-500 hover:-translate-y-1 hover:border-gold-400 hover:text-gold-300">{s.icon}</a>
            ))}
          </div>
        </div>
        <div className="lg:col-span-2">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">{t.footer.quick}</h2>
          <ul className="mt-6 space-y-3 text-sm">
            {[["/about", t.nav.about], ["/attorneys", t.nav.attorneys], ["/appointments", t.nav.book], ["/blog", t.nav.blog], ["/contact", t.nav.contact], ["/privacy", t.footer.privacy]].map(([h, l]) => (
              <li key={h}><Link href={`/${locale}${h}`} className="transition hover:text-gold-300">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">{t.footer.servicesTitle}</h2>
          <ul className="mt-6 grid grid-cols-1 gap-3 text-sm">
            {services.map((s) => (
              <li key={s.id}><Link href={`/${locale}/services/${s.slug}`} className="transition hover:text-gold-300">{pick(s, "title", locale)}</Link></li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">{t.footer.contactTitle}</h2>
          <ul className="mt-6 space-y-4 text-sm">
            <li className="flex gap-3"><Icon name="pin" className="h-5 w-5 shrink-0 text-gold-400" />{info.address[locale]}</li>
            <li className="flex gap-3"><Icon name="phone" className="h-5 w-5 shrink-0 text-gold-400" /><a href={info.phoneHref} dir="ltr" className="hover:text-gold-300">{info.phone}</a></li>
            <li className="flex gap-3"><Icon name="mail" className="h-5 w-5 shrink-0 text-gold-400" /><a href={`mailto:${info.email}`} className="hover:text-gold-300">{info.email}</a></li>
            <li className="flex gap-3"><Icon name="clock" className="h-5 w-5 shrink-0 text-gold-400" />{info.hours[locale]}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="container flex flex-col items-center justify-between gap-3 py-6 text-xs text-navy-400 md:flex-row">
          <p>© {year} {site.name[locale]}. {t.footer.rights}.</p>
          <p className="max-w-xl text-center md:text-end">{t.common.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}

export async function WhatsAppFloat({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const info = await getSiteInfo();
  return (
    <a href={`https://wa.me/${info.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label={t.common.whatsapp}
      className="group fixed bottom-6 end-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-luxe transition duration-500 hover:scale-110">
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30 motion-reduce:hidden" />
      <WhatsAppIcon className="relative h-7 w-7" />
      <span className="pointer-events-none absolute end-full me-3 hidden whitespace-nowrap bg-ink px-3 py-2 text-xs text-white opacity-0 shadow-luxe transition group-hover:opacity-100 md:block">{t.common.whatsapp}</span>
    </a>
  );
}
