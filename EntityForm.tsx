"use client";

import { useActionState, useEffect, useState } from "react";
import { deleteEntity, saveEntity, type SaveState } from "@/app/admin/actions";
import { ICONS, type FieldDef } from "@/lib/admin-entities";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "./shared";

function toLocalInput(iso: unknown) {
  if (typeof iso !== "string") return "";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(iso)) return iso; // already a local value echoed back after a failed save
  // Shown and saved in Riyadh time (UTC+3, no DST) so server and browser agree.
  return new Date(new Date(iso).getTime() + 3 * 3600_000).toISOString().slice(0, 16);
}

const slugify = (v: string) => v.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Slug input with a helper that builds it from the English name/title. */
function SlugField({ f, initial, invalid }: { f: FieldDef; initial: string; invalid: boolean }) {
  const [value, setValue] = useState(initial);
  const [hint, setHint] = useState("");
  const source = () => (document.getElementById("title_en") ?? document.getElementById("name_en")) as HTMLInputElement | null;
  useEffect(() => {
    // For new items, fill the slug automatically when the English title is typed.
    const el = source();
    if (!el || initial) return;
    const onBlur = () => setValue((cur) => cur || slugify(el.value));
    el.addEventListener("blur", onBlur);
    return () => el.removeEventListener("blur", onBlur);
  }, [initial]);
  return (
    <div className="flex gap-2">
      <input id={f.name} name={f.name} value={value} onChange={(e) => setValue(e.target.value.toLowerCase())} required maxLength={f.max} dir="ltr"
        pattern="[a-z0-9]+(-[a-z0-9]+)*" aria-invalid={invalid || undefined} className="field text-start" />
      <button type="button" className="btn-ghost !px-4 !py-2 text-xs" onClick={() => {
        const v = slugify(source()?.value ?? "");
        if (v) { setValue(v); setHint(""); } else setHint("اكتب الاسم أو العنوان الإنجليزي أولًا.");
      }}>توليد</button>
      {hint && <span role="status" className="self-center text-xs text-red-600">{hint}</span>}
    </div>
  );
}

function ImageField({ f, initial }: { f: FieldDef; initial: string }) {
  const [url, setUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function upload(file: File) {
    setErr("");
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return setErr("الصيغ المسموحة: PNG أو JPG أو WEBP.");
    if (file.size > 3 * 1024 * 1024) return setErr("الحد الأقصى لحجم الصورة 3 ميجابايت.");
    setBusy(true);
    const path = `${f.name}/${crypto.randomUUID()}.${file.type.split("/")[1].replace("jpeg", "jpg")}`;
    const supabase = createBrowserSupabase();
    const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
    setBusy(false);
    if (error) return setErr("تعذّر رفع الصورة: " + error.message);
    setUrl(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
  }
  return (
    <div className="flex flex-wrap items-center gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt="" className="h-24 w-24 border border-line object-cover" /> : <div className="flex h-24 w-24 items-center justify-center bg-line text-muted"><Icon name="file" /></div>}
      <div className="flex-1 space-y-2">
        <input type="url" name={f.name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" dir="ltr" className="field text-start" />
        <div className="flex items-center gap-3 text-sm">
          <label className="cursor-pointer text-accent hover:underline">{busy ? "جارٍ الرفع…" : "رفع صورة"}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={busy} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          {url && <button type="button" onClick={() => setUrl("")} className="text-red-600 hover:underline">إزالة</button>}
        </div>
        {err && <p className="text-sm text-red-600">{err}</p>}
      </div>
    </div>
  );
}

export function EntityForm({ entity, id, fields, row, categories }: {
  entity: string; id: string; fields: FieldDef[]; row: Record<string, unknown>; categories: { id: string; name_ar: string }[];
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveEntity, {});
  // After a failed save, show exactly what the admin typed (state.values) instead of the stored row.
  const echoed = state.values;
  const val = (n: string): unknown => {
    if (!echoed) return row[n];
    const f = fields.find((x) => x.name === n);
    if (f?.type === "checkbox") return echoed[n] === "on";
    return echoed[n] ?? "";
  };
  const tags = (n: string) => { const v = val(n); return Array.isArray(v) ? v.join("، ") : String(v ?? ""); };
  return (
    <div className="border border-line bg-surface p-6 md:p-10">
      <form action={action} key={state.n ?? 0} className="grid gap-6 md:grid-cols-2">
        <input type="hidden" name="$entity" value={entity} />
        <input type="hidden" name="$id" value={id} />
        {state.error && <p role="alert" className="border-s-4 border-red-500 bg-red-50 p-3 text-sm text-red-800 md:col-span-2">{state.error}</p>}
        {fields.map((f) => {
          const e = state.fields?.[f.name];
          const common = { id: f.name, name: f.name, dir: f.ltr ? "ltr" : undefined, "aria-invalid": e ? true : undefined, className: `field ${f.ltr ? "text-start" : ""}` } as const;
          const wide = ["textarea", "longtext", "image"].includes(f.type);
          let input: React.ReactNode;
          switch (f.type) {
            case "textarea": input = <textarea {...common} rows={4} maxLength={f.max} defaultValue={String(val(f.name) ?? "")} />; break;
            case "longtext": input = <textarea {...common} rows={16} maxLength={f.max} defaultValue={String(val(f.name) ?? "")} />; break;
            case "number": input = <input {...common} type="number" min={0} defaultValue={val(f.name) == null ? "" : String(val(f.name))} />; break;
            case "tags": input = <input {...common} defaultValue={tags(f.name)} />; break;
            case "datetime": input = <input {...common} type="datetime-local" required={f.required} defaultValue={toLocalInput(val(f.name))} />; break;
            case "image": input = <ImageField f={f} initial={String(val(f.name) ?? "")} />; break;
            case "category": input = (
              <select {...common} defaultValue={String(val(f.name) ?? "")}>
                <option value="">— بدون تصنيف —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}
              </select>
            ); break;
            case "icon": input = (
              <div className="flex flex-wrap gap-2">
                {ICONS.map((ic) => (
                  <label key={ic} className="flex h-12 w-12 cursor-pointer items-center justify-center border border-line has-[:checked]:border-navy-900 has-[:checked]:bg-navy-900 has-[:checked]:text-gold-300">
                    <input type="radio" name={f.name} value={ic} defaultChecked={(val(f.name) ?? "scale") === ic} className="sr-only" />
                    <Icon name={ic} />
                  </label>
                ))}
              </div>
            ); break;
            case "checkbox": input = (
              <label className="flex items-center gap-3 text-sm"><input type="checkbox" name={f.name} defaultChecked={Boolean(val(f.name))} className="h-5 w-5 accent-gold-500" />{f.label}</label>
            ); break;
            case "email": input = <input {...common} type="email" maxLength={f.max} defaultValue={String(val(f.name) ?? "")} />; break;
            case "url": input = <input {...common} type="url" placeholder="https://" maxLength={f.max} defaultValue={String(val(f.name) ?? "")} />; break;
            default: input = f.name === "slug" ? <SlugField f={f} initial={String(val(f.name) ?? "")} invalid={Boolean(e)} /> : <input {...common} required={f.required} maxLength={f.max} defaultValue={String(val(f.name) ?? "")} />;
          }
          return (
            <div key={f.name} className={wide ? "md:col-span-2" : ""}>
              {f.type !== "checkbox" && <label htmlFor={f.name} className="label">{f.label}{f.type === "datetime" && " (بتوقيت الرياض)"}{f.required && <span className="text-gold-600"> *</span>}</label>}
              {input}
              {f.hint && <p className="mt-1 text-xs text-subtle">{f.hint}</p>}
              {e && <p role="alert" className="mt-1 text-sm text-red-600">{e}</p>}
            </div>
          );
        })}
        <div className="flex items-center gap-4 md:col-span-2">
          <Button type="submit" disabled={pending}>{pending ? "جارٍ الحفظ…" : "حفظ"}</Button>
        </div>
      </form>
      {id && (
        <form action={deleteEntity} className="mt-8 border-t border-line pt-6">
          <input type="hidden" name="$entity" value={entity} />
          <input type="hidden" name="$id" value={id} />
          <ConfirmButton label="حذف هذا العنصر" message="لا يمكن التراجع عن الحذف." className="inline-block" />
        </form>
      )}
    </div>
  );
}
