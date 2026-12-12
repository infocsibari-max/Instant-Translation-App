import type {
  FirstContactData,
  PhrasebookCategoryItem,
  ToneOption,
  TranslatedSituationData,
  TranslationResult,
  VoiceOption,
} from "../types/translation";

export async function translateText(params: {
  text: string;
  sourceLang: string;
  targetLang: string;
  tone: ToneOption;
  context?: string;
  glossary?: string;
  placeContext?: string;
}): Promise<TranslationResult> {
  const res = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Unable to complete translation.");
  }
  return data as TranslationResult;
}

export async function voiceTranslate(params: {
  audioBase64: string;
  mimeType: string;
  sourceLang: string;
  targetLang: string;
  tone: ToneOption;
  glossary?: string;
  placeContext?: string;
}): Promise<TranslationResult & { sourceText: string }> {
  const res = await fetch("/api/voice-translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Unable to transcribe and translate audio.");
  }
  return data as TranslationResult & { sourceText: string };
}

export async function fetchFirstContact(params: {
  sourceLang: string;
  targetLang: string;
}): Promise<FirstContactData> {
  const res = await fetch("/api/first-contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Unable to prepare first contact card.");
  }
  return data as FirstContactData;
}

export async function translateSituationPhrases(params: {
  situationId: string;
  sourceLang: string;
  targetLang: string;
  glossary: string;
  phrases: Array<{ id: string; english: string }>;
}): Promise<TranslatedSituationData> {
  const res = await fetch("/api/situations/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Unable to translate situation phrases.");
  }
  return data as TranslatedSituationData;
}

export async function generateCustomSituation(params: {
  topic: string;
  sourceLang: string;
  targetLang: string;
}): Promise<{
  id: string;
  title: string;
  subtitle: string;
  glossary: string;
  phrases: Array<{
    id: string;
    english: string;
    translated: string;
    transliteration: string;
    note?: string;
  }>;
}> {
  const res = await fetch("/api/situations/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Unable to generate custom situation.");
  }
  return data;
}

export async function fetchPhrasebook(params: {
  sourceLang: string;
  targetLang: string;
  items: Array<{ id: string; category: string; sourceText: string }>;
}): Promise<{ sourceLang: string; targetLang: string; items: PhrasebookCategoryItem[] }> {
  const res = await fetch("/api/phrasebook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Unable to load travel phrasebook.");
  }
  return data;
}

export async function synthesizeSpeech(params: {
  text: string;
  language?: string;
  voiceName?: VoiceOption;
  style?: string;
}): Promise<{ audioBase64: string; mimeType: string }> {
  const res = await fetch("/api/speak", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Unable to synthesize speech.");
  }
  return data as { audioBase64: string; mimeType: string };
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Failed to encode audio."));
        return;
      }
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read recorded audio."));
    reader.readAsDataURL(blob);
  });
}
