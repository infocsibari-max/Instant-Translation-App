import React, { useEffect } from "react";
import {
  ChevronUp,
  ExternalLink,
  Globe,
  Linkedin,
  Mail,
  X,
} from "lucide-react";

const TIGER_BANNER_PATH = "/assets/aistudio/image_2cfa8ec7.png";
const ROI_LOGO_PATH = "/assets/aistudio/the_roi_architet_logo_c6bd7a4d.png";
const PORTRAIT_PATH = "/assets/aistudio/Giovanni_Burdi_-_WebMaster___Developer_a8ab94bb.png";
const VIEWPOINT_LOGO_PATH = "/assets/aistudio/image_b103f0ec.png";
const LINKTREE_LOGO_PATH = "/assets/aistudio/image_f8026449.png";
const CONTACT_BADGE_PATH = "/assets/aistudio/09.12.2026_03.22.48_REC_4adc8ba0.png";

interface RoiArchitectDrawerProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function RoiArchitectDrawer({
  open,
  onToggle,
  onClose,
}: RoiArchitectDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const links = [
    {
      label: "Giovanni Burdi — LinkedIn",
      sublabel: "Connect on LinkedIn",
      href: "https://www.linkedin.com/in/giovanni-burdi",
      type: "linkedin" as const,
    },
    {
      label: "The ROI Architect™ — Company Page",
      sublabel: "LinkedIn Organization",
      href: "https://www.linkedin.com/company/the-roi-architect%E2%84%A2/?viewAsMember=true",
      type: "roi-company" as const,
    },
    {
      label: "The ViewPoint — Newsletter",
      sublabel: "LinkedIn Editorial Newsletter",
      href: "https://www.linkedin.com/newsletters/the-viewpoint-6966512201872347136",
      type: "viewpoint" as const,
    },
    {
      label: "Linktree Portfolio",
      sublabel: "Curated projects & channels",
      href: "https://linktr.ee/GiovanniBurdi",
      type: "linktree" as const,
    },
    {
      label: "Official Website — GBHub",
      sublabel: "gbhub-nu.vercel.app",
      href: "https://gbhub-nu.vercel.app/",
      type: "website" as const,
    },
  ];

  return (
    <>
      {/* Backdrop when drawer is expanded */}
      {open && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Slide-up Footer Drawer */}
      <aside
        id="roi-architect-drawer"
        role="dialog"
        aria-modal={open}
        aria-hidden={!open}
        aria-label="The ROI Architect by Giovanni Burdi — Creator & Links"
        className={`fixed bottom-[44px] left-0 right-0 z-50 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open
            ? "translate-y-0 pointer-events-auto visible"
            : "translate-y-[110%] pointer-events-none invisible"
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-3 sm:px-6">
          <div className="se-beam-box relative rounded-t-3xl overflow-hidden border border-b-0 border-white/15 bg-[#090d16] text-white shadow-[0_-24px_70px_-16px_rgba(9,13,22,0.75)] max-h-[84vh] overflow-y-auto">
            {/* Top Background Banner: Attached White Tiger Banner + Dark Readable Scrim */}
            <div className="relative h-44 sm:h-56 w-full overflow-hidden border-b border-white/12 bg-[#090d16]">
              <img
                src={TIGER_BANNER_PATH}
                alt="The ROI Architect white tiger banner"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center pointer-events-none select-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/45 to-[#090d16]/30"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#090d16]/65 via-transparent to-[#090d16]/35"
              />

              {/* Top Controls & Brand Lockup over Dark Scrim */}
              <div className="absolute inset-0 p-5 sm:p-7 flex flex-col justify-between">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close The ROI Architect drawer"
                    className="se-beam-box p-2 rounded-xl border border-white/20 bg-[#090d16]/75 backdrop-blur-md text-slate-100 hover:bg-[#090d16] hover:text-white transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={ROI_LOGO_PATH}
                    alt="The ROI Architect logo"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border border-amber-400/60 shadow-lg shrink-0 bg-[#090d16]"
                  />
                  <div className="min-w-0">
                    <div
                      className="text-lg sm:text-xl font-extrabold tracking-tight text-white truncate drop-shadow-sm"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      The ROI Architect™
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-amber-300 tracking-wide drop-shadow-sm">
                      Let&apos;s Scale What Matters
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Foreground Content */}
            <div className="relative z-10 p-5 sm:p-7 space-y-6 bg-[#090d16]">
              {/* 2-Column Body: Creator Profile & Direct Official Links */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 5 Columns: Portrait, Creator Credit & Official Contact */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="se-beam-box flex items-center gap-4 rounded-2xl border border-white/12 bg-slate-950/65 backdrop-blur-md p-4">
                    <div className="w-20 h-24 rounded-xl overflow-hidden bg-slate-100 border border-white/25 shrink-0">
                      <img
                        src={PORTRAIT_PATH}
                        alt="Giovanni Burdi portrait"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-300">
                        Creator &amp; Architect
                      </div>
                      <h2
                        className="text-lg font-bold text-white leading-tight"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        Giovanni Burdi
                      </h2>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        WebMaster &amp; Developer · Founder of The ROI Architect™
                      </p>
                    </div>
                  </div>

                  {/* Official Contact Card Asset */}
                  <a
                    href="mailto:giovanni.burdi@gmail.com"
                    className="se-beam-box block rounded-2xl overflow-hidden border border-white/15 bg-slate-950/75 hover:border-violet-400/70 transition-colors group"
                    aria-label="Email Giovanni Burdi at giovanni.burdi@gmail.com"
                  >
                    <img
                      src={CONTACT_BADGE_PATH}
                      alt="Contatto Ufficiale Giovanni Burdi Web Developer giovanni.burdi@gmail.com"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto block"
                    />
                    <div className="px-3.5 py-2 flex items-center justify-between text-xs text-slate-300 border-t border-white/10">
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-teal-300" />
                        Direct Contact
                      </span>
                      <span className="text-violet-300 group-hover:text-white transition-colors">
                        giovanni.burdi@gmail.com
                      </span>
                    </div>
                  </a>
                </div>

                {/* Right 7 Columns: Official LinkedIn, Newsletter, Linktree & Website Links */}
                <div className="lg:col-span-7 space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300 pb-1">
                    Official Channels &amp; Portfolio
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {links.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="se-beam-box flex items-center justify-between gap-3 rounded-2xl border border-white/14 bg-slate-950/72 hover:bg-slate-900/90 hover:border-amber-400/55 px-3.5 py-3 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.type === "viewpoint" ? (
                            <img
                              src={VIEWPOINT_LOGO_PATH}
                              alt="The ViewPoint logo"
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-lg object-cover border border-white/20 shrink-0"
                            />
                          ) : item.type === "linktree" ? (
                            <img
                              src={LINKTREE_LOGO_PATH}
                              alt="Linktree logo"
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-lg object-cover border border-white/20 shrink-0"
                            />
                          ) : item.type === "roi-company" ? (
                            <img
                              src={ROI_LOGO_PATH}
                              alt="The ROI Architect logo"
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-full object-cover border border-amber-400/50 shrink-0 bg-[#090d16]"
                            />
                          ) : (
                            <span className="w-9 h-9 rounded-lg bg-white/8 border border-white/12 flex items-center justify-center shrink-0 text-teal-300 group-hover:text-amber-300 transition-colors">
                              {item.type === "linkedin" ? (
                                <Linkedin className="w-4 h-4" />
                              ) : (
                                <Globe className="w-4 h-4" />
                              )}
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-white truncate">
                              {item.label}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {item.sublabel}
                            </div>
                          </div>
                        </div>

                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-white shrink-0 transition-colors" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Tagline & Copyright Notice */}
              <div className="pt-4 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300">
                <span className="font-medium text-white">
                  The ROI Architect™ · Let&apos;s Scale What Matters
                </span>
                <span className="text-slate-400">
                  © {new Date().getFullYear()} Giovanni Burdi. All rights reserved.
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Persistent Bottom Credit Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 h-[44px] border-t border-white/12 bg-[#090d16]/95 backdrop-blur-md text-white">
        <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls="roi-architect-drawer"
            className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-amber-400 rounded-md"
          >
            <img
              src={ROI_LOGO_PATH}
              alt="The ROI Architect emblem"
              referrerPolicy="no-referrer"
              className="w-6 h-6 rounded-full object-cover border border-amber-400/50 shrink-0"
            />
            <span
              className="text-xs font-bold tracking-tight text-white whitespace-nowrap truncate"
              style={{ fontFamily: "var(--font-display)" }}
            >
              The ROI Architect™
            </span>
            <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
              by Giovanni Burdi
            </span>
            <span className="hidden md:inline text-xs text-amber-300/90 whitespace-nowrap shrink-0">
              · Let&apos;s Scale What Matters
            </span>
          </button>

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls="roi-architect-drawer"
            className="se-beam-box px-3 py-1 rounded-lg border border-white/15 bg-white/8 hover:bg-white/15 text-[11px] font-semibold text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>{open ? "Close Drawer" : "Creator & Links"}</span>
            <ChevronUp
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>
    </>
  );
}
