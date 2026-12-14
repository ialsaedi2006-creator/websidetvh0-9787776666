"use server";

import { randomUUID } from "node:crypto";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { rateLimited } from "@/lib/rate-limit";
import { appointmentSchema, contactSchema, fieldErrors, isBookableDate } from "@/lib/validation";

export type FormState = {
  ok: boolean;
  /** dictionary key under `errors` */
  error?: string;
  fields?: Record<string, string>;
  reference?: string;
  values?: Record<string, string>;
};

function formValues(fd: FormData) {
  const out: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$") && k !== "website") out[k] = v;
  });
  return out;
}

export async function bookAppointment(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = formValues(fd);
  // Honeypot: real users never fill this hidden field.
  if (fd.get("website")) return { ok: true, reference: "—" };

  const parsed = appointmentSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "fix", fields: fieldErrors(parsed.error), values };
  if (!isSupabaseConfigured) return { ok: false, error: "unavailable", values };
  if (await rateLimited("booking")) return { ok: false, error: "rate", values };

  const { consent: _consent, ...row } = parsed.data;
  const id = randomUUID();
  // No `.select()` — anonymous users can insert but never read appointments back.
  const { error } = await createPublicClient().from("appointments").insert({ id, ...row });
  if (error) {
    if (error.code === "23505") return { ok: false, error: "slotTaken", fields: { preferred_time: "time" }, values };
    if (error.message.includes("rate_limited")) return { ok: false, error: "rate", values };
    if (error.message.includes("invalid_date")) return { ok: false, error: "fix", fields: { preferred_date: "date" }, values };
    console.error("[booking]", error.code, error.message);
    return { ok: false, error: "generic", values };
  }
  return { ok: true, reference: id.slice(0, 8).toUpperCase() };
}

export async function sendContactMessage(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = formValues(fd);
  if (fd.get("website")) return { ok: true };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "fix", fields: fieldErrors(parsed.error), values };
  if (!isSupabaseConfigured) return { ok: false, error: "unavailable", values };
  if (await rateLimited("contact")) return { ok: false, error: "rate", values };

  const { error } = await createPublicClient().from("contact_messages").insert(parsed.data);
  if (error) {
    if (error.message.includes("rate_limited")) return { ok: false, error: "rate", values };
    console.error("[contact]", error.code, error.message);
    return { ok: false, error: "generic", values };
  }
  return { ok: true };
}

/** Booked times for an attorney on a date — times only, never client data. */
export async function getBookedSlots(attorneyId: string, date: string): Promise<string[]> {
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/i.test(attorneyId) || !isBookableDate(date)) return [];
  const { data, error } = await createPublicClient().rpc("get_booked_slots", { p_attorney: attorneyId, p_date: date });
  if (error) return [];
  return (data as string[]) ?? [];
}
