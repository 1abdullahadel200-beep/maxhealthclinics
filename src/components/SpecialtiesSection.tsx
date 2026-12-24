import { useState } from "react";
import {
  Activity,
  ArrowLeft,
  Baby,
  Bone,
  FlaskConical,
  HeartPulse,
  Sparkles,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import {
  SPECIALTIES,
  SPECIALTY_FILTERS,
  type SpecialtyCategory,
  type SpecialtyItem,
} from "../data/clinicData";

interface SpecialtiesSectionProps {
  onSelectSpecialty: (specialtyTitle: string) => void;
}

function renderSpecialtyIcon(id: string) {
  const iconClass = "w-6 h-6";
  switch (id) {
    case "cardiology":
      return <HeartPulse className={iconClass} aria-hidden="true" />;
    case "dentistry":
      return <Activity className={iconClass} aria-hidden="true" />;
    case "pediatrics":
      return <Baby className={iconClass} aria-hidden="true" />;
    case "internal":
      return <Stethoscope className={iconClass} aria-hidden="true" />;
    case "orthopedics":
      return <Bone className={iconClass} aria-hidden="true" />;
    case "dermatology":
      return <Sparkles className={iconClass} aria-hidden="true" />;
    case "obgyn":
      return <UserCheck className={iconClass} aria-hidden="true" />;
    case "lab":
      return <FlaskConical className={iconClass} aria-hidden="true" />;
    default:
      return <Stethoscope className={iconClass} aria-hidden="true" />;
  }
}

export function SpecialtiesSection({ onSelectSpecialty }: SpecialtiesSectionProps) {
  const [activeFilter, setActiveFilter] = useState<SpecialtyCategory>("all");

  const visibleItems: SpecialtyItem[] =
    activeFilter === "all"
      ? SPECIALTIES
      : SPECIALTIES.filter((item) => item.category === activeFilter);

  return (
    <section id="services" className="py-16 lg:py-24 bg-[#f8fafc] border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-brand-red-600 font-bold text-sm mb-2">التخصصات والخدمات</p>
            <h2 className="text-3xl sm:text-4xl font-black text-brand-blue-900 leading-tight text-balance">
              خدماتنا الطبية المتخصصة
            </h2>
            <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
              اختر التخصص المناسب لحالتك واحجز موعدك مباشرة مع أفضل الاستشاريين.
            </p>
          </div>

          {/* Interactive Filter Segmented Control */}
          <div
            role="tablist"
            aria-label="تصفية التخصصات الطبية"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit"
          >
            {SPECIALTY_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? "bg-white text-brand-blue-900 shadow-sm"
                      : "text-slate-600 hover:text-brand-blue-900"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleItems.map((item) => {
            const isRed = item.accent === "red";
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-brand-blue-600/40 transition-colors flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                        isRed
                          ? "bg-brand-red-50 text-brand-red-600 group-hover:bg-brand-red-600 group-hover:text-white"
                          : "bg-brand-blue-50 text-brand-blue-700 group-hover:bg-brand-blue-700 group-hover:text-white"
                      }`}
                    >
                      {renderSpecialtyIcon(item.id)}
                    </div>
                    <span className="font-mono text-xs font-medium text-slate-400 tabular-nums-clean">
                      {item.index}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-brand-blue-900 mb-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">{item.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSpecialty(item.title)}
                  className="pt-4 border-t border-slate-100 text-brand-blue-700 font-bold text-sm flex items-center justify-between w-full group-hover:text-brand-red-600 transition-colors cursor-pointer"
                >
                  <span>احجز في العيادة</span>
                  <ArrowLeft
                    className="w-4 h-4 transition-transform group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
