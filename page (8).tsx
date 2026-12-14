import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui";
import { images } from "@/lib/images";
import { getDictionary } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { isLocale } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildMetadata(locale, "/privacy", t.privacy.title, t.privacy.body[0]);
}

export default async function PrivacyPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <>
      <PageHero image={images.library} title={t.privacy.title} />
      <section className="py-20 md:py-28">
        <div className="prose-legal container max-w-3xl text-lg">
          {t.privacy.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
        </div>
      </section>
    </>
  );
}
