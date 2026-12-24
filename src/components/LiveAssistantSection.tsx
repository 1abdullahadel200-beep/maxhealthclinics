import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CalendarCheck,
  Loader2,
  MessageCircle,
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Send,
  Volume2,
} from "lucide-react";
import {
  CLINIC_PHONE_DISPLAY,
  CLINIC_PHONE_TEL,
  CLINIC_WHATSAPP,
  QUICK_PROMPTS,
  VOICE_OPTIONS,
  VOICE_SUGGESTIONS,
  type BookingPayload,
} from "../data/clinicData";
import {
  PcmAudioPlayer,
  computeRmsLevel,
  downsampleBuffer,
  float32ToPcm16Base64,
} from "../utils/audioPcm";

type AssistantTab = "voice" | "chat";
type VoiceStatus = "idle" | "connecting" | "connected" | "error";

interface TranscriptEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  source: "voice" | "chat";
}

interface LiveAssistantSectionProps {
  onOpenBooking: (payload?: BookingPayload) => void;
  voiceStartNonce: number;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function LiveAssistantSection({
  onOpenBooking,
  voiceStartNonce,
}: LiveAssistantSectionProps) {
  const [activeTab, setActiveTab] = useState<AssistantTab>("voice");
  const [selectedVoice, setSelectedVoice] = useState<string>(VOICE_OPTIONS[0].id);

  // Voice conversation state
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [callSeconds, setCallSeconds] = useState(0);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [voiceTranscript, setVoiceTranscript] = useState<TranscriptEntry[]>([]);
  const [lastBookingNotice, setLastBookingNotice] = useState<BookingPayload | null>(null);

  // Text chat state
  const [chatMessages, setChatMessages] = useState<TranscriptEntry[]>([
    {
      id: "welcome",
      role: "assistant",
      source: "chat",
      text: "أهلاً بك في عيادات ماكس هيلث التخصصية. اختر أحد الاستفسارات السريعة بالأسفل أو اكتب سؤالك وسأرد عليك فوراً.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  // Refs for real-time audio callbacks (avoids stale closures)
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const playerRef = useRef<PcmAudioPlayer | null>(null);
  const mutedRef = useRef(false);
  const micLevelRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const streamingAssistantIdRef = useRef<string | null>(null);
  const streamingUserIdRef = useRef<string | null>(null);
  const voiceScrollRef = useRef<HTMLDivElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const prevNonceRef = useRef(voiceStartNonce);

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    if (voiceScrollRef.current) {
      voiceScrollRef.current.scrollTop = voiceScrollRef.current.scrollHeight;
    }
  }, [voiceTranscript]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isChatLoading]);

  const stopVoiceSession = useCallback((nextStatus: VoiceStatus = "idle") => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify({ type: "close" }));
        } catch {
          // ignore
        }
      }
      ws.close();
    }

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
        processorRef.current.onaudioprocess = null;
      } catch {
        // ignore
      }
      processorRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current && inputCtxRef.current.state !== "closed") {
      inputCtxRef.current.close().catch(() => {});
    }
    inputCtxRef.current = null;

    playerRef.current?.close();
    playerRef.current = null;

    streamingAssistantIdRef.current = null;
    streamingUserIdRef.current = null;
    micLevelRef.current = 0;
    setVoiceLevel(0);
    setIsAssistantSpeaking(false);
    setIsMuted(false);
    setVoiceStatus(nextStatus);
  }, []);

  useEffect(() => {
    return () => {
      stopVoiceSession("idle");
    };
  }, [stopVoiceSession]);

  const startVisualizerLoop = useCallback(() => {
    const loop = () => {
      const outLevel = playerRef.current?.getOutputLevel() ?? 0;
      const inLevel = mutedRef.current ? 0 : micLevelRef.current;
      setVoiceLevel((prev) => prev * 0.72 + Math.max(outLevel, inLevel) * 0.28);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }, []);

  const appendOrUpdateTranscript = useCallback(
    (role: "user" | "assistant", text: string) => {
      const clean = text;
      if (!clean) return;

      const ref = role === "assistant" ? streamingAssistantIdRef : streamingUserIdRef;
      const otherRef = role === "assistant" ? streamingUserIdRef : streamingAssistantIdRef;
      otherRef.current = null;

      setVoiceTranscript((prev) => {
        if (ref.current) {
          return prev.map((entry) =>
            entry.id === ref.current
              ? { ...entry, text: entry.text + clean }
              : entry,
          );
        }
        const id = `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        ref.current = id;
        return [...prev.slice(-24), { id, role, text: clean, source: "voice" }];
      });
    },
    [],
  );

  const startVoiceSession = useCallback(async () => {
    stopVoiceSession("idle");
    setVoiceError("");
    setLastBookingNotice(null);
    setVoiceStatus("connecting");
    setCallSeconds(0);
    setVoiceTranscript([]);

    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceError("متصفحك لا يدعم الوصول للميكروفون. يمكنك استخدام المساعد النصي أو واتساب.");
      setVoiceStatus("error");
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch {
      setVoiceError(
        "لم يتم السماح باستخدام الميكروفون. يرجى السماح بالوصول للميكروفون من إعدادات المتصفح والمحاولة مرة أخرى.",
      );
      setVoiceStatus("error");
      return;
    }

    mediaStreamRef.current = stream;

    const player = new PcmAudioPlayer((speaking) => {
      setIsAssistantSpeaking(speaking);
    });
    player.ensureContext();
    playerRef.current = player;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/live?voice=${encodeURIComponent(selectedVoice)}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string) as {
          type?: string;
          audio?: string;
          text?: string;
          message?: string;
          booking?: BookingPayload;
        };

        if (msg.type === "ready") {
          setVoiceStatus("connected");
          timerRef.current = window.setInterval(() => {
            setCallSeconds((s) => s + 1);
          }, 1000);
          startVisualizerLoop();

          // Start capturing microphone PCM audio and streaming to server
          const audioCtx = new AudioContext();
          inputCtxRef.current = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const processor = audioCtx.createScriptProcessor(4096, 1, 1);
          processorRef.current = processor;

          // Prevent feedback through muted gain node
          const silentGain = audioCtx.createGain();
          silentGain.gain.value = 0;

          processor.onaudioprocess = (audioEvent) => {
            const channelData = audioEvent.inputBuffer.getChannelData(0);
            if (mutedRef.current) {
              micLevelRef.current = 0;
              return;
            }
            micLevelRef.current = computeRmsLevel(channelData);

            if (ws.readyState === WebSocket.OPEN) {
              const downsampled = downsampleBuffer(channelData, audioCtx.sampleRate, 16000);
              const base64 = float32ToPcm16Base64(downsampled);
              ws.send(JSON.stringify({ type: "audio", audio: base64 }));
            }
          };

          source.connect(processor);
          processor.connect(silentGain);
          silentGain.connect(audioCtx.destination);
        } else if (msg.type === "audio" && msg.audio) {
          playerRef.current?.playChunk(msg.audio);
        } else if (msg.type === "interrupted") {
          playerRef.current?.stopAll();
          streamingAssistantIdRef.current = null;
        } else if (msg.type === "turnComplete") {
          streamingAssistantIdRef.current = null;
          streamingUserIdRef.current = null;
        } else if (msg.type === "inputTranscript" && msg.text) {
          appendOrUpdateTranscript("user", msg.text);
        } else if (msg.type === "outputTranscript" && msg.text) {
          appendOrUpdateTranscript("assistant", msg.text);
        } else if (msg.type === "bookingIntent" && msg.booking) {
          setLastBookingNotice(msg.booking);
          onOpenBooking(msg.booking);
        } else if (msg.type === "error") {
          setVoiceError(msg.message || "حدث خطأ في الاتصال الصوتي.");
          stopVoiceSession("error");
        } else if (msg.type === "closed") {
          if (wsRef.current === ws) {
            stopVoiceSession("idle");
          }
        }
      } catch {
        // ignore malformed message
      }
    };

    ws.onerror = () => {
      setVoiceError("تعذر الاتصال بخدمة المحادثة الصوتية. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.");
      stopVoiceSession("error");
    };

    ws.onclose = () => {
      if (wsRef.current === ws) {
        stopVoiceSession("idle");
      }
    };
  }, [appendOrUpdateTranscript, onOpenBooking, selectedVoice, startVisualizerLoop, stopVoiceSession]);

  // Trigger from Hero "تحدث مع المساعد الصوتي" button
  useEffect(() => {
    if (voiceStartNonce !== prevNonceRef.current) {
      prevNonceRef.current = voiceStartNonce;
      setActiveTab("voice");
      document.getElementById("assistant")?.scrollIntoView({ behavior: "smooth" });
      if (voiceStatus !== "connected" && voiceStatus !== "connecting") {
        void startVoiceSession();
      }
    }
  }, [voiceStartNonce, voiceStatus, startVoiceSession]);

  const sendVoiceTextPrompt = (prompt: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      streamingAssistantIdRef.current = null;
      streamingUserIdRef.current = null;
      setVoiceTranscript((prev) => [
        ...prev.slice(-24),
        { id: `user-txt-${Date.now()}`, role: "user", text: prompt, source: "voice" },
      ]);
      wsRef.current.send(JSON.stringify({ type: "text", text: prompt }));
    }
  };

  // Text Chat Handlers
  const handleQuickPrompt = (question: string, answer: string) => {
    setChatError("");
    const now = Date.now();
    setChatMessages((prev) => [
      ...prev,
      { id: `u-${now}`, role: "user", text: question, source: "chat" },
      { id: `a-${now + 1}`, role: "assistant", text: answer, source: "chat" },
    ]);
  };

  const handleChatSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const message = chatInput.trim();
    if (!message || isChatLoading) return;

    setChatError("");
    setChatInput("");
    const userMsg: TranscriptEntry = {
      id: `u-${Date.now()}`,
      role: "user",
      text: message,
      source: "chat",
    };

    const history = chatMessages.slice(-8).map((m) => ({ role: m.role, text: m.text }));
    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        setChatError(data.error || "تعذر الحصول على رد حالياً. حاول مرة أخرى.");
        return;
      }

      setChatMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", text: data.reply!, source: "chat" },
      ]);
    } catch {
      setChatError("حدث خطأ في الشبكة. يرجى المحاولة مرة أخرى أو التواصل عبر واتساب.");
    } finally {
      setIsChatLoading(false);
    }
  };

  const statusLabel = (() => {
    if (voiceStatus === "connecting") return "جاري الاتصال بالمساعد الصوتي...";
    if (voiceStatus === "error") return "تعذر الاتصال الصوتي";
    if (voiceStatus === "connected") {
      if (isAssistantSpeaking) return "المساعد يتحدث الآن";
      if (isMuted) return "الميكروفون مكتوم";
      return "متصل الآن · تفضل بالتحدث";
    }
    return "جاهز لبدء محادثة صوتية مباشرة";
  })();

  const outerScale = voiceStatus === "connected" ? 1 + voiceLevel * 0.36 : 1;
  const midScale = voiceStatus === "connected" ? 1 + voiceLevel * 0.2 : 1;

  return (
    <section id="assistant" className="py-16 lg:py-24 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-brand-blue-700 font-bold text-sm mb-2">خدمة تفاعلية فورية</p>
          <h2 className="text-3xl sm:text-4xl font-black text-brand-blue-900 leading-tight text-balance">
            المساعد الذكي لعيادات ماكس هيلث
          </h2>
          <p className="text-slate-600 mt-3 text-sm sm:text-base">
            تحدث صوتياً بشكل مباشر باللغة العربية أو اكتب استفسارك لتحصل على إجابة فورية أو تجهيز حجزك.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex justify-center mb-6">
          <div
            role="tablist"
            aria-label="وضع المساعد الذكي"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "voice"}
              onClick={() => setActiveTab("voice")}
              className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === "voice"
                  ? "bg-white text-brand-blue-900 shadow-sm"
                  : "text-slate-600 hover:text-brand-blue-900"
              }`}
            >
              <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>محادثة صوتية مباشرة</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "chat"}
              onClick={() => setActiveTab("chat")}
              className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === "chat"
                  ? "bg-white text-brand-blue-900 shadow-sm"
                  : "text-slate-600 hover:text-brand-blue-900"
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>المساعد النصي السريع</span>
            </button>
          </div>
        </div>

        {/* Assistant Shell */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-xl max-w-3xl mx-auto">
          {/* Header */}
          <div className="gradient-hero text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                {activeTab === "voice" ? (
                  <Volume2 className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <MessageSquare className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <h3 className="font-extrabold text-base leading-tight">مساعد Max Health الذكي</h3>
                <p className="text-xs text-blue-100/85 mt-0.5 flex items-center gap-1.5">
                  {voiceStatus === "connected" && activeTab === "voice" ? (
                    <span className="font-mono tabular-nums-clean" dir="ltr">
                      {formatDuration(callSeconds)}
                    </span>
                  ) : null}
                  <span>
                    {activeTab === "voice" ? statusLabel : "متاح الآن للرد على استفساراتك"}
                  </span>
                </p>
              </div>
            </div>

            <a
              href={`tel:${CLINIC_PHONE_TEL}`}
              className="bg-brand-red-600 hover:bg-brand-red-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>اتصال مباشر</span>
            </a>
          </div>

          {activeTab === "voice" ? (
            <div className="bg-white">
              {/* Voice Stage */}
              <div className="px-6 py-8 flex flex-col items-center text-center border-b border-slate-100">
                {/* Interactive Visualizer Orb */}
                <div className="relative w-36 h-36 flex items-center justify-center mb-5">
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-full transition-transform duration-75 ${
                      voiceStatus === "connected"
                        ? isAssistantSpeaking
                          ? "bg-brand-red-500/15"
                          : "bg-brand-blue-600/15"
                        : "bg-slate-100"
                    }`}
                    style={{ transform: `scale(${outerScale})` }}
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-4 rounded-full transition-transform duration-75 ${
                      voiceStatus === "connected"
                        ? isAssistantSpeaking
                          ? "bg-brand-red-500/20"
                          : "bg-brand-blue-600/20"
                        : "bg-slate-200/70"
                    }`}
                    style={{ transform: `scale(${midScale})` }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (voiceStatus === "connected" || voiceStatus === "connecting") {
                        stopVoiceSession("idle");
                      } else {
                        void startVoiceSession();
                      }
                    }}
                    aria-label={
                      voiceStatus === "connected"
                        ? "إنهاء المحادثة الصوتية"
                        : "بدء المحادثة الصوتية"
                    }
                    className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 ${
                      voiceStatus === "connected"
                        ? isAssistantSpeaking
                          ? "bg-brand-red-600 focus-visible:outline-brand-red-600"
                          : "bg-brand-blue-700 focus-visible:outline-brand-blue-700"
                        : voiceStatus === "connecting"
                          ? "bg-brand-blue-600"
                          : "gradient-hero focus-visible:outline-brand-blue-800"
                    }`}
                  >
                    {voiceStatus === "connecting" ? (
                      <Loader2 className="w-8 h-8 animate-spin" aria-hidden="true" />
                    ) : voiceStatus === "connected" ? (
                      <PhoneOff className="w-8 h-8" aria-hidden="true" />
                    ) : (
                      <Mic className="w-8 h-8" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <p className="font-bold text-sm text-brand-blue-900">{statusLabel}</p>
                <p className="text-xs text-slate-500 mt-1 max-w-md">
                  اسأل عن المواعيد، التخصصات الطبية، معايير التعقيم، أو اطلب تجهيز حجز كشف في أي عيادة.
                </p>

                {/* Controls Row */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  {voiceStatus === "connected" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsMuted((prev) => !prev)}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
                          isMuted
                            ? "bg-amber-50 border-amber-300 text-amber-800"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {isMuted ? (
                          <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>{isMuted ? "إلغاء كتم الصوت" : "كتم الميكروفون"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => stopVoiceSession("idle")}
                        className="bg-brand-red-600 hover:bg-brand-red-700 text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <PhoneOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>إنهاء المحادثة</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={voiceStatus === "connecting"}
                        onClick={() => void startVoiceSession()}
                        className="gradient-red disabled:opacity-70 text-white px-6 py-2.5 rounded-xl text-sm font-extrabold flex items-center gap-2 transition-opacity cursor-pointer"
                      >
                        {voiceStatus === "connecting" ? (
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                        ) : (
                          <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {voiceStatus === "connecting"
                            ? "جاري الاتصال..."
                            : "ابدأ المحادثة الصوتية"}
                        </span>
                      </button>

                      <label className="sr-only" htmlFor="voice-persona-select">
                        اختر نبرة الصوت
                      </label>
                      <select
                        id="voice-persona-select"
                        value={selectedVoice}
                        onChange={(e) => setSelectedVoice(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 focus:border-brand-blue-600 focus:outline-none"
                      >
                        {VOICE_OPTIONS.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </>
                  )}
                </div>

                {/* Voice Error Notice */}
                {voiceError && (
                  <div
                    role="alert"
                    className="mt-5 w-full max-w-lg bg-red-50 border border-red-200 text-red-800 rounded-xl p-3.5 text-xs sm:text-sm font-semibold flex items-start gap-2.5 text-right"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-brand-red-600" aria-hidden="true" />
                    <span>{voiceError}</span>
                  </div>
                )}

                {/* Booking Triggered Confirmation */}
                {lastBookingNotice && (
                  <div className="mt-5 w-full max-w-lg bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3.5 text-xs sm:text-sm flex items-center justify-between gap-3 text-right">
                    <span className="font-bold">
                      تم تجهيز حجز في عيادة {lastBookingNotice.specialty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenBooking(lastBookingNotice)}
                      className="text-emerald-800 underline font-extrabold whitespace-nowrap cursor-pointer"
                    >
                      عرض النموذج
                    </button>
                  </div>
                )}
              </div>

              {/* Voice Transcript Panel */}
              <div className="p-5 bg-slate-50/70">
                <div
                  ref={voiceScrollRef}
                  className="h-44 overflow-y-auto chat-scroll space-y-3 bg-white border border-slate-200/80 rounded-xl p-4"
                >
                  {voiceTranscript.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-2">
                      <p className="text-xs sm:text-sm font-semibold">
                        {voiceStatus === "connected"
                          ? "تحدث الآن أو اختر سؤالاً بالأسفل وسيظهر نص المحادثة هنا."
                          : "اضغط على «ابدأ المحادثة الصوتية» لتتحدث مباشرة مع مساعد العيادات."}
                      </p>
                    </div>
                  ) : (
                    voiceTranscript.map((entry) => (
                      <div
                        key={entry.id}
                        className={`flex ${entry.role === "user" ? "justify-start" : "justify-end"}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                            entry.role === "user"
                              ? "bg-brand-blue-700 text-white rounded-tr-sm font-semibold"
                              : "bg-slate-100 text-slate-800 rounded-tl-sm font-medium"
                          }`}
                        >
                          {entry.text}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Starter Voice Prompts */}
                <div className="mt-4">
                  <p className="text-xs font-bold text-slate-500 mb-2">
                    {voiceStatus === "connected"
                      ? "اضغط لإرسال السؤال مباشرة داخل المكالمة:"
                      : "أمثلة لأسئلة يمكنك طرحها صوتياً:"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {VOICE_SUGGESTIONS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => {
                          if (voiceStatus === "connected") {
                            sendVoiceTextPrompt(prompt);
                          } else {
                            setActiveTab("chat");
                            setChatInput(prompt);
                          }
                        }}
                        className="bg-white hover:bg-brand-blue-50 hover:border-brand-blue-600/50 border border-slate-200 text-slate-700 text-xs font-bold px-3 py-2 rounded-lg transition-colors cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Smart Text Chat Tab */
            <div>
              <div
                ref={chatScrollRef}
                className="p-5 h-72 overflow-y-auto chat-scroll space-y-3 bg-white"
              >
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                        msg.role === "user"
                          ? "bg-brand-blue-700 text-white rounded-tr-sm font-semibold"
                          : "bg-slate-100 text-slate-800 rounded-tl-sm font-medium"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {isChatLoading && (
                  <div className="flex justify-end">
                    <div className="bg-slate-100 text-slate-600 rounded-2xl rounded-tl-sm px-4 py-3 text-sm flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>جاري الكتابة...</span>
                    </div>
                  </div>
                )}

                {chatError && (
                  <div
                    role="alert"
                    className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-2.5 text-xs font-bold flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-brand-red-600" aria-hidden="true" />
                    <span>{chatError}</span>
                  </div>
                )}
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-4">
                {/* Free Text Input */}
                <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="اكتب سؤالك عن العيادات أو التخصصات..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-brand-blue-600 focus:outline-none text-sm font-semibold"
                  />
                  <button
                    type="submit"
                    disabled={isChatLoading || !chatInput.trim()}
                    aria-label="إرسال الرسالة"
                    className="bg-brand-blue-800 hover:bg-brand-blue-900 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">إرسال</span>
                  </button>
                </form>

                {/* Preset Quick Reply Buttons */}
                <div>
                  <p className="text-xs font-bold text-slate-500 mb-2">أسئلة سريعة:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {QUICK_PROMPTS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleQuickPrompt(item.question, item.answer)}
                        className="bg-white hover:bg-brand-blue-50 hover:border-brand-blue-600/50 border border-slate-200 text-slate-700 font-bold text-xs py-2.5 px-3 rounded-xl transition-colors text-center cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => onOpenBooking()}
                      className="bg-brand-red-600 hover:bg-brand-red-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CalendarCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>احجز موعد الآن</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Direct Action Footer */}
          <div className="px-5 py-3 bg-slate-100/80 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 font-semibold">أو تواصل مباشرة مع الاستقبال:</span>
            <div className="flex items-center gap-2">
              <a
                href={`tel:${CLINIC_PHONE_TEL}`}
                dir="ltr"
                className="bg-brand-blue-900 text-white px-3.5 py-1.5 rounded-lg font-mono font-medium flex items-center gap-1.5 hover:bg-brand-blue-800 transition-colors"
              >
                <span>{CLINIC_PHONE_DISPLAY}</span>
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={`https://wa.me/${CLINIC_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 text-white px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>واتساب</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
