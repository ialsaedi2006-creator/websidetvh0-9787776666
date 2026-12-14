"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/Icon";

const items = [
  { href: "/admin", label: "نظرة عامة", icon: "grid" },
  { href: "/admin/appointments", label: "المواعيد", icon: "calendar", badge: "appointments" },
  { href: "/admin/messages", label: "رسائل التواصل", icon: "inbox", badge: "messages" },
  { href: "/admin/attorneys", label: "المحامون", icon: "users" },
  { href: "/admin/services", label: "الخدمات", icon: "briefcase" },
  { href: "/admin/articles", label: "المقالات", icon: "file" },
  { href: "/admin/categories", label: "التصنيفات", icon: "tag" },
  { href: "/admin/testimonials", label: "آراء العملاء", icon: "quote" },
  { href: "/admin/settings", label: "بيانات المكتب", icon: "landmark" },
];

export function AdminNav({ badges }: { badges: Record<string, number> }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col" aria-label="لوحة التحكم">
      {items.map((it) => {
        const active = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
        const n = it.badge ? badges[it.badge] : 0;
        return (
          <Link key={it.href} href={it.href} className={`flex shrink-0 items-center gap-3 px-4 py-3 text-sm transition ${active ? "border-s-2 border-gold-400 bg-white/5 text-gold-300" : "border-s-2 border-transparent hover:bg-white/5 hover:text-white"}`}>
            <Icon name={it.icon} className="h-5 w-5" />
            <span className="flex-1">{it.label}</span>
            {n > 0 && <span className="rounded-full bg-gold-400 px-2 py-0.5 text-xs font-bold text-navy-950">{n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
