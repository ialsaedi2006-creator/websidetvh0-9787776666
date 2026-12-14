"use client";
import { useActionState } from "react";
import { saveSettings, type SaveState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

const groups: { title: string; fields: { name: string; label: string; ltr?: boolean; type?: string; hint?: string; wide?: boolean }[] }[] = [
  { title: "التواصل", fields: [
    { name: "phone", label: "رقم الهاتف (كما يظهر)", ltr: true, type: "tel" },
    { name: "whatsapp", label: "رقم واتساب", ltr: true, hint: "بالصيغة الدولية وبدون + أو مسافات، مثل 966500000000" },
    { name: "email", label: "البريد الإلكتروني", ltr: true, type: "email" },
  ] },
  { title: "العنوان وساعات العمل", fields: [
    { name: "address_ar", label: "العنوان (عربي)", wide: true },
    { name: "address_en", label: "العنوان (إنجليزي)", ltr: true, wide: true },
    { name: "hours_ar", label: "ساعات العمل (عربي)" },
    { name: "hours_en", label: "ساعات العمل (إنجليزي)", ltr: true },
    { name: "map_query", label: "موقع الخريطة", ltr: true, wide: true, hint: "اسم المكان أو العنوان كما تبحث عنه في خرائط Google" },
  ] },
  { title: "حسابات التواصل الاجتماعي", fields: [
    { name: "x_url", label: "رابط X", ltr: true, type: "url" },
    { name: "linkedin_url", label: "رابط LinkedIn", ltr: true, type: "url" },
  ] },
];

export function SettingsForm({ row }: { row: Record<string, string> }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveSettings, {});
  const v = state.values ?? row;
  return (
    <form action={action} key={state.n ?? 0} className="space-y-8">
      {state.error && <p role="alert" className="border-s-4 border-red-500 bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}
      {groups.map((g) => (
        <fieldset key={g.title} className="border border-line bg-surface p-6 md:p-8">
          <legend className="px-2 font-sans text-sm font-bold text-accent">{g.title}</legend>
          <div className="grid gap-6 md:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.name} className={f.wide ? "md:col-span-2" : ""}>
                <label htmlFor={f.name} className="label">{f.label}</label>
                <input id={f.name} name={f.name} type={f.type ?? "text"} dir={f.ltr ? "ltr" : undefined} defaultValue={v[f.name] ?? ""}
                  aria-invalid={state.fields?.[f.name] ? true : undefined} className={`field ${f.ltr ? "text-start" : ""}`} />
                {f.hint && <p className="mt-1 text-xs text-subtle">{f.hint}</p>}
                {state.fields?.[f.name] && <p role="alert" className="mt-1 text-sm text-red-600">{state.fields[f.name]}</p>}
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      <Button type="submit" disabled={pending}>{pending ? "جارٍ الحفظ…" : "حفظ بيانات المكتب"}</Button>
    </form>
  );
}
