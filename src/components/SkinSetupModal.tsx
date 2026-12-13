import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  Award,
  Check,
  Columns2,
  Compass,
  Database,
  Download,
  ImagePlus,
  Keyboard,
  Languages,
  Loader2,
  MapPin,
  Maximize2,
  MessageSquareText,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Trash2,
  Type,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  DEFAULT_SITUATIONS,
  TONE_OPTIONS,
  TRAVEL_LANGUAGES,
  VOICE_OPTIONS,
} from "../data/languages";
import {
  DEFAULT_SKIN_CONFIG,
  SKIN_FONTS,
  SKIN_PHOTOS,
  SKIN_THEMES,
} from "../data/skins";
import { useSpeechPlayer } from "../hooks/useSpeechPlayer";
import type {
  AppSettings,
  BadgeFormat,
  BadgeTheme,
  GlobeTrotterState,
  SkinConfig,
  ToneOption,
  TravelSituation,
  VoiceOption,
} from "../types/translation";

interface SkinSetupBodyProps {
  config: SkinConfig;
  onChange: (next: SkinConfig) => void;
}

interface SkinSetupModalProps {
  open: boolean;
  config: SkinConfig;
  onChange: (next: SkinConfig) => void;
  onClose: () => void;
  onOpenFullPage?: () => void;
}

interface SkinSetupPageProps {
  config: SkinConfig;
  onChange: (next: SkinConfig) => void;
  appSettings: AppSettings;
  onChangeAppSettings: (
    updater: AppSettings | ((prev: AppSettings) => AppSettings)
  ) => void;
  globeState: GlobeTrotterState;
  onChangeGlobeState: (
    updater: GlobeTrotterState | ((prev: GlobeTrotterState) => GlobeTrotterState)
  ) => void;
  savedPhrasesCount: number;
  logBookCount: number;
  onExportBackup: () => void;
  onClearCaches: () => number;
  onResetAllSettings: () => void;
  onBackToInterpreter: () => void;
}

const CUSTOM_SITUATIONS_KEY = "speakeasy_custom_situations_v1";

function compressUploadedImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read selected image file."));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        reject(new Error("Empty image data."));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxWidth = 1600;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Unsupported image format."));
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function SkinSetupStudioBody({ config, onChange }: SkinSetupBodyProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select an image file (JPG, PNG, or WebP).");
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const dataUrl = await compressUploadedImage(file);
      onChange({
        ...config,
        customPhotoDataUrl: dataUrl,
        photoId: "custom",
      });
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : "Could not process image upload."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-8">
      {/* Section 1: 10 Photo Backdrops + Upload from Device */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ImagePlus className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <h3
              className="text-base font-bold text-[#090d16] dark:text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Photo Backdrops (10 Scenes + Device Upload)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? "Processing..." : "Upload Photo from Device"}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...config, photoId: "none" })}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                config.photoId === "none"
                  ? "border border-teal-600 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 se-beam-box"
                  : "se-bevel-btn text-slate-600 dark:text-slate-300"
              }`}
            >
              No Photo
            </button>
          </div>
        </div>

        {uploadError && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{uploadError}</p>
        )}

        {/* Uploaded Custom Device Photo Slot */}
        {config.customPhotoDataUrl && (
          <div className="se-well flex items-center justify-between gap-4 p-3 rounded-2xl">
            <button
              type="button"
              onClick={() => onChange({ ...config, photoId: "custom" })}
              className="flex items-center gap-3 text-left min-w-0 flex-1"
            >
              <img
                src={config.customPhotoDataUrl}
                alt="Uploaded device backdrop"
                className="w-20 h-12 rounded-xl object-cover border border-white/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold flex items-center gap-1.5 text-[#090d16] dark:text-white">
                  <span>Your Uploaded Photo</span>
                  {config.photoId === "custom" && (
                    <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  )}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Click to activate custom device photo
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  customPhotoDataUrl: null,
                  photoId: config.photoId === "custom" ? "none" : config.photoId,
                })
              }
              aria-label="Remove uploaded photo"
              className="se-bevel-btn p-2 rounded-xl text-slate-500 hover:text-rose-600 transition-colors shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 10 Photo Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {SKIN_PHOTOS.map((photo) => {
            const active = config.photoId === photo.id;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => onChange({ ...config, photoId: photo.id })}
                className={`se-beam-box group relative rounded-2xl overflow-hidden border text-left transition-all ${
                  active
                    ? "border-violet-600 ring-2 ring-violet-600/35"
                    : "border-slate-200 dark:border-slate-700 hover:border-teal-500"
                }`}
              >
                <div className="aspect-video w-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2 bg-white/95 dark:bg-slate-900/95">
                  <div className="text-[11px] font-bold truncate flex items-center justify-between gap-1 text-[#090d16] dark:text-white">
                    <span className="truncate">{photo.title}</span>
                    {active && (
                      <Check className="w-3 h-3 text-teal-600 dark:text-teal-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {photo.region}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Scrim & Blur Controls when a photo is active */}
        {config.photoId !== "none" && (
          <div className="se-well flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3.5 rounded-2xl text-xs">
            <label className="flex items-center gap-3 flex-1 text-[#090d16] dark:text-slate-100">
              <span className="font-semibold whitespace-nowrap">
                Photo Overlay Scrim
              </span>
              <input
                type="range"
                min={15}
                max={85}
                value={Math.round(config.scrimOpacity * 100)}
                onChange={(e) =>
                  onChange({
                    ...config,
                    scrimOpacity: Number(e.target.value) / 100,
                  })
                }
                className="flex-1 accent-violet-700"
              />
              <span className="font-mono tabular-nums w-10 text-right">
                {Math.round(config.scrimOpacity * 100)}%
              </span>
            </label>

            <button
              type="button"
              onClick={() =>
                onChange({ ...config, glassBlur: !config.glassBlur })
              }
              className={`px-3 py-1.5 rounded-xl font-semibold transition-colors whitespace-nowrap shrink-0 ${
                config.glassBlur
                  ? "border border-teal-600 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 se-beam-box"
                  : "se-bevel-btn text-slate-600 dark:text-slate-300"
              }`}
            >
              Frosted Glass: {config.glassBlur ? "On" : "Off"}
            </button>
          </div>
        )}
      </section>

      {/* Section 2: 10 Curated Color Themes */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <h3
            className="text-base font-bold text-[#090d16] dark:text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Color Themes (10 Contrast Palettes)
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {SKIN_THEMES.map((theme) => {
            const active = config.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChange({ ...config, themeId: theme.id })}
                className={`p-3 rounded-2xl text-left transition-all ${
                  active
                    ? "se-card ring-2 ring-violet-600/45"
                    : "se-bevel-btn"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1">
                    <span
                      className="w-4 h-4 rounded-full border border-slate-400/30"
                      style={{ background: theme.swatchBg }}
                    />
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ background: theme.swatchPrimary }}
                    />
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ background: theme.swatchSecondary }}
                    />
                  </div>
                  {active && (
                    <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                  )}
                </div>
                <div className="text-xs font-bold truncate text-[#090d16] dark:text-white">
                  {theme.name}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                  {theme.mode} theme
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Font Types */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h3
            className="text-base font-bold text-[#090d16] dark:text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Font Types (6 Typography Pairings)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SKIN_FONTS.map((font) => {
            const active = config.fontId === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => onChange({ ...config, fontId: font.id })}
                className={`p-4 rounded-2xl text-left transition-all space-y-1.5 ${
                  active
                    ? "se-card ring-2 ring-violet-600/45"
                    : "se-bevel-btn"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {font.name}
                  </span>
                  {active && (
                    <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                  )}
                </div>
                <div
                  className="text-xl font-bold tracking-tight text-[#090d16] dark:text-white"
                  style={{ fontFamily: font.displayFamily }}
                >
                  SpeakEasy Atlas
                </div>
                <p
                  className="text-xs text-slate-600 dark:text-slate-300"
                  style={{ fontFamily: font.bodyFamily }}
                >
                  {font.styleNote} — Instant translation across borders.
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

const TONE_DESCRIPTIONS: Record<ToneOption, string> = {
  Natural: "Balanced everyday phrasing matched to native speech",
  Formal: "Polite honorifics for hotels, officials, and elders",
  Conversational: "Warm, relaxed phrasing for cafés and friends",
  Concise: "Brief, direct translations optimized for quick reading",
};

export function SkinSetupPage({
  config,
  onChange,
  appSettings,
  onChangeAppSettings,
  globeState,
  onChangeGlobeState,
  savedPhrasesCount,
  logBookCount,
  onExportBackup,
  onClearCaches,
  onResetAllSettings,
  onBackToInterpreter,
}: SkinSetupPageProps) {
  const player = useSpeechPlayer();
  const [placeDraft, setPlaceDraft] = useState(appSettings.placeContext?.label ?? "");
  const [glossaryDraft, setGlossaryDraft] = useState(appSettings.activeGlossary);
  const [locatingGps, setLocatingGps] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const [customSituations] = useState<TravelSituation[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_SITUATIONS_KEY);
      return raw ? (JSON.parse(raw) as TravelSituation[]) : [];
    } catch {
      return [];
    }
  });
  const allSituations = [...DEFAULT_SITUATIONS, ...customSituations];

  useEffect(() => {
    setPlaceDraft(appSettings.placeContext?.label ?? "");
  }, [appSettings.placeContext?.label]);

  useEffect(() => {
    setGlossaryDraft(appSettings.activeGlossary);
  }, [appSettings.activeGlossary]);

  const showNotice = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleSavePlace = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = placeDraft.trim();
    onChangeAppSettings((prev) => ({
      ...prev,
      placeContext: trimmed ? { label: trimmed } : null,
    }));
    showNotice(trimmed ? `Location pinned to ${trimmed}.` : "Location context cleared.");
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      showNotice("Geolocation is unavailable in this browser.");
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
          // Keep coordinate fallback
        }
        setPlaceDraft(label);
        onChangeAppSettings((prev) => ({
          ...prev,
          placeContext: { label, latitude, longitude },
        }));
        setLocatingGps(false);
        showNotice(`Detected location: ${label}.`);
      },
      () => {
        setLocatingGps(false);
        showNotice("Location permission declined. Type a city manually below.");
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="se-card rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="se-engraved-rule" />
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight text-[#090d16] dark:text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Set Up SpeakEasy
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Configure languages, interpreter tone &amp; voice, caption layout, location &amp; glossary, Globe Trotter passport defaults, and visual skins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {confirmResetAll ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllSettings();
                  setConfirmResetAll(false);
                  showNotice("All app and skin settings restored to defaults.");
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors whitespace-nowrap"
              >
                Confirm Reset All
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetAll(false)}
                className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmResetAll(true)}
              className="se-bevel-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All Defaults
            </button>
          )}
          <button
            type="button"
            onClick={onBackToInterpreter}
            className="px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Interpreter
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="se-well rounded-2xl px-4 py-3 text-xs font-semibold text-teal-800 dark:text-teal-300 flex items-center justify-between gap-2">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="underline text-slate-500 dark:text-slate-400"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 1. Languages & Translation Register */}
      <div className="se-card rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex items-center gap-2">
          <Languages className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h2
            className="text-lg font-bold text-[#090d16] dark:text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Languages &amp; Translation Register
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-end gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-teal-700 dark:text-teal-400">
              Speaker A · Your Language
            </span>
            <select
              value={appSettings.langA}
              onChange={(e) =>
                onChangeAppSettings((prev) => ({ ...prev, langA: e.target.value }))
              }
              className="se-field w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            >
              {TRAVEL_LANGUAGES.map((l) => (
                <option key={`setup-a-${l.code}`} value={l.name}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() =>
              onChangeAppSettings((prev) => ({
                ...prev,
                langA: prev.langB,
                langB: prev.langA,
              }))
            }
            aria-label="Swap Speaker A and Speaker B languages"
            className="se-bevel-btn p-2.5 rounded-xl self-center md:self-end"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-violet-700 dark:text-violet-400">
              Speaker B · Partner Language
            </span>
            <select
              value={appSettings.langB}
              onChange={(e) =>
                onChangeAppSettings((prev) => ({ ...prev, langB: e.target.value }))
              }
              className="se-field w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-violet-600/30"
            >
              {TRAVEL_LANGUAGES.map((l) => (
                <option key={`setup-b-${l.code}`} value={l.name}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Translation Register / Tone */}
        <div className="space-y-2.5">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Default Translation Tone
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {TONE_OPTIONS.map((t) => {
              const active = appSettings.tone === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    onChangeAppSettings((prev) => ({ ...prev, tone: t }))
                  }
                  className={`p-3.5 rounded-2xl text-left transition-all ${
                    active ? "se-card ring-2 ring-violet-600/45" : "se-bevel-btn"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#090d16] dark:text-white">
                      {t}
                    </span>
                    {active && (
                      <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {TONE_DESCRIPTIONS[t]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Audio, Voice & Interpreter Interface Preferences */}
      <div className="se-card rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <h2
              className="text-lg font-bold text-[#090d16] dark:text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Playback Voice, Audio &amp; Captions
            </h2>
          </div>

          <button
            type="button"
            onClick={() =>
              player.speak({
                id: "setup-voice-preview",
                text: `Hello, I am ${appSettings.voice}. SpeakEasy is ready to translate between ${appSettings.langA} and ${appSettings.langB}.`,
                language: "English",
                voiceName: appSettings.voice,
              })
            }
            className="px-3.5 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm self-start sm:self-auto"
          >
            {player.loadingId === "setup-voice-preview" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : player.speakingId === "setup-voice-preview" ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
            {player.speakingId === "setup-voice-preview"
              ? "Stop Preview"
              : `Test Voice (${appSettings.voice})`}
          </button>
        </div>

        {player.speechError && (
          <p className="text-xs text-rose-600 dark:text-rose-400">
            {player.speechError}
          </p>
        )}

        {/* Voice Profile Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {VOICE_OPTIONS.map((v) => {
            const active = appSettings.voice === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() =>
                  onChangeAppSettings((prev) => ({ ...prev, voice: v.id }))
                }
                className={`p-3 rounded-2xl text-left transition-all ${
                  active ? "se-card ring-2 ring-violet-600/45" : "se-bevel-btn"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#090d16] dark:text-white">
                    {v.label}
                  </span>
                  {active && (
                    <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {v.character}
                </p>
              </button>
            );
          })}
        </div>

        {/* Caption Layout & Behavior Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
          <div className="se-well rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#090d16] dark:text-white">
                Default Caption Layout
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Choose Side-by-Side split or unified conversation Thread
              </div>
            </div>
            <div className="se-well inline-flex items-center p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() =>
                  onChangeAppSettings((prev) => ({ ...prev, viewMode: "split" }))
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  appSettings.viewMode === "split"
                    ? "se-bevel-btn text-[#090d16] dark:text-white"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                Split
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeAppSettings((prev) => ({ ...prev, viewMode: "thread" }))
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  appSettings.viewMode === "thread"
                    ? "se-bevel-btn text-[#090d16] dark:text-white"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                Thread
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onChangeAppSettings((prev) => ({ ...prev, muted: !prev.muted }))
            }
            className="se-well rounded-2xl p-4 flex items-center justify-between gap-3 text-left"
          >
            <div>
              <div className="text-xs font-bold text-[#090d16] dark:text-white">
                Auto-Speak Translations
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Automatically play spoken voice audio after each turn
              </div>
            </div>
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${
                !appSettings.muted
                  ? "bg-teal-700 text-white"
                  : "se-bevel-btn text-slate-600 dark:text-slate-300"
              }`}
            >
              {!appSettings.muted ? (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  On
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  Muted
                </>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeAppSettings((prev) => ({
                ...prev,
                showTypeBar: !prev.showTypeBar,
              }))
            }
            className="se-well rounded-2xl p-4 flex items-center justify-between gap-3 text-left"
          >
            <div>
              <div className="text-xs font-bold text-[#090d16] dark:text-white">
                Always Show Type-to-Translate Bar
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Keep Speaker A &amp; B text inputs open in the bottom dock
              </div>
            </div>
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${
                appSettings.showTypeBar
                  ? "bg-violet-700 text-white"
                  : "se-bevel-btn text-slate-600 dark:text-slate-300"
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              {appSettings.showTypeBar ? "Visible" : "Hidden"}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeAppSettings((prev) => ({
                ...prev,
                showPhonetics: !prev.showPhonetics,
              }))
            }
            className="se-well rounded-2xl p-4 flex items-center justify-between gap-3 text-left"
          >
            <div>
              <div className="text-xs font-bold text-[#090d16] dark:text-white">
                Phonetic Transliteration Guides
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Display pronunciation guides underneath translated captions
              </div>
            </div>
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 ${
                appSettings.showPhonetics
                  ? "bg-teal-700 text-white"
                  : "se-bevel-btn text-slate-600 dark:text-slate-300"
              }`}
            >
              {appSettings.showPhonetics ? "On" : "Off"}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeAppSettings((prev) => ({
                ...prev,
                shortcutsEnabled: !prev.shortcutsEnabled,
              }))
            }
            className="se-well rounded-2xl p-4 flex items-center justify-between gap-3 text-left md:col-span-2"
          >
            <div>
              <div className="text-xs font-bold text-[#090d16] dark:text-white">
                Live Keyboard Shortcuts (1 · 2 · F · H)
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Press 1 to speak as {appSettings.langA}, 2 as {appSettings.langB}, F for First Contact, H for Log Book
              </div>
            </div>
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 ${
                appSettings.shortcutsEnabled
                  ? "bg-violet-700 text-white"
                  : "se-bevel-btn text-slate-600 dark:text-slate-300"
              }`}
            >
              {appSettings.shortcutsEnabled ? "Enabled" : "Disabled"}
            </span>
          </button>
        </div>
      </div>

      {/* 3. Location Context & Situation Glossary */}
      <div className="se-card rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h2
            className="text-lg font-bold text-[#090d16] dark:text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Travel Location &amp; Situation Glossary
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Place Context */}
          <form onSubmit={handleSavePlace} className="space-y-2.5">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                Current Place / City Context
              </span>
              <input
                type="text"
                value={placeDraft}
                onChange={(e) => setPlaceDraft(e.target.value)}
                placeholder="e.g., Kyoto, Japan or Rome Termini Station"
                className="se-field w-full rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap"
              >
                Save Location
              </button>
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={locatingGps}
                className="se-bevel-btn px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                {locatingGps ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                )}
                {locatingGps ? "Locating..." : "Detect via GPS"}
              </button>
              {appSettings.placeContext && (
                <button
                  type="button"
                  onClick={() => {
                    setPlaceDraft("");
                    onChangeAppSettings((prev) => ({
                      ...prev,
                      placeContext: null,
                    }));
                  }}
                  className="se-bevel-btn px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Clear
                </button>
              )}
            </div>
          </form>

          {/* Active Glossary / Situation Focus */}
          <div className="space-y-2.5">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Active Situation Preset
              </span>
              <select
                value={
                  allSituations.find(
                    (s) => s.glossary === appSettings.activeGlossary
                  )?.id ?? ""
                }
                onChange={(e) => {
                  const chosen = allSituations.find((s) => s.id === e.target.value);
                  if (chosen) {
                    setGlossaryDraft(chosen.glossary);
                    onChangeAppSettings((prev) => ({
                      ...prev,
                      activeGlossary: chosen.glossary,
                      activeSituationTitle: chosen.title,
                    }));
                  } else {
                    setGlossaryDraft("");
                    onChangeAppSettings((prev) => ({
                      ...prev,
                      activeGlossary: "",
                      activeSituationTitle: "",
                    }));
                  }
                }}
                className="se-field w-full rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-violet-600/30"
              >
                <option value="">General Conversation (No glossary filter)</option>
                {allSituations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={glossaryDraft}
                onChange={(e) => setGlossaryDraft(e.target.value)}
                placeholder="Custom vocabulary focus (e.g., medical clinic, rental car)..."
                className="se-field flex-1 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-violet-600/30"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = glossaryDraft.trim();
                  onChangeAppSettings((prev) => ({
                    ...prev,
                    activeGlossary: trimmed,
                    activeSituationTitle: trimmed ? "Custom Focus" : "",
                  }));
                  showNotice(
                    trimmed ? "Custom glossary focus applied." : "Glossary focus cleared."
                  );
                }}
                className="px-3.5 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors whitespace-nowrap"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Globe Trotter & Social Badge Identity */}
      <div className="se-card rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <h2
            className="text-lg font-bold text-[#090d16] dark:text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Globe Trotter &amp; Passport Identity
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Traveler Name
            </span>
            <input
              type="text"
              value={globeState.travelerName}
              onChange={(e) =>
                onChangeGlobeState((prev) => ({
                  ...prev,
                  travelerName: e.target.value,
                }))
              }
              placeholder="SpeakEasy Explorer"
              className="se-field w-full rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-600/30"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Social Handle
            </span>
            <input
              type="text"
              value={globeState.travelerHandle}
              onChange={(e) =>
                onChangeGlobeState((prev) => ({
                  ...prev,
                  travelerHandle: e.target.value,
                }))
              }
              placeholder="@wanderer"
              className="se-field w-full rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-600/30"
            />
          </label>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Default Badge Card Theme
            </span>
            <div className="se-well flex items-center gap-1 p-1 rounded-xl">
              {(["pearl", "obsidian", "prism"] as BadgeTheme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    onChangeGlobeState((prev) => ({ ...prev, badgeTheme: t }))
                  }
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    globeState.badgeTheme === t
                      ? "se-bevel-btn text-[#090d16] dark:text-white"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Default Badge Ratio
            </span>
            <div className="se-well flex items-center gap-1 p-1 rounded-xl">
              {(["square", "story", "landscape"] as BadgeFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() =>
                    onChangeGlobeState((prev) => ({ ...prev, badgeFormat: fmt }))
                  }
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors ${
                    globeState.badgeFormat === fmt
                      ? "se-bevel-btn text-[#090d16] dark:text-white"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {fmt === "square" ? "1:1" : fmt === "story" ? "9:16" : "16:9"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Skin, Photo Backdrops & Typography Studio */}
      <div className="se-card rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/70 dark:border-slate-700/70">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <h2
              className="text-lg font-bold text-[#090d16] dark:text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Skin, Photo Backdrops &amp; Typography
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              onChange(DEFAULT_SKIN_CONFIG);
              showNotice("Visual skin reset to Luminous Pearl default.");
            }}
            className="se-bevel-btn px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Skin Only
          </button>
        </div>

        <SkinSetupStudioBody config={config} onChange={onChange} />
      </div>

      {/* 6. Storage, Exports & Cache Controls */}
      <div className="se-card rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <h2
            className="text-lg font-bold text-[#090d16] dark:text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            App Data, Caches &amp; Backup
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
          <div>
            <span className="font-mono tabular-nums text-lg font-bold text-[#090d16] dark:text-white">
              {logBookCount}
            </span>{" "}
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Log Book sessions
            </span>
          </div>
          <div>
            <span className="font-mono tabular-nums text-lg font-bold text-violet-700 dark:text-violet-300">
              {savedPhrasesCount}
            </span>{" "}
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Saved phrases
            </span>
          </div>
          <div>
            <span className="font-mono tabular-nums text-lg font-bold text-teal-700 dark:text-teal-400">
              {globeState.visitedCountries.length}
            </span>{" "}
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Countries stamped ({globeState.visitedCities.length} cities)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onExportBackup();
              showNotice("SpeakEasy JSON backup downloaded.");
            }}
            className="px-4 py-2 rounded-xl bg-[#090d16] dark:bg-teal-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-teal-500 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export Full Backup (JSON)
          </button>

          <button
            type="button"
            onClick={() => {
              const cleared = onClearCaches();
              showNotice(
                cleared > 0
                  ? `Cleared ${cleared} cached phrasebook & situation packs.`
                  : "Translation caches are already clear."
              );
            }}
            className="se-bevel-btn px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
            Clear Translation Caches
          </button>
        </div>
      </div>
    </div>
  );
}

export function SkinSetupModal({
  open,
  config,
  onChange,
  onClose,
  onOpenFullPage,
}: SkinSetupModalProps) {
  useEffect(() => {
    if (!open) return;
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
      aria-label="Set Up Skin — Photos, Themes & Font Types"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="se-card w-full max-w-4xl max-h-[88vh] rounded-3xl text-[#090d16] dark:text-slate-100 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-4 shrink-0">
          <div className="space-y-0.5">
            <h2
              className="text-xl font-bold tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Quick Skin Studio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              10 curated travel photos, 10 contrast themes, font pairings, and custom device photo upload.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenFullPage && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullPage();
                }}
                className="se-bevel-btn hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 items-center gap-1.5 whitespace-nowrap"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Full Set Up Page
              </button>
            )}
            <button
              type="button"
              onClick={() => onChange(DEFAULT_SKIN_CONFIG)}
              className="se-bevel-btn px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Skin Setup"
              className="se-bevel-btn p-2 rounded-xl text-slate-500 hover:text-[#090d16] dark:text-slate-300 dark:hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Studio Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          <SkinSetupStudioBody config={config} onChange={onChange} />
        </div>
      </div>
    </div>
  );
}
