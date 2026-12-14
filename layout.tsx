import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../fonts";
import "../globals.css";
import { Header } from "@/components/Header";
import { Footer, WhatsAppFloat } from "@/components/Footer";
import { MotionProvider } from "@/components/motion";
import { ThemeProvider } from "@/components/theme";
import { getDictionary } from "@/lib/i18n";
import { getServices } from "@/lib/data";
import { dirOf, isLocale, locales, site } from "@/lib/site";

export const generateStaticParams = () => locales.map((locale) => ({ locale }));
export const revalidate = 300;

export const viewport: Viewport = { themeColor: "#070e1a", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    metadataBase: new URL(site.url),
    title: { default: site.name[locale], template: `%s | ${site.shortName[locale]}` },
    description: getDictionary(locale).home.subtitle,
    icons: { icon: "/icon.svg" },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const services = await getServices();
  return (
    <html lang={locale} dir={dirOf(locale)} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:bg-gold-400 focus:z-[100] focus:px-4 focus:py-2 focus:text-navy-950">{t.common.skip}</a>
        <ThemeProvider>
          <MotionProvider>
            <Header locale={locale} t={{ nav: t.nav, langSwitch: t.langSwitch }} firmName={site.name[locale]} />
            <main id="main">{children}</main>
            <Footer locale={locale} services={services} />
            <WhatsAppFloat locale={locale} />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
