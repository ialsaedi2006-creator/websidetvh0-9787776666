"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { entities } from "@/lib/admin-entities";
import { SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";
import { rateLimited } from "@/lib/rate-limit";

/** Every admin action re-checks the session and the admins table. RLS enforces the same rule in the database. */
export async function requireAdmin() {
  if (!isSupabaseConfigured) redirect("/admin/login");
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return { supabase, user, isAdmin: isAdmin === true };
}

async function adminOrThrow() {
  const ctx = await requireAdmin();
  if (!ctx.isAdmin) throw new Error("forbidden");
  return ctx.supabase;
}

function refreshSite() {
  revalidatePath("/", "layout");
}

// ---------- Auth ----------
export type LoginState = { error?: string; email?: string; n?: number };

export async function login(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get("email") ?? "").slice(0, 150);
  const n = (_prev.n ?? 0) + 1;
  if (!isSupabaseConfigured) return { error: "لم يتم ربط Supabase بعد. أضف متغيرات البيئة أولًا.", email, n };
  if (await rateLimited("login", 8, 15 * 60_000)) return { error: "محاولات كثيرة. يُرجى الانتظار 15 دقيقة.", email, n };
  const parsed = z.object({ email: z.string().trim().email(), password: z.string().min(6).max(200) }).safeParse({
    email: fd.get("email"), password: fd.get("password"),
  });
  if (!parsed.success) return { error: "يُرجى إدخال بريد إلكتروني وكلمة مرور صحيحين.", email, n };
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  // Same message for wrong email or password — don't reveal which accounts exist.
  if (error) return { error: "بيانات الدخول غير صحيحة.", email, n };
  redirect("/admin");
}

export async function logout() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------- Feedback (flash) ----------
/** Return to the page the form came from (admin paths only) with a flash message key. */
function backTo(fd: FormData, flash: string, fallback = "/admin"): never {
  const raw = String(fd.get("$back") ?? "");
  const base = raw.startsWith("/admin") && !raw.startsWith("//") ? raw : fallback;
  const url = new URL(base, "http://x");
  url.searchParams.delete("flash");
  url.searchParams.set("flash", flash);
  redirect(url.pathname + url.search);
}

// ---------- Appointments ----------
const statusSchema = z.enum(["pending", "confirmed", "completed", "cancelled"]);

export async function updateAppointment(fd: FormData) {
  const supabase = await adminOrThrow();
  const parsed = z.object({
    id: z.string().uuid(),
    status: statusSchema,
    admin_notes: z.string().max(2000).transform((v) => v.trim() || null),
    attorney_id: z.union([z.string().uuid(), z.literal("")]).transform((v) => v || null),
    preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    preferred_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  }).safeParse({
    id: fd.get("id"), status: fd.get("status"), admin_notes: fd.get("admin_notes") ?? "",
    attorney_id: fd.get("attorney_id") ?? "", preferred_date: fd.get("preferred_date"), preferred_time: fd.get("preferred_time"),
  });
  if (!parsed.success) backTo(fd, "invalid", "/admin/appointments");
  const { id, ...row } = parsed.data;
  const { error } = await supabase.from("appointments").update(row).eq("id", id);
  revalidatePath("/admin", "layout");
  if (error) backTo(fd, error.code === "23505" ? "slot_taken" : "save_failed", "/admin/appointments");
  backTo(fd, "appointment_saved", "/admin/appointments");
}

export async function deleteAppointment(fd: FormData) {
  const supabase = await adminOrThrow();
  const id = z.string().uuid().parse(fd.get("id"));
  const { error } = await supabase.from("appointments").delete().eq("id", id);
  revalidatePath("/admin", "layout");
  backTo(fd, error ? "delete_failed" : "deleted", "/admin/appointments");
}

// ---------- Messages ----------
export async function toggleMessageRead(fd: FormData) {
  const supabase = await adminOrThrow();
  const id = z.string().uuid().parse(fd.get("id"));
  const { error } = await supabase.from("contact_messages").update({ is_read: fd.get("is_read") === "true" }).eq("id", id);
  revalidatePath("/admin", "layout");
  backTo(fd, error ? "save_failed" : "message_updated", "/admin/messages");
}

export async function deleteMessage(fd: FormData) {
  const supabase = await adminOrThrow();
  const id = z.string().uuid().parse(fd.get("id"));
  const { error } = await supabase.from("contact_messages").delete().eq("id", id);
  revalidatePath("/admin", "layout");
  backTo(fd, error ? "delete_failed" : "deleted", "/admin/messages");
}

// ---------- Generic content CRUD ----------
export type SaveState = { error?: string; fields?: Record<string, string>; values?: Record<string, string>; n?: number };

export async function saveEntity(_prev: SaveState, fd: FormData): Promise<SaveState> {
  const key = String(fd.get("$entity"));
  const def = entities[key];
  if (!def) return { error: "نوع محتوى غير معروف." };
  const supabase = await adminOrThrow();
  const id = String(fd.get("$id") || "");
  // Echo what was typed so a failed save never wipes the admin's work.
  const values: Record<string, string> = {};
  fd.forEach((v, k) => { if (typeof v === "string" && !k.startsWith("$")) values[k] = v; });
  const n = (_prev.n ?? 0) + 1;

  const row: Record<string, unknown> = {};
  const fields: Record<string, string> = {};
  for (const f of def.fields) {
    const raw = fd.get(f.name);
    const str = typeof raw === "string" ? raw.trim() : "";
    if (f.required && !str && f.type !== "checkbox") { fields[f.name] = "هذا الحقل مطلوب."; continue; }
    if (f.max && str.length > f.max) { fields[f.name] = `الحد الأقصى ${f.max} حرف.`; continue; }
    switch (f.type) {
      case "checkbox": row[f.name] = raw === "on"; break;
      case "number":
        if (!str) { row[f.name] = f.name === "sort_order" ? 0 : null; break; }
        if (!/^\d+$/.test(str) || Number(str) > 1000) { fields[f.name] = "أدخل رقمًا صحيحًا."; break; }
        row[f.name] = Number(str); break;
      case "tags": row[f.name] = str.split(/[,،]/).map((s) => s.trim()).filter(Boolean).slice(0, 12); break;
      case "datetime": {
        const d = new Date(/[zZ]|[+-]\d\d:\d\d$/.test(str) ? str : `${str}:00+03:00`);
        if (Number.isNaN(d.getTime())) fields[f.name] = "تاريخ غير صالح.";
        else row[f.name] = d.toISOString();
        break;
      }
      case "image":
        // https links, or files uploaded to this project's own Supabase storage
        if (str && !/^https:\/\//.test(str) && !(SUPABASE_URL && str.startsWith(`${SUPABASE_URL}/storage/v1/object/public/`))) { fields[f.name] = "يجب أن يكون رابطًا آمنًا يبدأ بـ https."; break; }
        row[f.name] = str || null; break;
      case "category": row[f.name] = str || null; break;
      case "email":
        if (str && !z.string().email().safeParse(str).success) { fields[f.name] = "بريد إلكتروني غير صالح."; break; }
        row[f.name] = str || null; break;
      case "url":
        if (str && !/^https:\/\/[^\s]+$/.test(str)) { fields[f.name] = "يجب أن يبدأ الرابط بـ https://"; break; }
        row[f.name] = str || null; break;
      default:
        if (f.name === "slug" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(str)) { fields[f.name] = "استخدم أحرفًا إنجليزية صغيرة وأرقامًا وشرطات فقط."; break; }
        row[f.name] = str;
    }
  }
  if (Object.keys(fields).length) return { error: "يُرجى تصحيح الحقول المظللة.", fields, values, n };

  const query = id ? supabase.from(def.table).update(row).eq("id", id) : supabase.from(def.table).insert(row);
  const { error } = await query;
  if (error) {
    if (error.code === "23505") return { error: "المعرّف (slug) مستخدم من قبل.", fields: { slug: "اختر معرّفًا آخر." }, values, n };
    if (error.code === "23514") return { error: "إحدى القيم غير مقبولة (مثل البريد أو الرابط). راجع الحقول.", values, n };
    return { error: "تعذّر الحفظ. حاول مرة أخرى.", values, n };
  }
  refreshSite();
  redirect(`/admin/${key}?flash=${id ? "saved" : "created"}`);
}

/** Publish / hide straight from the list. */
export async function togglePublished(fd: FormData) {
  const key = String(fd.get("$entity"));
  const def = entities[key];
  if (!def) return;
  const supabase = await adminOrThrow();
  const id = z.string().uuid().parse(fd.get("$id"));
  const next = fd.get("next") === "true";
  const { error } = await supabase.from(def.table).update({ is_published: next }).eq("id", id);
  refreshSite();
  backTo(fd, error ? "save_failed" : next ? "published" : "unpublished", `/admin/${key}`);
}

export async function deleteEntity(fd: FormData) {
  const key = String(fd.get("$entity"));
  const def = entities[key];
  if (!def) return;
  const supabase = await adminOrThrow();
  const id = z.string().uuid().parse(fd.get("$id"));
  const { error } = await supabase.from(def.table).delete().eq("id", id);
  refreshSite();
  redirect(`/admin/${key}?flash=${error ? "delete_failed" : "deleted"}`);
}

// ---------- Office settings ----------
export async function saveSettings(_prev: SaveState, fd: FormData): Promise<SaveState> {
  const supabase = await adminOrThrow();
  const values: Record<string, string> = {};
  fd.forEach((v, k) => { if (typeof v === "string" && !k.startsWith("$")) values[k] = v.trim(); });
  const n = (_prev.n ?? 0) + 1;
  const https = z.string().max(300).refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "يجب أن يبدأ الرابط بـ https://");
  const schema = z.object({
    phone: z.string().min(6, "أدخل رقم الهاتف.").max(30),
    whatsapp: z.string().regex(/^\d{8,15}$/, "أرقام فقط بالصيغة الدولية، مثل 966500000000"),
    email: z.string().email("بريد إلكتروني غير صالح.").max(150),
    address_ar: z.string().min(5, "أدخل العنوان.").max(300), address_en: z.string().max(300),
    hours_ar: z.string().min(3, "أدخل ساعات العمل.").max(120), hours_en: z.string().max(120),
    map_query: z.string().min(3, "أدخل موقع الخريطة.").max(200),
    x_url: https, linkedin_url: https,
  });
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { error: "يُرجى تصحيح الحقول المظللة.", fields, values, n };
  }
  const { error } = await supabase.from("site_settings").upsert({ id: 1, ...parsed.data, updated_at: new Date().toISOString() });
  if (error) return { error: "تعذّر الحفظ. تأكد من تشغيل ملف الترحيل 003_site_settings.sql.", values, n };
  refreshSite();
  redirect("/admin/settings?flash=settings_saved");
}
