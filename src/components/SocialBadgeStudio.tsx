import React, { useEffect, useMemo, useRef, useState } from "react";
import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import { Award, Check, Copy, Download, Share2 } from "lucide-react";
import { WORLD_COUNTRY_FEATURES } from "./GlobeTrotterMap";
import { getHighestUnlockedRank, TRAVEL_RANKS } from "../data/worldGeography";
import type {
  BadgeFormat,
  BadgeTheme,
  VisitedCityPin,
  VisitedCountryRecord,
} from "../types/translation";

interface SocialBadgeStudioProps {
  visitedCountries: VisitedCountryRecord[];
  visitedCities: VisitedCityPin[];
  continentsCount: number;
  travelerName: string;
  onChangeTravelerName: (val: string) => void;
  travelerHandle: string;
  onChangeTravelerHandle: (val: string) => void;
  badgeTheme: BadgeTheme;
  onChangeBadgeTheme: (val: BadgeTheme) => void;
  badgeFormat: BadgeFormat;
  onChangeBadgeFormat: (val: BadgeFormat) => void;
  customBadgeTitle: string;
  onChangeCustomBadgeTitle: (val: string) => void;
}

const FORMAT_DIMENSIONS: Record<BadgeFormat, { w: number; h: number; label: string; hint: string }> = {
  square: { w: 1080, h: 1080, label: "Square 1:1", hint: "Instagram / LinkedIn" },
  story: { w: 1080, h: 1920, label: "Story 9:16", hint: "IG Stories / TikTok" },
  landscape: { w: 1600, h: 900, label: "Wide 16:9", hint: "X / Cover Banner" },
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function SocialBadgeStudio({
  visitedCountries,
  visitedCities,
  continentsCount,
  travelerName,
  onChangeTravelerName,
  travelerHandle,
  onChangeTravelerHandle,
  badgeTheme,
  onChangeBadgeTheme,
  badgeFormat,
  onChangeBadgeFormat,
  customBadgeTitle,
  onChangeCustomBadgeTitle,
}: SocialBadgeStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  const worldPercent = Math.min(100, Math.round((visitedCountries.length / 195) * 100));

  const highestRank = useMemo(
    () =>
      getHighestUnlockedRank({
        countries: visitedCountries.length,
        cities: visitedCities.length,
        continents: continentsCount,
      }),
    [visitedCountries.length, visitedCities.length, continentsCount]
  );

  const displayTitle = customBadgeTitle.trim() || highestRank.title;
  const visitedSet = useMemo(
    () => new Set(visitedCountries.map((c) => c.countryKey)),
    [visitedCountries]
  );

  const dims = FORMAT_DIMENSIONS[badgeFormat];

  // Render pixel-accurate preview & downloadable badge on HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { w, h } = dims;
    canvas.width = w;
    canvas.height = h;

    const isDark = badgeTheme !== "pearl";

    // Palette tokens per theme
    const bgGrad =
      badgeTheme === "pearl"
        ? (() => {
            const g = ctx.createRadialGradient(w * 0.5, h * 0.28, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
            g.addColorStop(0, "#ffffff");
            g.addColorStop(0.65, "#fafbff");
            g.addColorStop(1, "#e2e8f0");
            return g;
          })()
        : badgeTheme === "obsidian"
        ? (() => {
            const g = ctx.createLinearGradient(0, 0, w, h);
            g.addColorStop(0, "#090d16");
            g.addColorStop(0.55, "#111827");
            g.addColorStop(1, "#0f172a");
            return g;
          })()
        : (() => {
            const g = ctx.createLinearGradient(0, 0, w, h);
            g.addColorStop(0, "#1e1b4b");
            g.addColorStop(0.5, "#312e81");
            g.addColorStop(1, "#0f766e");
            return g;
          })();

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle prism aura glow
    const glowA = ctx.createRadialGradient(w * 0.22, h * 0.24, 10, w * 0.22, h * 0.24, w * 0.45);
    glowA.addColorStop(0, isDark ? "rgba(45, 212, 191, 0.2)" : "rgba(13, 148, 136, 0.12)");
    glowA.addColorStop(1, "transparent");
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, w, h);

    const glowB = ctx.createRadialGradient(w * 0.82, h * 0.72, 10, w * 0.82, h * 0.72, w * 0.48);
    glowB.addColorStop(0, isDark ? "rgba(167, 139, 250, 0.22)" : "rgba(109, 40, 217, 0.1)");
    glowB.addColorStop(1, "transparent");
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, w, h);

    // Outer engraved frame
    const pad = Math.round(Math.min(w, h) * 0.048);
    drawRoundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 36);
    ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(15, 23, 42, 0.1)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const textPrimary = isDark ? "#ffffff" : "#090d16";
    const textMuted = isDark ? "rgba(226, 232, 240, 0.78)" : "#475569";
    const accentTeal = isDark ? "#2dd4bf" : "#0d9488";
    const accentViolet = isDark ? "#c4b5fd" : "#6d28d9";
    const mapLandFill = isDark ? "rgba(255, 255, 255, 0.1)" : "#e2e8f0";
    const mapLandStroke = isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(15, 23, 42, 0.12)";

    const innerLeft = pad + 56;
    const innerRight = w - pad - 56;
    const innerW = innerRight - innerLeft;

    // Header Wordmark & Year Stamp
    ctx.textBaseline = "top";
    ctx.font = "800 32px Outfit, sans-serif";
    ctx.fillStyle = textPrimary;
    const speakText = "Speak";
    const speakWidth = ctx.measureText(speakText).width;
    ctx.fillText(speakText, innerLeft, pad + 48);
    ctx.fillStyle = accentViolet;
    ctx.fillText("Easy", innerLeft + speakWidth, pad + 48);

    ctx.font = "700 20px Outfit, sans-serif";
    ctx.fillStyle = textMuted;
    const headerRight = "GLOBE TROTTER PASSPORT";
    const hrW = ctx.measureText(headerRight).width;
    ctx.fillText(headerRight, innerRight - hrW, pad + 54);

    // Chiseled gradient rule
    const ruleGrad = ctx.createLinearGradient(innerLeft, 0, innerLeft + 110, 0);
    ruleGrad.addColorStop(0, accentTeal);
    ruleGrad.addColorStop(1, accentViolet);
    ctx.fillStyle = ruleGrad;
    drawRoundRect(ctx, innerLeft, pad + 98, 110, 4, 2);
    ctx.fill();

    // Title + Traveler Block
    const titleTop = pad + 128;
    ctx.font = badgeFormat === "landscape" ? "800 56px Outfit, sans-serif" : "800 64px Outfit, sans-serif";
    ctx.fillStyle = textPrimary;
    ctx.fillText(displayTitle.slice(0, 28), innerLeft, titleTop);

    const whoLine = [
      travelerName.trim() || "SpeakEasy Traveler",
      travelerHandle.trim()
        ? travelerHandle.trim().startsWith("@")
          ? travelerHandle.trim()
          : `@${travelerHandle.trim()}`
        : "",
    ]
      .filter(Boolean)
      .join("  ·  ");

    ctx.font = "600 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = accentTeal;
    ctx.fillText(whoLine, innerLeft, titleTop + 76);

    // Map Panel Geometry depending on aspect format
    let mapBox = { x: innerLeft, y: titleTop + 140, w: innerW, h: 430 };
    if (badgeFormat === "story") {
      mapBox = { x: innerLeft, y: titleTop + 165, w: innerW, h: 740 };
    } else if (badgeFormat === "landscape") {
      mapBox = { x: w * 0.42, y: pad + 125, w: w * 0.52 - pad, h: h - pad * 2 - 220 };
    }

    // Subtle map card container
    drawRoundRect(ctx, mapBox.x, mapBox.y, mapBox.w, mapBox.h, 28);
    ctx.fillStyle = isDark ? "rgba(15, 23, 42, 0.45)" : "rgba(255, 255, 255, 0.72)";
    ctx.fill();
    ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(15, 23, 42, 0.08)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Render d3-geo vector map clipped inside mapBox
    ctx.save();
    drawRoundRect(ctx, mapBox.x, mapBox.y, mapBox.w, mapBox.h, 28);
    ctx.clip();

    const mapProjection = geoNaturalEarth1().fitExtent(
      [
        [mapBox.x + 20, mapBox.y + 20],
        [mapBox.x + mapBox.w - 20, mapBox.y + mapBox.h - 20],
      ],
      { type: "Sphere" }
    );
    const canvasPath = geoPath(mapProjection, ctx);

    // Graticule
    ctx.beginPath();
    canvasPath(geoGraticule10());
    ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Countries
    for (const country of WORLD_COUNTRY_FEATURES) {
      const visited = visitedSet.has(country.countryKey);
      ctx.beginPath();
      canvasPath(country.geometry);
      if (visited) {
        const cGrad = ctx.createLinearGradient(mapBox.x, mapBox.y, mapBox.x + mapBox.w, mapBox.y + mapBox.h);
        cGrad.addColorStop(0, accentTeal);
        cGrad.addColorStop(1, badgeTheme === "pearl" ? "#6d28d9" : "#a78bfa");
        ctx.fillStyle = cGrad;
        ctx.fill();
        ctx.strokeStyle = isDark ? "rgba(255,255,255,0.65)" : "#ffffff";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else {
        ctx.fillStyle = mapLandFill;
        ctx.fill();
        ctx.strokeStyle = mapLandStroke;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }

    // City Pins
    for (const city of visitedCities) {
      const pt = mapProjection([city.lng, city.lat]);
      if (!pt) continue;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 10, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? "rgba(45, 212, 191, 0.28)" : "rgba(109, 40, 217, 0.2)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 5, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? "#ffffff" : "#090d16";
      ctx.fill();
      ctx.strokeStyle = accentTeal;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    // Stats Row
    const stats = [
      { label: "COUNTRIES", value: String(visitedCountries.length) },
      { label: "CITIES PINNED", value: String(visitedCities.length) },
      { label: "CONTINENTS", value: `${continentsCount}/7` },
      { label: "WORLD", value: `${worldPercent}%` },
    ];

    if (badgeFormat === "landscape") {
      // 2x2 grid on left column below title
      const gridY = titleTop + 145;
      const cellW = 245;
      const cellH = 148;
      stats.forEach((st, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const sx = innerLeft + col * (cellW + 18);
        const sy = gridY + row * (cellH + 18);

        drawRoundRect(ctx, sx, sy, cellW, cellH, 22);
        ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(255, 255, 255, 0.85)";
        ctx.fill();
        ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(15, 23, 42, 0.08)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.font = "800 50px 'JetBrains Mono', monospace";
        ctx.fillStyle = textPrimary;
        ctx.fillText(st.value, sx + 22, sy + 26);

        ctx.font = "700 16px Outfit, sans-serif";
        ctx.fillStyle = textMuted;
        ctx.fillText(st.label, sx + 22, sy + 96);
      });
    } else {
      const statsY = mapBox.y + mapBox.h + (badgeFormat === "story" ? 48 : 34);
      const gap = 18;
      const cardW = (innerW - gap * 3) / 4;
      const cardH = badgeFormat === "story" ? 164 : 136;

      stats.forEach((st, idx) => {
        const sx = innerLeft + idx * (cardW + gap);
        drawRoundRect(ctx, sx, statsY, cardW, cardH, 22);
        ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(255, 255, 255, 0.85)";
        ctx.fill();
        ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(15, 23, 42, 0.08)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.font = badgeFormat === "story" ? "800 50px 'JetBrains Mono', monospace" : "800 44px 'JetBrains Mono', monospace";
        ctx.fillStyle = textPrimary;
        ctx.fillText(st.value, sx + 22, statsY + 24);

        ctx.font = "700 15px Outfit, sans-serif";
        ctx.fillStyle = textMuted;
        ctx.fillText(st.label, sx + 22, statsY + cardH - 42);
      });
    }

    // Highlighted Cities / Countries Footer Strip inside badge
    const footerY = h - pad - 110;
    const recentPlaces =
      visitedCities.length > 0
        ? visitedCities
            .slice(0, 5)
            .map((c) => `${c.name}, ${c.countryName}`)
            .join("  ·  ")
        : visitedCountries.length > 0
        ? visitedCountries
            .slice(0, 6)
            .map((c) => c.name)
            .join("  ·  ")
        : "Pin countries & cities on SpeakEasy Globe Trotter to fill your atlas";

    ctx.font = "600 21px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = textMuted;
    ctx.fillText(
      recentPlaces.length > 72 ? `${recentPlaces.slice(0, 71)}…` : recentPlaces,
      innerLeft,
      footerY,
      innerW
    );

    ctx.font = "700 17px Outfit, sans-serif";
    ctx.fillStyle = accentViolet;
    ctx.fillText("Tracked on SpeakEasy · Instant Translation & Globe Trotter", innerLeft, footerY + 42);
  }, [
    dims,
    badgeTheme,
    badgeFormat,
    displayTitle,
    travelerName,
    travelerHandle,
    visitedCountries,
    visitedCities,
    visitedSet,
    continentsCount,
    worldPercent,
  ]);

  const shareSummaryText = useMemo(() => {
    const placeHighlights =
      visitedCities.length > 0
        ? visitedCities
            .slice(0, 4)
            .map((c) => c.name)
            .join(", ")
        : visitedCountries
            .slice(0, 4)
            .map((c) => c.name)
            .join(", ");

    return `My SpeakEasy Globe Trotter badge (${displayTitle}): ${visitedCountries.length} ${
      visitedCountries.length === 1 ? "country" : "countries"
    }, ${visitedCities.length} ${
      visitedCities.length === 1 ? "city" : "cities"
    } pinned across ${continentsCount}/7 continents (${worldPercent}% of the world)${
      placeHighlights ? ` — featuring ${placeHighlights}` : ""
    }.`;
  }, [displayTitle, visitedCountries, visitedCities, continentsCount, worldPercent]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `speakeasy-globe-trotter-${badgeFormat}.png`;
    link.href = dataUrl;
    link.click();
    setShareStatus("Badge PNG downloaded.");
    window.setTimeout(() => setShareStatus(null), 2600);
  };

  const handleNativeShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof navigator === "undefined" || !navigator.share) {
      await handleCopyCaption();
      setShareStatus("Caption copied — ready to paste into your post.");
      return;
    }

    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (blob) {
        const file = new File([blob], `speakeasy-globe-trotter-${badgeFormat}.png`, {
          type: "image/png",
        });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `SpeakEasy Globe Trotter — ${displayTitle}`,
            text: shareSummaryText,
            files: [file],
          });
          setShareStatus("Shared badge successfully.");
          return;
        }
      }
      await navigator.share({
        title: `SpeakEasy Globe Trotter — ${displayTitle}`,
        text: shareSummaryText,
        url: window.location.href,
      });
      setShareStatus("Shared badge summary.");
    } catch {
      // User dismissed share sheet
    }
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(shareSummaryText);
      setCopiedCaption(true);
      window.setTimeout(() => setCopiedCaption(false), 1800);
    } catch {
      // ignore
    }
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const xIntentHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareSummaryText)}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareSummaryText)}`;

  return (
    <section
      aria-label="Social Badge Studio"
      className="se-card rounded-3xl p-5 sm:p-7 space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-slate-700/70">
        <div className="space-y-1.5">
          <div className="se-engraved-rule" />
          <h2
            className="text-xl sm:text-2xl font-bold tracking-tight text-[#090d16] dark:text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Shareable Globe Trotter Badges
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Generate a high-resolution passport card with your stamped countries and city pins to share on social media.
          </p>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
          <Award className="w-4 h-4 text-violet-700 dark:text-violet-400" />
          <span>
            Current rank: <strong className="text-[#090d16] dark:text-white">{highestRank.title}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-5 space-y-5">
          {/* Traveler Identity */}
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Traveler Name</span>
              <input
                type="text"
                value={travelerName}
                onChange={(e) => onChangeTravelerName(e.target.value)}
                placeholder="Your name or display name"
                className="se-field w-full rounded-xl px-3.5 py-2 text-sm text-[#090d16] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-600/30"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Social Handle</span>
                <input
                  type="text"
                  value={travelerHandle}
                  onChange={(e) => onChangeTravelerHandle(e.target.value)}
                  placeholder="@wanderer"
                  className="se-field w-full rounded-xl px-3.5 py-2 text-sm text-[#090d16] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-600/30"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Badge Title</span>
                <input
                  type="text"
                  value={customBadgeTitle}
                  onChange={(e) => onChangeCustomBadgeTitle(e.target.value)}
                  placeholder={highestRank.title}
                  className="se-field w-full rounded-xl px-3.5 py-2 text-sm text-[#090d16] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-600/30"
                />
              </label>
            </div>
          </div>

          {/* Unlocked Rank Milestones (interactive selectors) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Milestone Crests</span>
              <span className="text-slate-500 dark:text-slate-400">Click unlocked rank to apply</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TRAVEL_RANKS.map((rank) => {
                const unlocked = rank.isUnlocked({
                  countries: visitedCountries.length,
                  cities: visitedCities.length,
                  continents: continentsCount,
                });
                const selected = displayTitle === rank.title;
                return (
                  <button
                    key={rank.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onChangeCustomBadgeTitle(rank.title)}
                    className={`p-2.5 rounded-xl border text-left transition-colors ${
                      selected
                        ? "border-violet-500 bg-violet-50/80 dark:bg-violet-950/60 dark:border-violet-500"
                        : unlocked
                        ? "se-bevel-btn hover:border-teal-400"
                        : "se-well opacity-55 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-[#090d16] dark:text-white truncate">
                        {rank.title}
                      </span>
                      {unlocked && <Check className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {rank.requirementLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme & Format Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">Card Theme</span>
              <div className="se-well flex items-center gap-1 p-1 rounded-xl">
                {(
                  [
                    { id: "pearl", label: "Pearl" },
                    { id: "obsidian", label: "Obsidian" },
                    { id: "prism", label: "Prism" },
                  ] as Array<{ id: BadgeTheme; label: string }>
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeBadgeTheme(t.id)}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      badgeTheme === t.id
                        ? "se-bevel-btn text-[#090d16] dark:text-white"
                        : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">Social Ratio</span>
              <div className="se-well flex items-center gap-1 p-1 rounded-xl">
                {(["square", "story", "landscape"] as BadgeFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onChangeBadgeFormat(fmt)}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      badgeFormat === fmt
                        ? "se-bevel-btn text-[#090d16] dark:text-white"
                        : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
                    }`}
                  >
                    {fmt === "square" ? "1:1" : fmt === "story" ? "9:16" : "16:9"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary Export & Share Buttons */}
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="px-4 py-2.5 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap shadow-sm"
              >
                <Download className="w-4 h-4" />
                Download PNG Badge
              </button>

              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="px-4 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap shadow-sm"
              >
                <Share2 className="w-4 h-4" />
                Share Image
              </button>

              <button
                type="button"
                onClick={() => void handleCopyCaption()}
                className="se-bevel-btn px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#090d16] dark:text-slate-100 hover:border-violet-400 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                {copiedCaption ? (
                  <Check className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedCaption ? "Copied" : "Copy Caption"}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300 pt-1">
              <span className="text-slate-500 dark:text-slate-400">Share caption directly:</span>
              <a
                href={xIntentHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#090d16] dark:text-white hover:text-violet-700 dark:hover:text-violet-300 underline whitespace-nowrap"
              >
                Post on X
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={linkedInHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#090d16] dark:text-white hover:text-violet-700 dark:hover:text-violet-300 underline whitespace-nowrap"
              >
                LinkedIn
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#090d16] dark:text-white hover:text-teal-700 dark:hover:text-teal-400 underline whitespace-nowrap"
              >
                WhatsApp
              </a>
            </div>

            {shareStatus && (
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400">{shareStatus}</p>
            )}
          </div>
        </div>

        {/* Right Live High-DPI Badge Canvas Preview */}
        <div className="lg:col-span-7 se-well flex flex-col items-center justify-center rounded-2xl p-4 sm:p-6">
          <div className="w-full flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-3">
            <span>
              Live Preview · {dims.label} ({dims.w}×{dims.h}px)
            </span>
            <span>{dims.hint}</span>
          </div>
          <canvas
            ref={canvasRef}
            aria-label="Live preview of shareable Globe Trotter badge"
            className={`rounded-2xl shadow-[0_20px_50px_-20px_rgba(15,23,42,0.4)] max-w-full h-auto ${
              badgeFormat === "story"
                ? "max-h-[460px] w-auto"
                : badgeFormat === "square"
                ? "max-h-[430px] w-auto"
                : "w-full max-h-[380px] object-contain"
            }`}
          />
        </div>
      </div>
    </section>
  );
}
