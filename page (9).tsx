import { notFound } from "next/navigation";
import { BookingForm } from "@/components/forms";
import { Icon, WhatsAppIcon } from "@/components/Icon";
import { Reveal } from "@/components/motion";
import { PageHero } from "@/components/ui";
import { images } from "@/lib/images";
import { getAttorneys, getServices , getSiteInfo } from "@/lib/data";
import { getDictionary, pick } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { isLocale, site } from "@/lib/site";

type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ service?: string; attorney?: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildMetadata(locale, "/appointments", t.booking.title, t.booking.subtitle);
}

export default async function AppointmentsPage({ params, searchParams }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const t = getDictionary(locale);
  const [services, attorneys] = await Promise.all([getServices(), getAttorneys()]);
  const info = await getSiteInfo();
  const serviceOpts = services.map((s) => ({ id: s.id, label: pick(s, "title", locale) }));
  const attorneyOpts = attorneys.map((a) => ({ id: a.id, label: pick(a, "name", locale) }));
  const defaultService = serviceOpts.some((s) => s.id === sp.service) ? sp.service! : "";
  const defaultAttorney = attorneyOpts.some((a) => a.id === sp.attorney) ? sp.attorney! : "";

  return (
    <>
      <PageHero image={images.meeting} title={t.booking.title} subtitle={t.booking.subtitle} crumbs={[{ href: `/${locale}`, label: t.nav.home }, { href: `/${locale}/appointments`, label: t.nav.book }]} />
      <section className="relative -mt-12 pb-24">
        <div className="container grid gap-8 lg:grid-cols-12">
          <Reveal className="border border-line bg-surface p-6 shadow-luxe md:p-12 lg:col-span-8">
            <BookingForm t={{ booking: t.booking, contact: t.contact, errors: t.errors, common: t.common, footer: t.footer }} locale={locale} services={serviceOpts} attorneys={attorneyOpts} defaultService={defaultService} defaultAttorney={defaultAttorney} />
          </Reveal>
          <aside className="space-y-6 lg:col-span-4 lg:pt-12">
            <div className="bg-ink p-8 text-white">
              <h2 className="text-2xl font-bold">{t.booking.sideTitle}</h2>
              <ul className="mt-6 space-y-4">
                {t.booking.sidePoints.map((p) => (
                  <li key={p} className="flex gap-3 text-sm leading-relaxed text-navy-200"><Icon name="check" className="h-5 w-5 shrink-0 text-gold-400" />{p}</li>
                ))}
              </ul>
            </div>
            <div className="border border-gold-400/40 bg-gold-50 p-8 dark:bg-gold-400/5">
              <h2 className="text-xl font-bold">{t.contact.whatsappTitle}</h2>
              <p className="mt-2 text-sm text-muted">{t.contact.whatsappBody}</p>
              <a href={`https://wa.me/${info.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn mt-5 bg-[#25D366] text-white hover:brightness-110"><WhatsAppIcon className="h-5 w-5" />{t.common.whatsapp}</a>
              <p className="mt-4 text-sm text-muted"><a href={info.phoneHref} dir="ltr" className="font-semibold">{info.phone}</a></p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
