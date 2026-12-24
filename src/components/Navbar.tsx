import { useState } from "react";
import { CalendarCheck, Menu, X } from "lucide-react";

interface NavbarProps {
  onOpenBooking: (specialty?: string) => void;
}

const NAV_LINKS = [
  { href: "#about", label: "عن العيادات" },
  { href: "#services", label: "التخصصات" },
  { href: "#assistant", label: "المساعد الصوتي" },
  { href: "#faq", label: "الأسئلة الشائعة" },
  { href: "#contact", label: "تواصل معنا" },
];

export function Navbar({ onOpenBooking }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-[68px]">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#home"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue-700 rounded-lg"
          >
            <svg
              width="36"
              height="36"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="40" height="40" rx="10" fill="#092e59" />
              <rect x="0" y="34" width="40" height="6" rx="3" fill="#e62432" />
              <path
                d="M11 26V13H15L19.5 20.5L24 13H28V26H24.4V18.8L20.4 25.1H18.6L14.6 18.8V26H11Z"
                fill="#ffffff"
              />
              <path d="M29.5 11.5V16.5M27 14H32" stroke="#e62432" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <span className="text-lg sm:text-xl font-black tracking-tight leading-none">
              <span className="text-brand-blue-800">Max Health</span>{" "}
              <span className="text-brand-red-600">Clinics</span>
            </span>
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-7 text-sm font-bold text-slate-700"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 whitespace-nowrap shrink-0 hover:text-brand-blue-700 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-brand-red-600 after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-right"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="gradient-red text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:opacity-95 transition-opacity flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red-600"
            >
              <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>احجز موعدك</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="lg:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-1 shadow-lg"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-3 px-3 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-brand-blue-700 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
