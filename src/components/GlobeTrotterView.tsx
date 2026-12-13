import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  Check,
  Compass,
  Globe,
  Loader2,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  GlobeTrotterMap,
  type MapCountryFeature,
  WORLD_COUNTRY_FEATURES,
} from "./GlobeTrotterMap";
import { SocialBadgeStudio } from "./SocialBadgeStudio";
import {
  CONTINENT_GLOBE_ROTATION,
  CURATED_CITIES,
  type CityCatalogEntry,
} from "../data/worldGeography";
import type {
  GlobeTrotterState,
  LogBookSession,
  PlaceContext,
  VisitedCityPin,
  VisitedCountryRecord,
} from "../types/translation";

export const GLOBE_STORAGE_KEY = "speakeasy_globetrotter_v1";

export const DEFAULT_GLOBE_STATE: GlobeTrotterState = {
  visitedCountries: [],
  visitedCities: [],
  travelerName: "SpeakEasy Explorer",
  travelerHandle: "",
  badgeTheme: "pearl",
  badgeFormat: "square",
  customBadgeTitle: "",
};

interface NominatimCandidate {
  displayName: string;
  cityName: string;
  countryName: string;
  lat: number;
  lng: number;
}

interface GlobeTrotterViewProps {
  state: GlobeTrotterState;
  onChangeState: React.Dispatch<React.SetStateAction<GlobeTrotterState>>;
  placeContext: PlaceContext | null;
  logBook: LogBookSession[];
}

export function GlobeTrotterView({
  state,
  onChangeState: setState,
  placeContext,
  logBook,
}: GlobeTrotterViewProps) {
  const [projectionMode, setProjectionMode] = useState<"map" | "globe">("map");
  const [globeRotation, setGlobeRotation] = useState<[number, number]>(
    CONTINENT_GLOBE_ROTATION.World
  );

  const [selectedCountryKey, setSelectedCountryKey] = useState<string | null>(
    () => state.visitedCountries[0]?.countryKey ?? "250" // France default preview
  );
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [panelTab, setPanelTab] = useState<"inspector" | "countries" | "cities">("inspector");

  // Unified search & city geocoder state
  const [searchQuery, setSearchQuery] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoResults, setGeoResults] = useState<NominatimCandidate[]>([]);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Add custom city inside selected country
  const [customCityName, setCustomCityName] = useState("");
  const [customCityNote, setCustomCityNote] = useState("");
  const [customCityDate, setCustomCityDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [addingCustomCity, setAddingCustomCity] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const visitedCountryKeys = useMemo(
    () => new Set(state.visitedCountries.map((c) => c.countryKey)),
    [state.visitedCountries]
  );

  const continentsExplored = useMemo(() => {
    const set = new Set<string>();
    for (const c of state.visitedCountries) set.add(c.continent);
    for (const city of state.visitedCities) set.add(city.continent);
    return set.size;
  }, [state.visitedCountries, state.visitedCities]);

  const worldCoveragePct = Math.min(
    100,
    Math.round((state.visitedCountries.length / 195) * 100)
  );

  const selectedCountryFeature = useMemo(
    () =>
      WORLD_COUNTRY_FEATURES.find((c) => c.countryKey === selectedCountryKey) ??
      WORLD_COUNTRY_FEATURES[0],
    [selectedCountryKey]
  );

  const selectedVisitedCountry = useMemo(
    () => state.visitedCountries.find((c) => c.countryKey === selectedCountryKey) ?? null,
    [state.visitedCountries, selectedCountryKey]
  );

  const citiesInSelectedCountry = useMemo(
    () => state.visitedCities.filter((c) => c.countryKey === selectedCountryKey),
    [state.visitedCities, selectedCountryKey]
  );

  const curatedCitiesForSelected = useMemo(
    () => CURATED_CITIES.filter((c) => c.countryKey === selectedCountryKey),
    [selectedCountryKey]
  );

  const quickSearchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { countries: [] as MapCountryFeature[], cities: [] as CityCatalogEntry[] };
    const countries = WORLD_COUNTRY_FEATURES.filter((c) =>
      c.name.toLowerCase().includes(q)
    ).slice(0, 5);
    const cities = CURATED_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.countryName.toLowerCase().includes(q)
    ).slice(0, 6);
    return { countries, cities };
  }, [searchQuery]);

  const stampCountry = (country: MapCountryFeature, note?: string) => {
    setState((prev) => {
      if (prev.visitedCountries.some((c) => c.countryKey === country.countryKey)) {
        return prev;
      }
      const next: VisitedCountryRecord = {
        countryKey: country.countryKey,
        name: country.name,
        continent: country.continent,
        visitedAt: new Date().toISOString().slice(0, 10),
        note,
      };
      return {
        ...prev,
        visitedCountries: [next, ...prev.visitedCountries],
      };
    });
  };

  const removeCountryStamp = (countryKey: string) => {
    setState((prev) => ({
      ...prev,
      visitedCountries: prev.visitedCountries.filter((c) => c.countryKey !== countryKey),
      visitedCities: prev.visitedCities.filter((city) => city.countryKey !== countryKey),
    }));
  };

  const handleMapCountryClick = (country: MapCountryFeature) => {
    setSelectedCountryKey(country.countryKey);
    setSelectedCityId(null);
    setPanelTab("inspector");
    if (!visitedCountryKeys.has(country.countryKey)) {
      stampCountry(country);
    }
  };

  const pinCity = (params: {
    name: string;
    countryKey: string;
    countryName: string;
    continent: MapCountryFeature["continent"];
    lat: number;
    lng: number;
    visitedAt?: string;
    note?: string;
  }) => {
    const trimmedName = params.name.trim();
    const existing = state.visitedCities.find(
      (c) =>
        c.countryKey === params.countryKey &&
        c.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (existing) {
      setSelectedCityId(existing.id);
      setSelectedCountryKey(params.countryKey);
      if (projectionMode === "globe") {
        setGlobeRotation([-params.lng, -params.lat]);
      }
      return;
    }

    const newId = `${params.countryKey}-${trimmedName.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;
    setState((prev) => {
      const alreadyCity = prev.visitedCities.find(
        (c) =>
          c.countryKey === params.countryKey &&
          c.name.toLowerCase() === trimmedName.toLowerCase()
      );
      if (alreadyCity) return prev;

      const hasCountry = prev.visitedCountries.some(
        (c) => c.countryKey === params.countryKey
      );
      const nextCountries = hasCountry
        ? prev.visitedCountries
        : [
            {
              countryKey: params.countryKey,
              name: params.countryName,
              continent: params.continent,
              visitedAt: params.visitedAt || new Date().toISOString().slice(0, 10),
            },
            ...prev.visitedCountries,
          ];

      const newPin: VisitedCityPin = {
        id: newId,
        name: trimmedName,
        countryKey: params.countryKey,
        countryName: params.countryName,
        continent: params.continent,
        lat: params.lat,
        lng: params.lng,
        visitedAt: params.visitedAt || new Date().toISOString().slice(0, 10),
        note: params.note?.trim() || undefined,
      };

      return {
        ...prev,
        visitedCountries: nextCountries,
        visitedCities: [newPin, ...prev.visitedCities],
      };
    });

    setSelectedCityId(newId);
    setSelectedCountryKey(params.countryKey);
    if (projectionMode === "globe") {
      setGlobeRotation([-params.lng, -params.lat]);
    }
  };

  const removeCityPin = (cityId: string) => {
    setState((prev) => ({
      ...prev,
      visitedCities: prev.visitedCities.filter((c) => c.id !== cityId),
    }));
    if (selectedCityId === cityId) setSelectedCityId(null);
  };

  const matchCountryByName = (countryName: string): MapCountryFeature | undefined => {
    const target = countryName.trim().toLowerCase();
    if (!target) return undefined;
    const aliases: Record<string, string> = {
      "united states": "United States of America",
      usa: "United States of America",
      uk: "United Kingdom",
      "great britain": "United Kingdom",
      "czech republic": "Czechia",
      "south korea": "South Korea",
      "republic of korea": "South Korea",
      vietnam: "Vietnam",
      "viet nam": "Vietnam",
      türkiye: "Turkey",
      turkey: "Turkey",
      "russian federation": "Russia",
    };
    const mapped = (aliases[target] || target).toLowerCase();
    return WORLD_COUNTRY_FEATURES.find(
      (c) => c.name.toLowerCase() === mapped || c.name.toLowerCase().includes(mapped)
    );
  };

  const handleGlobalSearchGeocode = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    setGeoLoading(true);
    setGeoError(null);
    setGeoResults([]);

    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          q
        )}&limit=5&addressdetails=1`
      );
      if (!resp.ok) throw new Error("Location lookup unavailable.");
      const raw = (await resp.json()) as Array<{
        display_name?: string;
        name?: string;
        lat?: string;
        lon?: string;
        address?: {
          city?: string;
          town?: string;
          village?: string;
          municipality?: string;
          country?: string;
        };
      }>;

      const parsed: NominatimCandidate[] = raw
        .map((item) => {
          const addr = item.address || {};
          const cityName =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.municipality ||
            item.name ||
            q;
          const countryName = addr.country || "";
          return {
            displayName: item.display_name || `${cityName}, ${countryName}`,
            cityName,
            countryName,
            lat: Number(item.lat),
            lng: Number(item.lon),
          };
        })
        .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng));

      if (parsed.length === 0) {
        setGeoError(`No places found matching "${q}". Try another city or pick a country from the atlas.`);
      } else {
        setGeoResults(parsed);
      }
    } catch {
      setGeoError("Could not look up remote coordinates. Select a country on the map or pick from suggested cities.");
    } finally {
      setGeoLoading(false);
    }
  };

  const handleSelectGeoCandidate = (cand: NominatimCandidate) => {
    const matchedCountry = matchCountryByName(cand.countryName);
    const countryFeature = matchedCountry ?? selectedCountryFeature;
    pinCity({
      name: cand.cityName,
      countryKey: countryFeature.countryKey,
      countryName: countryFeature.name,
      continent: countryFeature.continent,
      lat: cand.lat,
      lng: cand.lng,
    });
    setGeoResults([]);
    setSearchQuery("");
    setPanelTab("inspector");
  };

  const handleAddCustomCityInCountry = async (e: React.FormEvent) => {
    e.preventDefault();
    const cityName = customCityName.trim();
    if (!cityName || !selectedCountryFeature) return;

    setAddingCustomCity(true);
    let lat = selectedCountryFeature.centroid[1];
    let lng = selectedCountryFeature.centroid[0];

    // Check curated catalog first for instant exact coordinates
    const curatedMatch = CURATED_CITIES.find(
      (c) =>
        c.countryKey === selectedCountryFeature.countryKey &&
        c.name.toLowerCase() === cityName.toLowerCase()
    );

    if (curatedMatch) {
      lat = curatedMatch.lat;
      lng = curatedMatch.lng;
    } else {
      try {
        const resp = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
            `${cityName}, ${selectedCountryFeature.name}`
          )}&limit=1`
        );
        if (resp.ok) {
          const arr = (await resp.json()) as Array<{ lat?: string; lon?: string }>;
          if (arr[0]?.lat && arr[0]?.lon) {
            lat = Number(arr[0].lat);
            lng = Number(arr[0].lon);
          }
        }
      } catch {
        // Fallback smoothly to country centroid
      }
    }

    pinCity({
      name: cityName,
      countryKey: selectedCountryFeature.countryKey,
      countryName: selectedCountryFeature.name,
      continent: selectedCountryFeature.continent,
      lat,
      lng,
      visitedAt: customCityDate,
      note: customCityNote,
    });

    setCustomCityName("");
    setCustomCityNote("");
    setAddingCustomCity(false);
  };

  // Sync pinned places from active PlaceContext and Log Book sessions
  const logBookPlaceLabels = useMemo(() => {
    const labels = new Set<string>();
    if (placeContext?.label) labels.add(placeContext.label);
    for (const s of logBook) {
      if (s.placeLabel) labels.add(s.placeLabel);
    }
    return Array.from(labels);
  }, [placeContext, logBook]);

  const handleSyncLogBookPlaces = async () => {
    if (logBookPlaceLabels.length === 0) return;

    const toAddCities: VisitedCityPin[] = [];
    const today = new Date().toISOString().slice(0, 10);

    for (const label of logBookPlaceLabels) {
      const parts = label.split(",").map((p) => p.trim());
      const cityCandidate = parts[0] || label;
      const countryPart = parts[parts.length - 1] || "";

      const curated = CURATED_CITIES.find(
        (c) => c.name.toLowerCase() === cityCandidate.toLowerCase()
      );

      if (curated) {
        const exists =
          state.visitedCities.some(
            (v) =>
              v.countryKey === curated.countryKey &&
              v.name.toLowerCase() === curated.name.toLowerCase()
          ) ||
          toAddCities.some(
            (v) =>
              v.countryKey === curated.countryKey &&
              v.name.toLowerCase() === curated.name.toLowerCase()
          );
        if (!exists) {
          toAddCities.push({
            id: `${curated.countryKey}-${curated.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}-${toAddCities.length}`,
            name: curated.name,
            countryKey: curated.countryKey,
            countryName: curated.countryName,
            continent: curated.continent,
            lat: curated.lat,
            lng: curated.lng,
            visitedAt: today,
            note: "Synced from SpeakEasy session",
          });
        }
        continue;
      }

      const matchedCountry = matchCountryByName(countryPart || cityCandidate);
      if (matchedCountry) {
        const exists =
          state.visitedCities.some(
            (v) =>
              v.countryKey === matchedCountry.countryKey &&
              v.name.toLowerCase() === cityCandidate.toLowerCase()
          ) ||
          toAddCities.some(
            (v) =>
              v.countryKey === matchedCountry.countryKey &&
              v.name.toLowerCase() === cityCandidate.toLowerCase()
          );
        if (!exists) {
          const lat =
            placeContext?.label === label && placeContext.latitude
              ? placeContext.latitude
              : matchedCountry.centroid[1];
          const lng =
            placeContext?.label === label && placeContext.longitude
              ? placeContext.longitude
              : matchedCountry.centroid[0];

          toAddCities.push({
            id: `${matchedCountry.countryKey}-${cityCandidate.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}-${toAddCities.length}`,
            name: cityCandidate,
            countryKey: matchedCountry.countryKey,
            countryName: matchedCountry.name,
            continent: matchedCountry.continent,
            lat,
            lng,
            visitedAt: today,
            note: "Synced from SpeakEasy session",
          });
        }
      }
    }

    if (toAddCities.length > 0) {
      setState((prev) => {
        const existingCountryKeys = new Set(prev.visitedCountries.map((c) => c.countryKey));
        const extraCountries: VisitedCountryRecord[] = [];
        for (const pin of toAddCities) {
          if (!existingCountryKeys.has(pin.countryKey)) {
            existingCountryKeys.add(pin.countryKey);
            extraCountries.push({
              countryKey: pin.countryKey,
              name: pin.countryName,
              continent: pin.continent,
              visitedAt: today,
            });
          }
        }
        return {
          ...prev,
          visitedCountries: [...extraCountries, ...prev.visitedCountries],
          visitedCities: [...toAddCities, ...prev.visitedCities],
        };
      });
      setSelectedCountryKey(toAddCities[0].countryKey);
      setSelectedCityId(toAddCities[0].id);
    }

    setSyncNotice(
      toAddCities.length > 0
        ? `Pinned ${toAddCities.length} ${toAddCities.length === 1 ? "place" : "places"} from your SpeakEasy history.`
        : "Your SpeakEasy locations are already pinned on the atlas."
    );
    window.setTimeout(() => setSyncNotice(null), 3200);
  };

  return (
    <div className="space-y-6">
      {/* Header & Clean Unboxed Passport Metrics */}
      <section className="se-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#090d16] dark:text-white"
              style={{ fontFamily: "var(--font-display)", textWrap: "balance" }}
            >
              Globe Trotter Atlas
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Stamp every country you&apos;ve visited, pinpoint your cities on the map or 3D globe, and generate shareable travel badges.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {logBookPlaceLabels.length > 0 && (
              <button
                type="button"
                onClick={() => void handleSyncLogBookPlaces()}
                className="se-bevel-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-[#090d16] dark:text-slate-100 hover:border-teal-400 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                Sync Travel Log ({logBookPlaceLabels.length})
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("badge-studio")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm"
            >
              <Award className="w-3.5 h-3.5" />
              Create Social Badge
            </button>
          </div>
        </div>

        {/* Clean Unboxed KPI Row with Tabular Numerals */}
        <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
          <div>
            <span className="font-mono tabular-nums text-xl font-bold text-[#090d16] dark:text-white">
              {state.visitedCountries.length}
            </span>{" "}
            <span className="text-xs text-slate-500 dark:text-slate-400">
              / 195 Countries stamped
            </span>
          </div>

          <div>
            <span className="font-mono tabular-nums text-xl font-bold text-teal-700 dark:text-teal-400">
              {state.visitedCities.length}
            </span>{" "}
            <span className="text-xs text-slate-500 dark:text-slate-400">Cities pinpointed</span>
          </div>

          <div>
            <span className="font-mono tabular-nums text-xl font-bold text-violet-700 dark:text-violet-300">
              {continentsExplored}
            </span>{" "}
            <span className="text-xs text-slate-500 dark:text-slate-400">/ 7 Continents</span>
          </div>

          <div>
            <span className="font-mono tabular-nums text-xl font-bold text-[#090d16] dark:text-white">
              {worldCoveragePct}%
            </span>{" "}
            <span className="text-xs text-slate-500 dark:text-slate-400">World explored</span>
          </div>
        </div>

        {syncNotice && (
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">{syncNotice}</p>
        )}
      </section>

      {/* Main Search + Atlas + Pin Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Search + Interactive Map */}
        <div className="lg:col-span-8 space-y-4">
          {/* Global Search & Pin Bar */}
          <div className="se-card rounded-2xl p-3.5 space-y-2.5">
            <form
              onSubmit={handleGlobalSearchGeocode}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setGeoError(null);
                  }}
                  placeholder="Search a country or pinpoint any city (e.g., Kyoto, Lisbon, Oaxaca, Iceland)..."
                  className="se-field w-full rounded-xl pl-10 pr-3.5 py-2 text-sm text-[#090d16] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                />
              </div>
              <button
                type="submit"
                disabled={!searchQuery.trim() || geoLoading}
                className="px-4 py-2 rounded-xl bg-[#090d16] dark:bg-teal-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-teal-500 disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
              >
                {geoLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <MapPin className="w-3.5 h-3.5" />
                )}
                Find City
              </button>
            </form>

            {/* Instant Local Country & Curated City Suggestions */}
            {searchQuery.trim() &&
              (quickSearchMatches.countries.length > 0 ||
                quickSearchMatches.cities.length > 0) && (
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 space-y-2 text-xs">
                  {quickSearchMatches.countries.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-slate-500 dark:text-slate-400 mr-1">Countries:</span>
                      {quickSearchMatches.countries.map((c) => {
                        const stamped = visitedCountryKeys.has(c.countryKey);
                        return (
                          <button
                            key={c.countryKey}
                            type="button"
                            onClick={() => {
                              handleMapCountryClick(c);
                              if (projectionMode === "globe") {
                                setGlobeRotation([-c.centroid[0], -c.centroid[1]]);
                              }
                              setSearchQuery("");
                            }}
                            className={`px-2.5 py-1 rounded-lg border font-semibold transition-colors inline-flex items-center gap-1 ${
                              stamped
                                ? "bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-700 text-teal-800 dark:text-teal-300"
                                : "se-bevel-btn text-[#090d16] dark:text-slate-100 hover:border-teal-400"
                            }`}
                          >
                            {stamped ? (
                              <Check className="w-3 h-3 text-teal-700 dark:text-teal-400" />
                            ) : (
                              <Plus className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                            )}
                            {c.name}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {quickSearchMatches.cities.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-slate-500 dark:text-slate-400 mr-1">Cities:</span>
                      {quickSearchMatches.cities.map((city) => (
                        <button
                          key={`${city.countryKey}-${city.name}`}
                          type="button"
                          onClick={() => {
                            pinCity(city);
                            setSearchQuery("");
                            setPanelTab("inspector");
                          }}
                          className="se-bevel-btn px-2.5 py-1 rounded-lg text-[#090d16] dark:text-slate-100 font-semibold hover:text-violet-700 dark:hover:text-violet-300 transition-colors inline-flex items-center gap-1"
                        >
                          <MapPin className="w-3 h-3 text-violet-700 dark:text-violet-400" />
                          {city.name}, {city.countryName}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

            {/* Geocoder Results from "Find City" */}
            {geoResults.length > 0 && (
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Select a location to pinpoint on your atlas:
                </div>
                <div className="se-well divide-y divide-slate-200/70 dark:divide-slate-700/70 rounded-xl overflow-hidden">
                  {geoResults.map((cand, idx) => (
                    <button
                      key={`${cand.displayName}-${idx}`}
                      type="button"
                      onClick={() => handleSelectGeoCandidate(cand)}
                      className="w-full px-3 py-2 text-left text-xs hover:bg-white/60 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2 transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-[#090d16] dark:text-white">
                          {cand.cityName}
                        </span>
                        {cand.countryName && (
                          <span className="text-slate-500 dark:text-slate-400"> · {cand.countryName}</span>
                        )}
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {cand.displayName}
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-violet-700 dark:text-violet-300 shrink-0">
                        {cand.lat.toFixed(2)}, {cand.lng.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {geoError && <p className="text-xs text-rose-700 dark:text-rose-400">{geoError}</p>}
          </div>

          <GlobeTrotterMap
            visitedCountries={state.visitedCountries}
            visitedCities={state.visitedCities}
            selectedCountryKey={selectedCountryKey}
            selectedCityId={selectedCityId}
            projectionMode={projectionMode}
            onChangeProjectionMode={setProjectionMode}
            globeRotation={globeRotation}
            onChangeGlobeRotation={setGlobeRotation}
            onCountryClick={handleMapCountryClick}
            onCityClick={(city) => {
              setSelectedCityId(city.id);
              setSelectedCountryKey(city.countryKey);
              setPanelTab("inspector");
            }}
          />
        </div>

        {/* Right 4 Columns: Inspector & Visited Directory */}
        <aside className="lg:col-span-4 se-card rounded-3xl p-5 space-y-4">
          <div
            role="tablist"
            aria-label="Globe Trotter panel tabs"
            className="se-well flex items-center gap-1 p-1 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={panelTab === "inspector"}
              onClick={() => setPanelTab("inspector")}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                panelTab === "inspector"
                  ? "se-bevel-btn text-[#090d16] dark:text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
              }`}
            >
              Pin Point
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={panelTab === "countries"}
              onClick={() => setPanelTab("countries")}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                panelTab === "countries"
                  ? "se-bevel-btn text-[#090d16] dark:text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
              }`}
            >
              Countries ({state.visitedCountries.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={panelTab === "cities"}
              onClick={() => setPanelTab("cities")}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                panelTab === "cities"
                  ? "se-bevel-btn text-[#090d16] dark:text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#090d16] dark:hover:text-white"
              }`}
            >
              Cities ({state.visitedCities.length})
            </button>
          </div>

          {panelTab === "inspector" && selectedCountryFeature && (
            <div className="space-y-5">
              {/* Selected Country Header */}
              <div className="pb-4 border-b border-slate-200/70 dark:border-slate-700/70 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedCountryFeature.continent}
                    </div>
                    <h2
                      className="text-xl font-bold text-[#090d16] dark:text-white"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {selectedCountryFeature.name}
                    </h2>
                  </div>

                  {selectedVisitedCountry ? (
                    <button
                      type="button"
                      onClick={() =>
                        removeCountryStamp(selectedCountryFeature.countryKey)
                      }
                      className="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-700 text-teal-800 dark:text-teal-300 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:border-rose-200 dark:hover:border-rose-700 hover:text-rose-800 dark:hover:text-rose-300 transition-colors inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Stamped
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => stampCountry(selectedCountryFeature)}
                      className="px-3.5 py-1.5 rounded-xl bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Stamp Country
                    </button>
                  )}
                </div>

                {selectedVisitedCountry && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Visited {selectedVisitedCountry.visitedAt} ·{" "}
                    {citiesInSelectedCountry.length}{" "}
                    {citiesInSelectedCountry.length === 1 ? "city" : "cities"} pinned
                  </p>
                )}
              </div>

              {/* 1-Click Popular Cities in Selected Country */}
              {curatedCitiesForSelected.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Quick-pin cities in {selectedCountryFeature.name}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {curatedCitiesForSelected.map((city) => {
                      const pinned = state.visitedCities.some(
                        (v) =>
                          v.countryKey === city.countryKey &&
                          v.name.toLowerCase() === city.name.toLowerCase()
                      );
                      return (
                        <button
                          key={city.name}
                          type="button"
                          onClick={() => {
                            if (pinned) {
                              const existing = state.visitedCities.find(
                                (v) =>
                                  v.countryKey === city.countryKey &&
                                  v.name.toLowerCase() === city.name.toLowerCase()
                              );
                              if (existing) removeCityPin(existing.id);
                            } else {
                              pinCity(city);
                            }
                          }}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                            pinned
                              ? "bg-violet-50 dark:bg-violet-950/60 border-violet-300 dark:border-violet-600 text-violet-800 dark:text-violet-300"
                              : "se-bevel-btn text-[#090d16] dark:text-slate-100 hover:border-violet-400"
                          }`}
                        >
                          {pinned ? (
                            <Check className="w-3 h-3 text-violet-700 dark:text-violet-400" />
                          ) : (
                            <MapPin className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                          )}
                          {city.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Custom City Pin Form */}
              <form
                onSubmit={(e) => void handleAddCustomCityInCountry(e)}
                className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70"
              >
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Pinpoint another city in {selectedCountryFeature.name}
                </div>
                <input
                  type="text"
                  value={customCityName}
                  onChange={(e) => setCustomCityName(e.target.value)}
                  placeholder="City or town name..."
                  className="se-field w-full rounded-xl px-3 py-2 text-sm text-[#090d16] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-600/30"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={customCityDate}
                    onChange={(e) => setCustomCityDate(e.target.value)}
                    aria-label="Visit date"
                    className="se-field rounded-xl px-2.5 py-1.5 text-xs text-[#090d16] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600/30"
                  />
                  <input
                    type="text"
                    value={customCityNote}
                    onChange={(e) => setCustomCityNote(e.target.value)}
                    placeholder="Short note (optional)"
                    className="se-field rounded-xl px-2.5 py-1.5 text-xs text-[#090d16] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-600/30"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!customCityName.trim() || addingCustomCity}
                  className="w-full py-2 px-4 rounded-xl bg-[#090d16] dark:bg-violet-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-violet-500 disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-1.5 shadow-sm"
                >
                  {addingCustomCity ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  Pin City on Atlas
                </button>
              </form>

              {/* Pinned Cities in this Country */}
              {citiesInSelectedCountry.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Pinned in {selectedCountryFeature.name}
                  </div>
                  <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
                    {citiesInSelectedCountry.map((city) => (
                      <div
                        key={city.id}
                        className="py-2 flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCityId(city.id);
                            if (projectionMode === "globe") {
                              setGlobeRotation([-city.lng, -city.lat]);
                            }
                          }}
                          className="text-left min-w-0 flex-1"
                        >
                          <div className="text-sm font-semibold text-[#090d16] dark:text-white truncate">
                            {city.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {city.visitedAt}
                            {city.note ? ` · ${city.note}` : ""}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCityPin(city.id)}
                          aria-label={`Remove ${city.name}`}
                          className="se-bevel-btn p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {panelTab === "countries" && (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {state.visitedCountries.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Globe className="w-6 h-6 text-slate-400 dark:text-slate-500 mx-auto" />
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    No countries stamped yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click any country on the map or search above to mark it visited.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
                  {state.visitedCountries.map((country) => {
                    const count = state.visitedCities.filter(
                      (c) => c.countryKey === country.countryKey
                    ).length;
                    return (
                      <div
                        key={country.countryKey}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCountryKey(country.countryKey);
                            setPanelTab("inspector");
                            const feat = WORLD_COUNTRY_FEATURES.find(
                              (f) => f.countryKey === country.countryKey
                            );
                            if (feat && projectionMode === "globe") {
                              setGlobeRotation([-feat.centroid[0], -feat.centroid[1]]);
                            }
                          }}
                          className="text-left min-w-0 flex-1"
                        >
                          <div className="text-sm font-semibold text-[#090d16] dark:text-white truncate">
                            {country.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {country.continent} · {count}{" "}
                            {count === 1 ? "city" : "cities"}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCountryStamp(country.countryKey)}
                          aria-label={`Remove ${country.name}`}
                          className="se-bevel-btn p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {panelTab === "cities" && (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {state.visitedCities.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Sparkles className="w-6 h-6 text-slate-400 dark:text-slate-500 mx-auto" />
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    No cities pinpointed yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Select a country or search any city above to drop your first pin.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
                  {state.visitedCities.map((city) => (
                    <div
                      key={city.id}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCityId(city.id);
                          setSelectedCountryKey(city.countryKey);
                          if (projectionMode === "globe") {
                            setGlobeRotation([-city.lng, -city.lat]);
                          }
                        }}
                        className="text-left min-w-0 flex-1"
                      >
                        <div className="text-sm font-semibold text-[#090d16] dark:text-white truncate">
                          {city.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {city.countryName} ·{" "}
                          <span className="font-mono tabular-nums">
                            {city.lat.toFixed(1)}, {city.lng.toFixed(1)}
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCityPin(city.id)}
                        aria-label={`Remove ${city.name}`}
                        className="se-bevel-btn p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Shareable Social Badge Studio */}
      <div id="badge-studio">
        <SocialBadgeStudio
          visitedCountries={state.visitedCountries}
          visitedCities={state.visitedCities}
          continentsCount={continentsExplored}
          travelerName={state.travelerName}
          onChangeTravelerName={(travelerName) =>
            setState((prev) => ({ ...prev, travelerName }))
          }
          travelerHandle={state.travelerHandle}
          onChangeTravelerHandle={(travelerHandle) =>
            setState((prev) => ({ ...prev, travelerHandle }))
          }
          badgeTheme={state.badgeTheme}
          onChangeBadgeTheme={(badgeTheme) =>
            setState((prev) => ({ ...prev, badgeTheme }))
          }
          badgeFormat={state.badgeFormat}
          onChangeBadgeFormat={(badgeFormat) =>
            setState((prev) => ({ ...prev, badgeFormat }))
          }
          customBadgeTitle={state.customBadgeTitle}
          onChangeCustomBadgeTitle={(customBadgeTitle) =>
            setState((prev) => ({ ...prev, customBadgeTitle }))
          }
        />
      </div>
    </div>
  );
}
