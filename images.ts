/**
 * Photography from Unsplash (https://unsplash.com/license) — free for commercial
 * use, no attribution required. Credits kept here for transparency.
 * Replace with the firm's own photography whenever available.
 */
const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80`;

export const images = {
  hero: u("photo-1663900108404-a05e8bf82cda"),        // Riyadh at night — سيف الظاهر
  about: u("photo-1694018359679-49465b4c0d61"),       // Kingdom Centre — Ibrahim Abdullah
  library: u("photo-1505664194779-8beaceb93744"),     // Law books — Giammarco Boscaro
  contact: u("photo-1506795213373-430e921fe2ed"),     // Kingdom Centre at dusk — Hala AlGhanim
  justice: u("photo-1589994965851-a8f479c573a9"),     // Lady Justice — Tingey Injury Law Firm
  meeting: u("photo-1758518729908-d4220a678d81"),     // Reviewing documents — Vitaly Gariev
};

/** Default service imagery by slug (used when no image is set in the dashboard). */
export const serviceImages: Record<string, string> = {
  corporate: u("photo-1651428016256-70b39e3483da"),     // Arwa M
  commercial: u("photo-1450101499163-c8848c66ca85"),    // Scott Graham
  "real-estate": u("photo-1757774698963-b23f4b273adc"), // MO B.H
  family: u("photo-1562564055-71e051d33c19"),           // Gabrielle Henderson
  labor: u("photo-1521791055366-0d553872125f"),         // Cytonn Photography
  criminal: u("photo-1589994965851-a8f479c573a9"),      // Tingey Injury Law Firm
  litigation: u("photo-1618771623063-6c3faa854a61"),    // Sasun Bughdaryan
  consultations: u("photo-1758518729908-d4220a678d81"), // Vitaly Gariev
};

export const articleImages: Record<string, string> = {
  "end-of-service-award": u("photo-1603796846097-bee99e4a601f"),         // Romain Dancre
  "new-companies-law-highlights": u("photo-1651428016256-70b39e3483da"), // Arwa M
  "before-signing-residential-lease": u("photo-1757774698963-b23f4b273adc"),
  "custody-personal-status-law": u("photo-1479142506502-19b3a3b7ff33"),  // Clarisse Meyer
};

export const serviceImage = (s: { slug: string; image_url?: string | null }) => s.image_url || serviceImages[s.slug] || images.library;
export const articleImage = (a: { slug: string; cover_url: string | null }) => a.cover_url || articleImages[a.slug] || images.library;

/** Admins can paste any https image URL; only known hosts go through Next's optimizer (see next.config.ts). */
export const unoptimized = (url: string) => !/^https:\/\/(images\.unsplash\.com|[a-z0-9-]+\.supabase\.co)\//.test(url);
