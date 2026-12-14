"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/site";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Emblem, Icon } from "./Icon";
import { ScrollProgress } from "./motion";
import { ThemeToggle } from "./theme";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";

export type HeaderText = Pick<Dictionary, "nav" | "langSwitch">;

export function Header({ locale, t, firmName }: { locale: Locale; t: HeaderText; firmName: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { href: "", label: t.nav.home },
    { href: "/about", label: t.nav.about },
    { href: "/services", label: t.nav.services },
    { href: "/attorneys", label: t.nav.attorneys },
    { href: "/blog", label: t.nav.blog },
    { href: "/contact", label: t.nav.contact },
  ];
  const other: Locale = locale === "ar" ? "en" : "ar";
  const switchHref = pathname.replace(/^\/(ar|en)(?=\/|$)/, `/${other}`) || `/${other}`;
  const isActive = (href: string) => (href === "" ? pathname === `/${locale}` : pathname.startsWith(`/${locale}${href}`));

  const brand = (
    <Link href={`/${locale}`} className="group flex items-center gap-3 text-white" aria-label={firmName}>
      <Emblem className="h-11 w-11 transition-transform duration-700 group-hover:rotate-[360deg]" />
      <span className="leading-tight">
        <span className="block font-display text-xl font-bold">{locale === "ar" ? "الراية" : "Al-Raya"}</span>
        <span className="block text-[10px] tracking-[0.18em] text-gold-300">{locale === "ar" ? "للمحاماة والاستشارات القانونية" : "LAW FIRM & LEGAL CONSULTANCY"}</span>
      </span>
    </Link>
  );

  return (
    <>
      <ScrollProgress label={t.nav.progress} />
      <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-700 ease-luxe",
        scrolled ? "border-b border-gold-400/10 bg-ink/85 py-3 shadow-luxe backdrop-blur-xl" : "bg-gradient-to-b from-ink/60 to-transparent py-6")}>
        <div className="container flex items-center justify-between gap-6">
          {brand}

          <nav className="hidden items-center gap-1 lg:flex" aria-label="main">
            {links.map((l) => {
              const active = isActive(l.href);
              return (
                <Link key={l.href} href={`/${locale}${l.href}`} aria-current={active ? "page" : undefined}
                  className={cn("relative px-4 py-2 text-sm font-medium transition-colors duration-300", active ? "text-gold-300" : "text-white/80 hover:text-white")}>
                  {active && <motion.span layoutId="nav-pill" className="absolute inset-x-3 -bottom-0.5 h-px bg-gold-400" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link href={switchHref} hrefLang={other} className="flex h-10 items-center border border-white/15 px-3 text-sm text-white/80 transition hover:border-gold-400 hover:text-gold-300">{t.langSwitch}</Link>
            <ThemeToggle label={t.nav.theme} />
            <Link href={`/${locale}/appointments`} className="btn-gold !px-5 !py-2.5">{t.nav.book}</Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle label={t.nav.theme} />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger className="flex h-10 w-10 items-center justify-center border border-white/15 text-white" aria-label={t.nav.menu}>
                <Icon name="menu" className="h-5 w-5" />
              </SheetTrigger>
              <SheetContent>
                <div className="flex items-center justify-between border-b border-white/10 p-5">
                  <SheetTitle className="sr-only">{t.nav.menu}</SheetTitle>
                  {brand}
                  <SheetClose className="flex h-10 w-10 items-center justify-center text-white/80 hover:text-gold-300" aria-label={t.nav.close}><Icon name="close" className="h-5 w-5" /></SheetClose>
                </div>
                <nav className="flex flex-1 flex-col overflow-y-auto px-5 py-4" aria-label="mobile">
                  {links.map((l, i) => (
                    <motion.div key={l.href} initial={{ opacity: 0, x: locale === "ar" ? -24 : 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05, duration: 0.5 }}>
                      <Link href={`/${locale}${l.href}`} className={cn("flex items-center justify-between border-b border-white/10 py-4 font-display text-2xl", isActive(l.href) ? "text-gold-300" : "text-white")}>
                        {l.label}
                        <Icon name="arrow" className="h-4 w-4 text-gold-400/70 rtl:rotate-180" />
                      </Link>
                    </motion.div>
                  ))}
                </nav>
                <div className="space-y-3 border-t border-white/10 p-5">
                  <Link href={`/${locale}/appointments`} className="btn-gold w-full">{t.nav.book}</Link>
                  <Link href={switchHref} hrefLang={other} className="btn-outline w-full">{t.langSwitch}</Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
