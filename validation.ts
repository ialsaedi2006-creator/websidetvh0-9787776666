import { z } from "zod";
import { BOOKING_WINDOW_DAYS, TIME_SLOTS, WORK_DAYS } from "./site";

/** Normalise Arabic-Indic digits and strip spaces/dashes from phone input. */
export function normalizePhone(raw: string) {
  const western = raw.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  let p = western.replace(/[\s\-()]/g, "");
  if (p.startsWith("00966")) p = "0" + p.slice(5);
  else if (p.startsWith("+966")) p = "0" + p.slice(4);
  else if (p.startsWith("966")) p = "0" + p.slice(3);
  else if (p.startsWith("5") && p.length === 9) p = "0" + p;
  return p;
}

/** Today's date in Riyadh as YYYY-MM-DD. */
export function riyadhToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function isBookableDate(value: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) return false;
  const today = new Date(`${riyadhToday(now)}T00:00:00Z`);
  const diff = (d.getTime() - today.getTime()) / 86_400_000;
  return diff >= 1 && diff <= BOOKING_WINDOW_DAYS && WORK_DAYS.includes(d.getUTCDay());
}

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const uuid = z.string().uuid();

/** Error messages are dictionary keys (see i18n errors) so the client can localise them. */
export const appointmentSchema = z.object({
  full_name: text(2, 100).describe("name"),
  phone: z.string().transform(normalizePhone).pipe(z.string().regex(/^05\d{8}$/)),
  email: z.string().trim().toLowerCase().email().max(150),
  service_id: uuid,
  attorney_id: z.union([uuid, z.literal("")]).transform((v) => v || null),
  preferred_date: z.string().refine((v) => isBookableDate(v)),
  preferred_time: z.enum(TIME_SLOTS),
  meeting_type: z.enum(["office", "online", "phone"]),
  details: text(10, 2000),
  consent: z.literal("on"),
  locale: z.enum(["ar", "en"]).default("ar"),
});

export const contactSchema = z.object({
  full_name: text(2, 100),
  email: z.string().trim().toLowerCase().email().max(150),
  phone: z.union([z.string().transform(normalizePhone).pipe(z.string().regex(/^05\d{8}$/)), z.literal("")]).transform((v) => v || null),
  subject: text(2, 150),
  message: text(10, 3000),
});

/** Map schema field → dictionary error key. */
export const fieldErrorKey: Record<string, string> = {
  full_name: "name", phone: "phone", email: "email", service_id: "service", preferred_date: "date",
  preferred_time: "time", details: "details", consent: "consent", subject: "subject", message: "message",
  attorney_id: "generic", meeting_type: "generic",
};

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]);
    if (!out[field]) out[field] = fieldErrorKey[field] ?? "generic";
  }
  return out;
}

// ---------- Client-side schemas (React Hook Form + zodResolver) ----------
// Messages are dictionary keys under `errors`. The server re-validates with the schemas above.
const phoneOk = (v: string) => /^05\d{8}$/.test(normalizePhone(v));

export const bookingFormSchema = z.object({
  service_id: z.string().uuid("service"),
  attorney_id: z.string(),
  meeting_type: z.enum(["office", "online", "phone"]),
  preferred_date: z.string().refine((v) => isBookableDate(v), "date"),
  preferred_time: z.string().refine((v) => (TIME_SLOTS as readonly string[]).includes(v), "time"),
  full_name: z.string().trim().min(2, "name").max(100, "name"),
  phone: z.string().refine(phoneOk, "phone"),
  email: z.string().trim().email("email").max(150, "email"),
  details: z.string().trim().min(10, "details").max(2000, "details"),
  consent: z.boolean().refine((v) => v, "consent"),
  website: z.string().optional(),
});
export type BookingFormValues = z.infer<typeof bookingFormSchema>;

export const contactFormSchema = z.object({
  full_name: z.string().trim().min(2, "name").max(100, "name"),
  email: z.string().trim().email("email").max(150, "email"),
  phone: z.string().refine((v) => !v.trim() || phoneOk(v), "phone"),
  subject: z.string().trim().min(2, "subject").max(150, "subject"),
  message: z.string().trim().min(10, "message").max(3000, "message"),
  website: z.string().optional(),
});
export type ContactFormValues = z.infer<typeof contactFormSchema>;

/** Next N bookable dates (Riyadh), for quick date selection. */
export function upcomingWorkdays(n: number, now = new Date()) {
  const out: string[] = [];
  const base = new Date(`${riyadhToday(now)}T00:00:00Z`);
  for (let i = 1; out.length < n && i <= BOOKING_WINDOW_DAYS; i++) {
    const d = new Date(base.getTime() + i * 86_400_000);
    if (WORK_DAYS.includes(d.getUTCDay())) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}
