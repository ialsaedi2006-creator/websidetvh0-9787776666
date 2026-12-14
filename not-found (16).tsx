import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="mx-auto mt-20 max-w-md border border-line bg-surface p-10 text-center">
      <p className="font-display text-6xl text-accent">404</p>
      <h1 className="mt-3 text-2xl font-bold">العنصر غير موجود</h1>
      <p className="mt-3 text-sm text-muted">ربما حُذف أو أن الرابط غير صحيح.</p>
      <Link href="/admin" className="btn-navy mt-6 !py-2.5">العودة للوحة التحكم</Link>
    </div>
  );
}
