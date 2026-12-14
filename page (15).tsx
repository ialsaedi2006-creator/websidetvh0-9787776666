import Link from "next/link";
import { Icon } from "@/components/Icon";
import { BarList, ColumnChart } from "@/components/admin/charts";
import { PageTitle, fmt, meetingLabel, statusClass, statusLabel } from "@/components/admin/shared";
import { riyadhToday } from "@/lib/validation";
import type { Appointment, AppointmentStatus, ContactMessage } from "@/lib/types";
import { requireAdmin } from "../actions";

const statusIcon: Record<AppointmentStatus, string> = { pending: "clock", confirmed: "check", completed: "award", cancelled: "close" };

function lastMonths(n: number) {
  const now = new Date();
  const fmtM = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", { month: "short", timeZone: "Asia/Riyadh" });
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (n - 1 - i), 1));
    return { key: d.toISOString().slice(0, 7), label: fmtM.format(d) };
  });
}

export default async function Overview() {
  const { supabase } = await requireAdmin();
  const today = riyadhToday();
  const months = lastMonths(6);
  const since = `${months[0].key}-01T00:00:00Z`;

  const [apptRows, msgRows, upcoming, latest, services, articles] = await Promise.all([
    supabase.from("appointments").select("created_at,service_id,status").gte("created_at", since).limit(5000),
    supabase.from("contact_messages").select("created_at,is_read").gte("created_at", since).limit(5000),
    supabase.from("appointments").select("*").gte("preferred_date", today).in("status", ["pending", "confirmed"]).order("preferred_date").order("preferred_time").limit(6),
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(5),
    supabase.from("services").select("id,title_ar,icon").order("sort_order"),
    supabase.from("articles").select("id", { count: "exact", head: true }),
  ]);
  const appts = (apptRows.data ?? []) as Pick<Appointment, "created_at" | "service_id" | "status">[];
  const msgs = (msgRows.data ?? []) as Pick<ContactMessage, "created_at" | "is_read">[];
  const byMonth = (rows: { created_at: string }[]) => months.map((m) => ({ label: m.label, value: rows.filter((r) => r.created_at.slice(0, 7) === m.key).length }));
  const statuses = Object.keys(statusLabel) as AppointmentStatus[];
  const count = (s: AppointmentStatus) => appts.filter((a) => a.status === s).length;

  const cards = [
    { label: "بانتظار التأكيد", value: count("pending"), icon: "clock", href: "/admin/appointments?status=pending" },
    { label: "مواعيد مؤكدة", value: count("confirmed"), icon: "check", href: "/admin/appointments?status=confirmed" },
    { label: "رسائل غير مقروءة", value: msgs.filter((m) => !m.is_read).length, icon: "inbox", href: "/admin/messages?filter=unread" },
    { label: "المقالات", value: articles.count ?? 0, icon: "file", href: "/admin/articles" },
  ];

  return (
    <>
      <PageTitle title="نظرة عامة">
        <p className="text-sm text-muted">آخر 6 أشهر · {fmt(new Date().toISOString(), false)}</p>
      </PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c, i) => (
          <Link key={c.label} href={c.href} className="card group flex items-center gap-5 p-6 animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${i * 70}ms`, animationDuration: "600ms" }}>
            <span className="flex h-14 w-14 items-center justify-center bg-ink text-gold-300 transition group-hover:bg-gold-400 group-hover:text-navy-950"><Icon name={c.icon} /></span>
            <div><p className="font-display text-4xl font-bold leading-none" dir="ltr">{c.value}</p><p className="mt-1.5 text-sm text-muted">{c.label}</p></div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <ColumnChart title="طلبات الحجز شهريًا" unit="طلب" data={byMonth(appts)} />
        <ColumnChart title="رسائل التواصل شهريًا" unit="رسالة" data={byMonth(msgs)} />
        <BarList title="الطلبات حسب مجال الخدمة" unit="طلب"
          data={(services.data ?? []).map((s) => ({ label: s.title_ar as string, icon: s.icon as string, value: appts.filter((a) => a.service_id === s.id).length }))} />
        <BarList title="الطلبات حسب الحالة" unit="طلب" data={statuses.map((s) => ({ label: statusLabel[s], icon: statusIcon[s], value: count(s) }))} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="border border-line bg-surface p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-sans text-lg font-bold">المواعيد القادمة</h2><Link href="/admin/appointments" className="text-sm text-accent hover:underline">الكل</Link></div>
          {(upcoming.data as Appointment[] | null)?.length ? (
            <ul className="divide-y divide-line">
              {(upcoming.data as Appointment[]).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div><p className="font-semibold">{a.full_name}</p><p className="text-muted">{fmt(a.preferred_date, false)} · <span dir="ltr">{a.preferred_time.slice(0, 5)}</span> · {meetingLabel[a.meeting_type]}</p></div>
                  <span className={`px-2 py-1 text-xs ${statusClass[a.status]}`}>{statusLabel[a.status]}</span>
                </li>
              ))}
            </ul>
          ) : <p className="py-6 text-center text-sm text-subtle">لا توجد مواعيد قادمة.</p>}
        </section>
        <section className="border border-line bg-surface p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-sans text-lg font-bold">أحدث الرسائل</h2><Link href="/admin/messages" className="text-sm text-accent hover:underline">الكل</Link></div>
          {(latest.data as ContactMessage[] | null)?.length ? (
            <ul className="divide-y divide-line">
              {(latest.data as ContactMessage[]).map((m) => (
                <li key={m.id} className="py-3 text-sm">
                  <p className="flex items-center gap-2 font-semibold">{!m.is_read && <span className="h-2 w-2 rounded-full bg-gold-500" aria-label="غير مقروءة" />}{m.subject}</p>
                  <p className="text-muted">{m.full_name} · {fmt(m.created_at)}</p>
                </li>
              ))}
            </ul>
          ) : <p className="py-6 text-center text-sm text-subtle">لا توجد رسائل.</p>}
        </section>
      </div>
    </>
  );
}
