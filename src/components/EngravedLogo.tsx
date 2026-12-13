import React, { useEffect, useRef, useState } from "react";

const LOGO_ASSET_PATH = "/assets/aistudio/speak_easy_21ca45dd.html";

interface EngravedLogoProps {
  size?: "corner" | "compact" | "hero" | "stage";
  isListening?: boolean;
  activeTone?: "teal" | "violet" | "neutral";
  audioLevel?: number;
  onActivate?: () => void;
  ariaLabel?: string;
}

export function EngravedLogo({
  size = "hero",
  isListening = false,
  activeTone = "neutral",
  audioLevel = 0,
  onActivate,
  ariaLabel = "SpeakEasy — Instant Translation. Click to pulse acoustic rings.",
}: EngravedLogoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onActivateRef = useRef(onActivate);
  const cleanupClickRef = useRef<(() => void) | null>(null);

  const initialScale =
    size === "stage"
      ? 1
      : size === "hero"
      ? 360 / 512
      : size === "compact"
      ? 210 / 512
      : 46 / 512;
  const [scale, setScale] = useState(initialScale);

  useEffect(() => {
    onActivateRef.current = onActivate;
  }, [onActivate]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / 512);
      }
    };

    updateScale();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [size]);

  const attachIframeListeners = () => {
    cleanupClickRef.current?.();
    cleanupClickRef.current = null;

    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    const canvas = doc.getElementById("logoCanvas");
    if (!canvas) return;

    const handleCanvasClick = () => {
      onActivateRef.current?.();
    };

    canvas.addEventListener("click", handleCanvasClick);
    cleanupClickRef.current = () => {
      canvas.removeEventListener("click", handleCanvasClick);
    };
  };

  useEffect(() => {
    return () => {
      cleanupClickRef.current?.();
      cleanupClickRef.current = null;
    };
  }, []);

  // Sync live acoustic listening state into the embedded speak_easy_21ca45dd.html canvas
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const aura = doc.querySelector<HTMLElement>(".aura");
    const rings = doc.querySelectorAll<HTMLElement>(".pulse-ring");

    if (aura) {
      if (isListening && !prefersReducedMotion) {
        const auraScale = 1.06 + Math.min(0.24, audioLevel * 0.28);
        aura.style.opacity = "1";
        aura.style.filter = "blur(20px)";
        aura.style.transform = `translate(-50%, -50%) scale(${auraScale.toFixed(3)})`;
      } else {
        aura.style.opacity = "";
        aura.style.filter = "";
        aura.style.transform = "";
      }
    }

    const activeRingColor =
      activeTone === "teal"
        ? "rgba(13, 148, 136, 0.42)"
        : activeTone === "violet"
        ? "rgba(109, 40, 217, 0.42)"
        : "rgba(13, 148, 136, 0.34)";

    rings.forEach((ring, idx) => {
      if (isListening && !prefersReducedMotion) {
        ring.style.animationDuration = "1.9s";
        ring.style.borderColor =
          idx === 1 ? "rgba(109, 40, 217, 0.34)" : activeRingColor;
        if (idx === 1) {
          ring.style.animationDelay = "0.95s";
        }
      } else {
        ring.style.animationDuration = "";
        ring.style.animationDelay = "";
        ring.style.borderColor = "";
      }
    });
  }, [isListening, activeTone, audioLevel]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const canvas = iframeRef.current?.contentDocument?.getElementById("logoCanvas");
      if (canvas) {
        canvas.click();
      } else {
        onActivateRef.current?.();
      }
    }
  };

  const sizeClass =
    size === "stage"
      ? "w-full max-w-[512px] aspect-square rounded-3xl"
      : size === "hero"
      ? "w-[310px] sm:w-[360px] aspect-square rounded-3xl"
      : size === "compact"
      ? "w-[210px] aspect-square rounded-2xl"
      : "w-11 h-11 sm:w-12 sm:h-12 rounded-2xl shrink-0 cursor-pointer hover:scale-[1.03] active:scale-[0.98] transition-transform";

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`se-card relative overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#ffffff_0%,#fafbff_66%,#f1f5f9_100%)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-700 ${sizeClass}`}
    >
      <iframe
        ref={iframeRef}
        src={LOGO_ASSET_PATH}
        title={ariaLabel}
        width={512}
        height={512}
        scrolling="no"
        tabIndex={-1}
        onLoad={attachIframeListeners}
        className="block border-0 origin-top-left select-none"
        style={{
          width: 512,
          height: 512,
          transform: `scale(${scale})`,
        }}
      />
    </div>
  );
}
