import type { LanguageOption, ToneOption, TravelSituation, VoiceOption } from "../types/translation";

export const TRAVEL_LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "it", name: "Italian", nativeName: "Italiano" },
  { code: "de", name: "German", nativeName: "Deutsch" },
  { code: "pt", name: "Portuguese", nativeName: "Português" },
  { code: "ja", name: "Japanese", nativeName: "日本語" },
  { code: "ko", name: "Korean", nativeName: "한국어" },
  { code: "zh", name: "Mandarin Chinese", nativeName: "中文" },
  { code: "ar", name: "Arabic", nativeName: "العربية" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands" },
  { code: "sv", name: "Swedish", nativeName: "Svenska" },
  { code: "pl", name: "Polish", nativeName: "Polski" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt" },
  { code: "th", name: "Thai", nativeName: "ไทย" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia" },
  { code: "el", name: "Greek", nativeName: "Ελληνικά" },
  { code: "he", name: "Hebrew", nativeName: "עברית" },
  { code: "uk", name: "Ukrainian", nativeName: "Українська" },
];

export const TONE_OPTIONS: ToneOption[] = [
  "Natural",
  "Formal",
  "Conversational",
  "Concise",
];

export const VOICE_OPTIONS: Array<{ id: VoiceOption; label: string; character: string }> = [
  { id: "Kore", label: "Kore", character: "Warm & balanced" },
  { id: "Puck", label: "Puck", character: "Bright & lively" },
  { id: "Charon", label: "Charon", character: "Deep & steady" },
  { id: "Fenrir", label: "Fenrir", character: "Crisp & direct" },
  { id: "Zephyr", label: "Zephyr", character: "Soft & poised" },
];

export const DEFAULT_SITUATIONS: TravelSituation[] = [
  {
    id: "restaurant",
    title: "Restaurant & Café",
    subtitle: "Tables, allergies, local recommendations & the bill",
    glossary: "Dining, menu items, dietary allergies, table service, check/bill",
    phrases: [
      { id: "rest-1", english: "A table for two, please. Do you have an English menu?" },
      { id: "rest-2", english: "I have a food allergy to nuts and shellfish. Is this dish safe?" },
      { id: "rest-3", english: "What local specialty do you recommend today?" },
      { id: "rest-4", english: "Could we have the bill, please? Can we pay by card?" },
    ],
  },
  {
    id: "transit",
    title: "Transit & Taxis",
    subtitle: "Platforms, train stops, tickets, directions & fares",
    glossary: "Train platforms, metro tickets, taxi drop-off, airport gates, street directions",
    phrases: [
      { id: "tr-1", english: "Where can I buy a ticket or find the taxi stand?" },
      { id: "tr-2", english: "Which platform does the next train to the city center leave from?" },
      { id: "tr-3", english: "Please take me to this address. How long will it take?" },
      { id: "tr-4", english: "Could you tell me when we arrive at the central station?" },
    ],
  },
  {
    id: "hotel",
    title: "Hotel & Check-In",
    subtitle: "Reservations, luggage storage, Wi-Fi & check-out",
    glossary: "Hotel reservation, keycard, late check-out, luggage hold, room amenities",
    phrases: [
      { id: "ht-1", english: "Hello, I have a reservation under my name for three nights." },
      { id: "ht-2", english: "Is it possible to store our luggage until check-in?" },
      { id: "ht-3", english: "Could you share the Wi-Fi network name and password?" },
      { id: "ht-4", english: "What time is breakfast served, and when is check-out?" },
    ],
  },
  {
    id: "pharmacy",
    title: "Pharmacy & Help",
    subtitle: "Symptoms, prescriptions, emergency assistance & clinics",
    glossary: "Pharmacy, pain relief, fever, prescription, medical clinic, emergency help",
    phrases: [
      { id: "ph-1", english: "I need medicine for a headache, fever, or upset stomach." },
      { id: "ph-2", english: "Could you recommend something for a mild cold or sore throat?" },
      { id: "ph-3", english: "Where is the nearest medical clinic or hospital?" },
      { id: "ph-4", english: "I need urgent help. Could you please call emergency services?" },
    ],
  },
];

export const EMERGENCY_PHRASEBOOK_TEMPLATES: Array<{
  id: string;
  category: "Essentials" | "Directions" | "Dining" | "Urgent Help";
  sourceText: string;
}> = [
  { id: "pb-1", category: "Essentials", sourceText: "Excuse me, thank you very much for your help." },
  { id: "pb-2", category: "Essentials", sourceText: "Could you please speak a little more slowly?" },
  { id: "pb-3", category: "Directions", sourceText: "Where is the nearest train station or bus stop?" },
  { id: "pb-4", category: "Directions", sourceText: "Am I walking in the right direction for this address?" },
  { id: "pb-5", category: "Dining", sourceText: "Still water, please. No ice." },
  { id: "pb-6", category: "Dining", sourceText: "Does this contain peanuts, dairy, or gluten?" },
  { id: "pb-7", category: "Urgent Help", sourceText: "I lost my passport and wallet. Where is the police station?" },
  { id: "pb-8", category: "Urgent Help", sourceText: "Please call an ambulance or take me to a doctor." },
];
