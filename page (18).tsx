import Link from "next/link";
import { Icon } from "@/components/Icon";
import { BackField, ConfirmButton, PAGE_SIZE, PageTitle, Pagination, fmt, pageFrom, safeSearch } from "@/components/admin/shared";
import type { ContactMessage } from "@/lib/types";
import { deleteMessage, requireAdmin, toggleMessageRead } from "../../actions";

type SP = { filter?: string; q?: string; page?: string };

export default async function MessagesAdmin({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filter = sp.filter === "unread" ? "unread" : undefined;
  const q = safeSearch(sp.q);
  const page = pageFrom(sp.page);
  const { supabase } = await requireAdmin();

  let query = supabase.from("contact_messages").select("*", { count: "exact" })
    .order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (filter) query = query.eq("is_read", false);
  if (q) query = query.or(`full_name.ilike.*${q}*,email.ilike.*${q}*,subject.ilike.*${q}*,message.ilike.*${q}*`);
  const { data, error, count } = await query;
  const rows = (data ?? []) as ContactMessage[];

  const params = { filter, q: q || undefined };
  const qs = new URLSearchParams(Object.entries({ ...params, page: page > 1 ? String(page) : undefined }).filter(([, v]) => v) as [string, string][]);
  const backPath = `/admin/messages${qs.size ? `?${qs}` : ""}`;
  const chip = (active: boolean) => `px-4 py-2 transition ${active ? "bg-ink text-gold-300 dark:bg-gold-400 dark:text-navy-950" : "border border-line bg-surface hover:border-gold-400"}`;

  return (
    <>
      <PageTitle title="رسائل التواصل">
        <form className="flex gap-2" role="search">
          {filter && <input type="hidden" name="filter" value={filter} />}
          <input name="q" defaultValue={q} placeholder="بحث في الرسائل" aria-label="بحث" className="field !py-2 text-sm" />
          <button className="btn-navy !px-4 !py-2"><Icon name="search" className="h-4 w-4" /><span className="sr-only">بحث</span></button>
        </form>
      </PageTitle>
      <div className="mb-6 flex gap-2 text-sm">
        <Link href={`/admin/messages${q ? `?q=${encodeURIComponent(q)}` : ""}`} className={chip(!filter)}>الكل</Link>
        <Link href={`/admin/messages?filter=unread${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={chip(filter === "unread")}>غير المقروءة</Link>
      </div>
      {error && <p className="mb-4 bg-red-50 p-3 text-sm text-red-700">تعذّر تحميل الرسائل.</p>}
      {rows.length === 0 ? <p className="border border-line bg-surface p-10 text-center text-subtle">لا توجد رسائل.</p> : (
        <div className="space-y-3" data-list="messages">
          {rows.map((m) => (
            <details key={m.id} className={`group border bg-surface ${m.is_read ? "border-line" : "border-gold-400/60"}`}>
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-5">
                <span className="flex items-center gap-3">
                  {!m.is_read && <span className="h-2.5 w-2.5 rounded-full bg-gold-500" aria-label="غير مقروءة" />}
                  <span className={m.is_read ? "" : "font-bold"}>{m.subject}</span>
                  <span className="text-sm text-muted">— {m.full_name}</span>
                </span>
                <span className="flex items-center gap-3 text-xs text-subtle">{fmt(m.created_at)}<Icon name="chevron" className="h-4 w-4 transition group-open:rotate-180" /></span>
              </summary>
              <div className="border-t border-line p-5">
                <p className="text-sm text-muted">
                  <a href={`mailto:${m.email}`} className="hover:text-accent">{m.email}</a>
                  {m.phone && <> · <a href={`tel:${m.phone}`} dir="ltr" className="hover:text-accent">{m.phone}</a> · <a href={`https://wa.me/966${m.phone.slice(1)}`} target="_blank" rel="noopener noreferrer" className="hover:text-accent">واتساب</a></>}
                </p>
                <p className="mt-4 whitespace-pre-line leading-relaxed text-foreground">{m.message}</p>
                <div className="mt-5 flex flex-wrap items-center gap-5">
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent("رد: " + m.subject)}`} className="btn-navy !py-2">الرد بالبريد</a>
                  <form action={toggleMessageRead}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="is_read" value={String(!m.is_read)} />
                    <BackField path={backPath} />
                    <button className="text-sm text-muted hover:text-accent hover:underline">{m.is_read ? "تعليم كغير مقروءة" : "تعليم كمقروءة"}</button>
                  </form>
                  <form action={deleteMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <BackField path={backPath} />
                    <ConfirmButton label="حذف" message="سيتم حذف هذه الرسالة نهائيًا." />
                  </form>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
      <Pagination basePath="/admin/messages" params={params} page={page} total={count ?? 0} />
    </>
  );
}
