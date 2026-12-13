export type ToneOption = "Natural" | "Formal" | "Conversational" | "Concise";

export type VoiceOption = "Kore" | "Puck" | "Charon" | "Fenrir" | "Zephyr";

export type ActiveView =
  | "interpreter"
  | "situations"
  | "phrasebook"
  | "logbook"
  | "globetrotter"
  | "setup";

export type CaptionViewMode = "split" | "thread";

export type ContinentName =
  | "North America"
  | "South America"
  | "Europe"
  | "Africa"
  | "Asia"
  | "Oceania"
  | "Antarctica";

export interface VisitedCountryRecord {
  countryKey: string;
  name: string;
  continent: ContinentName;
  isoCode?: string;
  visitedAt: string;
  note?: string;
}

export interface VisitedCityPin {
  id: string;
  name: string;
  countryKey: string;
  countryName: string;
  continent: ContinentName;
  lat: number;
  lng: number;
  visitedAt: string;
  note?: string;
}

export type BadgeTheme = "pearl" | "obsidian" | "prism";
export type BadgeFormat = "square" | "story" | "landscape";

export interface GlobeTrotterState {
  visitedCountries: VisitedCountryRecord[];
  visitedCities: VisitedCityPin[];
  travelerName: string;
  travelerHandle: string;
  badgeTheme: BadgeTheme;
  badgeFormat: BadgeFormat;
  customBadgeTitle: string;
}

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

export interface SkinThemeDefinition {
  id: string;
  name: string;
  mode: "light" | "dark";
  swatchBg: string;
  swatchPrimary: string;
  swatchSecondary: string;
  bgCss: string;
  cardBg: string;
  cardBorder: string;
  dockBg: string;
  dockBorder: string;
  fieldBg: string;
  fieldBorder: string;
  wellBg: string;
  bevelCatchlight: string;
  bevelShadow: string;
  dropShadow: string;
  headerBg: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentSecondary: string;
}

export interface SkinPhotoOption {
  id: string;
  title: string;
  region: string;
  src: string;
}

export interface SkinFontOption {
  id: string;
  name: string;
  styleNote: string;
  displayFamily: string;
  bodyFamily: string;
}

export interface SkinConfig {
  themeId: string;
  photoId: string; // "none" | photo id | "custom"
  customPhotoDataUrl: string | null;
  fontId: string;
  scrimOpacity: number; // 0.15 to 0.85
  glassBlur: boolean;
}

export interface AppSettings {
  langA: string;
  langB: string;
  tone: ToneOption;
  voice: VoiceOption;
  viewMode: CaptionViewMode;
  muted: boolean;
  showTypeBar: boolean;
  showPhonetics: boolean;
  shortcutsEnabled: boolean;
  placeContext: PlaceContext | null;
  activeGlossary: string;
  activeSituationTitle: string;
}

export interface GdprConsentRecord {
  acceptedAt: number;
  essentialStorage: true;
  optionalLocationAndHistory: boolean;
  version: string;
}
