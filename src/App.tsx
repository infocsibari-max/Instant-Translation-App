import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Compass,
  Globe,
  HandHeart,
  History,
  Menu,
  Mic,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { EngravedLogo } from "./components/EngravedLogo";
import { InterpreterStage } from "./components/InterpreterStage";
import { SituationsView } from "./components/SituationsView";
import { PhrasebookView } from "./components/PhrasebookView";
import { LogBookView } from "./components/LogBookView";
import {
  DEFAULT_GLOBE_STATE,
  GLOBE_STORAGE_KEY,
  GlobeTrotterView,
} from "./components/GlobeTrotterView";
import { FirstContactModal } from "./components/FirstContactModal";
import { ShowCardModal } from "./components/ShowCardModal";
import { SkinSetupModal, SkinSetupPage } from "./components/SkinSetupModal";
import { RoiArchitectDrawer } from "./components/RoiArchitectDrawer";
import {
  ErasePersonalDataModal,
  WelcomeGdprModal,
} from "./components/WelcomeGdprModal";
import {
  DEFAULT_SKIN_CONFIG,
  SKIN_FONTS,
  SKIN_PHOTOS,
  SKIN_THEMES,
} from "./data/skins";
import type {
  ActiveView,
  AppSettings,
  ConversationTurn,
  GdprConsentRecord,
  GlobeTrotterState,
  LogBookSession,
  SavedPhraseEntry,
  SkinConfig,
} from "./types/translation";

const APP_SETTINGS_KEY = "speakeasy_app_settings_v1";
const GDPR_CONSENT_KEY = "speakeasy_gdpr_consent_v1";
const SAVED_PHRASES_KEY = "speakeasy_saved_phrases_v1";
const LOGBOOK_STORAGE_KEY = "speakeasy_logbook_v1";
const SKIN_STORAGE_KEY = "speakeasy_skin_v1";

const DEFAULT_APP_SETTINGS: AppSettings = {
  langA: "English",
  langB: "Spanish",
  tone: "Natural",
  voice: "Kore",
  viewMode: "split",
  muted: false,
  showTypeBar: false,
  showPhonetics: true,
  shortcutsEnabled: true,
  placeContext: null,
  activeGlossary: "",
  activeSituationTitle: "",
};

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
  const [dataResetNonce, setDataResetNonce] = useState(0);

  const [gdprConsent, setGdprConsent] = useState<GdprConsentRecord | null>(() =>
    loadJson<GdprConsentRecord | null>(GDPR_CONSENT_KEY, null)
  );
  const [welcomeModalOpen, setWelcomeModalOpen] = useState(false);
  const [eraseModalOpen, setEraseModalOpen] = useState(false);
  const [erasedCleanState, setErasedCleanState] = useState(false);

  const [appSettings, setAppSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_APP_SETTINGS,
    ...loadJson<Partial<AppSettings>>(APP_SETTINGS_KEY, {}),
  }));

  const [globeState, setGlobeState] = useState<GlobeTrotterState>(() => {
    const parsed = loadJson<Partial<GlobeTrotterState>>(GLOBE_STORAGE_KEY, {});
    return {
      ...DEFAULT_GLOBE_STATE,
      ...parsed,
      visitedCountries: Array.isArray(parsed.visitedCountries)
        ? parsed.visitedCountries
        : [],
      visitedCities: Array.isArray(parsed.visitedCities) ? parsed.visitedCities : [],
    };
  });

  const [sessionId, setSessionId] = useState(() => `sess-${Date.now()}`);
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [autoStartSideSignal, setAutoStartSideSignal] = useState<{
    side: "A" | "B";
    nonce: number;
  } | null>(null);

  const [firstContactOpen, setFirstContactOpen] = useState(false);
  const [skinModalOpen, setSkinModalOpen] = useState(false);
  const [roiDrawerOpen, setRoiDrawerOpen] = useState(false);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const headerMenuRef = useRef<HTMLDivElement>(null);
  const burgerBtnRef = useRef<HTMLButtonElement>(null);

  const [skinConfig, setSkinConfig] = useState<SkinConfig>(() => ({
    ...DEFAULT_SKIN_CONFIG,
    ...loadJson<Partial<SkinConfig>>(SKIN_STORAGE_KEY, {}),
  }));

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

  const optionalPersistenceAllowed = gdprConsent?.optionalLocationAndHistory !== false;

  const activeTheme = useMemo(
    () => SKIN_THEMES.find((t) => t.id === skinConfig.themeId) ?? SKIN_THEMES[0],
    [skinConfig.themeId]
  );

  const activeFont = useMemo(
    () => SKIN_FONTS.find((f) => f.id === skinConfig.fontId) ?? SKIN_FONTS[0],
    [skinConfig.fontId]
  );

  const activePhotoSrc = useMemo(() => {
    if (skinConfig.photoId === "none") return null;
    if (skinConfig.photoId === "custom") {
      return skinConfig.customPhotoDataUrl || null;
    }
    return SKIN_PHOTOS.find((p) => p.id === skinConfig.photoId)?.src ?? null;
  }, [skinConfig.photoId, skinConfig.customPhotoDataUrl]);

  useEffect(() => {
    if (erasedCleanState) return;
    try {
      localStorage.setItem(SKIN_STORAGE_KEY, JSON.stringify(skinConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [skinConfig, erasedCleanState]);

  useEffect(() => {
    if (erasedCleanState) return;
    try {
      const payload: AppSettings = optionalPersistenceAllowed
        ? appSettings
        : { ...appSettings, placeContext: null };
      localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [appSettings, optionalPersistenceAllowed, erasedCleanState]);

  useEffect(() => {
    if (erasedCleanState) return;
    try {
      if (optionalPersistenceAllowed) {
        localStorage.setItem(GLOBE_STORAGE_KEY, JSON.stringify(globeState));
      } else {
        localStorage.removeItem(GLOBE_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [globeState, optionalPersistenceAllowed, erasedCleanState]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", activeTheme.mode === "dark");
    root.style.setProperty("--se-font-display", activeFont.displayFamily);
    root.style.setProperty("--se-font-sans", activeFont.bodyFamily);
    root.style.setProperty("--se-bg", activeTheme.bgCss);
    root.style.setProperty("--se-card-bg", activeTheme.cardBg);
    root.style.setProperty("--se-card-border", activeTheme.cardBorder);
    root.style.setProperty("--se-dock-bg", activeTheme.dockBg);
    root.style.setProperty("--se-dock-border", activeTheme.dockBorder);
    root.style.setProperty("--se-field-bg", activeTheme.fieldBg);
    root.style.setProperty("--se-field-border", activeTheme.fieldBorder);
    root.style.setProperty("--se-well-bg", activeTheme.wellBg);
    root.style.setProperty("--se-bevel-catchlight", activeTheme.bevelCatchlight);
    root.style.setProperty("--se-bevel-shadow", activeTheme.bevelShadow);
    root.style.setProperty("--se-drop-shadow", activeTheme.dropShadow);
    root.style.setProperty("--se-header-bg", activeTheme.headerBg);
    root.style.setProperty("--se-text", activeTheme.textColor);
    root.style.setProperty("--se-muted", activeTheme.mutedColor);
    root.style.setProperty("--se-accent", activeTheme.accentColor);
    root.style.setProperty("--se-accent-2", activeTheme.accentSecondary);
    root.style.setProperty("--se-card-blur", skinConfig.glassBlur ? "14px" : "0px");
  }, [activeTheme, activeFont, skinConfig.glassBlur]);

  useEffect(() => {
    if (!headerMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        headerMenuRef.current &&
        !headerMenuRef.current.contains(target) &&
        (!burgerBtnRef.current || !burgerBtnRef.current.contains(target))
      ) {
        setHeaderMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setHeaderMenuOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKey);
    };
  }, [headerMenuOpen]);

  useEffect(() => {
    if (erasedCleanState) return;
    try {
      localStorage.setItem(SAVED_PHRASES_KEY, JSON.stringify(savedPhrases));
    } catch {
      // ignore
    }
  }, [savedPhrases, erasedCleanState]);

  useEffect(() => {
    if (erasedCleanState) return;
    try {
      if (optionalPersistenceAllowed) {
        localStorage.setItem(LOGBOOK_STORAGE_KEY, JSON.stringify(logBook));
      } else {
        localStorage.removeItem(LOGBOOK_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [logBook, optionalPersistenceAllowed, erasedCleanState]);

  // Auto-save active turns into the Log Book whenever turns update
  useEffect(() => {
    if (turns.length === 0) return;
    setLogBook((prev) => {
      const updated: LogBookSession = {
        id: sessionId,
        langA: appSettings.langA,
        langB: appSettings.langB,
        placeLabel: appSettings.placeContext?.label,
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
  }, [
    turns,
    sessionId,
    appSettings.langA,
    appSettings.langB,
    appSettings.placeContext?.label,
  ]);

  const navigateToView = (view: ActiveView) => {
    setActiveView(view);
    setHeaderMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
    setAppSettings((prev) => ({
      ...prev,
      langA: session.langA,
      langB: session.langB,
      placeContext: session.placeLabel
        ? { label: session.placeLabel }
        : prev.placeContext,
    }));
    setTurns(session.turns);
    navigateToView("interpreter");
  };

  const handleAcceptGdpr = (consent: GdprConsentRecord) => {
    setErasedCleanState(false);
    setGdprConsent(consent);
    setWelcomeModalOpen(false);
    try {
      localStorage.setItem(GDPR_CONSENT_KEY, JSON.stringify(consent));
      if (!consent.optionalLocationAndHistory) {
        localStorage.removeItem(LOGBOOK_STORAGE_KEY);
        localStorage.removeItem(GLOBE_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "SpeakEasy",
      gdprConsent,
      appSettings,
      skinConfig,
      savedPhrases,
      logBook,
      globeState,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `speakeasy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClearCaches = (): number => {
    let removed = 0;
    try {
      const keys = Object.keys(localStorage);
      for (const k of keys) {
        if (
          k.startsWith("speakeasy_pb_cache_v1_") ||
          k.startsWith("speakeasy_situation_cache_v1_")
        ) {
          localStorage.removeItem(k);
          removed += 1;
        }
      }
    } catch {
      // ignore
    }
    setDataResetNonce((n) => n + 1);
    return removed;
  };

  const handleResetAllSettings = () => {
    setAppSettings(DEFAULT_APP_SETTINGS);
    setSkinConfig(DEFAULT_SKIN_CONFIG);
  };

  const handleEraseAllPersonalData = () => {
    setErasedCleanState(true);
    try {
      const keys = Object.keys(localStorage);
      for (const k of keys) {
        if (k.startsWith("speakeasy_")) {
          localStorage.removeItem(k);
        }
      }
    } catch {
      // ignore
    }
    setTurns([]);
    setSavedPhrases([]);
    setLogBook([]);
    setAppSettings(DEFAULT_APP_SETTINGS);
    setSkinConfig(DEFAULT_SKIN_CONFIG);
    setGlobeState(DEFAULT_GLOBE_STATE);
    setGdprConsent(null);
    setSessionId(`sess-${Date.now()}`);
    setActiveView("interpreter");
    setDataResetNonce((n) => n + 1);
  };

  const navItems: Array<{
    id: ActiveView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "interpreter", label: "Interpreter", icon: Mic },
    { id: "situations", label: "Situations", icon: Compass },
    { id: "phrasebook", label: "Phrasebook", icon: BookOpen },
    { id: "logbook", label: "Log Book", icon: History },
    { id: "globetrotter", label: "Globe Trotter", icon: Globe },
    { id: "setup", label: "Set Up", icon: SlidersHorizontal },
  ];

  const activeNavMeta =
    navItems.find((n) => n.id === activeView) ?? navItems[0];

  const scrimRgba =
    activeTheme.mode === "dark"
      ? `rgba(4, 7, 15, ${skinConfig.scrimOpacity})`
      : `rgba(226, 232, 240, ${skinConfig.scrimOpacity})`;

  return (
    <div className="relative min-h-screen flex flex-col pb-14">
      {/* Full-Viewport Backdrop Photo + Adaptive Theme Scrim */}
      {activePhotoSrc && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        >
          <img
            src={activePhotoSrc}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{ backgroundColor: scrimRgba }}
          />
        </div>
      )}

      {/* Clean Top Bar: Brand + Active Section Indicator on Left, First Contact + Burger Menu + Animated Logo on Right */}
      <header className="se-header relative z-30 border-b">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          {/* Left: Brand Wordmark & Subtle Active Page Context */}
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="#interpreter"
              onClick={(e) => {
                e.preventDefault();
                navigateToView("interpreter");
              }}
              className="text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-violet-700"
              style={{ fontFamily: "var(--font-display)" }}
            >
              <span className="se-engraved-text-speak">Speak</span>
              <span className="se-engraved-text-easy">Easy</span>
            </a>

            <span
              aria-hidden="true"
              className="hidden sm:inline text-slate-300 dark:text-slate-600"
            >
              /
            </span>
            <span className="hidden sm:inline text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
              {activeNavMeta.label}
            </span>
          </div>

          {/* Right: First Contact CTA, Exclusive Burger Menu Button & Animated Corner Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFirstContactOpen(true)}
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors whitespace-nowrap shrink-0 items-center gap-1.5 shadow-sm"
            >
              <HandHeart className="w-3.5 h-3.5" />
              First Contact
            </button>

            <button
              ref={burgerBtnRef}
              type="button"
              onClick={() => setHeaderMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={headerMenuOpen}
              aria-label="Open navigation menu"
              className="se-bevel-btn px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Menu className="w-4 h-4 text-slate-700 dark:text-slate-200" />
              <span>Menu</span>
            </button>

            {/* Animated Engraved Logo in Top-Right Corner */}
            <EngravedLogo
              size="corner"
              activeTone="neutral"
              onActivate={() => navigateToView("interpreter")}
              ariaLabel="SpeakEasy animated emblem — return to Interpreter"
            />
          </div>
        </div>
      </header>

      {/* Root-Level Burger Menu Popover (outside header stacking context so all pages click reliably) */}
      {headerMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setHeaderMenuOpen(false)}
            className="fixed inset-0 z-[75] bg-slate-950/30 backdrop-blur-[1px]"
          />
          <div
            ref={headerMenuRef}
            role="menu"
            aria-label="Application menu"
            className="se-card fixed top-[66px] right-4 sm:right-8 z-[80] w-72 max-h-[calc(100vh-88px)] overflow-y-auto rounded-2xl p-2 space-y-1 shadow-2xl"
          >
            <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Pages
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={`menu-${item.id}`}
                  type="button"
                  role="menuitem"
                  onClick={() => navigateToView(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between gap-2 ${
                    isActive
                      ? "se-well text-[#090d16] dark:text-white"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive
                          ? "text-violet-700 dark:text-violet-300"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === "logbook" && logBook.length > 0 && (
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      {logBook.length}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="my-1.5 border-t border-slate-200/80 dark:border-slate-700/80" />

            <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Tools &amp; Compliance
            </div>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setHeaderMenuOpen(false);
                setFirstContactOpen(true);
              }}
              className="sm:hidden w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors flex items-center gap-2.5"
            >
              <HandHeart className="w-3.5 h-3.5 shrink-0" />
              First Contact Card
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setHeaderMenuOpen(false);
                setSkinModalOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors flex items-center gap-2.5"
            >
              <Palette className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
              Quick Skin Studio
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setHeaderMenuOpen(false);
                setWelcomeModalOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors flex items-center gap-2.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
              Welcome, GDPR &amp; Cookie Policy
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setHeaderMenuOpen(false);
                setRoiDrawerOpen(true);
              }}
              className="w-full text-left px-3 py-2.5 rounded-xl bg-[#090d16] text-white hover:bg-slate-800 transition-colors flex items-center gap-2.5"
            >
              <img
                src="/assets/aistudio/the_roi_architet_logo_c6bd7a4d.png"
                alt=""
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover border border-amber-400/50 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">The ROI Architect™</div>
                <div className="text-[11px] text-slate-300 truncate">
                  Creator credits &amp; official links
                </div>
              </div>
            </button>

            <div className="my-1.5 border-t border-slate-200/80 dark:border-slate-700/80" />

            {/* Dedicated GDPR Erasure / Pre-Uninstall Personal Data Cancellation Section */}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setHeaderMenuOpen(false);
                setEraseModalOpen(true);
              }}
              className="w-full text-left px-3 py-2.5 rounded-xl border border-rose-200/80 dark:border-rose-800/60 bg-rose-50/75 dark:bg-rose-950/45 text-rose-800 dark:text-rose-200 hover:bg-rose-100/80 dark:hover:bg-rose-950/75 transition-colors flex items-center gap-2.5"
            >
              <Trash2 className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">
                  Cancel Personal Data
                </div>
                <div className="text-[11px] opacity-80 truncate">
                  Erase device data before uninstalling
                </div>
              </div>
            </button>
          </div>
        </>
      )}

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-5 sm:px-8 py-6 sm:py-8">
        {activeView === "interpreter" && (
          <InterpreterStage
            langA={appSettings.langA}
            setLangA={(langA) => setAppSettings((prev) => ({ ...prev, langA }))}
            langB={appSettings.langB}
            setLangB={(langB) => setAppSettings((prev) => ({ ...prev, langB }))}
            tone={appSettings.tone}
            setTone={(tone) => setAppSettings((prev) => ({ ...prev, tone }))}
            voice={appSettings.voice}
            setVoice={(voice) => setAppSettings((prev) => ({ ...prev, voice }))}
            viewMode={appSettings.viewMode}
            setViewMode={(viewMode) =>
              setAppSettings((prev) => ({ ...prev, viewMode }))
            }
            muted={appSettings.muted}
            setMuted={(next) =>
              setAppSettings((prev) => ({
                ...prev,
                muted: typeof next === "function" ? next(prev.muted) : next,
              }))
            }
            showTypeBar={appSettings.showTypeBar}
            setShowTypeBar={(next) =>
              setAppSettings((prev) => ({
                ...prev,
                showTypeBar:
                  typeof next === "function" ? next(prev.showTypeBar) : next,
              }))
            }
            showPhonetics={appSettings.showPhonetics}
            shortcutsEnabled={appSettings.shortcutsEnabled}
            autoStartSideSignal={autoStartSideSignal}
            turns={turns}
            setTurns={setTurns}
            activeGlossary={appSettings.activeGlossary}
            activeSituationTitle={appSettings.activeSituationTitle}
            onClearGlossary={() =>
              setAppSettings((prev) => ({
                ...prev,
                activeGlossary: "",
                activeSituationTitle: "",
              }))
            }
            placeContext={appSettings.placeContext}
            setPlaceContext={(placeContext) =>
              setAppSettings((prev) => ({ ...prev, placeContext }))
            }
            logBookCount={logBook.length}
            onOpenFirstContact={() => setFirstContactOpen(true)}
            onOpenSituations={() => navigateToView("situations")}
            onOpenLogBook={() => navigateToView("logbook")}
            onNewSession={handleNewSession}
            onSavePhrase={handleSavePhrase}
            isPhraseSaved={isPhraseSaved}
            onShowBigCard={setShowCard}
          />
        )}

        {activeView === "situations" && (
          <SituationsView
            key={`situations-${dataResetNonce}`}
            langA={appSettings.langA}
            langB={appSettings.langB}
            voice={appSettings.voice}
            activeGlossary={appSettings.activeGlossary}
            onApplyGlossary={(activeGlossary, activeSituationTitle) => {
              setAppSettings((prev) => ({
                ...prev,
                activeGlossary,
                activeSituationTitle,
              }));
              navigateToView("interpreter");
            }}
            onShowBigCard={setShowCard}
          />
        )}

        {activeView === "phrasebook" && (
          <PhrasebookView
            key={`phrasebook-${dataResetNonce}`}
            langA={appSettings.langA}
            langB={appSettings.langB}
            voice={appSettings.voice}
            savedPhrases={savedPhrases}
            onDeleteSavedPhrase={(id) =>
              setSavedPhrases((prev) => prev.filter((p) => p.id !== id))
            }
            onShowBigCard={setShowCard}
            onGoToInterpreter={() => navigateToView("interpreter")}
          />
        )}

        {activeView === "logbook" && (
          <LogBookView
            sessions={logBook}
            voice={appSettings.voice}
            onResumeSession={handleResumeSession}
            onDeleteSession={(id) =>
              setLogBook((prev) => prev.filter((s) => s.id !== id))
            }
            onGoToInterpreter={() => navigateToView("interpreter")}
          />
        )}

        {activeView === "globetrotter" && (
          <GlobeTrotterView
            state={globeState}
            onChangeState={setGlobeState}
            placeContext={appSettings.placeContext}
            logBook={logBook}
          />
        )}

        {activeView === "setup" && (
          <SkinSetupPage
            config={skinConfig}
            onChange={setSkinConfig}
            appSettings={appSettings}
            onChangeAppSettings={setAppSettings}
            globeState={globeState}
            onChangeGlobeState={setGlobeState}
            savedPhrasesCount={savedPhrases.length}
            logBookCount={logBook.length}
            onExportBackup={handleExportBackup}
            onClearCaches={handleClearCaches}
            onResetAllSettings={handleResetAllSettings}
            onBackToInterpreter={() => navigateToView("interpreter")}
          />
        )}
      </main>

      {/* Quiet Editorial Footer (No competing top-bar nav; quick access to GDPR & data cancellation) */}
      <footer className="relative z-10 border-t border-slate-900/10 dark:border-white/10 py-5 px-5 sm:px-8">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span
              className="font-bold text-[#090d16] dark:text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Speak<span className="text-violet-700 dark:text-violet-400">Easy</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Instant Translation</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => setWelcomeModalOpen(true)}
              className="hover:text-[#090d16] dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Welcome &amp; GDPR Policy
            </button>
            <button
              type="button"
              onClick={() => setEraseModalOpen(true)}
              className="hover:text-rose-700 dark:hover:text-rose-300 transition-colors whitespace-nowrap"
            >
              Cancel Personal Data
            </button>
            <button
              type="button"
              onClick={() => setSkinModalOpen(true)}
              className="hover:text-[#090d16] dark:hover:text-white transition-colors whitespace-nowrap inline-flex items-center gap-1"
            >
              <Palette className="w-3.5 h-3.5" />
              Quick Skin Studio
            </button>
          </div>
        </div>
      </footer>

      <FirstContactModal
        open={firstContactOpen}
        langA={appSettings.langA}
        langB={appSettings.langB}
        voice={appSettings.voice}
        onClose={() => setFirstContactOpen(false)}
        onStartPartnerSpeech={() => {
          navigateToView("interpreter");
          window.setTimeout(() => {
            setAutoStartSideSignal((prev) => ({
              side: "B",
              nonce: (prev?.nonce ?? 0) + 1,
            }));
          }, 60);
        }}
      />

      <ShowCardModal
        card={showCard}
        voice={appSettings.voice}
        onClose={() => setShowCard(null)}
      />

      <SkinSetupModal
        open={skinModalOpen}
        config={skinConfig}
        onChange={setSkinConfig}
        onClose={() => setSkinModalOpen(false)}
        onOpenFullPage={() => navigateToView("setup")}
      />

      <WelcomeGdprModal
        open={welcomeModalOpen || (!gdprConsent && !eraseModalOpen)}
        existingConsent={gdprConsent}
        onAccept={handleAcceptGdpr}
        onClose={
          gdprConsent ? () => setWelcomeModalOpen(false) : undefined
        }
      />

      <ErasePersonalDataModal
        open={eraseModalOpen}
        savedPhrasesCount={savedPhrases.length}
        logBookCount={logBook.length}
        countriesCount={globeState.visitedCountries.length}
        citiesCount={globeState.visitedCities.length}
        onConfirmErase={handleEraseAllPersonalData}
        onClose={() => setEraseModalOpen(false)}
      />

      <RoiArchitectDrawer
        open={roiDrawerOpen}
        onToggle={() => setRoiDrawerOpen((v) => !v)}
        onClose={() => setRoiDrawerOpen(false)}
      />
    </div>
  );
}
