import React from "react";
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
        className="w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700">
            {card.language}
          </span>
          <button
            type="button"
            onClick={() => {
              player.stop();
              onClose();
            }}
            aria-label="Close display card"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 sm:p-12 text-center space-y-5 bg-[radial-gradient(circle_at_50%_20%,#ffffff_0%,#fafbff_65%,#f1f5f9_100%)]">
          <p
            className="text-3xl sm:text-5xl font-bold text-[#090d16] leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-display)", textWrap: "balance" }}
          >
            {card.headline}
          </p>

          {card.phonetic && (
            <p className="font-mono text-base sm:text-lg text-violet-700">
              {card.phonetic}
            </p>
          )}

          {card.subline && (
            <p className="text-sm text-slate-500 max-w-lg mx-auto pt-2 border-t border-slate-200/70">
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
              className={`px-6 py-3 rounded-2xl text-sm font-semibold transition-colors inline-flex items-center gap-2 ${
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
