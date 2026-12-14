import { Emblem } from "@/components/Icon";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink p-6">
      <div className="pattern-bg fixed inset-0" />
      <div className="relative w-full max-w-md border border-gold-400/30 bg-surface p-10 shadow-luxe">
        <div className="flex flex-col items-center text-center">
          <span className="bg-ink p-3"><Emblem className="h-12 w-12" /></span>
          <h1 className="mt-5 text-3xl font-bold">لوحة تحكم الراية</h1>
          <p className="mt-2 text-sm text-muted">الدخول مخصص لفريق المكتب المخوّل فقط</p>
        </div>
        {!isSupabaseConfigured && (
          <p className="mt-6 border-s-4 border-gold-500 bg-gold-50 p-4 text-sm leading-relaxed text-navy-800">
            لم يتم ربط قاعدة البيانات بعد. أضف <code dir="ltr">NEXT_PUBLIC_SUPABASE_URL</code> و<code dir="ltr">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> في ملف <code dir="ltr">.env.local</code> كما هو موضح في ملف README.
          </p>
        )}
        <LoginForm />
      </div>
    </main>
  );
}
