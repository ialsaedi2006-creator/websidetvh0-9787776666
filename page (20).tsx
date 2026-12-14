import Link from "next/link";
import { Icon } from "@/components/Icon";
import { BackField, ConfirmButton, PAGE_SIZE, PageTitle, Pagination, fmt, meetingLabel, pageFrom, safeSearch, statusClass, statusLabel } from "@/components/admin/shared";
import { TIME_SLOTS } from "@/lib/site";
import type { Appointment, AppointmentStatus } from "@/lib/types";
import { deleteAppointment, requireAdmin, updateAppointment } from "../../actions";

const STATUSES = Object.keys(statusLabel) as AppointmentStatus[];
type SP = { status?: string; q?: string; page?: string; when?: string };

export default async function AppointmentsAdmin({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as AppointmentStatus) ? sp.status : undefined;
  const when = sp.when === "upcoming" || sp.when === "past" ? sp.when : undefined;
  const q = safeSearch(sp.q);
  const page = pageFrom(sp.page);
  const { supabase } = await requireAdmin();

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date());
  let query = supabase.from("appointments").select("*", { count: "exact" })
    .order("preferred_date", { ascending: when !== "past" ? when === "upcoming" : false })
    .order("preferred_time")
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  if (when === "upcoming") query = query.gte("preferred_date", today);
  if (when === "past") query = query.lt("preferred_date", today);
  if (q) query = query.or(`full_name.ilike.*${q}*,phone.ilike.*${q}*,email.ilike.*${q}*`);

  const [{ data, error, count }, { data: services }, { data: attorneys }] = await Promise.all([
    query,
    supabase.from("services").select("id,title_ar"),
    supabase.from("attorneys").select("id,name_ar").order("sort_order"),
  ]);
  const rows = (data ?? []) as Appointment[];
  const sName = (id: string | null) => services?.find((s) => s.id === id)?.title_ar ?? "—";
  const params = { status, q: q || undefined, when };
  const qs = new URLSearchParams(Object.entries({ ...params, page: page > 1 ? String(page) : undefined }).filter(([, v]) => v) as [string, string][]);
  const backPath = `/admin/appointments${qs.size ? `?${qs}` : ""}`;
  const link = (extra: Partial<SP>) => {
    const merged = Object.entries({ ...params, ...extra }).filter(([, v]) => v) as [string, string][];
    return `/admin/appointments${merged.length ? `?${new URLSearchParams(merged)}` : ""}`;
  };
  const chip = (active: boolean) => `px-4 py-2 transition ${active ? "bg-ink text-gold-300 dark:bg-gold-400 dark:text-navy-950" : "border border-line bg-surface hover:border-gold-400"}`;
  const exportQs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);

  return (
    <>
      <PageTitle title="إدارة المواعيد">
        <div className="flex flex-wrap items-center gap-2">
          <form className="flex gap-2" role="search">
            {status && <input type="hidden" name="status" value={status} />}
            {when && <input type="hidden" name="when" value={when} />}
            <input name="q" defaultValue={q} placeholder="بحث بالاسم أو الجوال أو البريد" aria-label="بحث" className="field !py-2 text-sm" />
            <button className="btn-navy !px-4 !py-2"><Icon name="search" className="h-4 w-4" /><span className="sr-only">بحث</span></button>
          </form>
          <a href={`/admin/appointments/export${exportQs.size ? `?${exportQs}` : ""}`} className="btn-ghost !px-4 !py-2"><Icon name="file" className="h-4 w-4" />تصدير CSV</a>
        </div>
      </PageTitle>

      <div className="mb-3 flex flex-wrap gap-2 text-sm">
        <Link href={link({ status: undefined, page: undefined })} className={chip(!status)}>كل الحالات</Link>
        {STATUSES.map((s) => <Link key={s} href={link({ status: s, page: undefined })} className={chip(status === s)}>{statusLabel[s]}</Link>)}
      </div>
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        <Link href={link({ when: undefined, page: undefined })} className={chip(!when)}>كل التواريخ</Link>
        <Link href={link({ when: "upcoming", page: undefined })} className={chip(when === "upcoming")}>القادمة</Link>
        <Link href={link({ when: "past", page: undefined })} className={chip(when === "past")}>السابقة</Link>
      </div>

      {error && <p className="mb-4 bg-red-50 p-3 text-sm text-red-700">تعذّر تحميل المواعيد.</p>}
      {rows.length === 0 ? <p className="border border-line bg-surface p-10 text-center text-subtle">لا توجد مواعيد مطابقة.</p> : (
        <div className="space-y-4">
          {rows.map((a) => (
            <article key={a.id} className="border border-line bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-sans text-lg font-bold">{a.full_name} <span className={`ms-2 px-2 py-1 align-middle text-xs font-normal ${statusClass[a.status]}`}>{statusLabel[a.status]}</span></h2>
                  <p className="mt-1 text-sm text-muted">
                    <a href={`tel:${a.phone}`} dir="ltr" className="hover:text-accent">{a.phone}</a> · <a href={`mailto:${a.email}`} className="hover:text-accent">{a.email}</a>
                    {" · "}<a href={`https://wa.me/966${a.phone.slice(1)}`} target="_blank" rel="noopener noreferrer" className="hover:text-accent">واتساب</a>
                  </p>
                </div>
                <div className="text-sm text-muted sm:text-end">
                  <p>{sName(a.service_id)} · {meetingLabel[a.meeting_type]}</p>
                  <p className="text-xs text-subtle">أُرسل {fmt(a.created_at)} · {a.locale === "en" ? "English" : "عربي"}</p>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line bg-background p-4 text-sm leading-relaxed text-foreground/80">{a.details}</p>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <form action={updateAppointment} className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                  <input type="hidden" name="id" value={a.id} />
                  <BackField path={backPath} />
                  <label className="text-sm">الحالة
                    <select name="status" defaultValue={a.status} className="field mt-1 !py-2">{STATUSES.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}</select>
                  </label>
                  <label className="text-sm">المحامي
                    <select name="attorney_id" defaultValue={a.attorney_id ?? ""} className="field mt-1 !py-2">
                      <option value="">غير محدد</option>
                      {(attorneys ?? []).map((x) => <option key={x.id as string} value={x.id as string}>{x.name_ar as string}</option>)}
                    </select>
                  </label>
                  <label className="text-sm">التاريخ
                    <input type="date" name="preferred_date" defaultValue={a.preferred_date} required className="field mt-1 !py-2" />
                  </label>
                  <label className="text-sm">الوقت
                    <select name="preferred_time" defaultValue={a.preferred_time.slice(0, 5)} className="field mt-1 !py-2" dir="ltr">
                      {Array.from(new Set([...TIME_SLOTS, a.preferred_time.slice(0, 5)])).sort().map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </label>
                  <label className="text-sm lg:col-span-2">ملاحظات داخلية
                    <input name="admin_notes" defaultValue={a.admin_notes ?? ""} maxLength={2000} className="field mt-1 !py-2" />
                  </label>
                  <div className="sm:col-span-2 lg:col-span-6"><button className="btn-navy !py-2.5">حفظ التعديلات</button></div>
                </form>
                <form action={deleteAppointment}>
                  <input type="hidden" name="id" value={a.id} />
                  <BackField path={backPath} />
                  <ConfirmButton label="حذف" message="سيتم حذف بيانات هذا الموعد نهائيًا." />
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
      <Pagination basePath="/admin/appointments" params={params} page={page} total={count ?? 0} />
    </>
  );
}
