"use client";
import Link from "next/link";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto mt-20 max-w-md border border-line bg-surface p-10 text-center">
      <h1 className="text-2xl font-bold">حدث خطأ غير متوقع</h1>
      <p className="mt-3 text-sm text-muted">لم يكتمل الإجراء. لم يتم فقدان أي بيانات محفوظة، ويمكنك المحاولة مرة أخرى.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="btn-navy !py-2.5">إعادة المحاولة</button>
        <Link href="/admin" className="btn-ghost !py-2.5">النظرة العامة</Link>
      </div>
    </div>
  );
}
