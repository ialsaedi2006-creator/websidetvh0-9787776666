import Link from "next/link";
import { Emblem, Icon } from "@/components/Icon";
import { AdminNav } from "@/components/admin/AdminNav";
import { ThemeToggle } from "@/components/theme";
import { Flash } from "@/components/admin/Flash";
import { Suspense } from "react";
import { logout, requireAdmin } from "../actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, supabase } = await requireAdmin();

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md border border-line bg-surface p-10 text-center">
          <h1 className="text-2xl font-bold">لا تملك صلاحية الوصول</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">الحساب <span dir="ltr">{user.email}</span> غير مضاف إلى جدول المشرفين. يمكن لمسؤول النظام إضافته من محرر SQL في Supabase.</p>
          <form action={logout} className="mt-6"><button className="btn-navy">تسجيل الخروج</button></form>
        </div>
      </main>
    );
  }

  const [{ count: pending }, { count: unread }] = await Promise.all([
    supabase.from("appointments").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
  ]);

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-e border-gold-400/10 bg-ink text-navy-200 lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0">
        <div className="flex items-center justify-between gap-3 border-b border-navy-800 p-5">
          <Link href="/admin" className="flex items-center gap-3 text-white"><Emblem className="h-10 w-10" /><span className="font-display text-xl font-bold">لوحة التحكم</span></Link>
          <div className="flex items-center gap-2">
            <ThemeToggle label="تبديل المظهر" className="h-9 w-9" />
            <Link href="/ar" target="_blank" className="text-xs text-gold-300 hover:underline">عرض الموقع</Link>
          </div>
        </div>
        <AdminNav badges={{ appointments: pending ?? 0, messages: unread ?? 0 }} />
        <div className="border-t border-navy-800 p-5 text-xs lg:absolute lg:bottom-0 lg:w-full">
          <p className="truncate" dir="ltr">{user.email}</p>
          <form action={logout}><button className="mt-3 flex items-center gap-2 text-gold-300 hover:text-gold-200"><Icon name="logout" className="h-4 w-4" />تسجيل الخروج</button></form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-10"><Suspense fallback={null}><Flash /></Suspense>{children}</main>
    </div>
  );
}
