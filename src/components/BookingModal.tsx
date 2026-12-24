import { FormEvent, useEffect, useState } from "react";
import { CalendarCheck, CheckCircle2, MessageCircle, X } from "lucide-react";
import {
  HERO_SELECT_OPTIONS,
  buildWhatsAppBookingUrl,
  isValidEgyptianPhone,
  type BookingPayload,
} from "../data/clinicData";

interface BookingModalProps {
  isOpen: boolean;
  initialPayload?: BookingPayload | null;
  onClose: () => void;
}

export function BookingModal({ isOpen, initialPayload, onClose }: BookingModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(HERO_SELECT_OPTIONS[0]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");

  useEffect(() => {
    if (isOpen) {
      setService(
        initialPayload?.specialty && HERO_SELECT_OPTIONS.includes(initialPayload.specialty)
          ? initialPayload.specialty
          : HERO_SELECT_OPTIONS[0],
      );
      setName(initialPayload?.patientName ?? "");
      setPhone(initialPayload?.phone ?? "");
      setNotes(initialPayload?.notes ?? "");
      setError("");
      setWhatsappUrl("");
    }
  }, [isOpen, initialPayload]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("يرجى إدخال اسم المريض.");
      return;
    }
    if (!isValidEgyptianPhone(phone.trim())) {
      setError("يرجى إدخال رقم موبايل صحيح.");
      return;
    }
    setError("");
    const url = buildWhatsAppBookingUrl(name.trim(), phone.trim(), service, notes);
    setWhatsappUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative animate-fade-in">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة الحجز"
          className="absolute top-5 left-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-brand-red-50 text-brand-red-600 flex items-center justify-center shrink-0">
            <CalendarCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 id="booking-modal-title" className="font-black text-xl text-brand-blue-900">
              حجز موعد كشف
            </h3>
            <p className="text-xs text-slate-500 font-semibold">عيادات ماكس هيلث التخصصية</p>
          </div>
        </div>

        {whatsappUrl ? (
          <div className="py-5 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-lg font-black text-brand-blue-900">جاهز للتأكيد عبر واتساب</h4>
              <p className="text-sm text-slate-600 mt-1">
                تم إعداد رسالة حجزك في <strong>{service}</strong> باسم {name}.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>فتح واتساب لإرسال الطلب</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-bold text-slate-500 hover:text-brand-blue-800 py-2 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="modal-name" className="block text-xs font-bold text-slate-700 mb-1">
                اسم المريض
              </label>
              <input
                id="modal-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم ثلاثي"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-brand-blue-600 focus:bg-white focus:outline-none text-sm font-semibold"
              />
            </div>

            <div>
              <label htmlFor="modal-phone" className="block text-xs font-bold text-slate-700 mb-1">
                رقم الموبايل
              </label>
              <input
                id="modal-phone"
                type="tel"
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01xxxxxxxxx"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-brand-blue-600 focus:bg-white focus:outline-none text-sm font-mono text-right"
              />
            </div>

            <div>
              <label htmlFor="modal-service" className="block text-xs font-bold text-slate-700 mb-1">
                التخصص المطلوب
              </label>
              <select
                id="modal-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-brand-blue-600 focus:bg-white focus:outline-none text-sm font-semibold"
              >
                {HERO_SELECT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="modal-notes" className="block text-xs font-bold text-slate-700 mb-1">
                ملاحظات إضافية (اختياري)
              </label>
              <textarea
                id="modal-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="اليوم أو الموعد المناسب لك..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-brand-blue-600 focus:bg-white focus:outline-none text-sm font-semibold resize-none"
              />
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
              <span>إرسال طلب الحجز عبر واتساب</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
