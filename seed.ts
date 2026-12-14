/**
 * Initial content. It is used in two places:
 *  1. `npm run seed:sql` turns it into supabase/seed.sql for the database.
 *  2. The public site falls back to it when Supabase is not configured yet,
 *     so the design can be previewed before the database is connected.
 *
 * Attorney entries contain names, roles and practice areas only. No
 * licences, degrees, years of experience or case results are stated —
 * the firm adds verified details from the admin dashboard.
 */
import type { Article, Attorney, Category, Service, Testimonial } from "./types.ts";

const id = (prefix: string, n: number) => `00000000-0000-4000-8000-${prefix}${String(n).padStart(12 - prefix.length, "0")}`;

export const seedServices: Service[] = [
  {
    id: id("a", 1), slug: "corporate", icon: "building", image_url: null, sort_order: 1, is_published: true,
    title_ar: "قانون الشركات", title_en: "Corporate Law",
    summary_ar: "تأسيس الشركات وهيكلتها وحوكمتها وفق نظام الشركات السعودي، وصياغة عقود التأسيس واتفاقيات الشركاء.",
    summary_en: "Company formation, structuring and governance under the Saudi Companies Law, including articles of association and shareholder agreements.",
    body_ar: "تأسيس الشركات بأنواعها وتسجيلها\nصياغة عقود التأسيس والأنظمة الأساس\nاتفاقيات الشركاء والمساهمين\nزيادة رأس المال وتخفيضه ونقل الحصص\nالاندماج والاستحواذ والتصفية\nحوكمة الشركات والامتثال النظامي",
    body_en: "Formation and registration of all company types\nDrafting articles and by-laws\nShareholder and partnership agreements\nCapital increases, reductions and share transfers\nMergers, acquisitions and liquidation\nCorporate governance and compliance",
  },
  {
    id: id("a", 2), slug: "commercial", icon: "briefcase", image_url: null, sort_order: 2, is_published: true,
    title_ar: "القانون التجاري", title_en: "Commercial Law",
    summary_ar: "صياغة العقود التجارية ومراجعتها، وتمثيل العملاء في النزاعات التجارية أمام المحاكم التجارية.",
    summary_en: "Drafting and reviewing commercial contracts and representing clients in commercial disputes.",
    body_ar: "صياغة العقود التجارية ومراجعتها\nعقود الوكالة والتوزيع والامتياز التجاري\nتحصيل الديون التجارية\nالنزاعات التجارية أمام المحاكم المختصة\nالأوراق التجارية والشيكات\nحماية العلامات التجارية",
    body_en: "Drafting and reviewing commercial contracts\nAgency, distribution and franchise agreements\nCommercial debt collection\nCommercial disputes before competent courts\nCommercial papers and cheques\nTrademark protection",
  },
  {
    id: id("a", 3), slug: "real-estate", icon: "home", image_url: null, sort_order: 3, is_published: true,
    title_ar: "القانون العقاري", title_en: "Real Estate Law",
    summary_ar: "الاستشارات العقارية وعقود البيع والإيجار والتطوير، ومعالجة نزاعات الملكية والإيجارات.",
    summary_en: "Real estate advice, sale, lease and development contracts, and property and tenancy disputes.",
    body_ar: "مراجعة عقود البيع والشراء العقاري\nعقود الإيجار السكني والتجاري\nعقود التطوير والمقاولات\nنزاعات الملكية والإفراغ\nقضايا الإيجارات والإخلاء\nالفحص النظامي للعقارات قبل الشراء",
    body_en: "Reviewing property sale and purchase contracts\nResidential and commercial leases\nDevelopment and construction contracts\nOwnership and title transfer disputes\nTenancy and eviction cases\nLegal due diligence before purchase",
  },
  {
    id: id("a", 4), slug: "family", icon: "users", image_url: null, sort_order: 4, is_published: true,
    title_ar: "الأحوال الشخصية", title_en: "Family Law",
    summary_ar: "قضايا الأسرة وفق نظام الأحوال الشخصية، بأسلوب يراعي الخصوصية ومصلحة الأطراف والأطفال.",
    summary_en: "Family matters under the Personal Status Law, handled with discretion and care for all parties and children.",
    body_ar: "عقود الزواج والشروط الخاصة بها\nقضايا الطلاق والخلع والفسخ\nالحضانة والزيارة والنفقة\nقسمة التركات والمواريث\nالوصايا والولاية\nالتسويات الودية بين الأطراف",
    body_en: "Marriage contracts and special conditions\nDivorce, khula and annulment\nCustody, visitation and maintenance\nEstate division and inheritance\nWills and guardianship\nAmicable settlements",
  },
  {
    id: id("a", 5), slug: "labor", icon: "hardhat", image_url: null, sort_order: 5, is_published: true,
    title_ar: "قانون العمل", title_en: "Labor Law",
    summary_ar: "تمثيل أصحاب العمل والعاملين في المسائل العمالية وفق نظام العمل ولوائحه التنفيذية.",
    summary_en: "Advising employers and employees on employment matters under the Labor Law and its regulations.",
    body_ar: "صياغة عقود العمل ولوائح تنظيم العمل\nمستحقات نهاية الخدمة والأجور\nإنهاء العقود والفصل التعسفي\nالقضايا أمام المحاكم العمالية\nالتسوية الودية للنزاعات العمالية\nالامتثال لأنظمة العمل",
    body_en: "Employment contracts and internal work rules\nEnd-of-service benefits and wages\nContract termination and unfair dismissal\nCases before labor courts\nAmicable settlement of labor disputes\nLabor compliance",
  },
  {
    id: id("a", 6), slug: "criminal", icon: "scale", image_url: null, sort_order: 6, is_published: true,
    title_ar: "القضايا الجزائية", title_en: "Criminal Law",
    summary_ar: "الدفاع والتمثيل في القضايا الجزائية في مراحل التحقيق والمحاكمة، مع حماية حقوق المتهم النظامية.",
    summary_en: "Defence and representation in criminal matters through investigation and trial, protecting the accused's legal rights.",
    body_ar: "الحضور مع الموكل في مرحلة التحقيق\nإعداد مذكرات الدفاع\nالترافع أمام المحاكم الجزائية\nقضايا الجرائم المالية والمعلوماتية\nطلبات الاعتراض والاستئناف\nتمثيل المجني عليهم والمطالبة بالحق الخاص",
    body_en: "Attending investigation sessions with the client\nPreparing defence memoranda\nPleading before criminal courts\nFinancial and cyber-crime cases\nObjections and appeals\nRepresenting victims and private claims",
  },
  {
    id: id("a", 7), slug: "litigation", icon: "gavel", image_url: null, sort_order: 7, is_published: true,
    title_ar: "التقاضي والترافع", title_en: "Litigation",
    summary_ar: "إدارة الدعاوى والترافع أمام المحاكم واللجان القضائية وشبه القضائية في جميع درجات التقاضي.",
    summary_en: "Managing claims and pleading before courts and judicial committees at every level.",
    body_ar: "قيد الدعاوى وإعداد اللوائح والمذكرات\nالترافع أمام المحاكم بدرجاتها\nاللجان القضائية وشبه القضائية\nطلبات التنفيذ ومتابعتها\nالتحكيم والوساطة\nالاعتراض على الأحكام",
    body_en: "Filing claims and drafting pleadings\nAppearing before courts at all levels\nJudicial and quasi-judicial committees\nEnforcement applications\nArbitration and mediation\nChallenging judgments",
  },
  {
    id: id("a", 8), slug: "consultations", icon: "chat", image_url: null, sort_order: 8, is_published: true,
    title_ar: "الاستشارات القانونية", title_en: "Legal Consultations",
    summary_ar: "آراء قانونية مكتوبة وشفهية للأفراد والمنشآت، تساعد على اتخاذ قرارات سليمة وتجنب النزاعات.",
    summary_en: "Written and oral legal opinions for individuals and businesses to support sound decisions and avoid disputes.",
    body_ar: "استشارات حضورية وعن بُعد\nالآراء القانونية المكتوبة\nمراجعة العقود قبل التوقيع\nالاستشارات القانونية الشهرية للشركات\nتقييم المخاطر النظامية\nالتوعية والتدريب القانوني",
    body_en: "In-person and remote consultations\nWritten legal opinions\nContract review before signing\nMonthly legal retainers for companies\nLegal risk assessment\nLegal awareness and training",
  },
];

export const seedAttorneys: Attorney[] = [
  {
    id: id("b", 1), slug: "abdulrahman-alqahtani", sort_order: 1, is_published: true, years_experience: null, photo_url: null,
    qualifications_ar: [], qualifications_en: [], languages_ar: [], languages_en: [], email: null, linkedin_url: null,
    name_ar: "عبدالرحمن القحطاني", name_en: "Abdulrahman Al-Qahtani",
    role_ar: "محامٍ ومستشار قانوني", role_en: "Attorney & Legal Counsel",
    bio_ar: "يتولى في المكتب ملفات الشركات والعقود التجارية، ويعمل مع العملاء على تأسيس منشآتهم وتنظيم علاقات الشركاء ومراجعة اتفاقياتهم التجارية.",
    bio_en: "Leads the firm's corporate and commercial contracts files, working with clients on company formation, partner relationships and commercial agreements.",
    specialties_ar: ["قانون الشركات", "القانون التجاري", "الاستشارات القانونية"],
    specialties_en: ["Corporate Law", "Commercial Law", "Legal Consultations"],
  },
  {
    id: id("b", 2), slug: "noura-alshehri", sort_order: 2, is_published: true, years_experience: null, photo_url: null,
    qualifications_ar: [], qualifications_en: [], languages_ar: [], languages_en: [], email: null, linkedin_url: null,
    name_ar: "نورة الشهري", name_en: "Noura Al-Shehri",
    role_ar: "محامية", role_en: "Attorney",
    bio_ar: "تتولى في المكتب قضايا الأحوال الشخصية، وتحرص على معالجة كل ملف بما يحفظ خصوصية الأسرة ومصلحة الأطفال، مع تقديم الحلول الودية متى كانت ممكنة.",
    bio_en: "Handles the firm's family law matters, protecting family privacy and children's interests and pursuing amicable solutions where possible.",
    specialties_ar: ["الأحوال الشخصية", "الحضانة والنفقة", "التركات"],
    specialties_en: ["Family Law", "Custody & Maintenance", "Estates"],
  },
  {
    id: id("b", 3), slug: "faisal-alotaibi", sort_order: 3, is_published: true, years_experience: null, photo_url: null,
    qualifications_ar: [], qualifications_en: [], languages_ar: [], languages_en: [], email: null, linkedin_url: null,
    name_ar: "فيصل العتيبي", name_en: "Faisal Al-Otaibi",
    role_ar: "محامٍ", role_en: "Attorney",
    bio_ar: "يتولى في المكتب ملفات التقاضي والقضايا الجزائية، ويعمل على إعداد المذكرات والترافع أمام المحاكم ومتابعة القضايا في مراحلها المختلفة.",
    bio_en: "Handles the firm's litigation and criminal files, preparing memoranda, pleading before courts and following cases through every stage.",
    specialties_ar: ["التقاضي والترافع", "القضايا الجزائية"],
    specialties_en: ["Litigation", "Criminal Law"],
  },
  {
    id: id("b", 4), slug: "reem-aldosari", sort_order: 4, is_published: true, years_experience: null, photo_url: null,
    qualifications_ar: [], qualifications_en: [], languages_ar: [], languages_en: [], email: null, linkedin_url: null,
    name_ar: "ريم الدوسري", name_en: "Reem Al-Dosari",
    role_ar: "مستشارة قانونية", role_en: "Legal Counsel",
    bio_ar: "تتولى في المكتب ملفات العمل والعقار، وتقدّم الاستشارات لأصحاب العمل والعاملين ولملاك العقارات والمستأجرين.",
    bio_en: "Handles the firm's labor and real estate files, advising employers, employees, landlords and tenants.",
    specialties_ar: ["قانون العمل", "القانون العقاري"],
    specialties_en: ["Labor Law", "Real Estate Law"],
  },
];

export const seedCategories: Category[] = [
  { id: id("c", 1), slug: "labor", name_ar: "العمل", name_en: "Labor" },
  { id: id("c", 2), slug: "corporate", name_ar: "الشركات", name_en: "Corporate" },
  { id: id("c", 3), slug: "real-estate", name_ar: "العقار", name_en: "Real Estate" },
  { id: id("c", 4), slug: "family", name_ar: "الأسرة", name_en: "Family" },
];

export const seedArticles: Article[] = [
  {
    id: id("d", 1), slug: "end-of-service-award", category_id: id("c", 1), cover_url: null, is_published: true,
    published_at: "2026-11-20T08:00:00.000Z",
    title_ar: "مكافأة نهاية الخدمة في نظام العمل السعودي: كيف تُحسب؟",
    title_en: "End-of-Service Award under Saudi Labor Law: How Is It Calculated?",
    excerpt_ar: "دليل مبسط لطريقة احتساب مكافأة نهاية الخدمة، والفرق بين انتهاء العقد والاستقالة، وأهم ما يجب أن يعرفه العامل وصاحب العمل.",
    excerpt_en: "A simple guide to calculating the end-of-service award, the difference between contract termination and resignation, and what both parties should know.",
    content_ar: `تُعد مكافأة نهاية الخدمة من أهم الحقوق التي كفلها نظام العمل للعامل عند انتهاء علاقته التعاقدية مع صاحب العمل، ويكثر السؤال عنها عند انتهاء العقد أو تقديم الاستقالة.

## القاعدة العامة في الاحتساب
نصّ نظام العمل على أن يستحق العامل عند انتهاء علاقة العمل مكافأة عن مدة خدمته، تُحسب على أساس أجر نصف شهر عن كل سنة من السنوات الخمس الأولى، وأجر شهر عن كل سنة من السنوات التالية. ويُتخذ الأجر الأخير أساسًا للحساب، ويستحق العامل مكافأة عن أجزاء السنة بنسبة ما قضاه منها في العمل.

## حالة الاستقالة
إذا كان انتهاء العلاقة باستقالة العامل، فإنه يستحق ثلث المكافأة بعد خدمة لا تقل مدتها عن سنتين متتاليتين ولا تزيد على خمس سنوات، ويستحق ثلثيها إذا زادت مدة خدمته على خمس سنوات متتالية ولم تبلغ عشر سنوات، ويستحق المكافأة كاملة إذا بلغت مدة خدمته عشر سنوات فأكثر. أما إذا قلّت مدة الخدمة عن سنتين فلا يستحق مكافأة في حالة الاستقالة.

## حالات يستحق فيها العامل المكافأة كاملة
أورد النظام حالات يستحق فيها العامل المكافأة كاملة حتى لو ترك العمل بإرادته، منها ترك العمل بسبب قوة قاهرة خارجة عن إرادته، وبعض الحالات الخاصة بالعاملة بعد الزواج أو الوضع خلال المدد التي حددها النظام.

## نصائح عملية
احتفظ بنسخة من عقد العمل ومسيرات الرواتب، وتأكد من أن الأجر المسجل يعكس الأجر الفعلي، وراجع مستحقاتك كتابيًا قبل توقيع أي مخالصة نهائية. وفي حال الخلاف، يمكن اللجوء إلى التسوية الودية ثم المحاكم العمالية المختصة.`,
    content_en: `The end-of-service award is one of the key rights the Labor Law grants employees when their employment ends, and it is a common question at the end of a contract or upon resignation.

## The general rule
The Labor Law provides that an employee is entitled, on termination, to an award calculated as half a month's wage for each of the first five years of service and one month's wage for each subsequent year. The last wage is used as the basis, and partial years are counted proportionally.

## Resignation
Where the employee resigns, they are entitled to one third of the award after at least two and up to five consecutive years of service, two thirds after more than five and less than ten years, and the full award after ten years or more. With less than two years of service, no award is due on resignation.

## Practical tips
Keep a copy of your contract and payslips, make sure the registered wage reflects the actual wage, and review your entitlements in writing before signing any final clearance. In case of disagreement, amicable settlement and then the competent labor courts are available.`,
  },
  {
    id: id("d", 2), slug: "new-companies-law-highlights", category_id: id("c", 2), cover_url: null, is_published: true,
    published_at: "2026-11-05T08:00:00.000Z",
    title_ar: "أبرز ملامح نظام الشركات السعودي الجديد",
    title_en: "Key Features of the New Saudi Companies Law",
    excerpt_ar: "نظرة عامة على أهم التغييرات التي جاء بها نظام الشركات الجديد، ومنها شركة المساهمة المبسطة والمرونة في تنظيم العلاقة بين الشركاء.",
    excerpt_en: "An overview of the main changes introduced by the new Companies Law, including the simplified joint stock company and more flexibility for partners.",
    content_ar: `دخل نظام الشركات الجديد حيز التنفيذ مطلع عام 2023م، ليحل محل النظام السابق، بهدف تيسير ممارسة الأعمال وتحفيز الاستثمار وتعزيز حوكمة الشركات.

## شركة المساهمة المبسطة
استحدث النظام شكلًا جديدًا هو شركة المساهمة المبسطة، الذي يمنح المؤسسين مرونة أكبر في تنظيم الشركة وإدارتها، ويناسب بوجه خاص الشركات الناشئة ورواد الأعمال.

## مرونة أكبر في تنظيم علاقة الشركاء
أتاح النظام للشركاء مساحة أوسع لتنظيم علاقتهم في عقد التأسيس والنظام الأساس، مثل الشروط المتعلقة بنقل الحصص والأسهم وآليات حل الخلافات.

## الشركات العائلية
أتاح النظام إمكانية إعداد ميثاق عائلي ينظم ملكية الشركة العائلية وإدارتها وطريقة العمل فيها وتوزيع أرباحها، بما يسهم في استمرارية الشركات العائلية عبر الأجيال.

## ماذا يعني ذلك للشركات القائمة؟
ينبغي للشركات القائمة مراجعة عقود تأسيسها وأنظمتها الأساس للتأكد من توافقها مع أحكام النظام الجديد خلال المهلة النظامية المحددة، ويُستحسن الاستعانة بمستشار قانوني لتحديد التعديلات المطلوبة.`,
    content_en: `The new Companies Law came into force in early 2023, replacing the previous law with the aim of easing business, encouraging investment and strengthening corporate governance.

## The simplified joint stock company
The law introduced a new form, the simplified joint stock company, giving founders more flexibility in organising and managing the company — well suited to start-ups and entrepreneurs.

## More flexibility between partners
Partners have more room to organise their relationship in the articles of association and by-laws, such as conditions on share transfers and dispute-resolution mechanisms.

## Family businesses
The law allows a family charter governing the ownership, management and profit distribution of family companies, supporting their continuity across generations.

## What this means for existing companies
Existing companies should review their constitutional documents to ensure they comply with the new law within the statutory period, ideally with the help of legal counsel.`,
  },
  {
    id: id("d", 3), slug: "before-signing-residential-lease", category_id: id("c", 3), cover_url: null, is_published: true,
    published_at: "2026-10-22T08:00:00.000Z",
    title_ar: "قبل توقيع عقد الإيجار السكني: نقاط يجب الانتباه لها",
    title_en: "Before Signing a Residential Lease: Points to Check",
    excerpt_ar: "خطوات عملية للمؤجر والمستأجر قبل توقيع عقد الإيجار، ولماذا يُعد توثيق العقد عبر منصة إيجار مهمًا.",
    excerpt_en: "Practical steps for landlords and tenants before signing a lease, and why documenting it on the Ejar platform matters.",
    content_ar: `يُعد عقد الإيجار من أكثر العقود تداولًا، ومع ذلك تنشأ كثير من النزاعات بسبب إغفال تفاصيل كان يمكن تنظيمها منذ البداية.

## توثيق العقد إلكترونيًا
أصبح توثيق عقود الإيجار عبر منصة إيجار هو الإطار المعتمد لتنظيم العلاقة الإيجارية في المملكة، ويمنح العقد الموثق قوة السند التنفيذي، مما يسهّل على الطرفين المطالبة بحقوقهما عند الإخلال.

## تحقق من البيانات الأساسية
تأكد من صحة بيانات الطرفين والعقار، ومن صفة المؤجر سواء كان المالك أو وكيلًا عنه بموجب وكالة سارية.

## الالتزامات المالية
حدد قيمة الأجرة ومواعيد سدادها بدقة، وبيّن من يتحمل رسوم الخدمات والصيانة وفواتير المرافق، وطريقة التعامل مع مبلغ الضمان إن وجد.

## حالة العقار والتجديد
يُستحسن توثيق حالة العقار عند التسليم بالصور، والاتفاق مسبقًا على آلية التجديد أو عدم التجديد ومدة الإشعار المطلوبة.`,
    content_en: `Leases are among the most common contracts, yet many disputes arise from details that could have been settled from the start.

## Electronic documentation
Documenting leases on the Ejar platform is now the approved framework for tenancy relationships in the Kingdom, and a documented lease has the force of an enforceable instrument, making it easier for either party to claim their rights.

## Check the basics
Verify the parties' and property details, and the landlord's capacity — owner or agent under a valid power of attorney.

## Financial obligations
Set the rent and payment dates precisely, state who bears service, maintenance and utility charges, and how any deposit is handled.

## Condition and renewal
Record the property's condition at handover with photos, and agree in advance on renewal and the required notice period.`,
  },
  {
    id: id("d", 4), slug: "custody-personal-status-law", category_id: id("c", 4), cover_url: null, is_published: true,
    published_at: "2026-10-08T08:00:00.000Z",
    title_ar: "الحضانة في نظام الأحوال الشخصية: مبادئ عامة",
    title_en: "Custody under the Personal Status Law: General Principles",
    excerpt_ar: "تعرف على المبدأ الذي تقوم عليه أحكام الحضانة، وكيف تراعي المحاكم مصلحة المحضون عند الفصل في النزاع.",
    excerpt_en: "The principle behind custody rules, and how courts consider the child's best interest when deciding disputes.",
    content_ar: `صدر نظام الأحوال الشخصية في المملكة ليجمع الأحكام المتعلقة بالأسرة في نصوص واضحة، ومن أبرز ما نظّمه أحكام الحضانة.

## مصلحة المحضون أولًا
يقوم تنظيم الحضانة على مبدأ أساسي هو مراعاة مصلحة المحضون، فالحضانة شُرعت لحفظ الطفل ورعايته وتربيته، وللمحكمة أن تقرر ما تراه محققًا لهذه المصلحة بحسب ظروف كل حالة.

## ترتيب المستحقين للحضانة
حدد النظام ترتيبًا لمن يستحق الحضانة، تأتي فيه الأم أولًا ثم الأب ثم غيرهما وفق الترتيب الوارد في النظام، مع اشتراط توافر شروط الأهلية في الحاضن، وللمحكمة الخروج عن هذا الترتيب إذا اقتضت مصلحة المحضون ذلك.

## الزيارة والنفقة
لا تُسقط الحضانة حق الطرف الآخر في زيارة المحضون والتواصل معه، كما تبقى نفقة المحضون التزامًا قائمًا وفق ما ينظمه النظام.

## أهمية الاستشارة المبكرة
تختلف قضايا الحضانة باختلاف الوقائع، لذلك يُنصح بالاستشارة القانونية قبل رفع الدعوى، ومحاولة الوصول إلى اتفاق ودي يُصادق عليه متى كان ذلك ممكنًا.`,
    content_en: `The Personal Status Law consolidated family rules in the Kingdom into clear provisions, custody being among the most important.

## The child's interest comes first
Custody rules rest on one core principle: the best interest of the child. The court may decide whatever serves that interest according to the circumstances of each case.

## Order of entitlement
The law sets an order of those entitled to custody, beginning with the mother and then the father, followed by others as listed, provided the custodian meets the eligibility conditions. The court may depart from this order where the child's interest requires.

## Visitation and maintenance
Custody does not remove the other parent's right to visit and communicate with the child, and the child's maintenance remains an ongoing obligation.

## Seek advice early
Custody cases differ by their facts, so legal advice before filing is recommended, along with efforts to reach an amicable agreement where possible.`,
  },
];

/** Intentionally empty: only publish genuine client feedback with permission. */
export const seedTestimonials: Testimonial[] = [];
