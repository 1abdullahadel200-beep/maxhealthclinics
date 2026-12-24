export const CLINIC_WHATSAPP = "201520135373";
export const CLINIC_PHONE_DISPLAY = "+20 152 013 5373";
export const CLINIC_PHONE_TEL = "+201520135373";
export const CLINIC_HOURS = "يومياً من 10 صباحاً حتى 11 مساءً";
export const CLINIC_ADDRESS =
  "يتم وضع العنوان التفصيلي هنا - (نسخة تجريبية لعيادات ماكس هيلث التخصصية)";

export type SpecialtyCategory = "all" | "internal" | "ortho" | "care";

export interface SpecialtyItem {
  id: string;
  index: string;
  title: string;
  description: string;
  category: Exclude<SpecialtyCategory, "all">;
  accent: "red" | "blue";
  featured?: boolean;
}

export const SPECIALTIES: SpecialtyItem[] = [
  {
    id: "cardiology",
    index: "01",
    title: "القلب والأوعية الدموية",
    description:
      "رسم قلب، إيكو، متابعة ضغط الدم، وتشخيص وعلاج أمراض القلب بدقة عالية.",
    category: "internal",
    accent: "red",
    featured: true,
  },
  {
    id: "dentistry",
    index: "02",
    title: "طب وتجميل الأسنان",
    description:
      "زراعة الأسنان، التقويم، حشو العصب، تبييض الأسنان، وعناية خاصة بأسنان الأطفال.",
    category: "care",
    accent: "blue",
  },
  {
    id: "pediatrics",
    index: "03",
    title: "الأطفال وحديثي الولادة",
    description:
      "متابعة النمو والتغذية، علاج أمراض الصدر والحساسية، والتطعيمات الدورية.",
    category: "internal",
    accent: "red",
  },
  {
    id: "internal",
    index: "04",
    title: "الباطنة والجهاز الهضمي",
    description:
      "متابعة مرضى السكر والضغط، أمراض القولون والمعدة، والفحوصات الدورية الشاملة.",
    category: "internal",
    accent: "blue",
  },
  {
    id: "orthopedics",
    index: "05",
    title: "العظام والمفاصل",
    description:
      "علاج آلام العمود الفقري والمفاصل، إصابات الملاعب، والخشونة بأحدث البروتوكولات.",
    category: "ortho",
    accent: "blue",
  },
  {
    id: "dermatology",
    index: "06",
    title: "الجلدية والتجميل والليزر",
    description:
      "علاج أمراض البشرة والشعر، جلسات النضارة، والليزر الطبي بأحدث الأجهزة الآمنة.",
    category: "care",
    accent: "red",
  },
  {
    id: "obgyn",
    index: "07",
    title: "النساء والتوليد",
    description:
      "متابعة الحمل بالسونار، رعاية صحة المرأة، واستشارات طبية متخصصة بخصوصية تامة.",
    category: "ortho",
    accent: "blue",
  },
  {
    id: "lab",
    index: "08",
    title: "التحاليل والفحوصات الطبية",
    description:
      "معمل متكامل لسرعة ودقة النتائج، مع إمكانية إرسال النتيجة عبر الواتساب.",
    category: "care",
    accent: "red",
  },
];

export const HERO_SELECT_OPTIONS = SPECIALTIES.map((s) => s.title);

export const SPECIALTY_FILTERS: { id: SpecialtyCategory; label: string }[] = [
  { id: "all", label: "جميع التخصصات" },
  { id: "internal", label: "القلب والباطنة والأطفال" },
  { id: "ortho", label: "العظام والنساء" },
  { id: "care", label: "الأسنان والجلدية والمعمل" },
];

export interface QuickPrompt {
  id: string;
  label: string;
  question: string;
  answer: string;
}

export const QUICK_PROMPTS: QuickPrompt[] = [
  {
    id: "hours",
    label: "مواعيد العمل",
    question: "مواعيد العمل",
    answer:
      "نستقبلكم يومياً في عيادات ماكس هيلث من الساعة 10 صباحاً وحتى 11 مساءً، ويفضل الحجز المسبق لتقليل وقت الانتظار.",
  },
  {
    id: "specialties",
    label: "التخصصات المتاحة",
    question: "التخصصات المتاحة",
    answer:
      "تضم عياداتنا تخصصات: القلب والباطنة، طب وتجميل الأسنان، الأطفال، العظام، الجلدية والليزر، النساء والتوليد، بالإضافة لمعمل التحاليل.",
  },
  {
    id: "booking",
    label: "طريقة الحجز",
    question: "طريقة الحجز",
    answer:
      "تقدر تحجز فوراً بالضغط على زر (احجز موعدك الآن) أو بالتواصل المباشر معانا على الرقم +201520135373 اتصال أو واتساب.",
  },
  {
    id: "hygiene",
    label: "التعقيم والأمان",
    question: "معايير التعقيم",
    answer:
      "نطبق في Max Health أعلى معايير التعقيم العالمية للأدوات والعيادات، مع استخدام أدوات أحادية الاستخدام لكل مريض لضمان أقصى درجات الأمان.",
  },
  {
    id: "pricing",
    label: "الأسعار والعروض",
    question: "الاستفسار عن الأسعار",
    answer:
      "أسعار الكشوفات والخدمات تختلف حسب التخصص. تواصل معنا عبر الواتساب لتوضيح كافة التفاصيل والعروض المتاحة حالياً.",
  },
];

export const VOICE_OPTIONS = [
  { id: "Zephyr", label: "صوت زفير (هادئ وودود)" },
  { id: "Kore", label: "صوت كوري (واضح واحترافي)" },
  { id: "Puck", label: "صوت باك (نشيط ومباشر)" },
  { id: "Charon", label: "صوت شارون (رصين وعميق)" },
  { id: "Aoede", label: "صوت أيودي (دافئ ومريح)" },
] as const;

export const VOICE_SUGGESTIONS = [
  "إيه مواعيد عمل العيادة؟",
  "عايز أحجز في عيادة الأسنان",
  "ابني عنده سخونية، أروح أي عيادة؟",
  "إزاي أستلم نتيجة التحاليل؟",
];

export const WHY_US_ITEMS = [
  {
    id: "doctors",
    title: "فريق طبي متخصص",
    description: "نخبة من الاستشاريين والأخصائيين أصحاب الخبرة الطويلة.",
    icon: "doctor",
  },
  {
    id: "sterilization",
    title: "أعلى درجات التعقيم",
    description: "التزام صارم ببروتوكولات التعقيم ومكافحة العدوى العالمية.",
    icon: "shield",
  },
  {
    id: "wait-time",
    title: "أقل وقت انتظار",
    description: "نظام حجز إلكتروني منظم يحترم وقتك ويمنع الزحام.",
    icon: "clock",
  },
  {
    id: "privacy",
    title: "خصوصية وراحة تامة",
    description: "عيادات مجهزة بأرقى مستوى لضمان خصوصيتك وراحتك النفسية.",
    icon: "heart",
  },
] as const;

export const TESTIMONIALS = [
  {
    name: "أحمد محمود",
    visit: "زيارة عيادة الباطنة",
    quote:
      "مكان محترم جداً ونضيف، والمواعيد مظبوطة من غير انتظار طويل. الدكاترة ذوق جداً وبيسمعوا للمريض باهتمام.",
  },
  {
    name: "دينا عبد الرحمن",
    visit: "عيادة الأطفال والأسنان",
    quote:
      "تجربة ممتازة في عيادة الأطفال والأسنان، تعقيم فوق الممتاز وتعامل راقي من فريق الاستقبال.",
  },
  {
    name: "كريم طارق",
    visit: "حجز عبر واتساب",
    quote:
      "حجزت عن طريق الواتساب واتأكد الموعد في دقايق، والخدمة الطبية على أعلى مستوى. بالتوفيق دائماً.",
  },
];

export const FAQ_ITEMS = [
  {
    question: "هل لازم أحجز موعد مسبق قبل الحضور للعيادة؟",
    answer:
      "يفضل الحجز المسبق عبر الموقع أو الواتساب (+201520135373) لضمان دخولك في الموعد المحدد بدون انتظار، كما نستقبل حالات الطوارئ مباشرة.",
  },
  {
    question: "ما هي مواعيد العمل الرسمية في عيادات ماكس هيلث؟",
    answer:
      "العيادات مفتوحة يومياً من الساعة 10 صباحاً حتى الساعة 11 مساءً، ويمكنك التواصل معنا في أي وقت لتنسيق الموعد المناسب لك.",
  },
  {
    question: "هل يوجد متابعة بعد الكشف أو الاستشارة؟",
    answer:
      "بالتأكيد! نحرص على متابعة الحالة الطبية مع المريض والتأكد من تحسن الأعراض أو مراجعة نتائج التحاليل بشكل مستمر.",
  },
];

export interface BookingPayload {
  specialty: string;
  patientName?: string;
  phone?: string;
  notes?: string;
}

export function buildWhatsAppBookingUrl(
  name: string,
  phone: string,
  service: string,
  notes = "",
): string {
  let text = `مرحباً عيادات ماكس هيلث التخصصية (Max Health)\nأرغب في حجز موعد كشف:\n- الاسم: ${name}\n- رقم الموبايل: ${phone}\n- التخصص: ${service}`;
  if (notes.trim()) {
    text += `\n- ملاحظات: ${notes.trim()}`;
  }
  return `https://wa.me/${CLINIC_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export function isValidEgyptianPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}
