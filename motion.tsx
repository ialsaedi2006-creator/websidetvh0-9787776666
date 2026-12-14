"use client";

import { MotionConfig, motion, useScroll, useSpring, useTransform, type Variants } from "framer-motion";
import { useRef } from "react";

const ease = [0.2, 0.7, 0.2, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  // Honours the OS "reduce motion" setting across every Framer animation.
  return <MotionConfig reducedMotion="user" transition={{ ease }}>{children}</MotionConfig>;
}

/** Fades content up as it enters the viewport. */
export function Reveal({ children, className, delay = 0, y = 32 }: { children: React.ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, delay: delay / 1000, ease }}
    >
      {children}
    </motion.div>
  );
}

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item: Variants = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };

export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -10% 0px" }}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return <motion.div className={className} variants={item}>{children}</motion.div>;
}

/** Wraps an image (or anything) and drifts it vertically while scrolling. */
export function Parallax({ children, className, amount = 60 }: { children: React.ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-amount, amount]);
  return (
    <div ref={ref} className={`overflow-hidden ${className ?? ""}`}>
      <motion.div style={{ y }} className="-mt-[60px] h-[calc(100%+120px)]">{children}</motion.div>
    </div>
  );
}

/** Thin gold bar at the top of the page showing scroll / reading progress. */
export function ScrollProgress({ label }: { label: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <motion.div
      role="progressbar"
      aria-label={label}
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-[0%] bg-gradient-to-r from-gold-500 via-gold-300 to-gold-500 rtl:origin-[100%]"
      style={{ scaleX }}
    />
  );
}
