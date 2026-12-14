"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

const messages: Record<string, { text: string; ok: boolean }> = {
  saved: { text: "تم الحفظ، والتغييرات ظاهرة الآن على الموقع.", ok: true },
  created: { text: "تمت الإضافة، والعنصر ظاهر الآن على الموقع إن كان منشورًا.", ok: true },
  deleted: { text: "تم الحذف.", ok: true },
  published: { text: "تم النشر على الموقع.", ok: true },
  unpublished: { text: "تم إخفاء العنصر من الموقع.", ok: true },
  appointment_saved: { text: "تم تحديث الموعد.", ok: true },
  message_updated: { text: "تم تحديث حالة الرسالة.", ok: true },
  settings_saved: { text: "تم حفظ بيانات المكتب، وهي ظاهرة الآن في الموقع.", ok: true },
  slot_taken: { text: "تعذّر الحفظ: لدى هذا المحامي حجز نشط آخر في نفس التاريخ والوقت.", ok: false },
  invalid: { text: "تعذّر الحفظ: تحقق من صحة الحقول.", ok: false },
  save_failed: { text: "تعذّر الحفظ. حاول مرة أخرى.", ok: false },
  delete_failed: { text: "تعذّر الحذف. قد يكون العنصر مرتبطًا ببيانات أخرى.", ok: false },
};

/** Shows the result of the last dashboard action (passed as ?flash=key) and then removes it from the URL. */
export function Flash() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const key = params.get("flash");
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    if (!key) return;
    setShown(key);
    const rest = new URLSearchParams(params);
    rest.delete("flash");
    router.replace(rest.size ? `${pathname}?${rest}` : pathname, { scroll: false });
    const t = setTimeout(() => setShown(null), 5000);
    return () => clearTimeout(t);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const m = shown ? messages[shown] : null;
  return (
    <AnimatePresence>
      {m && (
        <motion.div role={m.ok ? "status" : "alert"} initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
          className={`fixed start-1/2 top-5 z-[100] flex -translate-x-1/2 items-center gap-3 border px-5 py-3.5 text-sm shadow-luxe rtl:translate-x-1/2 ${m.ok ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950 dark:text-emerald-200" : "border-red-300 bg-red-50 text-red-900 dark:border-red-500/40 dark:bg-red-950 dark:text-red-200"}`}>
          <Icon name={m.ok ? "check" : "shield"} className="h-5 w-5 shrink-0" />{m.text}
          <button type="button" onClick={() => setShown(null)} aria-label="إغلاق" className="opacity-60 hover:opacity-100"><Icon name="close" className="h-4 w-4" /></button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
