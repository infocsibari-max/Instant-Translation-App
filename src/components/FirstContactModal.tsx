import React, { useEffect, useState } from "react";
import { Loader2, Mic, Square, Volume2, X } from "lucide-react";
import { EngravedLogo } from "./EngravedLogo";
import { fetchFirstContact } from "../services/translationApi";
import { useSpeechPlayer } from "../hooks/useSpeechPlayer";
import type { FirstContactData, VoiceOption } from "../types/translation";

interface FirstContactModalProps {
  open: boolean;
  langA: string;
  langB: string;
  voice: VoiceOption;
  onClose: () => void;
  onStartPartnerSpeech: () => void;
}

export function FirstContactModal({
  open,
  langA,
  langB,
  voice,
  onClose,
  onStartPartnerSpeech,
}: FirstContactModalProps) {
  const [data, setData] = useState<FirstContactData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const player = useSpeechPlayer();

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchFirstContact({ sourceLang: langA, targetLang: langB })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load First Contact card."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, langA, langB]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        player.stop();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, player]);

  if (!open) return null;

  const fullText = data ? `${data.headline} ${data.message}` : "";
  const isSpeaking = player.speakingId === "first-contact";
  const isLoadingAudio = player.loadingId === "first-contact";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="First Contact introduction card"
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="se-card w-full max-w-xl rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-bold uppercase tracking-[0.14em] text-violet-700 dark:text-violet-400">
              First Contact Card
            </span>
            <span aria-hidden="true">·</span>
            <span>Show screen to {langB} speaker</span>
          </div>
          <button
            type="button"
            onClick={() => {
              player.stop();
              onClose();
            }}
            aria-label="Close First Contact card"
            className="se-bevel-btn p-1.5 rounded-xl text-slate-500 dark:text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex justify-center">
            <EngravedLogo
              size="compact"
              isListening={isSpeaking}
              activeTone="violet"
            />
          </div>

          {loading ? (
            <div className="py-8 flex items-center justify-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-violet-700 dark:text-violet-400" />
              <span>Preparing greeting in {langB}...</span>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/60 px-4 py-3 text-sm text-rose-900 dark:text-rose-200">
              {error}
            </div>
          ) : data ? (
            <div className="se-well rounded-2xl p-5 space-y-3 text-center">
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#090d16] dark:text-white leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {data.headline}
              </h2>
              <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
                {data.message}
              </p>
              {data.transliteration && (
                <p className="font-mono text-xs sm:text-sm text-violet-700 dark:text-violet-300 pt-1">
                  {data.transliteration}
                </p>
              )}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={!fullText || isLoadingAudio}
              onClick={() =>
                player.speak({
                  id: "first-contact",
                  text: fullText,
                  language: langB,
                  voiceName: voice,
                })
              }
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap ${
                isSpeaking
                  ? "bg-teal-700 text-white"
                  : "se-bevel-btn"
              }`}
            >
              {isLoadingAudio ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isSpeaking ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Volume2 className="w-4 h-4 text-violet-700 dark:text-violet-400" />
              )}
              {isSpeaking ? "Stop Audio" : `Play in ${langB}`}
            </button>

            <button
              type="button"
              onClick={() => {
                player.stop();
                onClose();
                onStartPartnerSpeech();
              }}
              className="px-5 py-2.5 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors flex items-center gap-2 whitespace-nowrap shadow-sm"
            >
              <Mic className="w-4 h-4" />
              Listen to {langB} Reply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
