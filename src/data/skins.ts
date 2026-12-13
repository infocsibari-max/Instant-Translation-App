import type {
  SkinConfig,
  SkinFontOption,
  SkinPhotoOption,
  SkinThemeDefinition,
} from "../types/translation";

export const DEFAULT_SKIN_CONFIG: SkinConfig = {
  themeId: "pearl",
  photoId: "none",
  customPhotoDataUrl: null,
  fontId: "outfit-jakarta",
  scrimOpacity: 0.52,
  glassBlur: true,
};

export const SKIN_THEMES: SkinThemeDefinition[] = [
  {
    id: "pearl",
    name: "Luminous Pearl",
    mode: "light",
    swatchBg: "#cfd8e6",
    swatchPrimary: "#6d28d9",
    swatchSecondary: "#0d9488",
    bgCss: "radial-gradient(circle at 50% 24%, #e5ebf4 0%, #d4deec 56%, #bfcce0 100%)",
    cardBg: "rgba(255, 255, 255, 0.94)",
    cardBorder: "rgba(15, 23, 42, 0.14)",
    dockBg: "rgba(248, 250, 254, 0.96)",
    dockBorder: "rgba(15, 23, 42, 0.18)",
    fieldBg: "rgba(229, 236, 246, 0.92)",
    fieldBorder: "rgba(15, 23, 42, 0.16)",
    wellBg: "rgba(222, 230, 242, 0.92)",
    bevelCatchlight: "rgba(255, 255, 255, 0.96)",
    bevelShadow: "rgba(15, 23, 42, 0.14)",
    dropShadow: "0 20px 44px -16px rgba(15, 23, 42, 0.28)",
    headerBg: "rgba(246, 249, 253, 0.90)",
    textColor: "#090d16",
    mutedColor: "#475569",
    accentColor: "#6d28d9",
    accentSecondary: "#0d9488",
  },
  {
    id: "obsidian",
    name: "Midnight Obsidian",
    mode: "dark",
    swatchBg: "#04070e",
    swatchPrimary: "#a78bfa",
    swatchSecondary: "#2dd4bf",
    bgCss: "radial-gradient(circle at 50% 20%, #0d1424 0%, #060a14 58%, #02040a 100%)",
    cardBg: "rgba(21, 30, 50, 0.92)",
    cardBorder: "rgba(148, 163, 184, 0.24)",
    dockBg: "rgba(16, 24, 42, 0.95)",
    dockBorder: "rgba(167, 139, 250, 0.26)",
    fieldBg: "rgba(7, 11, 21, 0.92)",
    fieldBorder: "rgba(148, 163, 184, 0.22)",
    wellBg: "rgba(8, 13, 24, 0.94)",
    bevelCatchlight: "rgba(255, 255, 255, 0.15)",
    bevelShadow: "rgba(0, 0, 0, 0.78)",
    dropShadow: "0 24px 52px -16px rgba(0, 0, 0, 0.84)",
    headerBg: "rgba(8, 12, 22, 0.90)",
    textColor: "#f8fafc",
    mutedColor: "#94a3b8",
    accentColor: "#a78bfa",
    accentSecondary: "#2dd4bf",
  },
  {
    id: "amethyst",
    name: "Amethyst Velvet",
    mode: "dark",
    swatchBg: "#0a0418",
    swatchPrimary: "#c084fc",
    swatchSecondary: "#38bdf8",
    bgCss: "radial-gradient(circle at 30% 18%, #1d0e3c 0%, #0e0621 58%, #05020e 100%)",
    cardBg: "rgba(31, 18, 62, 0.92)",
    cardBorder: "rgba(192, 132, 252, 0.28)",
    dockBg: "rgba(24, 13, 49, 0.95)",
    dockBorder: "rgba(192, 132, 252, 0.34)",
    fieldBg: "rgba(11, 6, 26, 0.92)",
    fieldBorder: "rgba(192, 132, 252, 0.24)",
    wellBg: "rgba(12, 7, 29, 0.94)",
    bevelCatchlight: "rgba(233, 213, 255, 0.18)",
    bevelShadow: "rgba(2, 0, 10, 0.82)",
    dropShadow: "0 24px 52px -16px rgba(3, 0, 14, 0.88)",
    headerBg: "rgba(11, 5, 24, 0.90)",
    textColor: "#faf5ff",
    mutedColor: "#c4b5fd",
    accentColor: "#c084fc",
    accentSecondary: "#38bdf8",
  },
  {
    id: "aegean",
    name: "Aegean Teal",
    mode: "light",
    swatchBg: "#b3e5dd",
    swatchPrimary: "#0f766e",
    swatchSecondary: "#0284c7",
    bgCss: "radial-gradient(circle at 50% 20%, #d9f5f0 0%, #bae8e0 58%, #96d8ce 100%)",
    cardBg: "rgba(255, 255, 255, 0.94)",
    cardBorder: "rgba(15, 118, 110, 0.22)",
    dockBg: "rgba(246, 253, 251, 0.96)",
    dockBorder: "rgba(15, 118, 110, 0.26)",
    fieldBg: "rgba(221, 244, 240, 0.92)",
    fieldBorder: "rgba(15, 118, 110, 0.22)",
    wellBg: "rgba(213, 240, 235, 0.92)",
    bevelCatchlight: "rgba(255, 255, 255, 0.96)",
    bevelShadow: "rgba(15, 76, 72, 0.15)",
    dropShadow: "0 20px 44px -16px rgba(15, 65, 62, 0.28)",
    headerBg: "rgba(244, 252, 250, 0.90)",
    textColor: "#0f172a",
    mutedColor: "#475569",
    accentColor: "#0f766e",
    accentSecondary: "#0284c7",
  },
  {
    id: "tuscan",
    name: "Tuscan Limestone",
    mode: "light",
    swatchBg: "#e1cbb8",
    swatchPrimary: "#c2410c",
    swatchSecondary: "#0d9488",
    bgCss: "radial-gradient(circle at 50% 20%, #f1e3d6 0%, #e4cfb9 58%, #d3b89c 100%)",
    cardBg: "rgba(255, 252, 248, 0.94)",
    cardBorder: "rgba(120, 53, 15, 0.18)",
    dockBg: "rgba(253, 248, 243, 0.96)",
    dockBorder: "rgba(120, 53, 15, 0.24)",
    fieldBg: "rgba(241, 229, 217, 0.92)",
    fieldBorder: "rgba(120, 53, 15, 0.20)",
    wellBg: "rgba(235, 220, 206, 0.92)",
    bevelCatchlight: "rgba(255, 255, 255, 0.96)",
    bevelShadow: "rgba(92, 42, 16, 0.16)",
    dropShadow: "0 20px 44px -16px rgba(92, 42, 16, 0.26)",
    headerBg: "rgba(253, 248, 242, 0.90)",
    textColor: "#1c1917",
    mutedColor: "#57534e",
    accentColor: "#c2410c",
    accentSecondary: "#0d9488",
  },
  {
    id: "nordic",
    name: "Nordic Mineral",
    mode: "light",
    swatchBg: "#c4d0e0",
    swatchPrimary: "#1d4ed8",
    swatchSecondary: "#0f766e",
    bgCss: "radial-gradient(circle at 50% 24%, #dce4ef 0%, #c7d2e2 60%, #b1bfd4 100%)",
    cardBg: "rgba(255, 255, 255, 0.94)",
    cardBorder: "rgba(30, 41, 59, 0.18)",
    dockBg: "rgba(247, 250, 253, 0.96)",
    dockBorder: "rgba(30, 41, 59, 0.22)",
    fieldBg: "rgba(222, 230, 241, 0.92)",
    fieldBorder: "rgba(30, 41, 59, 0.18)",
    wellBg: "rgba(214, 223, 236, 0.92)",
    bevelCatchlight: "rgba(255, 255, 255, 0.96)",
    bevelShadow: "rgba(15, 23, 42, 0.16)",
    dropShadow: "0 20px 44px -16px rgba(15, 23, 42, 0.30)",
    headerBg: "rgba(244, 247, 252, 0.90)",
    textColor: "#0f172a",
    mutedColor: "#475569",
    accentColor: "#1d4ed8",
    accentSecondary: "#0f766e",
  },
  {
    id: "emerald",
    name: "Emerald Pine",
    mode: "dark",
    swatchBg: "#03100b",
    swatchPrimary: "#34d399",
    swatchSecondary: "#fbbf24",
    bgCss: "radial-gradient(circle at 45% 22%, #0a241b 0%, #04140f 58%, #020a07 100%)",
    cardBg: "rgba(14, 42, 33, 0.92)",
    cardBorder: "rgba(52, 211, 153, 0.26)",
    dockBg: "rgba(10, 33, 26, 0.95)",
    dockBorder: "rgba(52, 211, 153, 0.32)",
    fieldBg: "rgba(4, 17, 13, 0.92)",
    fieldBorder: "rgba(52, 211, 153, 0.24)",
    wellBg: "rgba(5, 20, 15, 0.94)",
    bevelCatchlight: "rgba(167, 243, 208, 0.16)",
    bevelShadow: "rgba(0, 6, 4, 0.84)",
    dropShadow: "0 24px 52px -16px rgba(0, 6, 4, 0.88)",
    headerBg: "rgba(4, 15, 11, 0.90)",
    textColor: "#ecfdf5",
    mutedColor: "#a7f3d0",
    accentColor: "#34d399",
    accentSecondary: "#fbbf24",
  },
  {
    id: "imperial",
    name: "Imperial Gold",
    mode: "dark",
    swatchBg: "#05070c",
    swatchPrimary: "#f59e0b",
    swatchSecondary: "#38bdf8",
    bgCss: "radial-gradient(circle at 50% 20%, #141a29 0%, #090d16 58%, #03050a 100%)",
    cardBg: "rgba(23, 30, 48, 0.92)",
    cardBorder: "rgba(245, 158, 11, 0.28)",
    dockBg: "rgba(17, 23, 38, 0.95)",
    dockBorder: "rgba(245, 158, 11, 0.34)",
    fieldBg: "rgba(7, 10, 18, 0.94)",
    fieldBorder: "rgba(245, 158, 11, 0.24)",
    wellBg: "rgba(9, 13, 22, 0.94)",
    bevelCatchlight: "rgba(253, 230, 138, 0.16)",
    bevelShadow: "rgba(0, 0, 0, 0.85)",
    dropShadow: "0 24px 52px -16px rgba(0, 0, 0, 0.90)",
    headerBg: "rgba(7, 10, 17, 0.92)",
    textColor: "#fefce8",
    mutedColor: "#cbd5e1",
    accentColor: "#f59e0b",
    accentSecondary: "#38bdf8",
  },
  {
    id: "sakura",
    name: "Sakura Porcelain",
    mode: "light",
    swatchBg: "#ecc7d5",
    swatchPrimary: "#be185d",
    swatchSecondary: "#6d28d9",
    bgCss: "radial-gradient(circle at 50% 20%, #fae8ef 0%, #f1d0dd 60%, #e4b6c8 100%)",
    cardBg: "rgba(255, 253, 254, 0.94)",
    cardBorder: "rgba(190, 24, 93, 0.18)",
    dockBg: "rgba(255, 249, 252, 0.96)",
    dockBorder: "rgba(190, 24, 93, 0.24)",
    fieldBg: "rgba(247, 226, 235, 0.92)",
    fieldBorder: "rgba(190, 24, 93, 0.20)",
    wellBg: "rgba(242, 217, 228, 0.92)",
    bevelCatchlight: "rgba(255, 255, 255, 0.96)",
    bevelShadow: "rgba(131, 24, 67, 0.15)",
    dropShadow: "0 20px 44px -16px rgba(131, 24, 67, 0.24)",
    headerBg: "rgba(255, 248, 251, 0.90)",
    textColor: "#1f1625",
    mutedColor: "#64748b",
    accentColor: "#be185d",
    accentSecondary: "#6d28d9",
  },
  {
    id: "solar",
    name: "Solar Parchment",
    mode: "light",
    swatchBg: "#ebd69e",
    swatchPrimary: "#b45309",
    swatchSecondary: "#0f766e",
    bgCss: "radial-gradient(circle at 50% 22%, #fbf0ce 0%, #f1dfa9 60%, #e4ca82 100%)",
    cardBg: "rgba(255, 253, 247, 0.94)",
    cardBorder: "rgba(180, 83, 9, 0.20)",
    dockBg: "rgba(255, 251, 240, 0.96)",
    dockBorder: "rgba(180, 83, 9, 0.26)",
    fieldBg: "rgba(246, 234, 200, 0.92)",
    fieldBorder: "rgba(180, 83, 9, 0.22)",
    wellBg: "rgba(241, 227, 187, 0.92)",
    bevelCatchlight: "rgba(255, 255, 255, 0.96)",
    bevelShadow: "rgba(120, 53, 15, 0.16)",
    dropShadow: "0 20px 44px -16px rgba(120, 53, 15, 0.26)",
    headerBg: "rgba(255, 251, 241, 0.90)",
    textColor: "#1c1917",
    mutedColor: "#57534e",
    accentColor: "#b45309",
    accentSecondary: "#0f766e",
  },
];

function svgScene(svgBody: string): string {
  const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${svgBody}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(full)}`;
}

const NORDIC_AURORA_SVG = svgScene(`
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050b18"/>
      <stop offset="55%" stop-color="#0d1b2a"/>
      <stop offset="100%" stop-color="#0a2e36"/>
    </linearGradient>
    <linearGradient id="aur" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0"/>
      <stop offset="35%" stop-color="#2dd4bf" stop-opacity="0.58"/>
      <stop offset="68%" stop-color="#8b5cf6" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#sky)"/>
  <path d="M-80 280 Q320 90 760 260 T1680 180 L1680 420 Q1140 310 740 430 T-80 390 Z" fill="url(#aur)"/>
  <path d="M0 640 L260 470 L490 590 L790 410 L1080 570 L1380 430 L1600 560 L1600 900 L0 900 Z" fill="#09131f"/>
  <path d="M0 710 L1600 710 L1600 900 L0 900 Z" fill="#061820" opacity="0.88"/>
`);

const TOKYO_RAIN_SVG = svgScene(`
  <defs>
    <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="60%" stop-color="#1e1b4b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#dusk)"/>
  <circle cx="1120" cy="240" r="180" fill="#6d28d9" opacity="0.22"/>
  <circle cx="480" cy="340" r="220" fill="#0d9488" opacity="0.18"/>
  <rect x="90" y="340" width="140" height="560" fill="#0f172a"/>
  <rect x="260" y="250" width="170" height="650" fill="#131c31"/>
  <rect x="460" y="390" width="150" height="510" fill="#0d1526"/>
  <rect x="650" y="190" width="190" height="710" fill="#16213e"/>
  <rect x="880" y="300" width="160" height="600" fill="#111827"/>
  <rect x="1080" y="220" width="210" height="680" fill="#151f38"/>
  <rect x="1330" y="350" width="190" height="550" fill="#0e1628"/>
  <g fill="#f59e0b" opacity="0.72">
    <rect x="690" y="240" width="16" height="10"/><rect x="730" y="240" width="16" height="10"/>
    <rect x="690" y="280" width="16" height="10"/><rect x="770" y="280" width="16" height="10"/>
    <rect x="1120" y="280" width="18" height="10"/><rect x="1170" y="320" width="18" height="10"/>
    <rect x="300" y="310" width="14" height="10"/><rect x="340" y="350" width="14" height="10"/>
  </g>
`);

const ANDEAN_DAWN_SVG = svgScene(`
  <defs>
    <linearGradient id="adawn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="45%" stop-color="#f59e0b" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#adawn)"/>
  <circle cx="800" cy="390" r="140" fill="#fde68a" opacity="0.45"/>
  <path d="M0 560 L280 410 L540 530 L820 340 L1140 520 L1420 390 L1600 490 L1600 900 L0 900 Z" fill="#134e4a" opacity="0.82"/>
  <path d="M0 670 L360 540 L720 650 L1080 510 L1600 660 L1600 900 L0 900 Z" fill="#0f2926"/>
`);

const PACIFIC_LAGOON_SVG = svgScene(`
  <defs>
    <linearGradient id="lagoon" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="50%" stop-color="#0d9488"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#lagoon)"/>
  <circle cx="1220" cy="220" r="240" fill="#99f6e4" opacity="0.22"/>
  <circle cx="380" cy="680" r="320" fill="#38bdf8" opacity="0.18"/>
  <path d="M0 540 Q420 480 820 550 T1600 520 L1600 900 L0 900 Z" fill="#0f172a" opacity="0.35"/>
  <path d="M0 660 Q460 610 920 670 T1600 640 L1600 900 L0 900 Z" fill="#090d16" opacity="0.52"/>
`);

export const SKIN_PHOTOS: SkinPhotoOption[] = [
  {
    id: "kyoto-twilight",
    title: "Kyoto Twilight",
    region: "Japan",
    src: "/src/assets/images/skin_kyoto_twilight_1797117963262.jpg",
  },
  {
    id: "amalfi-coast",
    title: "Amalfi Coast",
    region: "Italy",
    src: "/src/assets/images/skin_amalfi_coast_1797117963068.jpg",
  },
  {
    id: "swiss-alps",
    title: "Swiss Alps",
    region: "Switzerland",
    src: "/src/assets/images/skin_swiss_alps_1797117963527.jpg",
  },
  {
    id: "santorini-dawn",
    title: "Santorini Dawn",
    region: "Greece",
    src: "/src/assets/images/skin_santorini_dawn_1797117963821.jpg",
  },
  {
    id: "paris-boulevard",
    title: "Paris Boulevard",
    region: "France",
    src: "/src/assets/images/skin_paris_boulevard_1797117963767.jpg",
  },
  {
    id: "sahara-dunes",
    title: "Sahara Dunes",
    region: "Morocco",
    src: "/src/assets/images/skin_sahara_dunes_1797117963787.jpg",
  },
  {
    id: "nordic-aurora",
    title: "Nordic Aurora",
    region: "Norway",
    src: NORDIC_AURORA_SVG,
  },
  {
    id: "tokyo-rain",
    title: "Tokyo Dusk",
    region: "Japan",
    src: TOKYO_RAIN_SVG,
  },
  {
    id: "andean-dawn",
    title: "Andean Dawn",
    region: "Peru",
    src: ANDEAN_DAWN_SVG,
  },
  {
    id: "pacific-lagoon",
    title: "Pacific Lagoon",
    region: "Oceania",
    src: PACIFIC_LAGOON_SVG,
  },
];

export const SKIN_FONTS: SkinFontOption[] = [
  {
    id: "outfit-jakarta",
    name: "Outfit & Jakarta",
    styleNote: "Geometric precision",
    displayFamily: '"Outfit", -apple-system, BlinkMacSystemFont, sans-serif',
    bodyFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    id: "playfair-source",
    name: "Playfair & Source Serif",
    styleNote: "Editorial luxury",
    displayFamily: '"Playfair Display", Georgia, serif',
    bodyFamily: '"Source Serif 4", Georgia, serif',
  },
  {
    id: "bricolage-dm",
    name: "Bricolage & DM Sans",
    styleNote: "Modern travel studio",
    displayFamily: '"Bricolage Grotesque", sans-serif',
    bodyFamily: '"DM Sans", sans-serif',
  },
  {
    id: "oswald-public",
    name: "Oswald & Public Sans",
    styleNote: "Architectural display",
    displayFamily: '"Oswald", sans-serif',
    bodyFamily: '"Public Sans", sans-serif',
  },
  {
    id: "cormorant-lora",
    name: "Cormorant & Lora",
    styleNote: "Classic passport",
    displayFamily: '"Cormorant Garamond", Georgia, serif',
    bodyFamily: '"Lora", Georgia, serif',
  },
  {
    id: "manrope-mono",
    name: "Manrope & JetBrains",
    styleNote: "Clean technical",
    displayFamily: '"Manrope", sans-serif',
    bodyFamily: '"Manrope", sans-serif',
  },
];
