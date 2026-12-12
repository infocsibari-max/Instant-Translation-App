export type ToneOption = "Natural" | "Formal" | "Conversational" | "Concise";

export type VoiceOption = "Kore" | "Puck" | "Charon" | "Fenrir" | "Zephyr";

export type ActiveView = "interpreter" | "situations" | "phrasebook" | "logbook";

export type CaptionViewMode = "split" | "thread";

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
}

export interface TranslationAlternative {
  text: string;
  nuance: string;
}

export interface TranslationResult {
  detectedSourceLang: string;
  translatedText: string;
  transliteration: string;
  literalNuance: string;
  alternatives: TranslationAlternative[];
  latencyMs?: number;
  sourceText?: string;
}

export interface ConversationTurn {
  id: string;
  speaker: "A" | "B";
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  translatedText: string;
  transliteration: string;
  literalNuance?: string;
  timestamp: number;
}

export interface LogBookSession {
  id: string;
  langA: string;
  langB: string;
  placeLabel?: string;
  updatedAt: number;
  turns: ConversationTurn[];
}

export interface SituationPhrase {
  id: string;
  english: string;
  translated: string;
  transliteration: string;
  note?: string;
}

export interface TravelSituation {
  id: string;
  title: string;
  subtitle: string;
  glossary: string;
  isCustom?: boolean;
  phrases: Array<{
    id: string;
    english: string;
  }>;
}

export interface TranslatedSituationData {
  situationId: string;
  sourceLang: string;
  targetLang: string;
  glossary: string;
  phrases: SituationPhrase[];
}

export interface FirstContactData {
  sourceLang: string;
  targetLang: string;
  headline: string;
  message: string;
  transliteration: string;
}

export interface PhrasebookCategoryItem {
  id: string;
  category: "Essentials" | "Directions" | "Dining" | "Urgent Help";
  sourceText: string;
  translatedText: string;
  transliteration: string;
}

export interface SavedPhraseEntry {
  id: string;
  sourceText: string;
  sourceLang: string;
  translatedText: string;
  targetLang: string;
  transliteration: string;
  createdAt: number;
}

export interface PlaceContext {
  label: string;
  latitude?: number;
  longitude?: number;
}
