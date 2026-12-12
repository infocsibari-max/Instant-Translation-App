import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Download,
  Loader2,
  MapPin,
  Search,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import { useSpeechPlayer } from "../hooks/useSpeechPlayer";
import type { LogBookSession, VoiceOption } from "../types/translation";

interface LogBookViewProps {
  sessions: LogBookSession[];
  voice: VoiceOption;
  onResumeSession: (session: LogBookSession) => void;
  onDeleteSession: (id: string) => void;
  onGoToInterpreter: () => void;
}

export function LogBookView({
  sessions,
  voice,
  onResumeSession,
  onDeleteSession,
  onGoToInterpreter,
}: LogBookViewProps) {
  const [query, setQuery] = useState("");
  const player = useSpeechPlayer();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => {
      if (
        s.langA.toLowerCase().includes(q) ||
        s.langB.toLowerCase().includes(q) ||
        (s.placeLabel && s.placeLabel.toLowerCase().includes(q))
      ) {
        return true;
      }
      return s.turns.some(
        (t) =>
          t.sourceText.toLowerCase().includes(q) ||
          t.translatedText.toLowerCase().includes(q)
      );
    });
  }, [sessions, query]);

  const handleExportTxt = (session: LogBookSession) => {
    const chronological = [...session.turns].reverse();
    const header = `SpeakEasy Conversation Log\n${session.langA} <-> ${session.langB}${
      session.placeLabel ? ` · ${session.placeLabel}` : ""
    }\n${new Date(session.updatedAt).toLocaleString()}\n\n`;
    const body = chronological
      .map(
        (t) =>
          `[${new Date(t.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}] Speaker ${t.speaker} (${t.sourceLang} -> ${t.targetLang}):\n${t.sourceText}\n=> ${t.translatedText}${
            t.transliteration ? ` (${t.transliteration})` : ""
          }\n`
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `speakeasy-log-${session.langA}-${session.langB}.txt`.toLowerCase();
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="se-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1
              className="text-2xl font-semibold tracking-tight text-[#090d16]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Conversation Log Book
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Every spoken or typed exchange is automatically archived here by session and place.
            </p>
          </div>
          {sessions.length > 0 && (
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search logs or cities..."
                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-[#090d16] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600/25"
              />
            </div>
          )}
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="se-card rounded-3xl p-12 text-center space-y-4">
          <div className="space-y-1">
            <h2
              className="text-lg font-semibold text-[#090d16]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              No conversation logs yet
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Start a live two-way conversation in the Interpreter and your exchanges will be saved here automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToInterpreter}
            className="px-5 py-2.5 rounded-xl bg-[#090d16] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            Open Live Interpreter
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="se-card rounded-3xl p-10 text-center space-y-2">
          <p className="text-sm text-slate-600">No log entries match your search.</p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-xs font-semibold text-violet-700 hover:underline"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((session) => (
            <div key={session.id} className="se-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-[#090d16]">
                      {session.langA} ↔ {session.langB}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {session.turns.length}{" "}
                      {session.turns.length === 1 ? "exchange" : "exchanges"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(session.updatedAt).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {session.placeLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-teal-700 font-medium">
                          <MapPin className="w-3 h-3" />
                          {session.placeLabel}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onResumeSession(session)}
                    className="px-3 py-1.5 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors flex items-center gap-1 whitespace-nowrap"
                  >
                    Resume
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportTxt(session)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:text-[#090d16] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(session.id)}
                    aria-label="Delete session log"
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-700 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {session.turns.slice(0, 4).map((turn) => {
                  const isSpeaking = player.speakingId === turn.id;
                  const isLoadingAudio = player.loadingId === turn.id;
                  return (
                    <div
                      key={turn.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <p className="text-xs text-slate-500">
                          <strong
                            className={
                              turn.speaker === "A"
                                ? "text-teal-700"
                                : "text-violet-700"
                            }
                          >
                            Speaker {turn.speaker}:
                          </strong>{" "}
                          {turn.sourceText}
                        </p>
                        <p className="text-sm font-semibold text-[#090d16]">
                          {turn.translatedText}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          player.speak({
                            id: turn.id,
                            text: turn.translatedText,
                            language: turn.targetLang,
                            voiceName: voice,
                          })
                        }
                        className="self-start sm:self-center px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:text-violet-700 transition-colors flex items-center gap-1.5 shrink-0"
                      >
                        {isLoadingAudio ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : isSpeaking ? (
                          <Square className="w-3 h-3 fill-current" />
                        ) : (
                          <Volume2 className="w-3 h-3" />
                        )}
                        {isSpeaking ? "Stop" : "Play"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
