/**
 * Dashboard charts. One hue (gold) encodes magnitude; identity is always carried by
 * text labels, never by color. Each chart has a hover tooltip and a table view.
 */
import { Icon } from "@/components/Icon";

type Datum = { label: string; value: number; icon?: string };

function TableView({ data, caption }: { data: Datum[]; caption: string }) {
  return (
    <details className="mt-4 text-xs text-muted">
      <summary className="cursor-pointer select-none hover:text-accent">عرض كجدول</summary>
      <table className="mt-2 w-full">
        <caption className="sr-only">{caption}</caption>
        <tbody className="divide-y divide-line">
          {data.map((d) => <tr key={d.label}><td className="py-1.5">{d.label}</td><td className="py-1.5 text-end font-semibold text-foreground" dir="ltr">{d.value}</td></tr>)}
        </tbody>
      </table>
    </details>
  );
}

export function ColumnChart({ title, data, unit }: { title: string; data: Datum[]; unit: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0);
  const ticks = [max, Math.round(max / 2), 0];
  return (
    <figure className="border border-line bg-surface p-6">
      <figcaption className="flex items-baseline justify-between">
        <span className="font-sans font-bold">{title}</span>
        <span className="text-sm text-muted"><span className="font-display text-2xl text-foreground" dir="ltr">{total}</span> {unit}</span>
      </figcaption>
      <div className="mt-6 flex gap-3">
        <div className="flex h-44 flex-col justify-between text-[10px] text-subtle" dir="ltr" aria-hidden>{ticks.map((v, i) => <span key={i}>{v}</span>)}</div>
        <div className="relative flex h-44 flex-1 items-end gap-2 border-b border-line">
          <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line" />
          <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
          {data.map((d, i) => (
            <div key={d.label} className="group relative flex h-full flex-1 items-end justify-center" tabIndex={0} aria-label={`${d.label}: ${d.value} ${unit}`}>
              <div className="w-full max-w-10 origin-bottom rounded-t-[4px] bg-gold-500 transition-colors duration-300 animate-in slide-in-from-bottom-4 fade-in group-hover:bg-gold-600 group-focus:bg-gold-600 dark:bg-gold-300 dark:group-hover:bg-gold-200"
                style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 4 : 0, animationDelay: `${i * 60}ms`, animationDuration: "700ms" }} />
              <span className="pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap bg-ink px-2.5 py-1.5 text-xs text-white opacity-0 shadow-luxe transition group-hover:opacity-100 group-focus:opacity-100">
                {d.label}: <b dir="ltr">{d.value}</b>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="ms-6 mt-2 flex gap-2 ps-3 text-[11px] text-subtle">
        {data.map((d) => <span key={d.label} className="flex-1 truncate text-center">{d.label}</span>)}
      </div>
      <TableView data={data} caption={title} />
    </figure>
  );
}

export function BarList({ title, data, unit }: { title: string; data: Datum[]; unit: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const sorted = [...data].sort((a, b) => b.value - a.value);
  return (
    <figure className="border border-line bg-surface p-6">
      <figcaption className="font-sans font-bold">{title}</figcaption>
      <ul className="mt-5 space-y-3.5">
        {sorted.map((d, i) => (
          <li key={d.label} className="group" title={`${d.label}: ${d.value} ${unit}`}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2">{d.icon && <Icon name={d.icon} className="h-4 w-4 text-accent" />}{d.label}</span>
              <span className="font-semibold" dir="ltr">{d.value}</span>
            </div>
            <div className="h-2 bg-line/50">
              <div className="h-full rounded-e-[4px] bg-gold-500 transition-colors animate-in slide-in-from-left-4 fade-in group-hover:bg-gold-600 dark:bg-gold-300 rtl:slide-in-from-right-4"
                style={{ width: `${(d.value / max) * 100}%`, minWidth: d.value ? 4 : 0, animationDelay: `${i * 60}ms`, animationDuration: "700ms" }} />
            </div>
          </li>
        ))}
      </ul>
      <TableView data={sorted} caption={title} />
    </figure>
  );
}
