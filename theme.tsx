"use client";

import { ThemeProvider as NextThemes, useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <NextThemes attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>{children}</NextThemes>;
}

export function ThemeToggle({ label, className }: { label: string; className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={cn("relative flex h-10 w-10 items-center justify-center border border-white/15 text-white/80 transition hover:border-gold-400 hover:text-gold-300", className)}
    >
      <Icon name="sun" className={cn("absolute h-[18px] w-[18px] transition-all duration-500", dark ? "rotate-90 scale-0" : "rotate-0 scale-100")} />
      <Icon name="moon" className={cn("absolute h-[18px] w-[18px] transition-all duration-500", dark ? "rotate-0 scale-100" : "-rotate-90 scale-0")} />
    </button>
  );
}
