import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === "production";

const VALID_VOICES = new Set(["Kore", "Puck", "Charon", "Fenrir", "Zephyr"]);

function getGeminiClients() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  const ttsAi = new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  return { ai, ttsAi };
}

const clients = getGeminiClients();

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: number }).status)
          : 0;
      const isRetryable = status === 429 || status >= 500 || status === 0;
      if (!isRetryable || attempt === retries) {
        throw err;
      }
      const delayMs = 350 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string } {
  if (typeof err === "object" && err !== null) {
    const maybeStatus = (err as { status?: number }).status;
    const maybeMsg = (err as { message?: string }).message || "";
    if (maybeStatus === 403 || maybeMsg.includes("PERMISSION_DENIED")) {
      return {
        status: 403,
        message: "API permission denied. Please verify your Gemini API key in Settings > Secrets.",
      };
    }
    if (maybeStatus === 429 || maybeMsg.includes("RESOURCE_EXHAUSTED")) {
      return {
        status: 429,
        message: "Rate limit reached. Please wait a moment and try again.",
      };
    }
    if (maybeStatus === 400 || maybeMsg.includes("API_KEY_INVALID")) {
      return {
        status: 400,
        message: maybeMsg || "Invalid request or API key configuration.",
      };
    }
    if (maybeMsg) {
      return { status: maybeStatus && maybeStatus >= 400 ? maybeStatus : 500, message: maybeMsg };
    }
  }
  return { status: 500, message: "Translation service encountered an unexpected error." };
}

interface TranslationResult {
  detectedSourceLang: string;
  translatedText: string;
  transliteration: string;
  literalNuance: string;
  alternatives: Array<{ text: string; nuance: string }>;
}

async function performTranslation(params: {
  ai: GoogleGenAI;
  text: string;
  sourceLang: string;
  targetLang: string;
  tone: string;
  context?: string;
  glossary?: string;
  placeContext?: string;
}): Promise<TranslationResult> {
  const { ai, text, sourceLang, targetLang, tone, context, glossary, placeContext } = params;
  const sourceInstruction =
    sourceLang === "Auto-Detect"
      ? "Automatically detect the source language."
      : `The source language is ${sourceLang}.`;

  const hints: string[] = [];
  if (context?.trim()) hints.push(`Conversation context: "${context.trim()}".`);
  if (glossary?.trim()) hints.push(`Active travel situation glossary: "${glossary.trim()}".`);
  if (placeContext?.trim()) hints.push(`Speaker location context: "${placeContext.trim()}".`);

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Translate the following text into ${targetLang} using a ${tone} register.\n${sourceInstruction}\n${hints.join("\n")}\n\nText:\n${text}`,
      config: {
        systemInstruction:
          "You are SpeakEasy, a live two-way travel interpreter. Return accurate, natural, spoken-ready translations in the requested register, plus a clean phonetic guide or romanization when helpful for pronunciation (leave transliteration empty if both languages share the Latin script and pronunciation is obvious, or provide a concise pronunciation guide for non-Latin scripts / tricky phrases). Provide at most 2 concise alternative phrasings with 2-4 word nuance labels.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedSourceLang: { type: Type.STRING },
            translatedText: { type: Type.STRING },
            transliteration: { type: Type.STRING },
            literalNuance: { type: Type.STRING },
            alternatives: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  nuance: { type: Type.STRING },
                },
                required: ["text", "nuance"],
              },
            },
          },
          required: [
            "detectedSourceLang",
            "translatedText",
            "transliteration",
            "literalNuance",
            "alternatives",
          ],
        },
      },
    })
  );

  const raw = (response.text ?? "{}").trim();
  const parsed = JSON.parse(raw) as Partial<TranslationResult>;
  return {
    detectedSourceLang: parsed.detectedSourceLang || (sourceLang === "Auto-Detect" ? "Detected" : sourceLang),
    translatedText: parsed.translatedText || "",
    transliteration: parsed.transliteration || "",
    literalNuance: parsed.literalNuance || "",
    alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives.slice(0, 2) : [],
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, configured: Boolean(clients) });
  });

  app.post("/api/translate", async (req: Request, res: Response) => {
    const activeClients = clients ?? getGeminiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const {
      text,
      sourceLang = "Auto-Detect",
      targetLang = "Spanish",
      tone = "Natural",
      context = "",
      glossary = "",
      placeContext = "",
    } = req.body ?? {};

    if (typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "Please enter text to translate." });
      return;
    }

    if (text.length > 5000) {
      res.status(400).json({ error: "Text must be 5,000 characters or fewer." });
      return;
    }

    try {
      const startedAt = Date.now();
      const result = await performTranslation({
        ai: activeClients.ai,
        text: text.trim(),
        sourceLang: String(sourceLang),
        targetLang: String(targetLang),
        tone: String(tone),
        context: typeof context === "string" ? context : "",
        glossary: typeof glossary === "string" ? glossary : "",
        placeContext: typeof placeContext === "string" ? placeContext : "",
      });
      res.json({
        ...result,
        latencyMs: Date.now() - startedAt,
      });
    } catch (err: unknown) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/voice-translate", async (req: Request, res: Response) => {
    const activeClients = clients ?? getGeminiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const {
      audioBase64,
      mimeType = "audio/webm",
      sourceLang = "Auto-Detect",
      targetLang = "Spanish",
      tone = "Natural",
      glossary = "",
      placeContext = "",
    } = req.body ?? {};

    if (typeof audioBase64 !== "string" || !audioBase64.trim()) {
      res.status(400).json({ error: "No audio data received." });
      return;
    }

    try {
      const startedAt = Date.now();
      const hint =
        sourceLang && sourceLang !== "Auto-Detect"
          ? `The speaker is speaking ${sourceLang}. `
          : "";

      const transcribeResponse = await withRetry(() =>
        activeClients.ai.models.generateContent({
          model: "gemini-3.5-transcribe",
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: String(mimeType),
                  data: audioBase64,
                },
              },
              {
                text: `${hint}Transcribe the spoken audio accurately verbatim in its original spoken language. Return only the transcribed text with proper punctuation, and nothing else. If there is no intelligible speech, return an empty string.`,
              },
            ],
          },
        })
      );

      const sourceText = (transcribeResponse.text ?? "").trim();
      if (!sourceText) {
        res.status(422).json({
          error: "No clear speech was detected in the recording. Please try speaking closer to your microphone.",
        });
        return;
      }

      const translation = await performTranslation({
        ai: activeClients.ai,
        text: sourceText,
        sourceLang: String(sourceLang),
        targetLang: String(targetLang),
        tone: String(tone),
        glossary: typeof glossary === "string" ? glossary : "",
        placeContext: typeof placeContext === "string" ? placeContext : "",
      });

      res.json({
        sourceText,
        ...translation,
        latencyMs: Date.now() - startedAt,
      });
    } catch (err: unknown) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/first-contact", async (req: Request, res: Response) => {
    const activeClients = clients ?? getGeminiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const { sourceLang = "English", targetLang = "Spanish" } = req.body ?? {};

    try {
      const response = await withRetry(() =>
        activeClients.ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `Create a warm, polite "First Contact" screen card for a traveler speaking ${sourceLang} who wants to start a conversation with someone speaking ${targetLang}. Translate a friendly greeting and short explanation: "Hello! Excuse me—I'm using SpeakEasy to translate between ${sourceLang} and ${targetLang} so we can talk easily. Whenever you speak, I'll read and hear your reply right here."`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                headline: {
                  type: Type.STRING,
                  description: `Short polite greeting in ${targetLang} (e.g., "Hello! May I speak with you for a moment?")`,
                },
                message: {
                  type: Type.STRING,
                  description: `Polite explanation in ${targetLang} inviting the listener to speak naturally.`,
                },
                transliteration: {
                  type: Type.STRING,
                  description: `Concise phonetic pronunciation guide for headline + message in Latin letters, or empty string if ${targetLang} uses standard Latin script.`,
                },
              },
              required: ["headline", "message", "transliteration"],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({
        sourceLang,
        targetLang,
        headline: parsed.headline || "",
        message: parsed.message || "",
        transliteration: parsed.transliteration || "",
      });
    } catch (err: unknown) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/situations/translate", async (req: Request, res: Response) => {
    const activeClients = clients ?? getGeminiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const {
      situationId,
      targetLang = "Spanish",
      sourceLang = "English",
      phrases = [],
      glossary = "",
    } = req.body ?? {};

    if (!Array.isArray(phrases) || phrases.length === 0) {
      res.status(400).json({ error: "No phrases provided." });
      return;
    }

    try {
      const response = await withRetry(() =>
        activeClients.ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `Translate these travel phrases into ${targetLang} (for a traveler whose native language is ${sourceLang}). Context: ${glossary}\n\nPhrases:\n${JSON.stringify(phrases)}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                phrases: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      english: { type: Type.STRING },
                      translated: { type: Type.STRING },
                      transliteration: { type: Type.STRING },
                      note: { type: Type.STRING },
                    },
                    required: ["id", "english", "translated", "transliteration"],
                  },
                },
              },
              required: ["phrases"],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({
        situationId,
        sourceLang,
        targetLang,
        glossary,
        phrases: Array.isArray(parsed.phrases) ? parsed.phrases : [],
      });
    } catch (err: unknown) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/situations/generate", async (req: Request, res: Response) => {
    const activeClients = clients ?? getGeminiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const { topic, targetLang = "Spanish", sourceLang = "English" } = req.body ?? {};
    if (typeof topic !== "string" || !topic.trim()) {
      res.status(400).json({ error: "Enter a travel scenario or topic to generate." });
      return;
    }

    try {
      const response = await withRetry(() =>
        activeClients.ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `Create a practical travel situation pack for the scenario: "${topic.trim()}". Provide a crisp title, short subtitle, a comma-separated glossary summary for live interpretation, and 4 essential traveler phrases translated into ${targetLang} (with source phrasing in ${sourceLang} and phonetic pronunciation).`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                glossary: { type: Type.STRING },
                phrases: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      english: { type: Type.STRING },
                      translated: { type: Type.STRING },
                      transliteration: { type: Type.STRING },
                      note: { type: Type.STRING },
                    },
                    required: ["english", "translated", "transliteration"],
                  },
                },
              },
              required: ["title", "subtitle", "glossary", "phrases"],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? "{}").trim());
      const id = `custom-${Date.now()}`;
      const rawPhrases = Array.isArray(parsed.phrases) ? parsed.phrases.slice(0, 5) : [];
      res.json({
        id,
        title: parsed.title || topic.trim(),
        subtitle: parsed.subtitle || "Custom travel scenario",
        glossary: parsed.glossary || topic.trim(),
        phrases: rawPhrases.map((p: { english: string; translated: string; transliteration: string; note?: string }, i: number) => ({
          id: `${id}-${i + 1}`,
          english: p.english,
          translated: p.translated,
          transliteration: p.transliteration || "",
          note: p.note || "",
        })),
      });
    } catch (err: unknown) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/phrasebook", async (req: Request, res: Response) => {
    const activeClients = clients ?? getGeminiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const { sourceLang = "English", targetLang = "Spanish", items = [] } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "No phrasebook items provided." });
      return;
    }

    try {
      const response = await withRetry(() =>
        activeClients.ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `Translate these essential travel & emergency phrases from ${sourceLang} into ${targetLang}. Keep each sourceText localized in ${sourceLang} if needed, and provide natural ${targetLang} translations plus concise phonetic pronunciation.\n\nItems:\n${JSON.stringify(items)}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      category: { type: Type.STRING },
                      sourceText: { type: Type.STRING },
                      translatedText: { type: Type.STRING },
                      transliteration: { type: Type.STRING },
                    },
                    required: ["id", "category", "sourceText", "translatedText", "transliteration"],
                  },
                },
              },
              required: ["items"],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({
        sourceLang,
        targetLang,
        items: Array.isArray(parsed.items) ? parsed.items : [],
      });
    } catch (err: unknown) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/speak", async (req: Request, res: Response) => {
    const activeClients = clients ?? getGeminiClients();
    if (!activeClients) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const {
      text,
      language = "",
      voiceName = "Kore",
      style = "Clear, warm, natural native pronunciation",
    } = req.body ?? {};

    if (typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "No text provided for speech synthesis." });
      return;
    }

    const selectedVoice = VALID_VOICES.has(String(voiceName)) ? String(voiceName) : "Kore";
    const stylePrompt = language
      ? `${style}, speaking fluently in ${String(language)}`
      : String(style);

    try {
      const ttsResponse = await withRetry(() =>
        activeClients.ttsAi.models.generateContent({
          model: "gemini-3.8-flash-lite-tts",
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: text.trim().slice(0, 1500),
                  speechMetadata: {
                    style: stylePrompt,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: selectedVoice },
              },
            },
          },
        })
      );

      const base64Audio =
        ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: "Speech synthesis did not return audio." });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: "audio/wav",
      });
    } catch (err: unknown) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SpeakEasy server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start SpeakEasy server:", err);
  process.exit(1);
});
