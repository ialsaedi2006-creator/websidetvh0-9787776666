export type Service = {
  id: string;
  slug: string;
  icon: string;
  title_ar: string; title_en: string;
  summary_ar: string; summary_en: string;
  body_ar: string; body_en: string; // one item per line
  image_url: string | null;
  sort_order: number;
  is_published: boolean;
};

export type Attorney = {
  id: string;
  slug: string;
  name_ar: string; name_en: string;
  role_ar: string; role_en: string;
  bio_ar: string; bio_en: string;
  specialties_ar: string[]; specialties_en: string[];
  /** Only filled by the firm with verified information. Hidden when null. */
  years_experience: number | null;
  photo_url: string | null;
  /** Degrees, licences, memberships — entered by the firm only, never generated. Hidden when empty. */
  qualifications_ar: string[]; qualifications_en: string[];
  languages_ar: string[]; languages_en: string[];
  email: string | null;
  linkedin_url: string | null;
  sort_order: number;
  is_published: boolean;
};

export type Category = { id: string; slug: string; name_ar: string; name_en: string };

export type Article = {
  id: string;
  slug: string;
  category_id: string | null;
  title_ar: string; title_en: string;
  excerpt_ar: string; excerpt_en: string;
  content_ar: string; content_en: string; // paragraphs separated by blank lines; "## " starts a heading
  cover_url: string | null;
  published_at: string;
  is_published: boolean;
};

export type Testimonial = {
  id: string;
  client_label_ar: string; client_label_en: string;
  quote_ar: string; quote_en: string;
  sort_order: number;
  is_published: boolean;
};

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type Appointment = {
  id: string;
  created_at: string;
  full_name: string;
  phone: string;
  email: string;
  service_id: string | null;
  attorney_id: string | null;
  preferred_date: string;
  preferred_time: string;
  meeting_type: "office" | "online" | "phone";
  details: string;
  status: AppointmentStatus;
  admin_notes: string | null;
  locale: string;
};

export type ContactMessage = {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
};
