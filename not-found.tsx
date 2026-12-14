import Link from "next/link";
import { getDictionary } from "@/lib/i18n";

// Rendered inside the locale layout; Arabic is the default copy.
export default function NotFound() {
  const t = getDictionary("ar");
  return (
    <section className="flex min-h-[70vh] items-center bg-ink pt-24 text-center text-white">
      <div className="container">
        <p className="font-display text-8xl text-gold-400">404</p>
        <h1 className="mt-4 text-3xl font-bold">{t.errors.notFoundTitle}</h1>
        <p className="mt-3 text-navy-200">{t.errors.notFoundBody}</p>
        <Link href="/ar" className="btn-gold mt-8">{t.errors.home}</Link>
      </div>
    </section>
  );
}
