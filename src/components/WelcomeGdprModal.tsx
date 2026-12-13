import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Cookie,
  Globe,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { EngravedLogo } from "./EngravedLogo";
import type { GdprConsentRecord } from "../types/translation";

interface WelcomeGdprModalProps {
  open: boolean;
  existingConsent: GdprConsentRecord | null;
  onAccept: (consent: GdprConsentRecord) => void;
  onClose?: () => void;
}

interface ErasePersonalDataModalProps {
  open: boolean;
  savedPhrasesCount: number;
  logBookCount: number;
  countriesCount: number;
  citiesCount: number;
  onConfirmErase: () => void;
  onClose: () => void;
}

export function WelcomeGdprModal({
  open,
  existingConsent,
  onAccept,
  onClose,
}: WelcomeGdprModalProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [optionalLocationAndHistory, setOptionalLocationAndHistory] = useState(
    existingConsent?.optionalLocationAndHistory ?? true
  );

  useEffect(() => {
    if (!open) return;
    setSlideIndex(0);
    setOptionalLocationAndHistory(
      existingConsent?.optionalLocationAndHistory ?? true
    );
  }, [open, existingConsent]);

  useEffect(() => {
    if (!open || !existingConsent || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, existingConsent, onClose]);

  if (!open) return null;

  const slides = [
    {
      id: "welcome",
      title: "Welcome to SpeakEasy",
      subtitle: "Instant two-way travel translation, built local-first",
      icon: Sparkles,
      accent: "text-violet-700 dark:text-violet-300",
      points: [
        "Speak or type in 21+ travel languages with side-by-side live captions and natural spoken playback.",
        "Pin travel situations, build an emergency phrasebook, and stamp visited countries on your Globe Trotter atlas.",
        "Your conversations, saved phrases, and custom skins stay stored on your own device browser—not on third-party ad networks.",
      ],
    },
    {
      id: "gdpr",
      title: "GDPR Compliance & Privacy Policy",
      subtitle: "Transparent rights under EU GDPR Articles 13–17",
      icon: ShieldCheck,
      accent: "text-teal-700 dark:text-teal-400",
      points: [
        "Data Minimization & Purpose: Audio clips and text snippets are processed strictly to return your real-time translation and spoken voice.",
        "Zero Profiling or Ad Resale: SpeakEasy uses no advertising pixels, behavioral profiling, or cross-site tracking cookies.",
        "Your GDPR Erasure Right: You can export a full JSON backup or cancel & erase 100% of your personal device data anytime from the Burger Menu before uninstalling.",
      ],
    },
    {
      id: "cookies",
      title: "Cookie & Local Storage Policy",
      subtitle: "Strictly essential browser storage plus optional history controls",
      icon: Cookie,
      accent: "text-violet-700 dark:text-violet-300",
      points: [
        "Strictly Necessary Storage: Saves your language pair, visual skin theme, and this GDPR consent choice so the app functions smoothly.",
        "Optional Local Caching: Stores your Log Book conversation history, Phrasebook caches, and GPS location context locally on this device.",
        "Total User Control: Adjust your preference below or clear all cached data in one click inside Set Up or the Burger Menu.",
      ],
    },
  ];

  const current = slides[slideIndex];
  const SlideIcon = current.icon;

  const handleFinish = () => {
    onAccept({
      acceptedAt: Date.now(),
      essentialStorage: true,
      optionalLocationAndHistory,
      version: "1.0",
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to SpeakEasy — GDPR, Privacy & Cookie Policy"
      className="fixed inset-0 z-[90] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="se-card w-full max-w-2xl rounded-3xl overflow-hidden text-[#090d16] dark:text-slate-100 my-auto">
        {/* Top Bar */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <EngravedLogo size="corner" activeTone="violet" />
            <div className="min-w-0">
              <div
                className="text-base sm:text-lg font-extrabold tracking-tight truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <span className="se-engraved-text-speak">Speak</span>
                <span className="se-engraved-text-easy">Easy</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Welcome · GDPR Privacy &amp; Cookie Notice
              </p>
            </div>
          </div>

          {existingConsent && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close welcome & privacy notice"
              className="se-bevel-btn p-2 rounded-xl text-slate-500 dark:text-slate-300 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Carousel Slide Selector Tabs */}
        <div className="px-5 sm:px-7 pt-4 flex items-center gap-2">
          {slides.map((s, idx) => {
            const active = idx === slideIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIndex(idx)}
                className={`flex-1 py-2 px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all text-center truncate ${
                  active
                    ? "se-card ring-2 ring-violet-600/40 text-[#090d16] dark:text-white"
                    : "se-well text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
                }`}
              >
                {idx + 1}. {s.id === "welcome" ? "Welcome" : s.id === "gdpr" ? "GDPR Privacy" : "Cookie Policy"}
              </button>
            );
          })}
        </div>

        {/* Active Slide Body */}
        <div className="p-5 sm:p-7 space-y-5">
          <div className="se-well rounded-2xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="se-bevel-btn w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                <SlideIcon className={`w-5 h-5 ${current.accent}`} />
              </span>
              <div>
                <h2
                  className="text-xl sm:text-2xl font-bold tracking-tight text-[#090d16] dark:text-white"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {current.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {current.subtitle}
                </p>
              </div>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {current.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-1" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            {current.id === "cookies" && (
              <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70 space-y-2.5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-[#090d16] dark:text-white">
                      Strictly Necessary Storage
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Required for language settings, skins, and consent preference
                    </div>
                  </div>
                  <span className="font-semibold text-teal-700 dark:text-teal-400 shrink-0">
                    Always Active
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setOptionalLocationAndHistory((v) => !v)}
                  className="w-full flex items-center justify-between gap-3 text-left text-xs pt-1"
                >
                  <div>
                    <div className="font-bold text-[#090d16] dark:text-white">
                      Optional Local Log Book &amp; Place Context
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Save conversation history, location pins, and passport stats on this device
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                      optionalLocationAndHistory
                        ? "bg-teal-700 text-white"
                        : "se-bevel-btn text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {optionalLocationAndHistory ? "Enabled" : "Disabled"}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Carousel Controls & Primary Accept Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={slideIndex === 0}
                onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Back
              </button>
              {slideIndex < slides.length - 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSlideIndex((i) => Math.min(slides.length - 1, i + 1))
                  }
                  className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
              <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 ml-1">
                {slideIndex + 1} / {slides.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onAccept({
                    acceptedAt: Date.now(),
                    essentialStorage: true,
                    optionalLocationAndHistory: false,
                    version: "1.0",
                  });
                }}
                className="se-bevel-btn px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="px-5 py-2.5 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm"
              >
                <Globe className="w-3.5 h-3.5" />
                Accept &amp; Enter SpeakEasy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ErasePersonalDataModal({
  open,
  savedPhrasesCount,
  logBookCount,
  countriesCount,
  citiesCount,
  onConfirmErase,
  onClose,
}: ErasePersonalDataModalProps) {
  const [erasedDone, setErasedDone] = useState(false);

  useEffect(() => {
    if (!open) {
      setErasedDone(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cancel Personal Data Before Uninstalling"
      className="fixed inset-0 z-[90] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="se-card w-full max-w-lg rounded-3xl overflow-hidden text-[#090d16] dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <h2
              className="text-lg font-bold tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Cancel &amp; Erase Personal Data
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close personal data erasure dialog"
            className="se-bevel-btn p-1.5 rounded-xl text-slate-500 dark:text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {erasedDone ? (
            <div className="se-well rounded-2xl p-5 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center mx-auto">
                <Check className="w-5 h-5" />
              </div>
              <h3
                className="text-lg font-bold text-[#090d16] dark:text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                All Personal Data Erased
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                All conversation logs, saved phrases, Globe Trotter pins, traveler name/handle, uploaded backdrop photos, caches, and preferences have been permanently removed from this browser. It is now safe to close or uninstall SpeakEasy.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Pursuant to GDPR Article 17 (Right to Erasure), use this before uninstalling or removing SpeakEasy to permanently cancel and delete all personal data stored on this device:
              </p>

              <div className="se-well rounded-2xl p-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                <div>
                  · <strong className="font-mono tabular-nums">{logBookCount}</strong> Log Book conversation sessions &amp; transcripts
                </div>
                <div>
                  · <strong className="font-mono tabular-nums">{savedPhrasesCount}</strong> Saved phrases &amp; custom travel situations
                </div>
                <div>
                  · <strong className="font-mono tabular-nums">{countriesCount}</strong> Stamped countries &amp; <strong className="font-mono tabular-nums">{citiesCount}</strong> pinned cities + Traveler profile
                </div>
                <div>
                  · Location pins, custom uploaded backdrop photo, visual theme &amp; GDPR consent record
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="se-bevel-btn px-4 py-2.5 rounded-xl text-xs font-semibold"
                >
                  Keep My Data
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirmErase();
                    setErasedDone(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Cancel &amp; Erase All Personal Data
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
