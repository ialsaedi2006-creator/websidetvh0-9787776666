"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useForm, type FieldErrors, type FieldPath } from "react-hook-form";
import { bookAppointment, getBookedSlots, sendContactMessage, type FormState } from "@/app/actions";
import type { Dictionary } from "@/lib/i18n";
import { BOOKING_WINDOW_DAYS, TIME_SLOTS, type Locale } from "@/lib/site";
import { cn } from "@/lib/utils";
import { bookingFormSchema, contactFormSchema, upcomingWorkdays, type BookingFormValues, type ContactFormValues } from "@/lib/validation";
import { Icon } from "./Icon";
import { Input, Label, NativeSelect, Textarea } from "./ui/input";

export type FormText = Pick<Dictionary, "booking" | "contact" | "errors" | "common" | "footer">;
type Opt = { id: string; label: string };
type ErrKey = keyof Dictionary["errors"];

const msg = (t: FormText, key?: string) => (key ? (t.errors[key as ErrKey] as string) ?? t.errors.generic : undefined);

function Field({ id, label, error, t, optional, hint, children }: { id: string; label: string; error?: string; t: FormText; optional?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label htmlFor={id}>
        {label} {optional ? <span className="text-xs text-subtle">({t.common.optional})</span> : <span className="text-accent" aria-hidden>*</span>}
      </Label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-subtle">{hint}</p>}
      <AnimatePresence>
        {error && (
          <motion.p id={`${id}-error`} role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const invalid = (err?: unknown, id?: string) => (err ? { "aria-invalid": true as const, "aria-describedby": `${id}-error` } : {});

function Honeypot({ register }: { register: ReturnType<typeof useForm>["register"] }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Website<input tabIndex={-1} autoComplete="off" {...register("website")} /></label>
    </div>
  );
}

function Banner({ error, t }: { error?: string; t: FormText }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.div role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
          className="flex gap-3 overflow-hidden border-s-4 border-red-500 bg-red-50 p-4 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-300">
          <Icon name="shield" className="h-5 w-5 shrink-0" />{msg(t, error)}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Success({ title, reference, refLabel }: { title: string; reference?: string; refLabel?: string }) {
  return (
    <motion.div role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}
      className="flex flex-col items-center gap-5 border border-gold-400/40 bg-gold-50 p-12 text-center dark:bg-gold-400/5">
      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.15 }}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-ink text-gold-300">
        <Icon name="check" className="h-10 w-10" strokeWidth={2} />
      </motion.span>
      <p className="max-w-md text-lg leading-relaxed">{title}</p>
      {reference && reference !== "—" && <p className="text-sm text-muted">{refLabel}: <span className="font-mono font-bold text-foreground" dir="ltr">{reference}</span></p>}
    </motion.div>
  );
}

function toFormData(values: Record<string, unknown>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) {
    if (typeof v === "boolean") { if (v) fd.set(k, "on"); }
    else if (v != null) fd.set(k, String(v));
  }
  return fd;
}

// ───────────────────────── Booking (3 steps) ─────────────────────────

const STEP_FIELDS: FieldPath<BookingFormValues>[][] = [
  ["service_id", "attorney_id", "meeting_type"],
  ["preferred_date", "preferred_time"],
  ["full_name", "phone", "email", "details", "consent"],
];

export function BookingForm({ t, locale, services, attorneys, defaultService = "", defaultAttorney = "" }: {
  t: FormText; locale: Locale; services: Opt[]; attorneys: Opt[]; defaultService?: string; defaultAttorney?: string;
}) {
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    mode: "onTouched",
    defaultValues: {
      service_id: defaultService, attorney_id: defaultAttorney, meeting_type: "office", preferred_date: "", preferred_time: "",
      full_name: "", phone: "", email: "", details: "", consent: false, website: "",
    },
  });
  const { register, handleSubmit, watch, setValue, setError, trigger, formState: { errors } } = form;
  const [step, setStep] = useState(0);
  const [dirn, setDirn] = useState(1);
  const [result, setResult] = useState<FormState | null>(null);
  const [pending, startSubmit] = useTransition();
  const [booked, setBooked] = useState<string[]>([]);
  const [loadingSlots, startSlots] = useTransition();
  const [attorney, date, time, serviceId, meeting] = watch(["attorney_id", "preferred_date", "preferred_time", "service_id", "meeting_type"]);
  const days = useMemo(() => upcomingWorkdays(10), []);
  const dateFmt = useMemo(() => new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }), [locale]);
  const longDate = useMemo(() => new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }), [locale]);

  const refreshSlots = (a: string, d: string) => {
    if (!a || !d) return setBooked([]);
    startSlots(async () => setBooked(await getBookedSlots(a, d)));
  };
  useEffect(() => {
    refreshSlots(attorney, date);
    setValue("preferred_time", "");
  }, [attorney, date]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = async (to: number) => {
    if (to > step && !(await trigger(STEP_FIELDS[step]))) return;
    setDirn(to > step ? 1 : -1);
    setStep(to);
  };

  const onSubmit = handleSubmit((values) => {
    setResult(null);
    startSubmit(async () => {
      const res = await bookAppointment({ ok: false }, toFormData({ ...values, locale }));
      setResult(res);
      if (res.ok) return;
      for (const [field, key] of Object.entries(res.fields ?? {})) {
        setError(field as FieldPath<BookingFormValues>, { message: res.error === "slotTaken" && field === "preferred_time" ? "slotTaken" : key });
      }
      const firstBad = STEP_FIELDS.findIndex((fs) => fs.some((f) => res.fields?.[f]));
      if (firstBad >= 0 && firstBad !== step) { setDirn(-1); setStep(firstBad); }
      if (res.error === "slotTaken") refreshSlots(attorney, date);
    });
  }, (errs: FieldErrors<BookingFormValues>) => {
    const firstBad = STEP_FIELDS.findIndex((fs) => fs.some((f) => errs[f]));
    if (firstBad >= 0 && firstBad < step) setStep(firstBad);
  });

  if (result?.ok) return <Success title={t.booking.success} reference={result.reference} refLabel={t.booking.reference} />;

  const e = (k: FieldPath<BookingFormValues>) => msg(t, errors[k]?.message as string | undefined);
  const serviceLabel = services.find((s) => s.id === serviceId)?.label;
  const attorneyLabel = attorneys.find((a) => a.id === attorney)?.label ?? t.booking.anyAttorney;

  return (
    <form onSubmit={onSubmit} noValidate className="relative">
      <Honeypot register={register as never} />

      {/* Stepper */}
      <ol className="mb-10 grid grid-cols-3 gap-2" aria-label={t.booking.title}>
        {t.booking.steps.map((label, i) => (
          <li key={label}>
            <button type="button" onClick={() => i < step && go(i)} disabled={i > step} aria-current={i === step ? "step" : undefined}
              className="group w-full text-start disabled:cursor-default">
              <span className="relative block h-[3px] overflow-hidden bg-line">
                <motion.span className="absolute inset-y-0 start-0 bg-gold-400" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.6 }} />
              </span>
              <span className={cn("mt-3 flex items-center gap-2 text-xs font-semibold md:text-sm", i <= step ? "text-foreground" : "text-subtle")}>
                <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center text-[11px]", i < step ? "bg-gold-400 text-navy-950" : i === step ? "border border-gold-400 text-accent" : "border border-line")} dir="ltr">
                  {i < step ? <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.5} /> : i + 1}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <Banner error={result?.error && !result.ok ? result.error : undefined} t={t} />

      <div className="relative mt-6 overflow-hidden">
        <AnimatePresence mode="wait" custom={dirn} initial={false}>
          <motion.div key={step} custom={dirn}
            initial={{ opacity: 0, x: (locale === "ar" ? -1 : 1) * dirn * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: (locale === "ar" ? 1 : -1) * dirn * 40 }}
            transition={{ duration: 0.4 }} className="space-y-7">

            {step === 0 && (
              <>
                <Field id="service_id" label={t.booking.service} error={e("service_id")} t={t}>
                  <NativeSelect id="service_id" {...register("service_id")} {...invalid(errors.service_id, "service_id")}>
                    <option value="">{t.booking.selectService}</option>
                    {services.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </NativeSelect>
                </Field>
                <Field id="attorney_id" label={t.booking.attorney} t={t} optional>
                  <NativeSelect id="attorney_id" {...register("attorney_id")}>
                    <option value="">{t.booking.anyAttorney}</option>
                    {attorneys.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                  </NativeSelect>
                </Field>
                <fieldset>
                  <legend className="label">{t.booking.meetingType}</legend>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {([["office", "building"], ["online", "eye"], ["phone", "phone"]] as const).map(([m, icon]) => (
                      <label key={m} className={cn("flex cursor-pointer items-center gap-3 border p-4 text-sm transition duration-300",
                        meeting === m ? "border-gold-400 bg-gold-400/10 text-foreground" : "border-line text-muted hover:border-gold-400/60")}>
                        <input type="radio" value={m} {...register("meeting_type")} className="sr-only" />
                        <Icon name={icon} className="h-5 w-5 text-accent" />{t.booking.meeting[m]}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            {step === 1 && (
              <>
                <fieldset>
                  <legend className="label">{t.booking.date} <span className="text-accent" aria-hidden>*</span></legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {days.map((d) => (
                      <button key={d} type="button" onClick={() => setValue("preferred_date", d, { shouldValidate: true })} aria-pressed={date === d}
                        className={cn("border px-2 py-3 text-sm transition duration-300", date === d ? "border-ink bg-ink text-gold-300 dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950" : "border-line hover:border-gold-400")}>
                        {dateFmt.format(new Date(`${d}T00:00:00Z`))}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-sm text-muted">
                    <label htmlFor="preferred_date">{locale === "ar" ? "أو اختر تاريخًا آخر:" : "Or pick another date:"}</label>
                    <Input id="preferred_date" type="date" className="!w-auto !py-2" min={days[0]} max={upcomingWorkdays(BOOKING_WINDOW_DAYS).at(-1)}
                      {...register("preferred_date")} {...invalid(errors.preferred_date, "preferred_date")} />
                  </div>
                  <p className="mt-2 text-xs text-subtle">{t.booking.workDays}</p>
                  {e("preferred_date") && <p id="preferred_date-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">{e("preferred_date")}</p>}
                </fieldset>

                <fieldset>
                  <legend className="label">{t.booking.time} <span className="text-accent" aria-hidden>*</span></legend>
                  {!date || errors.preferred_date ? (
                    <p className="border border-dashed border-line p-6 text-center text-sm text-subtle">{t.booking.pickDateFirst}</p>
                  ) : (
                    <div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-4 transition-opacity", loadingSlots && "opacity-50")}>
                      {TIME_SLOTS.map((slot) => {
                        const taken = booked.includes(slot);
                        return (
                          <label key={slot} className={cn("relative cursor-pointer border px-3 py-3.5 text-center text-sm transition duration-300",
                            taken ? "cursor-not-allowed border-line bg-line/30 text-subtle line-through"
                              : time === slot ? "border-ink bg-ink text-gold-300 dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950" : "border-line hover:border-gold-400")}>
                            <input type="radio" value={slot} disabled={taken} {...register("preferred_time")} className="sr-only" />
                            <span dir="ltr">{slot}</span>
                            {taken && <span className="sr-only"> — {t.booking.booked}</span>}
                          </label>
                        );
                      })}
                    </div>
                  )}
                  {e("preferred_time") && <p role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">{e("preferred_time")}</p>}
                </fieldset>
              </>
            )}

            {step === 2 && (
              <>
                <div className="flex flex-wrap gap-x-6 gap-y-2 border border-line bg-background p-5 text-sm">
                  <span className="w-full text-xs font-semibold uppercase tracking-[0.2em] text-accent">{t.booking.summary}</span>
                  <span className="flex items-center gap-2"><Icon name="briefcase" className="h-4 w-4 text-accent" />{serviceLabel}</span>
                  <span className="flex items-center gap-2"><Icon name="user" className="h-4 w-4 text-accent" />{attorneyLabel}</span>
                  {date && <span className="flex items-center gap-2"><Icon name="calendar" className="h-4 w-4 text-accent" />{longDate.format(new Date(`${date}T00:00:00Z`))} · <span dir="ltr">{time}</span></span>}
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <Field id="full_name" label={t.booking.fullName} error={e("full_name")} t={t}>
                    <Input id="full_name" autoComplete="name" {...register("full_name")} {...invalid(errors.full_name, "full_name")} />
                  </Field>
                  <Field id="phone" label={t.booking.phone} error={e("phone")} t={t}>
                    <Input id="phone" type="tel" inputMode="tel" placeholder="05xxxxxxxx" autoComplete="tel" dir="ltr" className="text-start" {...register("phone")} {...invalid(errors.phone, "phone")} />
                  </Field>
                </div>
                <Field id="email" label={t.booking.email} error={e("email")} t={t}>
                  <Input id="email" type="email" autoComplete="email" dir="ltr" className="text-start" {...register("email")} {...invalid(errors.email, "email")} />
                </Field>
                <Field id="details" label={t.booking.details} error={e("details")} hint={t.booking.detailsHint} t={t}>
                  <Textarea id="details" rows={5} maxLength={2000} {...register("details")} {...invalid(errors.details, "details")} />
                </Field>
                <div>
                  <label className="flex items-start gap-3 text-sm text-foreground/80">
                    <input type="checkbox" {...register("consent")} className="mt-1 h-4 w-4 accent-gold-500" {...invalid(errors.consent, "consent")} />
                    <span>{t.booking.consent} <a href={`/${locale}/privacy`} target="_blank" className="text-accent underline">{t.footer.privacy}</a></span>
                  </label>
                  {e("consent") && <p id="consent-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">{e("consent")}</p>}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-8">
        {step > 0 ? (
          <button type="button" onClick={() => go(step - 1)} className="btn-ghost">
            <Icon name="arrow" className="h-4 w-4 rotate-180 rtl:rotate-0" />{t.booking.prev}
          </button>
        ) : <span />}
        {step < 2 ? (
          <button type="button" onClick={() => go(step + 1)} className="btn-navy">
            {t.booking.next}<Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
          </button>
        ) : (
          <button type="submit" disabled={pending} className="btn-gold">
            {pending ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-navy-950/30 border-t-navy-950" />{t.common.sending}</> : t.booking.submit}
          </button>
        )}
      </div>
    </form>
  );
}

// ───────────────────────── Contact ─────────────────────────

export function ContactForm({ t }: { t: FormText }) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    mode: "onTouched",
    defaultValues: { full_name: "", email: "", phone: "", subject: "", message: "", website: "" },
  });
  const [result, setResult] = useState<FormState | null>(null);
  const [pending, start] = useTransition();
  const e = (k: FieldPath<ContactFormValues>) => msg(t, errors[k]?.message as string | undefined);

  const onSubmit = handleSubmit((values) => {
    setResult(null);
    start(async () => {
      const res = await sendContactMessage({ ok: false }, toFormData(values));
      setResult(res);
      for (const [field, key] of Object.entries(res.fields ?? {})) setError(field as FieldPath<ContactFormValues>, { message: key });
    });
  });

  if (result?.ok) return <Success title={t.contact.success} />;
  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-6">
      <Honeypot register={register as never} />
      <Banner error={result && !result.ok ? result.error : undefined} t={t} />
      <div className="grid gap-6 md:grid-cols-2">
        <Field id="full_name" label={t.contact.fullName} error={e("full_name")} t={t}>
          <Input id="full_name" autoComplete="name" {...register("full_name")} {...invalid(errors.full_name, "full_name")} />
        </Field>
        <Field id="email" label={t.contact.email} error={e("email")} t={t}>
          <Input id="email" type="email" autoComplete="email" dir="ltr" className="text-start" {...register("email")} {...invalid(errors.email, "email")} />
        </Field>
        <Field id="phone" label={t.contact.phone} error={e("phone")} t={t} optional>
          <Input id="phone" type="tel" inputMode="tel" placeholder="05xxxxxxxx" dir="ltr" className="text-start" {...register("phone")} {...invalid(errors.phone, "phone")} />
        </Field>
        <Field id="subject" label={t.contact.subject} error={e("subject")} t={t}>
          <Input id="subject" {...register("subject")} {...invalid(errors.subject, "subject")} />
        </Field>
      </div>
      <Field id="message" label={t.contact.message} error={e("message")} t={t}>
        <Textarea id="message" rows={6} maxLength={3000} {...register("message")} {...invalid(errors.message, "message")} />
      </Field>
      <button type="submit" disabled={pending} className="btn-gold w-full md:w-auto">
        {pending ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-navy-950/30 border-t-navy-950" />{t.common.sending}</> : t.contact.submit}
      </button>
    </form>
  );
}
