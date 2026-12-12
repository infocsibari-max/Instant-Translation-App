import React, { useEffect, useState } from "react";
import { HandHeart } from "lucide-react";
import { InterpreterStage } from "./components/InterpreterStage";
import { SituationsView } from "./components/SituationsView";
import { PhrasebookView } from "./components/PhrasebookView";
import { LogBookView } from "./components/LogBookView";
import { FirstContactModal } from "./components/FirstContactModal";
import { ShowCardModal } from "./components/ShowCardModal";
import type {
  ActiveView,
  ConversationTurn,
  LogBookSession,
  PlaceContext,
  SavedPhraseEntry,
  ToneOption,
  VoiceOption,
} from "./types/translation";

const SAVED_PHRASES_KEY = "speakeasy_saved_phrases_v1";
const LOGBOOK_STORAGE_KEY = "speakeasy_logbook_v1";

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>("interpreter");
  const [langA, setLangA] = useState("English");
  const [langB, setLangB] = useState("Spanish");
  const [tone, setTone] = useState<ToneOption>("Natural");
  const [voice, setVoice] = useState<VoiceOption>("Kore");

  const [sessionId, setSessionId] = useState(() => `sess-${Date.now()}`);
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [activeGlossary, setActiveGlossary] = useState("");
  const [activeSituationTitle, setActiveSituationTitle] = useState("");
  const [placeContext, setPlaceContext] = useState<PlaceContext | null>(null);

  const [firstContactOpen, setFirstContactOpen] = useState(false);
  const [showCard, setShowCard] = useState<{
    headline: string;
    subline?: string;
    phonetic?: string;
    language: string;
  } | null>(null);

  const [savedPhrases, setSavedPhrases] = useState<SavedPhraseEntry[]>(() =>
    loadJson<SavedPhraseEntry[]>(SAVED_PHRASES_KEY, [])
  );
  const [logBook, setLogBook] = useState<LogBookSession[]>(() =>
    loadJson<LogBookSession[]>(LOGBOOK_STORAGE_KEY, [])
  );

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_PHRASES_KEY, JSON.stringify(savedPhrases));
    } catch {
      // ignore
    }
  }, [savedPhrases]);

  useEffect(() => {
    try {
      localStorage.setItem(LOGBOOK_STORAGE_KEY, JSON.stringify(logBook));
    } catch {
      // ignore
    }
  }, [logBook]);

  // Auto-save active turns into the Log Book whenever turns update
  useEffect(() => {
    if (turns.length === 0) return;
    setLogBook((prev) => {
      const updated: LogBookSession = {
        id: sessionId,
        langA,
        langB,
        placeLabel: placeContext?.label,
        updatedAt: Date.now(),
        turns,
      };
      const existingIdx = prev.findIndex((s) => s.id === sessionId);
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = updated;
        return copy;
      }
      return [updated, ...prev].slice(0, 40);
    });
  }, [turns, sessionId, langA, langB, placeContext?.label]);

  const handleNewSession = () => {
    setTurns([]);
    setSessionId(`sess-${Date.now()}`);
  };

  const handleSavePhrase = (entry: Omit<SavedPhraseEntry, "id" | "createdAt">) => {
    setSavedPhrases((prev) => {
      const exists = prev.some(
        (p) =>
          p.sourceText.trim() === entry.sourceText.trim() &&
          p.translatedText.trim() === entry.translatedText.trim() &&
          p.targetLang === entry.targetLang
      );
      if (exists) return prev;
      return [
        {
          ...entry,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: Date.now(),
        },
        ...prev,
      ];
    });
  };

  const isPhraseSaved = (
    srcText: string,
    transText: string,
    tgtLang: string
  ) => {
    return savedPhrases.some(
      (p) =>
        p.sourceText.trim() === srcText.trim() &&
        p.translatedText.trim() === transText.trim() &&
        p.targetLang === tgtLang
    );
  };

  const handleResumeSession = (session: LogBookSession) => {
    setSessionId(session.id);
    setLangA(session.langA);
    setLangB(session.langB);
    setTurns(session.turns);
    if (session.placeLabel) {
      setPlaceContext({ label: session.placeLabel });
    }
    setActiveView("interpreter");
  };

  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: "interpreter", label: "Interpreter" },
    { id: "situations", label: "Situations" },
    { id: "phrasebook", label: "Phrasebook" },
    { id: "logbook", label: "Log Book" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Three-Zone Top Bar Contract */}
      <header className="border-b border-slate-900/8 bg-white/80 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#interpreter"
            onClick={(e) => {
              e.preventDefault();
              setActiveView("interpreter");
            }}
            className="text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-violet-700"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span className="se-engraved-text-speak">Speak</span>
            <span className="se-engraved-text-easy">Easy</span>
          </a>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`relative py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "text-[#090d16]"
                      : "text-slate-500 hover:text-[#090d16]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-teal-600 to-violet-700" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setFirstContactOpen(true)}
              className="px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <HandHeart className="w-3.5 h-3.5" />
              First Contact
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-around gap-2"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-slate-900/5 text-[#090d16]"
                    : "text-slate-500 hover:text-[#090d16]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-5 sm:px-8 py-6 sm:py-8">
        {activeView === "interpreter" && (
          <InterpreterStage
            langA={langA}
            setLangA={setLangA}
            langB={langB}
            setLangB={setLangB}
            tone={tone}
            setTone={setTone}
            voice={voice}
            setVoice={setVoice}
            turns={turns}
            setTurns={setTurns}
            activeGlossary={activeGlossary}
            activeSituationTitle={activeSituationTitle}
            onClearGlossary={() => {
              setActiveGlossary("");
              setActiveSituationTitle("");
            }}
            placeContext={placeContext}
            setPlaceContext={setPlaceContext}
            logBookCount={logBook.length}
            onOpenFirstContact={() => setFirstContactOpen(true)}
            onOpenSituations={() => setActiveView("situations")}
            onOpenLogBook={() => setActiveView("logbook")}
            onNewSession={handleNewSession}
            onSavePhrase={handleSavePhrase}
            isPhraseSaved={isPhraseSaved}
            onShowBigCard={setShowCard}
          />
        )}

        {activeView === "situations" && (
          <SituationsView
            langA={langA}
            langB={langB}
            voice={voice}
            activeGlossary={activeGlossary}
            onApplyGlossary={(glossary, title) => {
              setActiveGlossary(glossary);
              setActiveSituationTitle(title);
              setActiveView("interpreter");
            }}
            onShowBigCard={setShowCard}
          />
        )}

        {activeView === "phrasebook" && (
          <PhrasebookView
            langA={langA}
            langB={langB}
            voice={voice}
            savedPhrases={savedPhrases}
            onDeleteSavedPhrase={(id) =>
              setSavedPhrases((prev) => prev.filter((p) => p.id !== id))
            }
            onShowBigCard={setShowCard}
            onGoToInterpreter={() => setActiveView("interpreter")}
          />
        )}

        {activeView === "logbook" && (
          <LogBookView
            sessions={logBook}
            voice={voice}
            onResumeSession={handleResumeSession}
            onDeleteSession={(id) =>
              setLogBook((prev) => prev.filter((s) => s.id !== id))
            }
            onGoToInterpreter={() => setActiveView("interpreter")}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-900/6 py-5 px-5 sm:px-8">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span
              className="font-bold text-[#090d16]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Speak<span className="text-violet-700">Easy</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Instant Translation</span>
          </div>
          <div className="flex items-center gap-5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className="hover:text-[#090d16] transition-colors whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      <FirstContactModal
        open={firstContactOpen}
        langA={langA}
        langB={langB}
        voice={voice}
        onClose={() => setFirstContactOpen(false)}
        onStartPartnerSpeech={() => {
          setActiveView("interpreter");
          window.setTimeout(() => {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "2" }));
          }, 80);
        }}
      />

      <ShowCardModal
        card={showCard}
        voice={voice}
        onClose={() => setShowCard(null)}
      />
    </div>
  );
}
