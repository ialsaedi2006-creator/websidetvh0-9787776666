import { PageTitle } from "@/components/admin/shared";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSiteInfo } from "@/lib/data";
import { requireAdmin } from "../../actions";

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  const info = await getSiteInfo();
  // Pre-fill from the database row, or from the current defaults if the row doesn't exist yet.
  const row: Record<string, string> = data ?? {
    phone: info.phone, whatsapp: info.whatsapp, email: info.email, address_ar: info.address.ar, address_en: info.address.en,
    hours_ar: info.hours.ar, hours_en: info.hours.en, map_query: info.mapQuery, x_url: info.social.x, linkedin_url: info.social.linkedin,
  };
  return (
    <>
      <PageTitle title="بيانات المكتب" />
      <p className="mb-6 max-w-3xl text-sm leading-relaxed text-muted">تظهر هذه البيانات في تذييل كل الصفحات، وصفحتي التواصل والحجز، وزر واتساب، وبيانات محركات البحث. أي تعديل يظهر في الموقع فور الحفظ.</p>
      {error && <p className="mb-6 border-s-4 border-red-500 bg-red-50 p-4 text-sm text-red-800">جدول الإعدادات غير موجود بعد. شغّل ملف <code dir="ltr">supabase/migrations/003_site_settings.sql</code> في Supabase.</p>}
      <SettingsForm row={row} />
    </>
  );
}
