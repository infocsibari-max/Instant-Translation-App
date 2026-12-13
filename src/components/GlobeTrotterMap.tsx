import React, { useMemo, useRef, useState } from "react";
import {
  geoCentroid,
  geoDistance,
  geoGraticule10,
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import { Globe, Map as MapIcon, Minus, Plus, RotateCcw } from "lucide-react";
import {
  CONTINENT_GLOBE_ROTATION,
  resolveContinent,
  resolveCountryKey,
} from "../data/worldGeography";
import type {
  ContinentName,
  VisitedCityPin,
  VisitedCountryRecord,
} from "../types/translation";

export interface MapCountryFeature {
  countryKey: string;
  name: string;
  continent: ContinentName;
  centroid: [number, number];
  geometry: GeoJSON.Feature<GeoJSON.Geometry>;
}

const WIDTH = 840;
const HEIGHT = 450;

export const WORLD_COUNTRY_FEATURES: MapCountryFeature[] = (() => {
  const fc = feature(
    worldAtlas as unknown as Parameters<typeof feature>[0],
    worldAtlas.objects.countries as unknown as Parameters<typeof feature>[1]
  ) as unknown as GeoJSON.FeatureCollection<GeoJSON.Geometry, { name?: string }>;

  return fc.features
    .filter((f) => {
      const name = f.properties?.name || "";
      return name !== "Antarctica" && name !== "Fr. S. Antarctic Lands";
    })
    .map((f) => {
      const name = String(f.properties?.name || "Unknown");
      const countryKey = resolveCountryKey(f.id, name);
      const continent = resolveContinent(countryKey);
      const c = geoCentroid(f);
      return {
        countryKey,
        name,
        continent,
        centroid: [Number.isFinite(c[0]) ? c[0] : 0, Number.isFinite(c[1]) ? c[1] : 0] as [
          number,
          number,
        ],
        geometry: f,
      };
    });
})();

interface GlobeTrotterMapProps {
  visitedCountries: VisitedCountryRecord[];
  visitedCities: VisitedCityPin[];
  selectedCountryKey: string | null;
  selectedCityId: string | null;
  projectionMode: "map" | "globe";
  onChangeProjectionMode: (mode: "map" | "globe") => void;
  globeRotation: [number, number];
  onChangeGlobeRotation: (rot: [number, number]) => void;
  onCountryClick: (country: MapCountryFeature) => void;
  onCityClick: (city: VisitedCityPin) => void;
}

export function GlobeTrotterMap({
  visitedCountries,
  visitedCities,
  selectedCountryKey,
  selectedCityId,
  projectionMode,
  onChangeProjectionMode,
  globeRotation,
  onChangeGlobeRotation,
  onCountryClick,
  onCityClick,
}: GlobeTrotterMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<[number, number]>([0, 0]);
  const [hoveredCountry, setHoveredCountry] = useState<MapCountryFeature | null>(null);
  const [hoveredCity, setHoveredCity] = useState<VisitedCityPin | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startRotation: [number, number];
    startPan: [number, number];
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    startRotation: globeRotation,
    startPan: [0, 0],
  });

  const visitedSet = useMemo(
    () => new Set(visitedCountries.map((c) => c.countryKey)),
    [visitedCountries]
  );

  const cityCountByCountry = useMemo(() => {
    const counts = new Map<string, number>();
    for (const city of visitedCities) {
      counts.set(city.countryKey, (counts.get(city.countryKey) || 0) + 1);
    }
    return counts;
  }, [visitedCities]);

  const projection = useMemo(() => {
    if (projectionMode === "globe") {
      return geoOrthographic()
        .scale(196 * Math.min(1.8, Math.max(0.9, zoom)))
        .translate([WIDTH / 2, HEIGHT / 2])
        .rotate([globeRotation[0], globeRotation[1], 0])
        .clipAngle(90);
    }
    return geoNaturalEarth1()
      .scale(158 * zoom)
      .translate([WIDTH / 2 + pan[0], HEIGHT / 2 + 12 + pan[1]]);
  }, [projectionMode, zoom, pan, globeRotation]);

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);
  const graticulePath = useMemo(
    () => pathGenerator(geoGraticule10()) || "",
    [pathGenerator]
  );
  const spherePath = useMemo(
    () => pathGenerator({ type: "Sphere" }) || "",
    [pathGenerator]
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startRotation: globeRotation,
      startPan: pan,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragStateRef.current.moved = true;
    }

    if (projectionMode === "globe") {
      const sensitivity = 0.35 / Math.max(1, zoom * 0.7);
      const nextLng = dragStateRef.current.startRotation[0] + dx * sensitivity;
      const nextLat = Math.max(
        -80,
        Math.min(80, dragStateRef.current.startRotation[1] - dy * sensitivity)
      );
      onChangeGlobeRotation([nextLng, nextLat]);
    } else if (zoom > 1) {
      const maxPanX = (WIDTH * (zoom - 1)) / 2;
      const maxPanY = (HEIGHT * (zoom - 1)) / 2;
      setPan([
        Math.max(-maxPanX, Math.min(maxPanX, dragStateRef.current.startPan[0] + dx)),
        Math.max(-maxPanY, Math.min(maxPanY, dragStateRef.current.startPan[1] + dy)),
      ]);
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 40);
  };

  const handleCountryActivate = (country: MapCountryFeature) => {
    if (dragStateRef.current.moved) return;
    onCountryClick(country);
  };

  const resetView = () => {
    setZoom(1);
    setPan([0, 0]);
    onChangeGlobeRotation(CONTINENT_GLOBE_ROTATION.World);
  };

  const focusRegions: Array<{ id: keyof typeof CONTINENT_GLOBE_ROTATION; label: string }> = [
    { id: "World", label: "World" },
    { id: "North America", label: "N. America" },
    { id: "South America", label: "S. America" },
    { id: "Europe", label: "Europe" },
    { id: "Africa", label: "Africa" },
    { id: "Asia", label: "Asia" },
    { id: "Oceania", label: "Oceania" },
  ];

  const handleRegionJump = (region: keyof typeof CONTINENT_GLOBE_ROTATION) => {
    if (projectionMode !== "globe") {
      onChangeProjectionMode("globe");
    }
    onChangeGlobeRotation(CONTINENT_GLOBE_ROTATION[region]);
    setZoom(region === "World" ? 1 : 1.15);
    setPan([0, 0]);
  };

  return (
    <div className="se-card rounded-3xl p-4 sm:p-5 space-y-3.5">
      {/* Top Map Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Map projection mode"
          className="se-well inline-flex items-center p-0.5 rounded-xl"
        >
          <button
            type="button"
            onClick={() => {
              onChangeProjectionMode("map");
              setPan([0, 0]);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              projectionMode === "map"
                ? "se-bevel-btn text-[#090d16] dark:text-white"
                : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
            }`}
          >
            <MapIcon className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            World Atlas
          </button>
          <button
            type="button"
            onClick={() => onChangeProjectionMode("globe")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              projectionMode === "globe"
                ? "se-bevel-btn text-[#090d16] dark:text-white"
                : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-violet-700 dark:text-violet-300" />
            3D Globe
          </button>
        </div>

        {/* Region Jump Controls */}
        <div className="flex flex-wrap items-center gap-1">
          {focusRegions.map((reg) => (
            <button
              key={reg.id}
              type="button"
              onClick={() => handleRegionJump(reg.id)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0"
            >
              {reg.label}
            </button>
          ))}
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = Math.max(1, Number((zoom - 0.35).toFixed(2)));
              setZoom(next);
              if (next === 1) setPan([0, 0]);
            }}
            aria-label="Zoom out map"
            className="se-bevel-btn p-1.5 rounded-lg text-slate-600 dark:text-slate-200 hover:text-[#090d16] dark:hover:text-white transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.35).toFixed(2))))}
            aria-label="Zoom in map"
            className="se-bevel-btn p-1.5 rounded-lg text-slate-600 dark:text-slate-200 hover:text-[#090d16] dark:hover:text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={resetView}
            aria-label="Reset map view"
            className="se-bevel-btn p-1.5 rounded-lg text-slate-600 dark:text-slate-200 hover:text-[#090d16] dark:hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive SVG Atlas / Globe Surface */}
      <div className="se-well relative rounded-2xl overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#f8fafc_68%,#eef2f7_100%)] dark:bg-[radial-gradient(circle_at_50%_35%,#1e293b_0%,#0f172a_72%,#090d16_100%)]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Interactive world map of visited countries and city pins"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`w-full h-auto block select-none touch-none ${
            projectionMode === "globe" || zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
          }`}
        >
          <defs>
            <radialGradient id="gtOceanGrad" cx="45%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#f4f7fb" />
              <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.65" />
            </radialGradient>
            <linearGradient id="gtVisitedFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0d9488" />
              <stop offset="100%" stopColor="#6d28d9" />
            </linearGradient>
          </defs>

          {/* Sphere / Ocean Outline */}
          {spherePath && (
            <path
              d={spherePath}
              fill="url(#gtOceanGrad)"
              stroke="rgba(15, 23, 42, 0.12)"
              strokeWidth={1}
            />
          )}

          {/* Graticule Lines */}
          {graticulePath && (
            <path
              d={graticulePath}
              fill="none"
              stroke="rgba(148, 163, 184, 0.22)"
              strokeWidth={0.6}
            />
          )}

          {/* Country Polygons */}
          <g>
            {WORLD_COUNTRY_FEATURES.map((country) => {
              const d = pathGenerator(country.geometry);
              if (!d) return null;

              const isVisited = visitedSet.has(country.countryKey);
              const isSelected = selectedCountryKey === country.countryKey;
              const isHovered = hoveredCountry?.countryKey === country.countryKey;

              let fill = "#e9eef5";
              if (isVisited && isSelected) {
                fill = "url(#gtVisitedFill)";
              } else if (isVisited) {
                fill = isHovered ? "#0f766e" : "#0d9488";
              } else if (isSelected) {
                fill = "#ddd6fe";
              } else if (isHovered) {
                fill = "#cbd5e1";
              }

              return (
                <path
                  key={country.countryKey}
                  d={d}
                  fill={fill}
                  fillOpacity={isVisited ? 0.88 : 1}
                  stroke={
                    isSelected
                      ? "#6d28d9"
                      : isVisited
                      ? "#ffffff"
                      : "rgba(15, 23, 42, 0.16)"
                  }
                  strokeWidth={isSelected ? 1.4 : isHovered ? 1 : 0.55}
                  onMouseEnter={() => setHoveredCountry(country)}
                  onMouseLeave={() =>
                    setHoveredCountry((prev) =>
                      prev?.countryKey === country.countryKey ? null : prev
                    )
                  }
                  onClick={() => handleCountryActivate(country)}
                  className="transition-colors duration-150 cursor-pointer"
                />
              );
            })}
          </g>

          {/* Pinpointed City Beacons */}
          <g>
            {visitedCities.map((city) => {
              if (projectionMode === "globe") {
                const center: [number, number] = [-globeRotation[0], -globeRotation[1]];
                const dist = geoDistance([city.lng, city.lat], center);
                if (dist > Math.PI / 2) return null;
              }
              const coords = projection([city.lng, city.lat]);
              if (!coords) return null;
              const [cx, cy] = coords;
              const isSelected = selectedCityId === city.id;
              const isHovered = hoveredCity?.id === city.id;

              return (
                <g
                  key={city.id}
                  transform={`translate(${cx}, ${cy})`}
                  onMouseEnter={() => setHoveredCity(city)}
                  onMouseLeave={() =>
                    setHoveredCity((prev) => (prev?.id === city.id ? null : prev))
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    onCityClick(city);
                  }}
                  className="cursor-pointer"
                >
                  {(isSelected || isHovered) && (
                    <circle
                      r={10}
                      fill="rgba(109, 40, 217, 0.16)"
                      stroke="rgba(109, 40, 217, 0.45)"
                      strokeWidth={1}
                    />
                  )}
                  <circle
                    r={isSelected ? 5.2 : 4}
                    fill={isSelected ? "#6d28d9" : "#090d16"}
                    stroke="#ffffff"
                    strokeWidth={1.6}
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {/* Quiet Hover Status Bar Inside Bottom-Left of Map */}
        <div className="px-3.5 py-2 border-t border-slate-200/70 dark:border-slate-700/70 bg-white/85 dark:bg-slate-900/85 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
          {hoveredCity ? (
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#090d16] dark:text-white">{hoveredCity.name}</span>
              <span aria-hidden="true">·</span>
              <span>{hoveredCity.countryName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[11px] text-violet-700 dark:text-violet-300">
                {hoveredCity.lat.toFixed(2)}, {hoveredCity.lng.toFixed(2)}
              </span>
            </div>
          ) : hoveredCountry ? (
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#090d16] dark:text-white">{hoveredCountry.name}</span>
              <span aria-hidden="true">·</span>
              <span>{hoveredCountry.continent}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  visitedSet.has(hoveredCountry.countryKey)
                    ? "font-semibold text-teal-700 dark:text-teal-400"
                    : "text-slate-500 dark:text-slate-400"
                }
              >
                {visitedSet.has(hoveredCountry.countryKey)
                  ? `Visited (${cityCountByCountry.get(hoveredCountry.countryKey) || 0} cities pinned)`
                  : "Click to stamp country"}
              </span>
            </div>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">
              {projectionMode === "globe"
                ? "Drag globe to rotate · Click any country to stamp and pinpoint cities"
                : "Click any country on the atlas to stamp visited & pinpoint cities"}
            </span>
          )}

          <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-teal-600 inline-block" />
              Visited country
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#090d16] dark:bg-violet-500 border border-white inline-block" />
              City pin
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
