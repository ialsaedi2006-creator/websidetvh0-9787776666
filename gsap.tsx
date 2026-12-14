"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Orchestrates the hero entrance with a GSAP timeline:
 *  [data-hero-bg]   slow zoom-out + scroll parallax
 *  [data-hero-word] words rise from a mask, staggered
 *  [data-hero-line] gold rule draws in
 *  [data-hero-fade] supporting content fades up
 */
export function HeroTimeline({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!ref.current || reduced()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-hero-bg]", { scale: 1.18, duration: 2.6, ease: "power2.out" }, 0)
        .from("[data-hero-word]", { yPercent: 115, rotate: 3, duration: 1.3, stagger: 0.08 }, 0.25)
        .from("[data-hero-line]", { scaleX: 0, duration: 1.2 }, 0.7)
        .from("[data-hero-fade]", { y: 30, autoAlpha: 0, duration: 1, stagger: 0.12 }, 0.8);
      gsap.to("[data-hero-bg]", {
        yPercent: 18, ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-hero-content]", {
        y: -80, autoAlpha: 0.2, ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  return <section ref={ref} className={className}>{children}</section>;
}

/** Counts up to the numeric part of `value` (e.g. "100%", "24") when scrolled into view. */
export function Counter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const m = value.match(/^(\D*)(\d+)(.*)$/);
    if (!el || !m || reduced()) return;
    const [, pre, num, post] = m;
    const target = Number(num);
    const obj = { v: 0 };
    el.textContent = `${pre}0${post}`;
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        v: target, duration: 2, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: () => { el.textContent = `${pre}${Math.round(obj.v)}${post}`; },
      });
    });
    return () => { ctx.revert(); el.textContent = value; };
  }, [value]);
  return <span ref={ref} className={className} dir="ltr">{value}</span>;
}
