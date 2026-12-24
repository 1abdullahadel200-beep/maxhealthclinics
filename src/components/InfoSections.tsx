import { useState } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  HeartHandshake,
  HeartPulse,
  Hourglass,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  UserRoundCheck,
} from "lucide-react";
import {
  CLINIC_ADDRESS,
  CLINIC_HOURS,
  CLINIC_PHONE_DISPLAY,
  CLINIC_PHONE_TEL,
  CLINIC_WHATSAPP,
  FAQ_ITEMS,
  TESTIMONIALS,
  WHY_US_ITEMS,
} from "../data/clinicData";

export function AboutSection() {
  return (
    <section id="about" className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="gradient-hero rounded-2xl p-8 sm:p-10 text-white relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-36 h-36 bg-brand-red-500/20 rounded-full blur-2xl"
            />
            <HeartPulse className="w-11 h-11 text-red-400 mb-6" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-black mb-4">
              رؤيتنا ورسالتنا في Max Health
            </h2>
            <p className="text-blue-100 leading-relaxed mb-8 text-sm sm:text-base">
              نسعى لأن نكون الوجهة الطبية الأولى والأكثر ثقة في المنطقة من خلال تقديم رعاية صحية
              متكاملة ترتكز على الدقة في التشخيص، الحداثة في العلاج، والاهتمام الإنساني بكل مريض.
            </p>
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/15">
              <div>
                <div className="font-black text-red-400 text-lg mb-1">أحدث التقنيات</div>
                <p className="text-xs sm:text-sm text-blue-100/90">أجهزة تشخيص وعلاج متطورة</p>
              </div>
              <div>
                <div className="font-black text-red-400 text-lg mb-1">تعقيم 100%</div>
                <p className="text-xs sm:text-sm text-blue-100/90">أعلى معايير مكافحة العدوى</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <p className="text-brand-red-600 font-bold text-sm">مرحباً بكم في عيادات ماكس هيلث</p>
            <h2 className="text-3xl sm:text-4xl font-black text-brand-blue-900 leading-snug text-balance">
              رعاية طبية شاملة لكل أفراد عائلتك تحت سقف واحد
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              في عيادات ماكس هيلث التخصصية، نؤمن بأن راحة المريض وثقته هي أساس رحلة الشفاء. لذلك
              وفرنا لك بيئة طبية هادئة، نظام مواعيد منظم يقلل وقت الانتظار، وفريقاً من الأطباء
              والاستشاريين المتخصصين.
            </p>
            <ul className="space-y-3.5 pt-2 font-bold text-slate-700 text-sm sm:text-base">
              {[
                "تشخيص دقيق وخطط علاجية مخصصة لكل حالة",
                "متابعة مستمرة للحالات بعد الكشف عبر الهاتف والواتساب",
                "أسعار مناسبة وشفافية كاملة في تكلفة الخدمات",
              ].map((line) => (
                <li key={line} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-brand-red-50 text-brand-red-600 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyUsSection() {
  const renderIcon = (icon: (typeof WHY_US_ITEMS)[number]["icon"]) => {
    switch (icon) {
      case "doctor":
        return <UserRoundCheck className="w-7 h-7" aria-hidden="true" />;
      case "shield":
        return <ShieldCheck className="w-7 h-7" aria-hidden="true" />;
      case "clock":
        return <Hourglass className="w-7 h-7" aria-hidden="true" />;
      case "heart":
        return <HeartHandshake className="w-7 h-7" aria-hidden="true" />;
    }
  };

  return (
    <section id="why-us" className="py-16 lg:py-20 gradient-hero text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-balance">
            ليه تختار عيادات ماكس هيلث؟
          </h2>
          <p className="text-blue-100/85 mt-3 text-sm sm:text-base">
            لأن راحتك وسلامتك هما مقياس نجاحنا الحقيقي
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_US_ITEMS.map((item, idx) => (
            <div
              key={item.id}
              className="bg-white/10 border border-white/15 rounded-2xl p-6 text-center hover:bg-white/15 transition-colors"
            >
              <div
                className={`w-14 h-14 mx-auto rounded-xl flex items-center justify-center mb-4 ${
                  idx % 2 === 0
                    ? "bg-brand-red-600 text-white"
                    : "bg-white text-brand-blue-800"
                }`}
              >
                {renderIcon(item.icon)}
              </div>
              <h3 className="font-black text-lg mb-2">{item.title}</h3>
              <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  return (
    <section className="py-16 lg:py-20 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-brand-red-600 font-bold text-sm">ثقة مرضانا</p>
          <h2 className="text-3xl font-black text-brand-blue-900 mt-2">
            آراء عملائنا في ماكس هيلث
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((review) => (
            <blockquote
              key={review.name}
              className="bg-white p-6 rounded-2xl border border-slate-200/80 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-500 mb-4" aria-label="تقييم 5 من 5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-5">"{review.quote}"</p>
              </div>
              <footer className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-extrabold text-brand-blue-900 text-sm">{review.name}</span>
                <span className="text-slate-500 font-semibold">{review.visit}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 lg:py-20 bg-white border-t border-slate-100">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-brand-blue-900">الأسئلة الشائعة</h2>
          <p className="text-slate-600 mt-2 text-sm">
            إجابات سريعة لأكثر الأسئلة اللي بتوصلنا
          </p>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex justify-between items-center gap-4 p-5 text-right font-extrabold text-brand-blue-900 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base">{item.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-brand-red-600 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed bg-slate-50/50 border-t border-slate-100 pt-3">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  return (
    <section id="contact" className="py-16 bg-[#f1f5f9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid lg:grid-cols-12">
          <div className="lg:col-span-5 p-8 sm:p-10 bg-brand-blue-900 text-white flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-black mb-2">تواصل مع Max Health</h2>
              <p className="text-blue-100/80 text-sm mb-8 leading-relaxed">
                فريق خدمة العملاء جاهز للرد على جميع استفساراتك وتأكيد حجوزاتك.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-brand-red-600 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs text-blue-200 font-semibold">رقم الهاتف والواتساب</div>
                    <a
                      href={`tel:${CLINIC_PHONE_TEL}`}
                      dir="ltr"
                      className="text-lg font-mono font-semibold hover:text-red-300 transition-colors block mt-0.5"
                    >
                      {CLINIC_PHONE_DISPLAY}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-red-400" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs text-blue-200 font-semibold">عنوان العيادات</div>
                    <p className="text-sm font-bold mt-0.5 leading-relaxed">{CLINIC_ADDRESS}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-red-400" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs text-blue-200 font-semibold">ساعات العمل</div>
                    <p className="text-sm font-bold mt-0.5">{CLINIC_HOURS}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-10 pt-6 border-t border-white/15">
              <a
                href={`https://wa.me/${CLINIC_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>تواصل واتساب</span>
              </a>
              <a
                href={`tel:${CLINIC_PHONE_TEL}`}
                className="bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>اتصل الآن</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[360px] bg-slate-200">
            <iframe
              title="موقع عيادات ماكس هيلث التخصصية على الخريطة"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d55251.37709964616!2d31.22344483157724!3d30.05948381032293!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14583fa60b21beeb%3A0x79dfb296e8423bba!2z2KfZhNmC2KfZh9ix2KnYjCDZhdit2KfZgdi42Kkg2KfZhNmC2KfZh9ix2KnigKw!5e0!3m2!1sar!2seg!4v1700000000000!5m2!1sar!2seg"
              className="w-full h-full border-0 min-h-[360px]"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-brand-blue-900 text-blue-100/85 py-8 border-t border-white/10 text-xs sm:text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-right">
        <p className="font-bold">
          © 2026 جميع الحقوق محفوظة لـ{" "}
          <span className="text-white">عيادات ماكس هيلث التخصصية (Max Health Clinics)</span>
        </p>
        <div className="flex items-center gap-4 text-xs font-semibold text-blue-200">
          <a href="#services" className="hover:text-white transition-colors">
            التخصصات
          </a>
          <span aria-hidden="true">·</span>
          <a href="#assistant" className="hover:text-white transition-colors">
            المساعد الصوتي
          </a>
          <span aria-hidden="true">·</span>
          <a href="#contact" className="hover:text-white transition-colors">
            تواصل معنا
          </a>
        </div>
      </div>
    </footer>
  );
}
