import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Loader2,
  Maximize2,
  RefreshCw,
  Search,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import { EMERGENCY_PHRASEBOOK_TEMPLATES } from "../data/languages";
import { fetchPhrasebook } from "../services/translationApi";
import { useSpeechPlayer } from "../hooks/useSpeechPlayer";
import type {
  PhrasebookCategoryItem,
  SavedPhraseEntry,
  VoiceOption,
} from "../types/translation";

const PHRASEBOOK_CACHE_PREFIX = "speakeasy_pb_cache_v1_";

interface PhrasebookViewProps {
  langA: string;
  langB: string;
  voice: VoiceOption;
  savedPhrases: SavedPhraseEntry[];
  onDeleteSavedPhrase: (id: string) => void;
  onShowBigCard: (card: {
    headline: string;
    subline?: string;
    phonetic?: string;
    language: string;
  }) => void;
  onGoToInterpreter: () => void;
}

export function PhrasebookView({
  langA,
  langB,
  voice,
  savedPhrases,
  onDeleteSavedPhrase,
  onShowBigCard,
  onGoToInterpreter,
}: PhrasebookViewProps) {
  const [tab, setTab] = useState<"essentials" | "saved">("essentials");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [essentials, setEssentials] = useState<PhrasebookCategoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const player = useSpeechPlayer();

  const loadEssentials = async (force = false) => {
    const cacheKey = `${PHRASEBOOK_CACHE_PREFIX}${langA}_${langB}`;
    if (!force) {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as PhrasebookCategoryItem[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setEssentials(parsed);
            return;
          }
        }
      } catch {
        // ignore
      }
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetchPhrasebook({
        sourceLang: langA,
        targetLang: langB,
        items: EMERGENCY_PHRASEBOOK_TEMPLATES,
      });
      setEssentials(res.items);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(res.items));
      } catch {
        // ignore
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not load travel phrasebook."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEssentials();
  }, [langA, langB]);

  const filteredEssentials = useMemo(() => {
    const q = query.trim().toLowerCase();
    return essentials.filter((item) => {
      const matchesCat =
        categoryFilter === "All" || item.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.sourceText.toLowerCase().includes(q) ||
        item.translatedText.toLowerCase().includes(q) ||
        item.transliteration.toLowerCase().includes(q)
      );
    });
  }, [essentials, query, categoryFilter]);

  const filteredSaved = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedPhrases.filter((p) => {
      if (!q) return true;
      return (
        p.sourceText.toLowerCase().includes(q) ||
        p.translatedText.toLowerCase().includes(q) ||
        p.targetLang.toLowerCase().includes(q)
      );
    });
  }, [savedPhrases, query]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((p) => (p === id ? null : p)), 1500);
    } catch {
      // ignore
    }
  };

  const handleExportCsv = () => {
    const rows =
      tab === "essentials"
        ? [
            ["Category", langA, langB, "Pronunciation"],
            ...filteredEssentials.map((i) => [
              i.category,
              i.sourceText,
              i.translatedText,
              i.transliteration,
            ]),
          ]
        : [
            ["Source Language", "Source", "Target Language", "Translation", "Pronunciation"],
            ...filteredSaved.map((p) => [
              p.sourceLang,
              p.sourceText,
              p.targetLang,
              p.translatedText,
              p.transliteration,
            ]),
          ];
    if (rows.length <= 1) return;
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `speakeasy-${tab}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="se-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1
              className="text-2xl font-semibold tracking-tight text-[#090d16] dark:text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Phrasebook
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Essential {langA} → {langB} travel phrases plus phrases you saved from live conversations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="se-well inline-flex items-center p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setTab("essentials")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  tab === "essentials"
                    ? "se-bevel-btn text-[#090d16] dark:text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
                }`}
              >
                Travel Essentials
              </button>
              <button
                type="button"
                onClick={() => setTab("saved")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  tab === "saved"
                    ? "se-bevel-btn text-[#090d16] dark:text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
                }`}
              >
                Saved ({savedPhrases.length})
              </button>
            </div>

            {tab === "essentials" && (
              <button
                type="button"
                onClick={() => void loadEssentials(true)}
                disabled={loading}
                className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#090d16] dark:hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCsv}
              className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#090d16] dark:hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search phrases or pronunciations..."
              className="se-field w-full rounded-xl pl-10 pr-4 py-2 text-sm text-[#090d16] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-600/30"
            />
          </div>

          {tab === "essentials" && (
            <div className="se-well flex flex-wrap items-center gap-1 p-1 rounded-xl">
              {["All", "Essentials", "Directions", "Dining", "Urgent Help"].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      categoryFilter === cat
                        ? "se-bevel-btn text-[#090d16] dark:text-white"
                        : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {(error || player.speechError) && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/90 dark:bg-rose-950/60 px-4 py-3 text-sm text-rose-900 dark:text-rose-200 flex items-center justify-between gap-3">
          <span>{error || player.speechError}</span>
          <button
            type="button"
            onClick={() => {
              setError(null);
              player.clearSpeechError();
            }}
            className="text-xs font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {tab === "essentials" ? (
        loading && essentials.length === 0 ? (
          <div className="se-card rounded-3xl p-12 flex items-center justify-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-violet-700 dark:text-violet-400" />
            <span>Translating travel essentials into {langB}...</span>
          </div>
        ) : (
          <div className="se-card rounded-3xl divide-y divide-slate-200/70 dark:divide-slate-700/70">
            {filteredEssentials.map((item) => {
              const isSpeaking = player.speakingId === item.id;
              const isLoadingAudio = player.loadingId === item.id;
              const isCopied = copiedId === item.id;

              return (
                <div
                  key={item.id}
                  className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <span className="font-semibold text-violet-700 dark:text-violet-300">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.sourceText}</span>
                    </div>
                    <p
                      className="text-lg font-semibold text-[#090d16] dark:text-white"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {item.translatedText}
                    </p>
                    {item.transliteration && (
                      <p className="font-mono text-xs text-violet-700 dark:text-violet-300">
                        {item.transliteration}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        player.speak({
                          id: item.id,
                          text: item.translatedText,
                          language: langB,
                          voiceName: voice,
                        })
                      }
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-sm ${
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
                          headline: item.translatedText,
                          subline: item.sourceText,
                          phonetic: item.transliteration,
                          language: langB,
                        })
                      }
                      className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#090d16] dark:hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      Show
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.translatedText)}
                      className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#090d16] dark:hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {isCopied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : savedPhrases.length === 0 ? (
        <div className="se-card rounded-3xl p-12 text-center space-y-4">
          <div className="space-y-1">
            <h2
              className="text-lg font-semibold text-[#090d16] dark:text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              No saved phrases yet
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Select Save on any translation in the Live Interpreter to keep custom phrases here.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToInterpreter}
            className="px-5 py-2.5 rounded-xl bg-[#090d16] dark:bg-violet-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-violet-500 transition-colors"
          >
            Return to Interpreter
          </button>
        </div>
      ) : (
        <div className="se-card rounded-3xl divide-y divide-slate-200/70 dark:divide-slate-700/70">
          {filteredSaved.map((phrase) => {
            const isSpeaking = player.speakingId === phrase.id;
            const isLoadingAudio = player.loadingId === phrase.id;
            const isCopied = copiedId === phrase.id;

            return (
              <div
                key={phrase.id}
                className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <span className="font-semibold text-violet-700 dark:text-violet-300">
                      {phrase.sourceLang} → {phrase.targetLang}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(phrase.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{phrase.sourceText}</p>
                  <p
                    className="text-lg font-semibold text-[#090d16] dark:text-white"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {phrase.translatedText}
                  </p>
                  {phrase.transliteration && (
                    <p className="font-mono text-xs text-violet-700 dark:text-violet-300">
                      {phrase.transliteration}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      player.speak({
                        id: phrase.id,
                        text: phrase.translatedText,
                        language: phrase.targetLang,
                        voiceName: voice,
                      })
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-sm ${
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
                        headline: phrase.translatedText,
                        subline: phrase.sourceText,
                        phonetic: phrase.transliteration,
                        language: phrase.targetLang,
                      })
                    }
                    className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#090d16] dark:hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Show
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(phrase.id, phrase.translatedText)}
                    className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#090d16] dark:hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {isCopied ? "Copied" : "Copy"}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteSavedPhrase(phrase.id)}
                    aria-label="Remove saved phrase"
                    className="se-bevel-btn p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
