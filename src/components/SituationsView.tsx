import React, { useEffect, useState } from "react";
import {
  Check,
  Compass,
  Loader2,
  Maximize2,
  Plus,
  RefreshCw,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import { DEFAULT_SITUATIONS } from "../data/languages";
import {
  generateCustomSituation,
  translateSituationPhrases,
} from "../services/translationApi";
import { useSpeechPlayer } from "../hooks/useSpeechPlayer";
import type {
  SituationPhrase,
  TranslatedSituationData,
  TravelSituation,
  VoiceOption,
} from "../types/translation";

const CUSTOM_SITUATIONS_KEY = "speakeasy_custom_situations_v1";
const SITUATION_CACHE_PREFIX = "speakeasy_situation_cache_v1_";

interface SituationsViewProps {
  langA: string;
  langB: string;
  voice: VoiceOption;
  activeGlossary: string;
  onApplyGlossary: (glossary: string, title: string) => void;
  onShowBigCard: (card: {
    headline: string;
    subline?: string;
    phonetic?: string;
    language: string;
  }) => void;
}

export function SituationsView({
  langA,
  langB,
  voice,
  activeGlossary,
  onApplyGlossary,
  onShowBigCard,
}: SituationsViewProps) {
  const [customSituations, setCustomSituations] = useState<TravelSituation[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_SITUATIONS_KEY);
      return raw ? (JSON.parse(raw) as TravelSituation[]) : [];
    } catch {
      return [];
    }
  });

  const allSituations = [...DEFAULT_SITUATIONS, ...customSituations];
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_SITUATIONS[0].id);
  const [translatedMap, setTranslatedMap] = useState<Record<string, TranslatedSituationData>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [customTopic, setCustomTopic] = useState("");
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const player = useSpeechPlayer();

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_SITUATIONS_KEY, JSON.stringify(customSituations));
    } catch {
      // ignore
    }
  }, [customSituations]);

  const activeSituation =
    allSituations.find((s) => s.id === selectedId) ?? allSituations[0];

  const cacheKey = `${SITUATION_CACHE_PREFIX}${activeSituation.id}_${langA}_${langB}`;

  const loadSituationTranslation = async (situation: TravelSituation, forceRefresh = false) => {
    const key = `${SITUATION_CACHE_PREFIX}${situation.id}_${langA}_${langB}`;
    if (!forceRefresh && translatedMap[key]) return;

    if (!forceRefresh) {
      try {
        const cached = localStorage.getItem(key);
        if (cached) {
          const parsed = JSON.parse(cached) as TranslatedSituationData;
          setTranslatedMap((prev) => ({ ...prev, [key]: parsed }));
          return;
        }
      } catch {
        // ignore cache parse errors
      }
    }

    setLoadingId(situation.id);
    setError(null);
    try {
      const res = await translateSituationPhrases({
        situationId: situation.id,
        sourceLang: langA,
        targetLang: langB,
        glossary: situation.glossary,
        phrases: situation.phrases,
      });
      setTranslatedMap((prev) => ({ ...prev, [key]: res }));
      try {
        localStorage.setItem(key, JSON.stringify(res));
      } catch {
        // ignore
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not translate situation phrases."
      );
    } finally {
      setLoadingId(null);
    }
  };

  useEffect(() => {
    if (activeSituation) {
      void loadSituationTranslation(activeSituation);
    }
  }, [selectedId, langA, langB]);

  const handleGenerateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = customTopic.trim();
    if (!topic) return;

    setCreatingCustom(true);
    setError(null);
    try {
      const generated = await generateCustomSituation({
        topic,
        sourceLang: langA,
        targetLang: langB,
      });

      const newSituation: TravelSituation = {
        id: generated.id,
        title: generated.title,
        subtitle: generated.subtitle,
        glossary: generated.glossary,
        isCustom: true,
        phrases: generated.phrases.map((p) => ({
          id: p.id,
          english: p.english,
        })),
      };

      const translatedData: TranslatedSituationData = {
        situationId: generated.id,
        sourceLang: langA,
        targetLang: langB,
        glossary: generated.glossary,
        phrases: generated.phrases,
      };

      const key = `${SITUATION_CACHE_PREFIX}${generated.id}_${langA}_${langB}`;
      setCustomSituations((prev) => [newSituation, ...prev]);
      setTranslatedMap((prev) => ({ ...prev, [key]: translatedData }));
      try {
        localStorage.setItem(key, JSON.stringify(translatedData));
      } catch {
        // ignore
      }

      setCustomTopic("");
      setSelectedId(generated.id);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not generate custom situation."
      );
    } finally {
      setCreatingCustom(false);
    }
  };

  const handleDeleteCustom = (id: string) => {
    setCustomSituations((prev) => prev.filter((s) => s.id !== id));
    if (selectedId === id) {
      setSelectedId(DEFAULT_SITUATIONS[0].id);
    }
  };

  const activeTranslated = translatedMap[cacheKey];
  const isGlossaryApplied = activeGlossary === activeSituation.glossary;

  return (
    <div className="space-y-6">
      <div className="se-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1
              className="text-2xl font-semibold tracking-tight text-[#090d16]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Travel Situations
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Scenario phrase packs in {langB}, plus custom glossaries you can apply directly to the live interpreter.
            </p>
          </div>

          <form
            onSubmit={handleGenerateCustom}
            className="flex items-center gap-2 w-full md:w-auto md:min-w-[340px]"
          >
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="New scenario (e.g., Renting a car, Museum)..."
              className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-[#090d16] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600/25"
            />
            <button
              type="submit"
              disabled={!customTopic.trim() || creatingCustom}
              className="px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 disabled:opacity-45 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {creatingCustom ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              {creatingCustom ? "Creating" : "Create Pack"}
            </button>
          </form>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/85 px-4 py-3 text-sm text-rose-900 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Situation Picker */}
        <div className="lg:col-span-4 space-y-2.5">
          {allSituations.map((sit) => {
            const active = sit.id === activeSituation.id;
            return (
              <div
                key={sit.id}
                className={`rounded-2xl border transition-all flex items-center justify-between gap-2 pr-2 ${
                  active
                    ? "bg-white border-violet-400 shadow-sm"
                    : "bg-white/70 border-slate-200/80 hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(sit.id)}
                  className="flex-1 text-left p-4 min-w-0"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-semibold truncate ${
                        active ? "text-violet-700" : "text-[#090d16]"
                      }`}
                    >
                      {sit.title}
                    </span>
                    {sit.isCustom && (
                      <span className="text-[11px] text-teal-700 font-medium shrink-0">
                        · Custom
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                    {sit.subtitle}
                  </p>
                </button>
                {sit.isCustom && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCustom(sit.id)}
                    aria-label={`Delete ${sit.title}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-700 transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Situation Phrases */}
        <div className="lg:col-span-8 se-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2
                className="text-xl font-semibold text-[#090d16]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {activeSituation.title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Glossary focus: {activeSituation.glossary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void loadSituationTranslation(activeSituation, true)}
                disabled={loadingId === activeSituation.id}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:text-[#090d16] transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    loadingId === activeSituation.id ? "animate-spin" : ""
                  }`}
                />
                Refresh
              </button>

              <button
                type="button"
                onClick={() =>
                  onApplyGlossary(activeSituation.glossary, activeSituation.title)
                }
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  isGlossaryApplied
                    ? "bg-teal-700 text-white"
                    : "bg-[#090d16] text-white hover:bg-slate-800"
                }`}
              >
                {isGlossaryApplied ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Compass className="w-3.5 h-3.5" />
                )}
                {isGlossaryApplied ? "Glossary Active" : "Use in Interpreter"}
              </button>
            </div>
          </div>

          {loadingId === activeSituation.id && !activeTranslated ? (
            <div className="py-12 flex items-center justify-center gap-2.5 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-violet-700" />
              <span>Translating phrases into {langB}...</span>
            </div>
          ) : activeTranslated ? (
            <div className="divide-y divide-slate-100">
              {activeTranslated.phrases.map((p: SituationPhrase) => {
                const isSpeaking = player.speakingId === p.id;
                const isLoadingAudio = player.loadingId === p.id;

                return (
                  <div
                    key={p.id}
                    className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <p className="text-xs text-slate-500">{p.english}</p>
                      <p
                        className="text-lg font-semibold text-[#090d16] leading-snug"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {p.translated}
                      </p>
                      {p.transliteration && (
                        <p className="font-mono text-xs text-violet-700">
                          {p.transliteration}
                        </p>
                      )}
                      {p.note && (
                        <p className="text-[11px] text-slate-500">{p.note}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          player.speak({
                            id: p.id,
                            text: p.translated,
                            language: langB,
                            voiceName: voice,
                          })
                        }
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                          isSpeaking
                            ? "bg-teal-700 text-white"
                            : "bg-violet-700 text-white hover:bg-violet-800"
                        }`}
                      >
                        {isLoadingAudio ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isSpeaking ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        {isSpeaking ? "Stop" : "Play"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onShowBigCard({
                            headline: p.translated,
                            subline: p.english,
                            phonetic: p.transliteration,
                            language: langB,
                          })
                        }
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:text-[#090d16] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        Show
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
