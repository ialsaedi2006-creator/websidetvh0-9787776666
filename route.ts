import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";
import type { Appointment } from "@/lib/types";

export const dynamic = "force-dynamic";

const statusAr: Record<string, string> = { pending: "بانتظار التأكيد", confirmed: "مؤكد", completed: "مكتمل", cancelled: "ملغى" };
const meetingAr: Record<string, string> = { office: "حضوري", online: "مرئي", phone: "هاتفي" };

/** Excel-friendly CSV of appointments (UTF-8 with BOM). Admins only — checked here as well as in middleware. */
export async function GET(req: NextRequest) {
  if (!isSupabaseConfigured) return new NextResponse("Not configured", { status: 503 });
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!user || isAdmin !== true) return new NextResponse("Forbidden", { status: 403 });

  const sp = req.nextUrl.searchParams;
  let q = supabase.from("appointments").select("*").order("preferred_date", { ascending: false }).limit(5000);
  const status = sp.get("status");
  if (status && statusAr[status]) q = q.eq("status", status);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date());
  if (sp.get("when") === "upcoming") q = q.gte("preferred_date", today);
  if (sp.get("when") === "past") q = q.lt("preferred_date", today);

  const [{ data, error }, { data: services }, { data: attorneys }] = await Promise.all([
    q, supabase.from("services").select("id,title_ar"), supabase.from("attorneys").select("id,name_ar"),
  ]);
  if (error) return new NextResponse("Export failed", { status: 500 });

  // Prefix values that spreadsheets could treat as formulas.
  const cell = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = ["رقم الطلب", "تاريخ الإرسال", "الاسم", "الجوال", "البريد", "الخدمة", "المحامي", "التاريخ", "الوقت", "طريقة الاستشارة", "الحالة", "التفاصيل", "ملاحظات داخلية"];
  const lines = ((data ?? []) as Appointment[]).map((a) => [
    a.id.slice(0, 8).toUpperCase(), a.created_at.slice(0, 16).replace("T", " "), a.full_name, a.phone, a.email,
    services?.find((s) => s.id === a.service_id)?.title_ar ?? "", attorneys?.find((x) => x.id === a.attorney_id)?.name_ar ?? "",
    a.preferred_date, a.preferred_time.slice(0, 5), meetingAr[a.meeting_type], statusAr[a.status], a.details, a.admin_notes ?? "",
  ].map(cell).join(","));
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="appointments-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
