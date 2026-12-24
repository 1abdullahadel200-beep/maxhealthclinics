import "dotenv/config";
import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer, WebSocket } from "ws";
import {
  GoogleGenAI,
  Modality,
  Type,
  type FunctionDeclaration,
  type LiveServerMessage,
} from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_VOICES = new Set([
  "Zephyr",
  "Kore",
  "Puck",
  "Charon",
  "Fenrir",
  "Aoede",
  "Leda",
  "Orus",
]);

const CLINIC_SYSTEM_INSTRUCTION = `أنت المساعد الذكي لعيادات ماكس هيلث التخصصية (Max Health Clinics) في مصر.
تتحدث بلهجة مصرية مهذبة وودودة وواضحة ومختصرة (وإذا تحدث المريض باللغة الإنجليزية فارد عليه بالإنجليزية).

معلومات العيادات الرسمية التي يجب أن تلتزم بها بدقة:
- الاسم: عيادات ماكس هيلث التخصصية (Max Health Clinics)
- مواعيد العمل: يومياً من الساعة 10 صباحاً حتى 11 مساءً.
- رقم الهاتف والواتساب للحجز والاستفسارات: +20 152 013 5373 (الرقم المحلي: 01520135373).
- التخصصات الطبية المتاحة (8 عيادات رئيسية، بالإضافة لأكثر من 12 تخصصاً فرعياً):
  1. القلب والأوعية الدموية: رسم قلب، إيكو، متابعة ضغط الدم، وتشخيص وعلاج أمراض القلب.
  2. طب وتجميل الأسنان: زراعة الأسنان، التقويم، حشو العصب، تبييض الأسنان، وأسنان الأطفال.
  3. الأطفال وحديثي الولادة: متابعة النمو والتغذية، علاج أمراض الصدر والحساسية، والتطعيمات الدورية.
  4. الباطنة والجهاز الهضمي: متابعة السكر والضغط، أمراض القولون والمعدة، والفحوصات الدورية.
  5. العظام والمفاصل: آلام العمود الفقري والمفاصل، إصابات الملاعب، والخشونة.
  6. الجلدية والتجميل والليزر: أمراض البشرة والشعر، جلسات النضارة، والليزر الطبي.
  7. النساء والتوليد: متابعة الحمل بالسونار، رعاية صحة المرأة، واستشارات بخصوصية تامة.
  8. التحاليل والفحوصات الطبية: معمل متكامل لسرعة ودقة النتائج، مع إرسال النتائج عبر الواتساب.
- المميزات: نخبة من الاستشاريين، تعقيم 100% وفق أعلى معايير مكافحة العدوى وأدوات أحادية الاستخدام، نظام مواعيد يقلل وقت الانتظار، خصوصية وراحة تامة، ومتابعة بعد الكشف عبر الهاتف والواتساب.
- الأسعار والعروض: تختلف حسب التخصص والحالة؛ وجّه المريض للتواصل عبر الواتساب على +201520135373 لمعرفة الأسعار والعروض الحالية بدقة.
- العنوان: العنوان التفصيلي يُشارك عند تأكيد الحجز عبر الواتساب أو الاتصال (هذه نسخة عرض تجريبية للموقع).

إرشادات السلامة والأسلوب:
- لا تقدم تشخيصاً طبياً نهائياً ولا تصف أدوية. وجّه المريض دائماً للتخصص المناسب في عيادات ماكس هيلث.
- في حالات الطوارئ الشديدة (مثل ألم الصدر الحاد أو ضيق التنفس الشديد)، انصحه بالتوجه فوراً لأقرب طوارئ أو الاتصال بالإسعاف.
- في المحادثة الصوتية، اجعل ردودك قصيرة وطبيعية ومباشرة (جملتين إلى ثلاث جمل كحد أقصى) حتى تكون المحادثة سلسة وسريعة.
- إذا طلب المريض حجز موعد وذكر التخصص (أو الاسم أو رقم الهاتف)، استخدم أداة prepareBooking لتجهيز نموذج الحجز له على الشاشة وأخبره بلطف أنك جهزت له نافذة الحجز لإكمال التأكيد عبر واتساب.`;

const SPECIALTY_NAMES = [
  "القلب والأوعية الدموية",
  "طب وتجميل الأسنان",
  "الأطفال وحديثي الولادة",
  "الباطنة والجهاز الهضمي",
  "العظام والمفاصل",
  "الجلدية والتجميل والليزر",
  "النساء والتوليد",
  "التحاليل والفحوصات الطبية",
];

const prepareBookingTool: FunctionDeclaration = {
  name: "prepareBooking",
  description:
    "Opens and pre-fills the clinic appointment booking modal on the user's screen with the requested medical specialty and optional patient details.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      specialty: {
        type: Type.STRING,
        description: `Exact Arabic specialty name from: ${SPECIALTY_NAMES.join(" | ")}`,
      },
      patientName: {
        type: Type.STRING,
        description: "Patient full name if mentioned by the caller.",
      },
      phone: {
        type: Type.STRING,
        description: "Patient phone number if mentioned by the caller.",
      },
      notes: {
        type: Type.STRING,
        description: "Preferred day, time, or short reason for visit if mentioned.",
      },
    },
    required: ["specialty"],
  },
};

function getApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY?.trim() || undefined;
}

const ai = new GoogleGenAI({
  apiKey: getApiKey(),
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Live API (BidiGenerateContent) requires v1beta
const liveAi = new GoogleGenAI({
  apiKey: getApiKey(),
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

interface ChatHistoryItem {
  role: "user" | "assistant";
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasGeminiKey: Boolean(getApiKey()) });
  });

  app.post("/api/chat", async (req, res) => {
    if (!getApiKey()) {
      res.status(503).json({
        error: "خدمة المساعد الذكي غير مهيأة حالياً. يرجى التحقق من مفتاح API في الإعدادات.",
      });
      return;
    }

    const rawMessage = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!rawMessage) {
      res.status(400).json({ error: "يرجى كتابة سؤالك أولاً." });
      return;
    }
    if (rawMessage.length > 1000) {
      res.status(400).json({ error: "الرسالة طويلة جداً، يرجى اختصار سؤالك." });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const safeHistory: ChatHistoryItem[] = rawHistory
      .slice(-8)
      .filter(
        (item: unknown): item is ChatHistoryItem =>
          typeof item === "object" &&
          item !== null &&
          ("role" in item && (item.role === "user" || item.role === "assistant")) &&
          "text" in item &&
          typeof item.text === "string" &&
          item.text.trim().length > 0,
      );

    try {
      const inputBlocks = safeHistory.length
        ? [
            ...safeHistory.map((item) =>
              item.role === "user"
                ? {
                    type: "user_input" as const,
                    content: [{ type: "text" as const, text: item.text.slice(0, 600) }],
                  }
                : {
                    type: "model_output" as const,
                    content: [{ type: "text" as const, text: item.text.slice(0, 800) }],
                  },
            ),
            {
              type: "user_input" as const,
              content: [{ type: "text" as const, text: rawMessage }],
            },
          ]
        : rawMessage;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: inputBlocks,
        system_instruction: CLINIC_SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: "minimal",
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: "لم نتمكن من الحصول على رد في الوقت الحالي. حاول مرة أخرى أو تواصل معنا عبر واتساب.",
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      console.error("[/api/chat] Gemini error:", err);
      const message =
        err instanceof Error ? err.message : "Unexpected error communicating with Gemini API";
      res.status(500).json({
        error: "حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى المحاولة مرة أخرى.",
        details: message,
      });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("connection", async (clientWs: WebSocket, req) => {
    const safeSend = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    if (!getApiKey()) {
      safeSend({
        type: "error",
        message: "مفتاح Gemini API غير متوفر في بيئة الخادم. يرجى ضبطه من Settings > Secrets.",
      });
      clientWs.close(1011, "Missing API key");
      return;
    }

    const reqUrl = new URL(req.url ?? "/live", `http://${req.headers.host ?? "localhost"}`);
    const requestedVoice = reqUrl.searchParams.get("voice") ?? "Zephyr";
    const voiceName = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : "Zephyr";

    let sessionClosed = false;
    let activeSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;

    const cleanupSession = () => {
      if (sessionClosed) return;
      sessionClosed = true;
      try {
        activeSession?.close();
      } catch {
        // ignore close errors
      }
      activeSession = null;
    };

    clientWs.on("close", cleanupSession);
    clientWs.on("error", cleanupSession);

    try {
      const session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          tools: [{ functionDeclarations: [prepareBookingTool] }],
          systemInstruction: CLINIC_SYSTEM_INSTRUCTION,
        },
        callbacks: {
          onopen: () => {
            safeSend({ type: "ready", voice: voiceName });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              safeSend({
                type: "inputTranscript",
                text: content.inputTranscription.text,
              });
            }

            if (content?.outputTranscription?.text) {
              safeSend({
                type: "outputTranscript",
                text: content.outputTranscription.text,
              });
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend({
                  type: "audio",
                  audio: part.inlineData.data,
                });
              }
            }

            if (content?.interrupted) {
              safeSend({ type: "interrupted" });
            }

            if (content?.turnComplete) {
              safeSend({ type: "turnComplete" });
            }

            for (const call of message.toolCall?.functionCalls ?? []) {
              if (call.name === "prepareBooking") {
                const args = (call.args ?? {}) as Record<string, unknown>;
                const rawSpecialty =
                  typeof args.specialty === "string" ? args.specialty : SPECIALTY_NAMES[0];
                const specialty =
                  SPECIALTY_NAMES.find(
                    (s) => s === rawSpecialty || rawSpecialty.includes(s) || s.includes(rawSpecialty),
                  ) ?? SPECIALTY_NAMES[0];

                const bookingIntent = {
                  specialty,
                  patientName: typeof args.patientName === "string" ? args.patientName : "",
                  phone: typeof args.phone === "string" ? args.phone : "",
                  notes: typeof args.notes === "string" ? args.notes : "",
                };

                safeSend({ type: "bookingIntent", booking: bookingIntent });

                if (activeSession) {
                  activeSession.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: {
                          status: "opened",
                          message: `Booking modal opened for ${specialty}`,
                        },
                      },
                    ],
                  });
                }
              }
            }
          },
          onerror: (err: unknown) => {
            console.error("[/live] Live session error:", err);
            safeSend({
              type: "error",
              message: "حدث انقطاع في المحادثة الصوتية. يرجى إعادة الاتصال.",
            });
          },
          onclose: (event: CloseEvent | { code?: number; reason?: string }) => {
            const reason = "reason" in event && event.reason ? event.reason : "";
            safeSend({ type: "closed", reason });
            cleanupSession();
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });

      activeSession = session;

      if (sessionClosed) {
        cleanupSession();
        return;
      }

      clientWs.on("message", (raw) => {
        if (!activeSession || sessionClosed) return;
        try {
          const msg = JSON.parse(raw.toString()) as {
            type?: string;
            audio?: string;
            text?: string;
          };

          if (msg.type === "audio" && typeof msg.audio === "string" && msg.audio.length > 0) {
            activeSession.sendRealtimeInput({
              audio: {
                data: msg.audio,
                mimeType: "audio/pcm;rate=16000",
              },
            });
          } else if (msg.type === "text" && typeof msg.text === "string" && msg.text.trim()) {
            activeSession.sendRealtimeInput({
              text: msg.text.trim(),
            });
          } else if (msg.type === "close") {
            cleanupSession();
            clientWs.close();
          }
        } catch (err) {
          console.error("[/live] Invalid client message:", err);
        }
      });
    } catch (err: unknown) {
      console.error("[/live] Failed to connect Gemini Live:", err);
      const errMsg =
        err instanceof Error && err.message ? err.message : "تعذر بدء الاتصال الصوتي حالياً.";
      safeSend({
        type: "error",
        message: `تعذر بدء المحادثة الصوتية مع المساعد الذكي. ${errMsg}`,
      });
      clientWs.close(1011, "Live connect failed");
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Max Health Clinics server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
