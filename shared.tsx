import type { AppointmentStatus } from "@/lib/types";

export const statusLabel: Record<AppointmentStatus, string> = { pending: "بانتظار التأكيد", confirmed: "مؤكد", completed: "مكتمل", cancelled: "ملغى" };
export const statusClass: Record<AppointmentStatus, string> = {
  pending: "bg-gold-100 text-gold-800 dark:bg-gold-400/15 dark:text-gold-200",
  confirmed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  completed: "bg-navy-100 text-navy-800 dark:bg-white/10 dark:text-navy-100",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};
export const meetingLabel = { office: "حضوري", online: "مرئي", phone: "هاتفي" } as const;

export function fmt(dt: string, withTime = true) {
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    timeZone: "Asia/Riyadh", dateStyle: "medium", ...(withTime ? { timeStyle: "short" } : {}),
  }).format(new Date(dt));
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-bold">{title}</h1>
      {children}
    </div>
  );
}

export function ConfirmButton({ label, message, className = "" }: { label: string; message: string; className?: string }) {
  // Two-step confirm without browser dialogs: a <details> reveals the real submit button.
  return (
    <details className={`relative ${className}`}>
      <summary className="cursor-pointer list-none text-sm text-red-600 hover:underline">{label}</summary>
      <div className="absolute end-0 z-10 mt-2 w-56 border border-red-300 bg-elevated p-3 text-sm shadow-luxe">
        <p className="text-muted">{message}</p>
        <button type="submit" className="mt-3 w-full bg-red-600 px-3 py-2 text-white hover:bg-red-700">تأكيد الحذف</button>
      </div>
    </details>
  );
}

export const PAGE_SIZE = 20;

/** Page links that keep the current filters. */
export function Pagination({ basePath, params, page, total }: { basePath: string; params: Record<string, string | undefined>; page: number; total: number }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (pages <= 1) return <p className="mt-6 text-sm text-muted">{total} عنصر</p>;
  const href = (p: number) => {
    const q = new URLSearchParams(Object.entries({ ...params, page: p > 1 ? String(p) : undefined }).filter(([, v]) => v) as [string, string][]);
    return `${basePath}${q.size ? `?${q}` : ""}`;
  };
  return (
    <nav className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm" aria-label="الصفحات">
      <p className="text-muted">صفحة {page} من {pages} · {total} عنصر</p>
      <div className="flex gap-2">
        {page > 1 ? <a href={href(page - 1)} className="border border-line bg-surface px-4 py-2 hover:border-gold-400">السابق</a> : <span className="border border-line px-4 py-2 opacity-40">السابق</span>}
        {page < pages ? <a href={href(page + 1)} className="border border-line bg-surface px-4 py-2 hover:border-gold-400">التالي</a> : <span className="border border-line px-4 py-2 opacity-40">التالي</span>}
      </div>
    </nav>
  );
}

export function pageFrom(v?: string) {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

/** Strip characters that would break a PostgREST `or=` filter. */
export const safeSearch = (q?: string) => (q ?? "").replace(/[%,()*\\:"']/g, " ").trim().slice(0, 60);

/** Hidden field telling server actions where to send the admin back to (with current filters). */
export function BackField({ path }: { path: string }) {
  return <input type="hidden" name="$back" value={path} />;
}
