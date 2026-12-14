"use client";
import { useState } from "react";
import { Icon, LinkedInIcon, WhatsAppIcon, XIcon } from "./Icon";

export function ShareButtons({ url, title, labels }: { url: string; title: string; labels: { share: string; copy: string; copied: string } }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const tt = encodeURIComponent(title);
  const links = [
    { label: "X", href: `https://x.com/intent/post?url=${u}&text=${tt}`, icon: <XIcon /> },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: <LinkedInIcon className="h-4 w-4" /> },
    { label: "WhatsApp", href: `https://wa.me/?text=${tt}%20${u}`, icon: <WhatsAppIcon className="h-4 w-4" /> },
  ];
  const cls = "flex h-11 w-11 items-center justify-center border border-line text-muted transition duration-300 hover:-translate-y-0.5 hover:border-gold-400 hover:text-accent";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-semibold">{labels.share}</span>
      {links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${labels.share} — ${l.label}`} className={cls}>{l.icon}</a>)}
      <button type="button" className={cls} aria-label={labels.copy} title={copied ? labels.copied : labels.copy}
        onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ } }}>
        <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
      </button>
      <span aria-live="polite" className="text-xs text-accent">{copied ? labels.copied : ""}</span>
    </div>
  );
}
