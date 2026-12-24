import { FormEvent, useEffect, useState } from "react";
import { CalendarPlus, CheckCircle2, MessageCircle, Mic, Stethoscope } from "lucide-react";
import {
  CLINIC_HOURS,
  CLINIC_PHONE_DISPLAY,
  CLINIC_PHONE_TEL,
  HERO_SELECT_OPTIONS,
  buildWhatsAppBookingUrl,
  isValidEgyptianPhone,
} from "../data/clinicData";

interface HeroSectionProps {
  onOpenBooking: (specialty?: string) => void;
  onStartVoice: () => void;
}

export function HeroSection({ onOpenBooking, onStartVoice }: HeroSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(HERO_SELECT_OPTIONS[0]);
  const [error, setError] = useState("");
  const [submittedUrl, setSubmittedUrl] = useState("");
  const [patientCount, setPatientCount] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = 15500;
    if (prefersReduced) {
      setPatientCount(target);
      return;
    }
    let frameId = 0;
    const duration = 900;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setPatientCount(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError("يرجى إدخال الاسم بالكامل.");
      return;
    }
    if (!isValidEgyptianPhone(trimmedPhone)) {
      setError("يرجى إدخال رقم موبايل صحيح.");
      return;
    }

    setError("");
    const url = buildWhatsAppBookingUrl(trimmedName, trimmedPhone, service);
    setSubmittedUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="home" className="relative gradient-hero text-white pt-12 pb-16 lg:py-20 overflow-hidden">
      {/* Subtle architectural radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-brand-red-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-0 w-[480px] h-[480px] rounded-full bg-blue-400/10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Right Column: Proposition & Primary Action */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6 text-center lg:text-right">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs sm:text-sm font-semibold text-blue-100">
              <span>{CLINIC_HOURS}</span>
              <span aria-hidden="true" className="text-blue-300/60">·</span>
              <a
                href={`tel:${CLINIC_PHONE_TEL}`}
                dir="ltr"
                className="font-mono hover:text-white transition-colors"
              >
                {CLINIC_PHONE_DISPLAY}
              </a>
            </div>

            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-black leading-[1.22] text-balance">
              صحتك أولويتنا في{" "}
              <span className="text-red-400">عيادات ماكس هيلث</span> التخصصية
            </h1>

            <p className="text-blue-100/90 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto lg:mx-0">
              نجمع بين نخبة من أفضل الاستشاريين والأطباء في مختلف التخصصات، مع أحدث الأجهزة
              التشخيصية والعلاجية، لنقدم لك ولعائلتك تجربة طبية آمنة ومريحة بأعلى معايير التعقيم
              العالمية.
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-2">
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="gradient-red text-white px-7 py-3.5 rounded-xl font-extrabold text-base hover:opacity-95 transition-opacity flex items-center gap-2.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <CalendarPlus className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>احجز كشفك الآن</span>
              </button>

              <button
                type="button"
                onClick={onStartVoice}
                className="bg-white/10 hover:bg-white/20 border border-white/25 text-white px-6 py-3.5 rounded-xl font-bold text-base transition-colors flex items-center gap-2.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Mic className="w-5 h-5 text-red-300 shrink-0" aria-hidden="true" />
                <span>تحدث مع المساعد الصوتي</span>
              </button>
            </div>
          </div>

          {/* Left Column: Quick Booking Card */}
          <div className="lg:col-span-5 flex">
            <div className="w-full bg-white text-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6 pb-5 border-b border-slate-100">
                  <div className="w-12 h-12 rounded-xl bg-brand-blue-50 text-brand-blue-700 flex items-center justify-center shrink-0">
                    <Stethoscope className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-black text-xl text-brand-blue-900">احجز موعدك في دقيقة</h2>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5">
                      حجز سريع · تأكيد مباشر عبر واتساب
                    </p>
                  </div>
                </div>

                {submittedUrl ? (
                  <div className="py-6 text-center space-y-4">
                    <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-brand-blue-900">تم تجهيز طلب الحجز</h3>
                      <p className="text-sm text-slate-600 mt-1">
                        تم فتح واتساب لإرسال تفاصيل حجزك لعيادة {service}.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2.5 pt-2">
                      <a
                        href={submittedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>إعادة فتح واتساب</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedUrl("");
                          setName("");
                          setPhone("");
                        }}
                        className="text-xs font-bold text-slate-500 hover:text-brand-blue-800 py-2 cursor-pointer"
                      >
                        إجراء حجز جديد
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                      <label htmlFor="hero-name" className="block text-xs font-bold text-slate-700 mb-1.5">
                        الاسم بالكامل
                      </label>
                      <input
                        id="hero-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="أدخل اسمك هنا"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-brand-blue-600 focus:bg-white focus:outline-none text-sm font-semibold transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="hero-phone" className="block text-xs font-bold text-slate-700 mb-1.5">
                        رقم الموبايل
                      </label>
                      <input
                        id="hero-phone"
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01xxxxxxxxx"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-brand-blue-600 focus:bg-white focus:outline-none text-sm font-mono font-medium text-right transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="hero-service" className="block text-xs font-bold text-slate-700 mb-1.5">
                        اختر التخصص
                      </label>
                      <select
                        id="hero-service"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-brand-blue-600 focus:bg-white focus:outline-none text-sm font-semibold transition-colors"
                      >
                        {HERO_SELECT_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    {error && (
                      <p role="alert" className="text-xs font-bold text-brand-red-600">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full gradient-red text-white py-3.5 rounded-xl font-extrabold text-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>تأكيد الحجز عبر واتساب</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Metric Trust Strip below the Hero Split */}
        <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 text-center lg:text-right">
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono tabular-nums-clean" dir="ltr">
              +{patientCount.toLocaleString("en-US")}
            </div>
            <div className="text-xs sm:text-sm text-blue-100/80 mt-1">مريض وثق بنا</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-red-400 font-mono tabular-nums-clean" dir="ltr">
              +12
            </div>
            <div className="text-xs sm:text-sm text-blue-100/80 mt-1">تخصص طبي واستشاري</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono tabular-nums-clean" dir="ltr">
              99%
            </div>
            <div className="text-xs sm:text-sm text-blue-100/80 mt-1">نسبة رضا المرضى</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white">10 ص – 11 م</div>
            <div className="text-xs sm:text-sm text-blue-100/80 mt-1">مواعيد العمل يومياً</div>
          </div>
        </div>
      </div>
    </section>
  );
}
