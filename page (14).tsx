import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { BackField, PAGE_SIZE, PageTitle, Pagination, fmt, pageFrom, safeSearch } from "@/components/admin/shared";
import { columnLabel, entities } from "@/lib/admin-entities";
import { requireAdmin, togglePublished } from "../../actions";

type SP = { q?: string; page?: string; status?: string };

export default async function EntityList({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<SP> }) {
  const { entity } = await params;
  const def = entities[entity];
  if (!def) notFound();
  const sp = await searchParams;
  const q = safeSearch(sp.q);
  const page = pageFrom(sp.page);
  const status = sp.status === "published" || sp.status === "draft" ? sp.status : undefined;
  const { supabase } = await requireAdmin();

  let query = supabase.from(def.table).select("*", { count: "exact" })
    .order(def.order.column, { ascending: def.order.ascending })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (q) query = query.or(def.searchColumns.map((c) => `${c}.ilike.*${q}*`).join(","));
  if (status) query = query.eq("is_published", status === "published");
  const { data, error, count } = await query;
  const rows = (data ?? []) as Record<string, unknown>[];

  const listParams = { q: q || undefined, status };
  const qs = new URLSearchParams(Object.entries({ ...listParams, page: page > 1 ? String(page) : undefined }).filter(([, v]) => v) as [string, string][]);
  const backPath = `/admin/${entity}${qs.size ? `?${qs}` : ""}`;
  const chip = (active: boolean) => `px-4 py-2 transition ${active ? "bg-ink text-gold-300 dark:bg-gold-400 dark:text-navy-950" : "border border-line bg-surface hover:border-gold-400"}`;
  const statusLink = (s?: string) => `/admin/${entity}?${new URLSearchParams(Object.entries({ q: q || undefined, status: s }).filter(([, v]) => v) as [string, string][])}`;

  const cell = (v: unknown, col: string) => {
    if (col === "is_published") return null;
    if (col.endsWith("_at") && typeof v === "string") return fmt(v, false);
    const s = String(v ?? "—");
    return s.length > 70 ? `${s.slice(0, 70)}…` : s;
  };

  return (
    <>
      <PageTitle title={def.title}>
        <div className="flex flex-wrap items-center gap-2">
          <form className="flex gap-2" role="search">
            {status && <input type="hidden" name="status" value={status} />}
            <input name="q" defaultValue={q} placeholder={`بحث في ${def.title}`} aria-label="بحث" className="field !py-2 text-sm" />
            <button className="btn-navy !px-4 !py-2"><Icon name="search" className="h-4 w-4" /><span className="sr-only">بحث</span></button>
          </form>
          <Link href={`/admin/${entity}/new`} className="btn-gold !py-2.5">+ إضافة {def.singular}</Link>
        </div>
      </PageTitle>
      {entity === "testimonials" && (
        <p className="mb-6 border-s-4 border-gold-500 bg-gold-50 p-4 text-sm text-navy-800 dark:bg-gold-400/10 dark:text-gold-100">يظهر قسم آراء العملاء في الصفحة الرئيسية تلقائيًا عند نشر رأي واحد على الأقل. انشر فقط آراء حقيقية وبموافقة مكتوبة من أصحابها.</p>
      )}
      <div className="mb-6 flex gap-2 text-sm">
        <Link href={statusLink()} className={chip(!status)}>الكل</Link>
        <Link href={statusLink("published")} className={chip(status === "published")}>منشور</Link>
        <Link href={statusLink("draft")} className={chip(status === "draft")}>مخفي / مسودة</Link>
      </div>
      {error && <p className="mb-4 bg-red-50 p-3 text-sm text-red-700">تعذّر تحميل البيانات.</p>}
      <div className="overflow-x-auto border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="bg-ink text-gold-200">
            <tr>
              {def.thumb && <th className="w-16 p-4"><span className="sr-only">صورة</span></th>}
              {def.listColumns.map((c) => <th key={c} className="p-4 text-start font-medium">{c === "is_published" ? "الحالة" : columnLabel(def, c)}</th>)}
              <th className="p-4"><span className="sr-only">إجراءات</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && <tr><td colSpan={def.listColumns.length + 2} className="p-10 text-center text-subtle">{q || status ? "لا توجد نتائج مطابقة." : "لا توجد عناصر بعد."}</td></tr>}
            {rows.map((r) => {
              const published = Boolean(r.is_published);
              const thumb = def.thumb ? (r[def.thumb] as string | null) : null;
              return (
                <tr key={String(r.id)} className="hover:bg-background">
                  {def.thumb && (
                    <td className="p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {thumb ? <img src={thumb} alt="" className="h-12 w-12 object-cover" loading="lazy" /> : <span className="flex h-12 w-12 items-center justify-center bg-line/50 text-subtle"><Icon name="file" className="h-4 w-4" /></span>}
                    </td>
                  )}
                  {def.listColumns.map((c) => (
                    <td key={c} className="p-4">
                      {c === "is_published" ? (
                        <form action={togglePublished} className="inline">
                          <input type="hidden" name="$entity" value={entity} />
                          <input type="hidden" name="$id" value={String(r.id)} />
                          <input type="hidden" name="next" value={String(!published)} />
                          <BackField path={backPath} />
                          <button title={published ? "اضغط للإخفاء من الموقع" : "اضغط للنشر على الموقع"}
                            className={`px-2.5 py-1 text-xs transition hover:ring-2 hover:ring-gold-400/40 ${published ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-line text-muted"}`}>
                            {published ? "منشور" : "مخفي"}
                          </button>
                        </form>
                      ) : cell(r[c], c)}
                    </td>
                  ))}
                  <td className="whitespace-nowrap p-4 text-end">
                    {published && <a href={def.publicPath(r)} target="_blank" rel="noopener noreferrer" className="me-4 text-muted hover:text-accent">عرض</a>}
                    <Link href={`/admin/${entity}/${r.id}`} className="font-semibold text-accent hover:underline">تعديل</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination basePath={`/admin/${entity}`} params={listParams} page={page} total={count ?? 0} />
    </>
  );
}
