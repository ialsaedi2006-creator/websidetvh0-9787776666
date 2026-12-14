import {
  ArrowRight, ArrowUpRight, Award, BarChart3, Briefcase, Building2, CalendarDays, Check, ChevronDown, Clock, Copy, Eye,
  FileText, Gavel, GraduationCap, HardHat, Home, Inbox, Landmark, Languages, LayoutGrid, LogOut, Mail, MapPin, Menu,
  MessagesSquare, Moon, Phone, Quote, Scale, Search, Share2, ShieldCheck, Sparkles, Star, Sun, Tag, Target, User, Users, X,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  building: Building2, briefcase: Briefcase, home: Home, users: Users, hardhat: HardHat, scale: Scale, gavel: Gavel,
  chat: MessagesSquare, phone: Phone, mail: Mail, pin: MapPin, clock: Clock, check: Check, arrow: ArrowRight,
  "arrow-up": ArrowUpRight, menu: Menu, close: X, search: Search, shield: ShieldCheck, eye: Eye, target: Target,
  star: Star, quote: Quote, calendar: CalendarDays, logout: LogOut, grid: LayoutGrid, file: FileText, inbox: Inbox,
  tag: Tag, award: Award, languages: Languages, graduation: GraduationCap, sun: Sun, moon: Moon, share: Share2,
  copy: Copy, chevron: ChevronDown, landmark: Landmark, sparkles: Sparkles, user: User, chart: BarChart3,
};

/** Thin wrapper so content (e.g. service icons stored in the DB) can reference icons by name. */
export function Icon({ name, className = "h-6 w-6", strokeWidth = 1.5 }: { name: string; className?: string; strokeWidth?: number }) {
  const C = map[name] ?? Scale;
  return <C className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

// Brand marks are not part of Lucide — kept as small inline SVGs.
export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.4A9.9 9.9 0 1 0 12.04 2m0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3a8.2 8.2 0 1 1 7 3.9m4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3" />
    </svg>
  );
}

export function LinkedInIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5M3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.89 1.28-1.89 2.6V21h-4z" />
    </svg>
  );
}

export function XIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77zm-1.08 16.17h1.7L7.4 4.73H5.58z" />
    </svg>
  );
}

/** Firm emblem: a stylised banner (الراية) inside a gold frame. */
export function Emblem({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="emblem-g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#e9d597" /><stop offset=".5" stopColor="#cfa63f" /><stop offset="1" stopColor="#9a7023" />
        </linearGradient>
      </defs>
      <rect x="9" y="9" width="30" height="30" fill="none" stroke="url(#emblem-g)" strokeWidth="1.2" transform="rotate(45 24 24)" />
      <path d="M17 36V12" stroke="url(#emblem-g)" strokeWidth="2" strokeLinecap="round" />
      <path d="M17 13c4-2 7 2 11 0s5-1 5-1v11s-1-1-5 1-7-2-11 0z" fill="url(#emblem-g)" />
    </svg>
  );
}
