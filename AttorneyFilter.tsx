"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

type Item = { id: string; tags: string[]; node: React.ReactNode };

/** Specialty filter chips with animated re-layout of the attorney grid. */
export function AttorneyFilter({ items, allLabel }: { items: Item[]; allLabel: string }) {
  const [active, setActive] = useState("");
  const tags = useMemo(() => Array.from(new Set(items.flatMap((i) => i.tags))), [items]);
  const shown = active ? items.filter((i) => i.tags.includes(active)) : items;
  return (
    <>
      <div className="mb-12 flex flex-wrap gap-2" role="toolbar">
        {["", ...tags].map((tag) => (
          <button key={tag || "all"} type="button" onClick={() => setActive(tag)} aria-pressed={active === tag}
            className={cn("relative px-5 py-2.5 text-sm transition-colors duration-300",
              active === tag ? "text-navy-950" : "border border-line text-muted hover:border-gold-400 hover:text-foreground")}>
            {active === tag && <motion.span layoutId="filter-pill" className="absolute inset-0 bg-gold-400" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative">{tag || allLabel}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((i) => (
            <motion.div key={i.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.45 }}>
              {i.node}
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
