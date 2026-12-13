import React, { useEffect } from "react";
import { Loader2, Square, Volume2, X } from "lucide-react";
import { useSpeechPlayer } from "../hooks/useSpeechPlayer";
import type { VoiceOption } from "../types/translation";

interface ShowCardModalProps {
  card: {
    headline: string;
    subline?: string;
    phonetic?: string;
    language: string;
  } | null;
  voice: VoiceOption;
  onClose: () => void;
}

export function ShowCardModal({ card, voice, onClose }: ShowCardModalProps) {
  const player = useSpeechPlayer();

  useEffect(() => {
    if (!card) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        player.stop();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [card, onClose, player]);

  if (!card) return null;

  const isSpeaking = player.speakingId === "show-card";
  const isLoading = player.loadingId === "show-card";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen translation display card"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => {
        player.stop();
        onClose();
      }}
    >
      <div
        className="se-card w-full max-w-2xl rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700 dark:text-violet-400">
            {card.language}
          </span>
          <button
            type="button"
            onClick={() => {
              player.stop();
              onClose();
            }}
            aria-label="Close display card"
            className="se-bevel-btn p-1.5 rounded-xl text-slate-500 dark:text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 sm:p-12 text-center space-y-5">
          <p
            className="text-3xl sm:text-5xl font-bold text-[#090d16] dark:text-white leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-display)", textWrap: "balance" }}
          >
            {card.headline}
          </p>

          {card.phonetic && (
            <p className="font-mono text-base sm:text-lg text-violet-700 dark:text-violet-300">
              {card.phonetic}
            </p>
          )}

          {card.subline && (
            <p className="se-well rounded-2xl px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
              {card.subline}
            </p>
          )}

          <div className="pt-4">
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                player.speak({
                  id: "show-card",
                  text: card.headline,
                  language: card.language,
                  voiceName: voice,
                })
              }
              className={`px-6 py-3 rounded-2xl text-sm font-semibold transition-colors inline-flex items-center gap-2 shadow-sm ${
                isSpeaking
                  ? "bg-teal-700 text-white"
                  : "bg-violet-700 text-white hover:bg-violet-800"
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isSpeaking ? (
                <Square className="w-4 h-4 fill-current" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              {isSpeaking ? "Stop Audio" : `Speak in ${card.language}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
