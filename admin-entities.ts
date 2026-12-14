/** Declarative config for the dashboard's content managers (list + form + validation). */
export type FieldType = "text" | "email" | "url" | "textarea" | "longtext" | "number" | "checkbox" | "tags" | "image" | "datetime" | "category" | "icon";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  ltr?: boolean;
  hint?: string;
  max?: number;
};

export type EntityDef = {
  table: string;
  title: string;
  singular: string;
  listColumns: string[];
  order: { column: string; ascending: boolean };
  /** columns searched by the list's search box */
  searchColumns: string[];
  /** optional image column shown as a thumbnail in the list */
  thumb?: string;
  /** public page for a row (Arabic site) */
  publicPath: (row: Record<string, unknown>) => string;
  fields: FieldDef[];
};

const slug: FieldDef = { name: "slug", label: "المعرّف في الرابط (slug)", type: "text", required: true, ltr: true, hint: "أحرف إنجليزية صغيرة وأرقام وشرطات فقط، مثل: labor-law", max: 80 };
const published: FieldDef = { name: "is_published", label: "منشور على الموقع", type: "checkbox" };
const sort: FieldDef = { name: "sort_order", label: "ترتيب العرض", type: "number" };

export const ICONS = ["building", "briefcase", "home", "users", "hardhat", "scale", "gavel", "chat", "shield", "file"];

export const entities: Record<string, EntityDef> = {
  attorneys: {
    table: "attorneys", title: "المحامون", singular: "محامٍ",
    listColumns: ["name_ar", "role_ar", "is_published"], order: { column: "sort_order", ascending: true },
    searchColumns: ["name_ar", "name_en", "role_ar"], thumb: "photo_url", publicPath: (r) => `/ar/attorneys/${r.slug}`,
    fields: [
      { name: "name_ar", label: "الاسم (عربي)", type: "text", required: true, max: 120 },
      { name: "name_en", label: "الاسم (إنجليزي)", type: "text", ltr: true, max: 120 },
      slug,
      { name: "role_ar", label: "المسمى (عربي)", type: "text", max: 120 },
      { name: "role_en", label: "المسمى (إنجليزي)", type: "text", ltr: true, max: 120 },
      { name: "bio_ar", label: "نبذة (عربي)", type: "textarea", max: 2000 },
      { name: "bio_en", label: "نبذة (إنجليزي)", type: "textarea", ltr: true, max: 2000 },
      { name: "specialties_ar", label: "مجالات الاختصاص (عربي)", type: "tags", hint: "افصل بينها بفاصلة" },
      { name: "specialties_en", label: "مجالات الاختصاص (إنجليزي)", type: "tags", ltr: true, hint: "Comma separated" },
      { name: "years_experience", label: "سنوات الخبرة", type: "number", hint: "اتركه فارغًا ما لم تكن المعلومة موثّقة — لا يظهر في الموقع إذا كان فارغًا." },
      { name: "qualifications_ar", label: "المؤهلات والتراخيص والعضويات (عربي)", type: "tags", hint: "بيانات موثّقة فقط، مثل الشهادة الجامعية أو رخصة المحاماة. افصل بينها بفاصلة. لا تظهر إذا كانت فارغة." },
      { name: "qualifications_en", label: "المؤهلات (إنجليزي)", type: "tags", ltr: true, hint: "Verified items only, comma separated" },
      { name: "languages_ar", label: "اللغات (عربي)", type: "tags", hint: "مثل: العربية، الإنجليزية" },
      { name: "languages_en", label: "اللغات (إنجليزي)", type: "tags", ltr: true },
      { name: "email", label: "البريد المهني", type: "email", ltr: true, max: 150 },
      { name: "linkedin_url", label: "رابط LinkedIn", type: "url", ltr: true, max: 300 },
      { name: "photo_url", label: "الصورة الشخصية (يفضّل عمودية 4:5 بدقة عالية)", type: "image" },
      sort, published,
    ],
  },
  services: {
    table: "services", title: "الخدمات", singular: "خدمة",
    listColumns: ["title_ar", "slug", "is_published"], order: { column: "sort_order", ascending: true },
    searchColumns: ["title_ar", "title_en", "slug"], thumb: "image_url", publicPath: (r) => `/ar/services/${r.slug}`,
    fields: [
      { name: "title_ar", label: "العنوان (عربي)", type: "text", required: true, max: 120 },
      { name: "title_en", label: "العنوان (إنجليزي)", type: "text", ltr: true, max: 120 },
      slug,
      { name: "icon", label: "الأيقونة", type: "icon" },
      { name: "summary_ar", label: "الملخص (عربي)", type: "textarea", max: 600 },
      { name: "summary_en", label: "الملخص (إنجليزي)", type: "textarea", ltr: true, max: 600 },
      { name: "body_ar", label: "بنود الخدمة (عربي)", type: "textarea", hint: "بند في كل سطر", max: 3000 },
      { name: "body_en", label: "بنود الخدمة (إنجليزي)", type: "textarea", ltr: true, hint: "One item per line", max: 3000 },
      { name: "image_url", label: "صورة الخدمة", type: "image", hint: "اختيارية — تُستخدم صورة افتراضية مناسبة إن تُركت فارغة." },
      sort, published,
    ],
  },
  articles: {
    table: "articles", title: "المقالات", singular: "مقال",
    listColumns: ["title_ar", "published_at", "is_published"], order: { column: "published_at", ascending: false },
    searchColumns: ["title_ar", "title_en", "excerpt_ar"], thumb: "cover_url", publicPath: (r) => `/ar/blog/${r.slug}`,
    fields: [
      { name: "title_ar", label: "العنوان (عربي)", type: "text", required: true, max: 200 },
      { name: "title_en", label: "العنوان (إنجليزي)", type: "text", ltr: true, max: 200, hint: "اتركه فارغًا إن لم تتوفر ترجمة — لن يظهر المقال في النسخة الإنجليزية." },
      slug,
      { name: "category_id", label: "التصنيف", type: "category" },
      { name: "excerpt_ar", label: "المقتطف (عربي)", type: "textarea", max: 500 },
      { name: "excerpt_en", label: "المقتطف (إنجليزي)", type: "textarea", ltr: true, max: 500 },
      { name: "content_ar", label: "المحتوى (عربي)", type: "longtext", hint: "افصل الفقرات بسطر فارغ، وابدأ العنوان الفرعي بـ ## ", max: 50000 },
      { name: "content_en", label: "المحتوى (إنجليزي)", type: "longtext", ltr: true, max: 50000 },
      { name: "cover_url", label: "صورة الغلاف", type: "image" },
      { name: "published_at", label: "تاريخ النشر", type: "datetime", required: true },
      published,
    ],
  },
  categories: {
    table: "categories", title: "تصنيفات المدونة", singular: "تصنيف",
    listColumns: ["name_ar", "slug", "is_published"], order: { column: "name_ar", ascending: true },
    searchColumns: ["name_ar", "name_en", "slug"], publicPath: (r) => `/ar/blog?category=${r.slug}`,
    fields: [
      { name: "name_ar", label: "الاسم (عربي)", type: "text", required: true, max: 80 },
      { name: "name_en", label: "الاسم (إنجليزي)", type: "text", ltr: true, max: 80 },
      slug, published,
    ],
  },
  testimonials: {
    title: "آراء العملاء", singular: "رأي", table: "testimonials",
    listColumns: ["client_label_ar", "quote_ar", "is_published"], order: { column: "sort_order", ascending: true },
    searchColumns: ["client_label_ar", "quote_ar"], publicPath: () => "/ar",
    fields: [
      { name: "client_label_ar", label: "صفة العميل (عربي)", type: "text", required: true, max: 120, hint: "مثل: عميل — قطاع التجزئة. لا تنشر اسم العميل دون موافقته المكتوبة." },
      { name: "client_label_en", label: "صفة العميل (إنجليزي)", type: "text", ltr: true, max: 120 },
      { name: "quote_ar", label: "نص الرأي (عربي)", type: "textarea", required: true, max: 1000, hint: "انشر فقط آراء حقيقية وبموافقة أصحابها." },
      { name: "quote_en", label: "نص الرأي (إنجليزي)", type: "textarea", ltr: true, max: 1000 },
      sort, published,
    ],
  },
};

export const columnLabel = (e: EntityDef, col: string) => e.fields.find((f) => f.name === col)?.label ?? col;
