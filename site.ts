/**
 * Central firm settings. Replace these values with the firm's real details
 * before going live — every page, the footer, JSON-LD and the WhatsApp
 * button read from here.
 */
export const site = {
  name: { ar: "مكتب الراية للمحاماة والاستشارات القانونية", en: "Al-Raya Law Firm & Legal Consultancy" },
  shortName: { ar: "الراية", en: "Al-Raya" },
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  phone: "+966 11 000 0000",
  phoneHref: "tel:+966110000000",
  whatsapp: "966500000000", // international format, digits only
  email: "info@alraya-law.sa",
  address: {
    ar: "طريق الملك فهد، حي العليا، الرياض، المملكة العربية السعودية",
    en: "King Fahd Road, Al Olaya District, Riyadh, Saudi Arabia",
  },
  mapQuery: "King Fahd Road, Al Olaya, Riyadh",
  hours: {
    ar: "الأحد – الخميس: 9:00 ص – 5:00 م",
    en: "Sunday – Thursday: 9:00 AM – 5:00 PM",
  },
  social: {
    x: "https://x.com/",
    linkedin: "https://www.linkedin.com/",
  },
} as const;

export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

/** Bookable consultation slots (Riyadh time), Sunday–Thursday. */
export const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:30", "14:30", "15:30", "16:30"] as const;
export const WORK_DAYS = [0, 1, 2, 3, 4]; // Sun..Thu
export const BOOKING_WINDOW_DAYS = 60;
