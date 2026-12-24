import { useCallback, useState } from "react";
import { MessageCircle } from "lucide-react";
import { BookingModal } from "./components/BookingModal";
import { HeroSection } from "./components/HeroSection";
import {
  AboutSection,
  ContactSection,
  FaqSection,
  Footer,
  TestimonialsSection,
  WhyUsSection,
} from "./components/InfoSections";
import { LiveAssistantSection } from "./components/LiveAssistantSection";
import { Navbar } from "./components/Navbar";
import { SpecialtiesSection } from "./components/SpecialtiesSection";
import { CLINIC_WHATSAPP, type BookingPayload } from "./data/clinicData";

export default function App() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPayload, setBookingPayload] = useState<BookingPayload | null>(null);
  const [voiceStartNonce, setVoiceStartNonce] = useState(0);

  const openBooking = useCallback((payload?: string | BookingPayload) => {
    if (typeof payload === "string") {
      setBookingPayload({ specialty: payload });
    } else if (payload) {
      setBookingPayload(payload);
    } else {
      setBookingPayload(null);
    }
    setBookingOpen(true);
  }, []);

  const handleStartVoice = useCallback(() => {
    setVoiceStartNonce((n) => n + 1);
  }, []);

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-800">
      <Navbar onOpenBooking={(specialty) => openBooking(specialty)} />

      <main className="flex-1">
        <HeroSection
          onOpenBooking={(specialty) => openBooking(specialty)}
          onStartVoice={handleStartVoice}
        />
        <AboutSection />
        <SpecialtiesSection onSelectSpecialty={(title) => openBooking(title)} />
        <LiveAssistantSection
          onOpenBooking={(payload) => openBooking(payload)}
          voiceStartNonce={voiceStartNonce}
        />
        <WhyUsSection />
        <TestimonialsSection />
        <FaqSection />
        <ContactSection />
      </main>

      <Footer />

      {/* Compact floating WhatsApp shortcut */}
      <a
        href={`https://wa.me/${CLINIC_WHATSAPP}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل معنا عبر واتساب"
        title="تواصل معنا عبر واتساب"
        className="fixed bottom-5 left-5 z-40 w-13 h-13 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-105"
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
      </a>

      <BookingModal
        isOpen={bookingOpen}
        initialPayload={bookingPayload}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}
