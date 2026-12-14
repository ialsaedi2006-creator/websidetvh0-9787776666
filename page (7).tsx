import { notFound } from "next/navigation";
import { ContactForm } from "@/components/forms";
import { Icon, WhatsAppIcon } from "@/components/Icon";
import { Reveal } from "@/components/motion";
import { PageHero } from "@/components/ui";
import { images } from "@/lib/images";
import { getSiteInfo } from "@/lib/data";
import { getDictionary } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { isLocale, site } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildMetadata(locale, "/contact", t.contact.title, t.contact.subtitle);
}

export default async function ContactPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const info = await getSiteInfo();
  const details = [
    { icon: "pin", label: t.contact.address, value: info.address[locale] },
    { icon: "phone", label: t.contact.phoneLabel, value: info.phone, href: info.phoneHref, ltr: true },
    { icon: "mail", label: t.contact.emailLabel, value: info.email, href: `mailto:${info.email}` },
    { icon: "clock", label: t.contact.hours, value: info.hours[locale] },
  ];
  return (
    <>
      <PageHero image={images.contact} title={t.contact.title} subtitle={t.contact.subtitle} crumbs={[{ href: `/${locale}`, label: t.nav.home }, { href: `/${locale}/contact`, label: t.nav.contact }]} />
      <section className="relative -mt-12 pb-24">
        <div className="container grid gap-8 lg:grid-cols-12">
          <Reveal className="border border-line bg-surface p-6 shadow-luxe md:p-12 lg:col-span-7">
            <h2 className="mb-8 text-4xl font-bold">{t.contact.formTitle}</h2>
            <ContactForm t={{ booking: t.booking, contact: t.contact, errors: t.errors, common: t.common, footer: t.footer }} />
          </Reveal>
          <aside className="space-y-6 lg:col-span-5 lg:pt-12">
            <div className="bg-ink p-8 text-white">
              <h2 className="text-2xl font-bold">{t.contact.officeTitle}</h2>
              <dl className="mt-6 space-y-5">
                {details.map((d) => (
                  <div key={d.label} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold-400/40 text-gold-400"><Icon name={d.icon} className="h-5 w-5" /></span>
                    <div>
                      <dt className="text-xs uppercase tracking-widest text-navy-300">{d.label}</dt>
                      <dd className="mt-1 text-navy-100">{d.href ? <a href={d.href} dir={d.ltr ? "ltr" : undefined} className="hover:text-gold-300">{d.value}</a> : d.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <a href={`https://wa.me/${info.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn mt-8 w-full bg-[#25D366] text-white hover:brightness-110"><WhatsAppIcon className="h-5 w-5" />{t.common.whatsapp}</a>
            </div>
            <iframe
              title={t.contact.address}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(info.mapQuery)}&z=15&output=embed`}
              className="h-80 w-full border border-line grayscale-[60%] transition duration-700 hover:grayscale-0 dark:invert-[.9] dark:hue-rotate-180"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </aside>
        </div>
      </section>
    </>
  );
}
