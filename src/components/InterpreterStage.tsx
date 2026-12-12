import React, { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  Columns2,
  Compass,
  Copy,
  HandHeart,
  History,
  Keyboard,
  Loader2,
  MapPin,
  Maximize2,
  MessageSquareText,
  Mic,
  Plus,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { EngravedLogo } from "./EngravedLogo";
import { TONE_OPTIONS, TRAVEL_LANGUAGES, VOICE_OPTIONS } from "../data/languages";
import { translateText, voiceTranslate } from "../services/translationApi";
import { useVoiceRecorder } from "../hooks/useVoiceRecorder";
import { useSpeechPlayer } from "../hooks/useSpeechPlayer";
import type {
  CaptionViewMode,
  ConversationTurn,
  PlaceContext,
  SavedPhraseEntry,
  ToneOption,
  VoiceOption,
} from "../types/translation";

interface InterpreterStageProps {
  langA: string;
  setLangA: (val: string) => void;
  langB: string;
  setLangB: (val: string) => void;
  tone: ToneOption;
  setTone: (val: ToneOption) => void;
  voice: VoiceOption;
  setVoice: (val: VoiceOption) => void;
  turns: ConversationTurn[];
  setTurns: React.Dispatch<React.SetStateAction<ConversationTurn[]>>;
  activeGlossary: string;
  activeSituationTitle: string;
  onClearGlossary: () => void;
  placeContext: PlaceContext | null;
  setPlaceContext: (val: PlaceContext | null) => void;
  logBookCount: number;
  onOpenFirstContact: () => void;
  onOpenSituations: () => void;
  onOpenLogBook: () => void;
  onNewSession: () => void;
  onSavePhrase: (entry: Omit<SavedPhraseEntry, "id" | "createdAt">) => void;
  isPhraseSaved: (sourceText: string, translatedText: string, targetLang: string) => boolean;
  onShowBigCard: (card: { headline: string; subline?: string; phonetic?: string; language: string }) => void;
}

function AudioBars({ level, active, color }: { level: number; active: boolean; color: "teal" | "violet" }) {
  return (
    <div className="flex items-center gap-1 h-6 shrink-0" aria-hidden="true">
      {[0.45, 0.85, 1, 0.75, 0.5].map((weight, i) => {
        const h = active ? Math.max(22, Math.min(100, Math.round(22 + level * 78 * weight))) : 24;
        return (
          <span
            key={i}
            className={`w-1 rounded-full transition-all duration-75 ${
              active
                ? color === "teal"
                  ? "bg-white"
                  : "bg-white"
                : "bg-slate-300"
            }`}
            style={{ height: `${h}%` }}
          />
        );
      })}
    </div>
  );
}

export function InterpreterStage({
  langA,
  setLangA,
  langB,
  setLangB,
  tone,
  setTone,
  voice,
  setVoice,
  turns,
  setTurns,
  activeGlossary,
  activeSituationTitle,
  onClearGlossary,
  placeContext,
  setPlaceContext,
  logBookCount,
  onOpenFirstContact,
  onOpenSituations,
  onOpenLogBook,
  onNewSession,
  onSavePhrase,
  isPhraseSaved,
  onShowBigCard,
}: InterpreterStageProps) {
  const [viewMode, setViewMode] = useState<CaptionViewMode>("split");
  const [muted, setMuted] = useState(false);
  const [showTypeBar, setShowTypeBar] = useState(false);
  const [showPlaceEditor, setShowPlaceEditor] = useState(false);
  const [customPlaceInput, setCustomPlaceInput] = useState("");
  const [locatingGps, setLocatingGps] = useState(false);

  const [inputA, setInputA] = useState("");
  const [inputB, setInputB] = useState("");
  const [activeSide, setActiveSide] = useState<"A" | "B" | null>(null);
  const [processingSide, setProcessingSide] = useState<"A" | "B" | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorder = useVoiceRecorder();
  const player = useSpeechPlayer();

  const appendTurn = async (params: {
    speaker: "A" | "B";
    sourceLang: string;
    targetLang: string;
    sourceText: string;
    translatedText: string;
    transliteration: string;
    literalNuance?: string;
  }) => {
    const newTurn: ConversationTurn = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...params,
      timestamp: Date.now(),
    };
    setTurns((prev) => [newTurn, ...prev]);

    if (!muted && params.translatedText) {
      await player.speak({
        id: newTurn.id,
        text: params.translatedText,
        language: params.targetLang,
        voiceName: voice,
      });
    }
  };

  const handleToggleSide = async (side: "A" | "B") => {
    setError(null);
    recorder.clearRecorderError();

    if (recorder.isRecording) {
      const currentSide = activeSide ?? side;
      const recorded = await recorder.stopRecording();
      setActiveSide(null);

      // If user clicked the *other* speaker button while recording, just stop cleanly first.
      if (!recorded) return;

      const src = currentSide === "A" ? langA : langB;
      const tgt = currentSide === "A" ? langB : langA;
      setProcessingSide(currentSide);

      try {
        const res = await voiceTranslate({
          audioBase64: recorded.audioBase64,
          mimeType: recorded.mimeType,
          sourceLang: src,
          targetLang: tgt,
          tone,
          glossary: activeGlossary,
          placeContext: placeContext?.label || "",
        });
        await appendTurn({
          speaker: currentSide,
          sourceLang: src,
          targetLang: tgt,
          sourceText: res.sourceText,
          translatedText: res.translatedText,
          transliteration: res.transliteration,
          literalNuance: res.literalNuance,
        });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Voice translation failed.");
      } finally {
        setProcessingSide(null);
      }
      return;
    }

    player.stop();
    setActiveSide(side);
    const ok = await recorder.startRecording();
    if (!ok) setActiveSide(null);
  };

  const handleSendText = async (side: "A" | "B") => {
    const text = (side === "A" ? inputA : inputB).trim();
    if (!text) return;

    const src = side === "A" ? langA : langB;
    const tgt = side === "A" ? langB : langA;
    setError(null);
    setProcessingSide(side);

    try {
      const res = await translateText({
        text,
        sourceLang: src,
        targetLang: tgt,
        tone,
        glossary: activeGlossary,
        placeContext: placeContext?.label || "",
      });
      if (side === "A") setInputA("");
      else setInputB("");

      await appendTurn({
        speaker: side,
        sourceLang: src,
        targetLang: tgt,
        sourceText: text,
        translatedText: res.translatedText,
        transliteration: res.transliteration,
        literalNuance: res.literalNuance,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setProcessingSide(null);
    }
  };

  // Keyboard shortcuts matching the live travel interpreter workflow:
  // 1 = Speak A, 2 = Speak B, F = First Contact, H = Log Book
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "1") {
        e.preventDefault();
        void handleToggleSide("A");
      } else if (e.key === "2") {
        e.preventDefault();
        void handleToggleSide("B");
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        onOpenFirstContact();
      } else if (e.key.toLowerCase() === "h") {
        e.preventDefault();
        onOpenLogBook();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handlePinGpsPlace = () => {
    if (!navigator.geolocation) {
      setShowPlaceEditor(true);
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let label = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (resp.ok) {
            const data = await resp.json();
            const addr = data.address || {};
            const city = addr.city || addr.town || addr.village || addr.county || "";
            const country = addr.country || "";
            if (city || country) {
              label = [city, country].filter(Boolean).join(", ");
            }
          }
        } catch {
          // Fallback to coordinates label
        }
        setPlaceContext({ label, latitude, longitude });
        setLocatingGps(false);
        setShowPlaceEditor(false);
      },
      () => {
        setLocatingGps(false);
        setShowPlaceEditor(true);
      },
      { timeout: 6000 }
    );
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // ignore
    }
  };

  const activeError = error || recorder.recorderError || player.speechError;
  const turnsA = turns.filter((t) => t.speaker === "A");
  const turnsB = turns.filter((t) => t.speaker === "B");

  const renderTurnActions = (turn: ConversationTurn, textToPlay: string, playLang: string) => {
    const isSpeaking = player.speakingId === turn.id;
    const isLoading = player.loadingId === turn.id;
    const saved = isPhraseSaved(turn.sourceText, turn.translatedText, turn.targetLang);
    const copied = copiedId === turn.id;

    return (
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <button
          type="button"
          onClick={() =>
            player.speak({
              id: turn.id,
              text: textToPlay,
              language: playLang,
              voiceName: voice,
            })
          }
          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors inline-flex items-center gap-1 ${
            isSpeaking
              ? "bg-teal-700 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:text-violet-700"
          }`}
        >
          {isLoading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : isSpeaking ? (
            <Square className="w-3 h-3 fill-current" />
          ) : (
            <Volume2 className="w-3 h-3" />
          )}
          {isSpeaking ? "Stop" : "Replay"}
        </button>

        <button
          type="button"
          onClick={() =>
            onShowBigCard({
              headline: turn.translatedText,
              subline: turn.sourceText,
              phonetic: turn.transliteration,
              language: turn.targetLang,
            })
          }
          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:text-[#090d16] transition-colors inline-flex items-center gap-1"
        >
          <Maximize2 className="w-3 h-3" />
          Show Card
        </button>

        <button
          type="button"
          onClick={() => handleCopy(turn.id, turn.translatedText)}
          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:text-[#090d16] transition-colors inline-flex items-center gap-1"
        >
          {copied ? <Check className="w-3 h-3 text-teal-700" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy"}
        </button>

        <button
          type="button"
          disabled={saved}
          onClick={() =>
            onSavePhrase({
              sourceText: turn.sourceText,
              sourceLang: turn.sourceLang,
              translatedText: turn.translatedText,
              targetLang: turn.targetLang,
              transliteration: turn.transliteration,
            })
          }
          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:text-violet-700 disabled:text-teal-700 transition-colors inline-flex items-center gap-1"
        >
          {saved ? <Check className="w-3 h-3" /> : <Bookmark className="w-3 h-3" />}
          {saved ? "Saved" : "Save"}
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Language & Acoustic Configuration Strip */}
      <section
        aria-label="Interpreter configuration"
        className="se-card rounded-2xl px-4 py-3.5 space-y-3"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Language Pair */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 flex-1 max-w-2xl">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-teal-700 shrink-0">
                A
              </span>
              <select
                aria-label="Speaker A language"
                value={langA}
                onChange={(e) => setLangA(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-[#090d16] focus:outline-none focus:ring-2 focus:ring-teal-600/25"
              >
                {TRAVEL_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.name}>
                    {l.name} ({l.nativeName})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setLangA(langB);
                setLangB(langA);
              }}
              aria-label="Swap languages"
              className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-violet-700 hover:border-violet-300 transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-700 shrink-0">
                B
              </span>
              <select
                aria-label="Speaker B language"
                value={langB}
                onChange={(e) => setLangB(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-[#090d16] focus:outline-none focus:ring-2 focus:ring-violet-600/25"
              >
                {TRAVEL_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.name}>
                    {l.name} ({l.nativeName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right Controls: View Mode, Register, Voice */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Caption layout"
              className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200/70"
            >
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  viewMode === "split"
                    ? "bg-white text-[#090d16] shadow-sm"
                    : "text-slate-600 hover:text-[#090d16]"
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                Side-by-Side
              </button>
              <button
                type="button"
                onClick={() => setViewMode("thread")}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  viewMode === "thread"
                    ? "bg-white text-[#090d16] shadow-sm"
                    : "text-slate-600 hover:text-[#090d16]"
                }`}
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                Thread
              </button>
            </div>

            <select
              aria-label="Translation register"
              value={tone}
              onChange={(e) => setTone(e.target.value as ToneOption)}
              className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#090d16] focus:outline-none focus:ring-2 focus:ring-violet-600/25"
            >
              {TONE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t} tone
                </option>
              ))}
            </select>

            <select
              aria-label="Playback voice"
              value={voice}
              onChange={(e) => setVoice(e.target.value as VoiceOption)}
              className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#090d16] focus:outline-none focus:ring-2 focus:ring-violet-600/25"
            >
              {VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  Voice: {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Travel Situation Glossary or Place Context */}
        {(activeGlossary || placeContext) && (
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs text-slate-600">
            {activeGlossary && (
              <div className="flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-violet-700 shrink-0" />
                <span>
                  <strong className="text-[#090d16]">Situation:</strong>{" "}
                  {activeSituationTitle || activeGlossary}
                </span>
                <button
                  type="button"
                  onClick={onClearGlossary}
                  className="text-slate-400 hover:text-slate-700 underline"
                >
                  Clear
                </button>
              </div>
            )}
            {placeContext && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <span>
                  <strong className="text-[#090d16]">Location:</strong>{" "}
                  {placeContext.label}
                </span>
                <button
                  type="button"
                  onClick={() => setPlaceContext(null)}
                  className="text-slate-400 hover:text-slate-700 underline"
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {activeError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/85 px-4 py-3 text-sm text-rose-900 flex items-center justify-between gap-3">
          <span>{activeError}</span>
          <button
            type="button"
            onClick={() => {
              setError(null);
              recorder.clearRecorderError();
              player.clearSpeechError();
            }}
            className="text-xs font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Live Stage */}
      {turns.length === 0 && !recorder.isRecording && !processingSide ? (
        /* Idle / Welcome Stage: Engraved SpeakEasy Logo Centerpiece flanked by Live Caption Bays */
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 items-stretch">
          {/* Speaker A Ready Bay */}
          <div className="se-card rounded-3xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-[0.14em] text-teal-700">
                  Speaker A · {langA}
                </span>
                <span className="text-slate-400">Shortcut 1</span>
              </div>
              <h2
                className="text-xl font-semibold text-[#090d16]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Your side of the conversation
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Captions in {langA} and spoken translations into {langB} appear here instantaneously.
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => void handleToggleSide("A")}
                className="w-full py-3 px-4 rounded-2xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors flex items-center justify-center gap-2"
              >
                <Mic className="w-4 h-4" />
                Speak in {langA}
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendText("A");
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputA}
                  onChange={(e) => setInputA(e.target.value)}
                  placeholder={`Or type in ${langA}...`}
                  className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-[#090d16] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/25"
                />
                <button
                  type="submit"
                  disabled={!inputA.trim()}
                  aria-label={`Send ${langA} message`}
                  className="p-2.5 rounded-xl bg-[#090d16] text-white hover:bg-slate-800 disabled:opacity-35 transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>

          {/* Signature SpeakEasy Engraved Emblem Centerpiece */}
          <div className="flex flex-col items-center justify-center">
            <EngravedLogo
              size="hero"
              isListening={recorder.isRecording || Boolean(processingSide)}
              audioLevel={recorder.audioLevel}
              onActivate={() => void handleToggleSide("A")}
              ariaLabel="SpeakEasy — Instant Translation. Tap to start speaking."
            />
          </div>

          {/* Speaker B Ready Bay */}
          <div className="se-card rounded-3xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-[0.14em] text-violet-700">
                  Speaker B · {langB}
                </span>
                <span className="text-slate-400">Shortcut 2</span>
              </div>
              <h2
                className="text-xl font-semibold text-[#090d16]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Your partner&apos;s captions
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Captions in {langB} appear here clearly so your conversation partner can read and reply naturally.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void handleToggleSide("B")}
                  className="py-3 px-3 rounded-2xl bg-violet-700 text-white text-xs sm:text-sm font-semibold hover:bg-violet-800 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Mic className="w-4 h-4" />
                  Speak {langB}
                </button>
                <button
                  type="button"
                  onClick={onOpenFirstContact}
                  className="py-3 px-3 rounded-2xl border border-slate-200 bg-white text-[#090d16] text-xs sm:text-sm font-semibold hover:border-violet-300 hover:text-violet-700 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <HandHeart className="w-4 h-4 text-violet-700" />
                  First Contact
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendText("B");
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputB}
                  onChange={(e) => setInputB(e.target.value)}
                  placeholder={`Or type in ${langB}...`}
                  className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-[#090d16] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600/25"
                />
                <button
                  type="submit"
                  disabled={!inputB.trim()}
                  aria-label={`Send ${langB} message`}
                  className="p-2.5 rounded-xl bg-[#090d16] text-white hover:bg-slate-800 disabled:opacity-35 transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : viewMode === "split" ? (
        /* Active Live Side-by-Side Captions with Center SpeakEasy Acoustic Bridge */
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px_1fr] gap-5 items-start">
          {/* Left Column: Speaker A Captions (Lang A perspective) */}
          <div className="se-card rounded-3xl p-5 space-y-4 min-h-[340px]">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
                {langA} View
              </span>
              <span className="text-xs text-slate-400">
                What {langA} speaker reads
              </span>
            </div>

            {recorder.isRecording && activeSide === "A" && (
              <div className="rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-sm text-teal-900 flex items-center justify-between">
                <span className="font-medium">Listening in {langA}...</span>
                <span className="font-mono text-xs tabular-nums">{recorder.elapsedSec}s</span>
              </div>
            )}

            {processingSide === "A" && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
                <span>Translating {langA} → {langB}...</span>
              </div>
            )}

            <div className="space-y-4">
              {turns.map((turn) => {
                const textForA = turn.speaker === "A" ? turn.sourceText : turn.translatedText;
                const secondary = turn.speaker === "A" ? `Said in ${turn.sourceLang}` : `Translated from ${turn.sourceLang}`;
                return (
                  <div
                    key={`a-${turn.id}`}
                    className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className={turn.speaker === "A" ? "font-semibold text-teal-700" : "font-semibold text-violet-700"}>
                        Speaker {turn.speaker} · {secondary}
                      </span>
                      <span className="font-mono tabular-nums">
                        {new Date(turn.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p
                      className="text-lg font-semibold text-[#090d16] leading-snug"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {textForA}
                    </p>
                    {turn.speaker === "B" && turn.transliteration && (
                      <p className="font-mono text-xs text-violet-700">{turn.transliteration}</p>
                    )}
                    {renderTurnActions(turn, turn.translatedText, turn.targetLang)}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center Acoustic Bridge */}
          <div className="hidden lg:flex flex-col items-center gap-3 sticky top-6">
            <EngravedLogo
              size="compact"
              isListening={recorder.isRecording || Boolean(processingSide)}
              activeTone={activeSide === "A" ? "teal" : activeSide === "B" ? "violet" : "neutral"}
              audioLevel={recorder.audioLevel}
              onActivate={() =>
                void handleToggleSide(activeSide ?? "A")
              }
            />
            <div className="text-center text-[11px] text-slate-500">
              {recorder.isRecording
                ? `Listening (${recorder.elapsedSec}s)`
                : processingSide
                ? "Interpreting..."
                : `${turns.length} ${turns.length === 1 ? "exchange" : "exchanges"}`}
            </div>
          </div>

          {/* Right Column: Speaker B Captions (Lang B perspective) */}
          <div className="se-card rounded-3xl p-5 space-y-4 min-h-[340px]">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-violet-700">
                {langB} View
              </span>
              <span className="text-xs text-slate-400">
                What {langB} partner reads
              </span>
            </div>

            {recorder.isRecording && activeSide === "B" && (
              <div className="rounded-2xl border border-violet-200 bg-violet-50/70 px-4 py-3 text-sm text-violet-900 flex items-center justify-between">
                <span className="font-medium">Listening in {langB}...</span>
                <span className="font-mono text-xs tabular-nums">{recorder.elapsedSec}s</span>
              </div>
            )}

            {processingSide === "B" && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-violet-700" />
                <span>Translating {langB} → {langA}...</span>
              </div>
            )}

            <div className="space-y-4">
              {turns.map((turn) => {
                const textForB = turn.speaker === "B" ? turn.sourceText : turn.translatedText;
                const secondary = turn.speaker === "B" ? `Said in ${turn.sourceLang}` : `Translated from ${turn.sourceLang}`;
                return (
                  <div
                    key={`b-${turn.id}`}
                    className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className={turn.speaker === "B" ? "font-semibold text-violet-700" : "font-semibold text-teal-700"}>
                        Speaker {turn.speaker} · {secondary}
                      </span>
                      <span className="font-mono tabular-nums">
                        {new Date(turn.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p
                      className="text-lg font-semibold text-[#090d16] leading-snug"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {textForB}
                    </p>
                    {turn.speaker === "A" && turn.transliteration && (
                      <p className="font-mono text-xs text-violet-700">{turn.transliteration}</p>
                    )}
                    {renderTurnActions(turn, turn.translatedText, turn.targetLang)}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Unified Thread View */
        <div className="se-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Live Conversation Thread ({turnsA.length} A · {turnsB.length} B)
            </span>
            {processingSide && (
              <span className="text-xs font-medium text-violet-700 flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Interpreting Speaker {processingSide}...
              </span>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {turns.map((turn) => (
              <div key={turn.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span
                    className={`font-semibold ${
                      turn.speaker === "A" ? "text-teal-700" : "text-violet-700"
                    }`}
                  >
                    Speaker {turn.speaker} · {turn.sourceLang} → {turn.targetLang}
                  </span>
                  <span className="font-mono tabular-nums text-slate-400">
                    {new Date(turn.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <p className="text-sm text-slate-600 leading-relaxed">{turn.sourceText}</p>
                  <div className="space-y-1">
                    <p
                      className="text-lg font-semibold text-[#090d16] leading-snug"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {turn.translatedText}
                    </p>
                    {turn.transliteration && (
                      <p className="font-mono text-xs text-violet-700">
                        {turn.transliteration}
                      </p>
                    )}
                  </div>
                </div>
                {renderTurnActions(turn, turn.translatedText, turn.targetLang)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Live Microphone & Utility Dock */}
      <section
        aria-label="Live microphone controls"
        className="se-card rounded-3xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
          {/* Speak A */}
          <button
            type="button"
            onClick={() => void handleToggleSide("A")}
            disabled={(recorder.isRecording && activeSide !== "A") || Boolean(processingSide)}
            className={`flex-1 min-h-[60px] px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
              recorder.isRecording && activeSide === "A"
                ? "bg-teal-700 text-white border-teal-800 shadow-[0_0_24px_-4px_rgba(13,148,136,0.55)]"
                : "bg-white hover:bg-teal-50/60 text-[#090d16] border-slate-200 disabled:opacity-45"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  recorder.isRecording && activeSide === "A"
                    ? "bg-teal-800 text-white"
                    : "bg-teal-50 text-teal-700 border border-teal-200/70"
                }`}
              >
                {processingSide === "A" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </span>
              <div className="text-left min-w-0">
                <div className="text-sm font-bold truncate">
                  {recorder.isRecording && activeSide === "A"
                    ? `Listening in ${langA} (${recorder.elapsedSec}s)`
                    : processingSide === "A"
                    ? `Translating ${langA}...`
                    : `Speak ${langA}`}
                </div>
                <div
                  className={`text-xs truncate ${
                    recorder.isRecording && activeSide === "A"
                      ? "text-teal-100"
                      : "text-slate-500"
                  }`}
                >
                  {recorder.isRecording && activeSide === "A"
                    ? `Tap again to translate to ${langB}`
                    : `To ${langB}`}
                </div>
              </div>
            </div>
            <AudioBars
              level={recorder.audioLevel}
              active={recorder.isRecording && activeSide === "A"}
              color="teal"
            />
          </button>

          {/* Center Utility Cluster */}
          <div className="flex items-center justify-center gap-2 shrink-0">
            {recorder.isRecording && (
              <button
                type="button"
                onClick={() => void handleToggleSide(activeSide ?? "A")}
                aria-label="Stop microphone"
                className="min-h-[60px] px-4 rounded-2xl bg-[#090d16] text-white hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold"
              >
                <Square className="w-4 h-4 fill-current" />
                Stop
              </button>
            )}

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-pressed={muted}
              aria-label={muted ? "Unmute spoken audio" : "Mute spoken audio"}
              className={`min-h-[60px] min-w-[60px] px-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-colors ${
                muted
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-white border-slate-200 text-slate-600 hover:text-[#090d16]"
              }`}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="text-[10px] font-semibold leading-none">
                {muted ? "Muted" : "Audio"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowTypeBar((s) => !s)}
              aria-pressed={showTypeBar}
              aria-label="Toggle keyboard input"
              className={`min-h-[60px] min-w-[60px] px-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-colors ${
                showTypeBar
                  ? "bg-slate-900 border-slate-900 text-white"
                  : "bg-white border-slate-200 text-slate-600 hover:text-[#090d16]"
              }`}
            >
              <Keyboard className="w-4 h-4" />
              <span className="text-[10px] font-semibold leading-none">Type</span>
            </button>
          </div>

          {/* Speak B */}
          <button
            type="button"
            onClick={() => void handleToggleSide("B")}
            disabled={(recorder.isRecording && activeSide !== "B") || Boolean(processingSide)}
            className={`flex-1 min-h-[60px] px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
              recorder.isRecording && activeSide === "B"
                ? "bg-violet-700 text-white border-violet-800 shadow-[0_0_24px_-4px_rgba(109,40,217,0.55)]"
                : "bg-white hover:bg-violet-50/60 text-[#090d16] border-slate-200 disabled:opacity-45"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  recorder.isRecording && activeSide === "B"
                    ? "bg-violet-800 text-white"
                    : "bg-violet-50 text-violet-700 border border-violet-200/70"
                }`}
              >
                {processingSide === "B" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </span>
              <div className="text-left min-w-0">
                <div className="text-sm font-bold truncate">
                  {recorder.isRecording && activeSide === "B"
                    ? `Listening in ${langB} (${recorder.elapsedSec}s)`
                    : processingSide === "B"
                    ? `Translating ${langB}...`
                    : `Speak ${langB}`}
                </div>
                <div
                  className={`text-xs truncate ${
                    recorder.isRecording && activeSide === "B"
                      ? "text-violet-100"
                      : "text-slate-500"
                  }`}
                >
                  {recorder.isRecording && activeSide === "B"
                    ? `Tap again to translate to ${langA}`
                    : `To ${langA}`}
                </div>
              </div>
            </div>
            <AudioBars
              level={recorder.audioLevel}
              active={recorder.isRecording && activeSide === "B"}
              color="violet"
            />
          </button>
        </div>

        {/* Expandable Quick-Type Row (when active turns exist or user toggles Type) */}
        {showTypeBar && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendText("A");
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
                placeholder={`Type as Speaker A (${langA})...`}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-[#090d16] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/25"
              />
              <button
                type="submit"
                disabled={!inputA.trim() || Boolean(processingSide)}
                className="px-3.5 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                Send A
              </button>
            </form>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendText("B");
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputB}
                onChange={(e) => setInputB(e.target.value)}
                placeholder={`Type as Speaker B (${langB})...`}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-[#090d16] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600/25"
              />
              <button
                type="submit"
                disabled={!inputB.trim() || Boolean(processingSide)}
                className="px-3.5 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                Send B
              </button>
            </form>
          </div>
        )}

        {/* Place Pin Editor */}
        {showPlaceEditor && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (customPlaceInput.trim()) {
                setPlaceContext({ label: customPlaceInput.trim() });
                setCustomPlaceInput("");
                setShowPlaceEditor(false);
              }
            }}
            className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100"
          >
            <input
              type="text"
              value={customPlaceInput}
              onChange={(e) => setCustomPlaceInput(e.target.value)}
              placeholder="Enter city or neighborhood (e.g., Kyoto, Japan)..."
              className="flex-1 min-w-[200px] bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-[#090d16] focus:outline-none focus:ring-2 focus:ring-teal-600/25"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#090d16] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              Set Place
            </button>
            <button
              type="button"
              onClick={() => setShowPlaceEditor(false)}
              className="p-2 text-slate-400 hover:text-slate-700"
              aria-label="Close place editor"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Bottom Action Links */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePinGpsPlace}
              disabled={locatingGps}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[#090d16] font-semibold hover:border-teal-300 transition-colors whitespace-nowrap"
            >
              {locatingGps ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-teal-700" />
              )}
              {locatingGps
                ? "Locating..."
                : placeContext
                ? placeContext.label
                : "Pin Place"}
            </button>

            <button
              type="button"
              onClick={onOpenFirstContact}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[#090d16] font-semibold hover:border-violet-300 transition-colors whitespace-nowrap"
            >
              <HandHeart className="w-3.5 h-3.5 text-violet-700" />
              First Contact
            </button>

            <button
              type="button"
              onClick={onOpenSituations}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[#090d16] font-semibold hover:border-violet-300 transition-colors whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-violet-700" />
              Situations
            </button>

            <button
              type="button"
              onClick={onOpenLogBook}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[#090d16] font-semibold hover:border-teal-300 transition-colors whitespace-nowrap"
            >
              <History className="w-3.5 h-3.5 text-teal-700" />
              Log Book ({logBookCount})
            </button>

            {turns.length > 0 && (
              <button
                type="button"
                onClick={onNewSession}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[#090d16] font-semibold hover:border-slate-300 transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                New Session
              </button>
            )}
          </div>

          <span className="hidden md:inline text-[11px] text-slate-400">
            Shortcuts: 1 ({langA}) · 2 ({langB}) · F (First Contact) · H (Log Book)
          </span>
        </div>
      </section>
    </div>
  );
}
