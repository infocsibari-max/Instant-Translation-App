import type { ContinentName } from "../types/translation";

export interface CityCatalogEntry {
  name: string;
  countryKey: string;
  countryName: string;
  continent: ContinentName;
  lat: number;
  lng: number;
}

export interface TravelRankMilestone {
  id: string;
  title: string;
  subtitle: string;
  requirementLabel: string;
  isUnlocked: (counts: { countries: number; cities: number; continents: number }) => boolean;
}

export const CONTINENTS: ContinentName[] = [
  "North America",
  "South America",
  "Europe",
  "Africa",
  "Asia",
  "Oceania",
  "Antarctica",
];

export const CONTINENT_GLOBE_ROTATION: Record<ContinentName | "World", [number, number]> = {
  World: [-12, -20],
  "North America": [98, -38],
  "South America": [60, 16],
  Europe: [-12, -48],
  Africa: [-20, -4],
  Asia: [-95, -34],
  Oceania: [-138, 25],
  Antarctica: [0, 82],
};

export const CONTINENT_BY_COUNTRY_KEY: Record<string, ContinentName> = {
  // North & Central America & Caribbean
  "124": "North America", // Canada
  "840": "North America", // United States of America
  "484": "North America", // Mexico
  "304": "North America", // Greenland
  "044": "North America", // Bahamas
  "192": "North America", // Cuba
  "332": "North America", // Haiti
  "214": "North America", // Dominican Rep.
  "388": "North America", // Jamaica
  "630": "North America", // Puerto Rico
  "084": "North America", // Belize
  "320": "North America", // Guatemala
  "340": "North America", // Honduras
  "222": "North America", // El Salvador
  "558": "North America", // Nicaragua
  "188": "North America", // Costa Rica
  "591": "North America", // Panama
  "780": "North America", // Trinidad and Tobago

  // South America
  "032": "South America", // Argentina
  "068": "South America", // Bolivia
  "076": "South America", // Brazil
  "152": "South America", // Chile
  "170": "South America", // Colombia
  "218": "South America", // Ecuador
  "238": "South America", // Falkland Is.
  "328": "South America", // Guyana
  "600": "South America", // Paraguay
  "604": "South America", // Peru
  "740": "South America", // Suriname
  "858": "South America", // Uruguay
  "862": "South America", // Venezuela

  // Europe
  "008": "Europe", // Albania
  "040": "Europe", // Austria
  "112": "Europe", // Belarus
  "056": "Europe", // Belgium
  "070": "Europe", // Bosnia and Herz.
  "100": "Europe", // Bulgaria
  "191": "Europe", // Croatia
  "203": "Europe", // Czechia
  "208": "Europe", // Denmark
  "233": "Europe", // Estonia
  "246": "Europe", // Finland
  "250": "Europe", // France
  "276": "Europe", // Germany
  "300": "Europe", // Greece
  "348": "Europe", // Hungary
  "352": "Europe", // Iceland
  "372": "Europe", // Ireland
  "380": "Europe", // Italy
  "428": "Europe", // Latvia
  "440": "Europe", // Lithuania
  "442": "Europe", // Luxembourg
  "807": "Europe", // Macedonia
  "498": "Europe", // Moldova
  "499": "Europe", // Montenegro
  "528": "Europe", // Netherlands
  "578": "Europe", // Norway
  "616": "Europe", // Poland
  "620": "Europe", // Portugal
  "642": "Europe", // Romania
  "643": "Europe", // Russia
  "688": "Europe", // Serbia
  "703": "Europe", // Slovakia
  "705": "Europe", // Slovenia
  "724": "Europe", // Spain
  "752": "Europe", // Sweden
  "756": "Europe", // Switzerland
  "804": "Europe", // Ukraine
  "826": "Europe", // United Kingdom
  Kosovo: "Europe",

  // Africa
  "012": "Africa", // Algeria
  "024": "Africa", // Angola
  "204": "Africa", // Benin
  "072": "Africa", // Botswana
  "854": "Africa", // Burkina Faso
  "108": "Africa", // Burundi
  "120": "Africa", // Cameroon
  "140": "Africa", // Central African Rep.
  "148": "Africa", // Chad
  "178": "Africa", // Congo
  "180": "Africa", // Dem. Rep. Congo
  "262": "Africa", // Djibouti
  "818": "Africa", // Egypt
  "226": "Africa", // Eq. Guinea
  "232": "Africa", // Eritrea
  "748": "Africa", // eSwatini
  "231": "Africa", // Ethiopia
  "266": "Africa", // Gabon
  "270": "Africa", // Gambia
  "288": "Africa", // Ghana
  "324": "Africa", // Guinea
  "624": "Africa", // Guinea-Bissau
  "384": "Africa", // Côte d'Ivoire
  "404": "Africa", // Kenya
  "426": "Africa", // Lesotho
  "430": "Africa", // Liberia
  "434": "Africa", // Libya
  "450": "Africa", // Madagascar
  "454": "Africa", // Malawi
  "466": "Africa", // Mali
  "478": "Africa", // Mauritania
  "504": "Africa", // Morocco
  "508": "Africa", // Mozambique
  "516": "Africa", // Namibia
  "562": "Africa", // Niger
  "566": "Africa", // Nigeria
  "646": "Africa", // Rwanda
  "686": "Africa", // Senegal
  "694": "Africa", // Sierra Leone
  "706": "Africa", // Somalia
  "710": "Africa", // South Africa
  "728": "Africa", // S. Sudan
  "729": "Africa", // Sudan
  "834": "Africa", // Tanzania
  "768": "Africa", // Togo
  "788": "Africa", // Tunisia
  "800": "Africa", // Uganda
  "732": "Africa", // W. Sahara
  "894": "Africa", // Zambia
  "716": "Africa", // Zimbabwe
  Somaliland: "Africa",

  // Asia
  "004": "Asia", // Afghanistan
  "051": "Asia", // Armenia
  "031": "Asia", // Azerbaijan
  "050": "Asia", // Bangladesh
  "064": "Asia", // Bhutan
  "096": "Asia", // Brunei
  "116": "Asia", // Cambodia
  "156": "Asia", // China
  "196": "Asia", // Cyprus
  "268": "Asia", // Georgia
  "356": "Asia", // India
  "360": "Asia", // Indonesia
  "364": "Asia", // Iran
  "368": "Asia", // Iraq
  "376": "Asia", // Israel
  "392": "Asia", // Japan
  "400": "Asia", // Jordan
  "398": "Asia", // Kazakhstan
  "414": "Asia", // Kuwait
  "417": "Asia", // Kyrgyzstan
  "418": "Asia", // Laos
  "422": "Asia", // Lebanon
  "458": "Asia", // Malaysia
  "496": "Asia", // Mongolia
  "104": "Asia", // Myanmar
  "524": "Asia", // Nepal
  "408": "Asia", // North Korea
  "512": "Asia", // Oman
  "586": "Asia", // Pakistan
  "275": "Asia", // Palestine
  "608": "Asia", // Philippines
  "634": "Asia", // Qatar
  "682": "Asia", // Saudi Arabia
  "410": "Asia", // South Korea
  "144": "Asia", // Sri Lanka
  "760": "Asia", // Syria
  "158": "Asia", // Taiwan
  "762": "Asia", // Tajikistan
  "764": "Asia", // Thailand
  "626": "Asia", // Timor-Leste
  "792": "Asia", // Turkey
  "795": "Asia", // Turkmenistan
  "784": "Asia", // United Arab Emirates
  "860": "Asia", // Uzbekistan
  "704": "Asia", // Vietnam
  "887": "Asia", // Yemen
  "N. Cyprus": "Asia",

  // Oceania
  "036": "Oceania", // Australia
  "242": "Oceania", // Fiji
  "540": "Oceania", // New Caledonia
  "554": "Oceania", // New Zealand
  "598": "Oceania", // Papua New Guinea
  "090": "Oceania", // Solomon Is.
  "548": "Oceania", // Vanuatu

  // Antarctica
  "010": "Antarctica", // Antarctica
  "260": "Antarctica", // Fr. S. Antarctic Lands
};

export function resolveCountryKey(id: string | number | undefined, name: string): string {
  const raw = id !== undefined && id !== null ? String(id) : "";
  if (raw && raw !== "undefined") return raw;
  return name;
}

export function resolveContinent(countryKey: string): ContinentName {
  return CONTINENT_BY_COUNTRY_KEY[countryKey] ?? "Asia";
}

export const CURATED_CITIES: CityCatalogEntry[] = [
  // North America
  { name: "New York", countryKey: "840", countryName: "United States of America", continent: "North America", lat: 40.7128, lng: -74.006 },
  { name: "San Francisco", countryKey: "840", countryName: "United States of America", continent: "North America", lat: 37.7749, lng: -122.4194 },
  { name: "Los Angeles", countryKey: "840", countryName: "United States of America", continent: "North America", lat: 34.0522, lng: -118.2437 },
  { name: "Chicago", countryKey: "840", countryName: "United States of America", continent: "North America", lat: 41.8781, lng: -87.6298 },
  { name: "Miami", countryKey: "840", countryName: "United States of America", continent: "North America", lat: 25.7617, lng: -80.1918 },
  { name: "Toronto", countryKey: "124", countryName: "Canada", continent: "North America", lat: 43.6532, lng: -79.3832 },
  { name: "Vancouver", countryKey: "124", countryName: "Canada", continent: "North America", lat: 49.2827, lng: -123.1207 },
  { name: "Montreal", countryKey: "124", countryName: "Canada", continent: "North America", lat: 45.5017, lng: -73.5673 },
  { name: "Mexico City", countryKey: "484", countryName: "Mexico", continent: "North America", lat: 19.4326, lng: -99.1332 },
  { name: "Oaxaca", countryKey: "484", countryName: "Mexico", continent: "North America", lat: 17.0732, lng: -96.7266 },
  { name: "Cancún", countryKey: "484", countryName: "Mexico", continent: "North America", lat: 21.1619, lng: -86.8515 },
  { name: "San José", countryKey: "188", countryName: "Costa Rica", continent: "North America", lat: 9.9281, lng: -84.0907 },
  { name: "Havana", countryKey: "192", countryName: "Cuba", continent: "North America", lat: 23.1136, lng: -82.3666 },
  { name: "Panama City", countryKey: "591", countryName: "Panama", continent: "North America", lat: 8.9824, lng: -79.5199 },

  // South America
  { name: "Rio de Janeiro", countryKey: "076", countryName: "Brazil", continent: "South America", lat: -22.9068, lng: -43.1729 },
  { name: "São Paulo", countryKey: "076", countryName: "Brazil", continent: "South America", lat: -23.5505, lng: -46.6333 },
  { name: "Buenos Aires", countryKey: "032", countryName: "Argentina", continent: "South America", lat: -34.6037, lng: -58.3816 },
  { name: "Mendoza", countryKey: "032", countryName: "Argentina", continent: "South America", lat: -32.8895, lng: -68.8458 },
  { name: "Santiago", countryKey: "152", countryName: "Chile", continent: "South America", lat: -33.4489, lng: -70.6693 },
  { name: "Lima", countryKey: "604", countryName: "Peru", continent: "South America", lat: -12.0464, lng: -77.0428 },
  { name: "Cusco", countryKey: "604", countryName: "Peru", continent: "South America", lat: -13.5319, lng: -71.9675 },
  { name: "Bogotá", countryKey: "170", countryName: "Colombia", continent: "South America", lat: 4.711, lng: -74.0721 },
  { name: "Medellín", countryKey: "170", countryName: "Colombia", continent: "South America", lat: 6.2442, lng: -75.5812 },
  { name: "Cartagena", countryKey: "170", countryName: "Colombia", continent: "South America", lat: 10.391, lng: -75.4794 },
  { name: "Quito", countryKey: "218", countryName: "Ecuador", continent: "South America", lat: -0.1807, lng: -78.4678 },
  { name: "Montevideo", countryKey: "858", countryName: "Uruguay", continent: "South America", lat: -34.9011, lng: -56.1645 },

  // Europe
  { name: "London", countryKey: "826", countryName: "United Kingdom", continent: "Europe", lat: 51.5072, lng: -0.1276 },
  { name: "Edinburgh", countryKey: "826", countryName: "United Kingdom", continent: "Europe", lat: 55.9533, lng: -3.1883 },
  { name: "Paris", countryKey: "250", countryName: "France", continent: "Europe", lat: 48.8566, lng: 2.3522 },
  { name: "Lyon", countryKey: "250", countryName: "France", continent: "Europe", lat: 45.764, lng: 4.8357 },
  { name: "Nice", countryKey: "250", countryName: "France", continent: "Europe", lat: 43.7102, lng: 7.262 },
  { name: "Madrid", countryKey: "724", countryName: "Spain", continent: "Europe", lat: 40.4168, lng: -3.7038 },
  { name: "Barcelona", countryKey: "724", countryName: "Spain", continent: "Europe", lat: 41.3874, lng: 2.1686 },
  { name: "Seville", countryKey: "724", countryName: "Spain", continent: "Europe", lat: 37.3891, lng: -5.9845 },
  { name: "Lisbon", countryKey: "620", countryName: "Portugal", continent: "Europe", lat: 38.7223, lng: -9.1393 },
  { name: "Porto", countryKey: "620", countryName: "Portugal", continent: "Europe", lat: 41.1579, lng: -8.6291 },
  { name: "Rome", countryKey: "380", countryName: "Italy", continent: "Europe", lat: 41.9028, lng: 12.4964 },
  { name: "Florence", countryKey: "380", countryName: "Italy", continent: "Europe", lat: 43.7696, lng: 11.2558 },
  { name: "Milan", countryKey: "380", countryName: "Italy", continent: "Europe", lat: 45.4642, lng: 9.19 },
  { name: "Venice", countryKey: "380", countryName: "Italy", continent: "Europe", lat: 45.4408, lng: 12.3155 },
  { name: "Berlin", countryKey: "276", countryName: "Germany", continent: "Europe", lat: 52.52, lng: 13.405 },
  { name: "Munich", countryKey: "276", countryName: "Germany", continent: "Europe", lat: 48.1351, lng: 11.582 },
  { name: "Hamburg", countryKey: "276", countryName: "Germany", continent: "Europe", lat: 53.5511, lng: 9.9937 },
  { name: "Amsterdam", countryKey: "528", countryName: "Netherlands", continent: "Europe", lat: 52.3676, lng: 4.9041 },
  { name: "Brussels", countryKey: "056", countryName: "Belgium", continent: "Europe", lat: 50.8503, lng: 4.3517 },
  { name: "Zurich", countryKey: "756", countryName: "Switzerland", continent: "Europe", lat: 47.3769, lng: 8.5417 },
  { name: "Geneva", countryKey: "756", countryName: "Switzerland", continent: "Europe", lat: 46.2044, lng: 6.1432 },
  { name: "Vienna", countryKey: "040", countryName: "Austria", continent: "Europe", lat: 48.2082, lng: 16.3738 },
  { name: "Prague", countryKey: "203", countryName: "Czechia", continent: "Europe", lat: 50.0755, lng: 14.4378 },
  { name: "Athens", countryKey: "300", countryName: "Greece", continent: "Europe", lat: 37.9838, lng: 23.7275 },
  { name: "Santorini", countryKey: "300", countryName: "Greece", continent: "Europe", lat: 36.3932, lng: 25.4615 },
  { name: "Dublin", countryKey: "372", countryName: "Ireland", continent: "Europe", lat: 53.3498, lng: -6.2603 },
  { name: "Copenhagen", countryKey: "208", countryName: "Denmark", continent: "Europe", lat: 55.6761, lng: 12.5683 },
  { name: "Stockholm", countryKey: "752", countryName: "Sweden", continent: "Europe", lat: 59.3293, lng: 18.0686 },
  { name: "Oslo", countryKey: "578", countryName: "Norway", continent: "Europe", lat: 59.9139, lng: 10.7522 },
  { name: "Reykjavik", countryKey: "352", countryName: "Iceland", continent: "Europe", lat: 64.1466, lng: -21.9426 },
  { name: "Helsinki", countryKey: "246", countryName: "Finland", continent: "Europe", lat: 60.1699, lng: 24.9384 },
  { name: "Warsaw", countryKey: "616", countryName: "Poland", continent: "Europe", lat: 52.2297, lng: 21.0122 },
  { name: "Kraków", countryKey: "616", countryName: "Poland", continent: "Europe", lat: 50.0647, lng: 19.945 },
  { name: "Budapest", countryKey: "348", countryName: "Hungary", continent: "Europe", lat: 47.4979, lng: 19.0402 },
  { name: "Dubrovnik", countryKey: "191", countryName: "Croatia", continent: "Europe", lat: 42.6507, lng: 18.0944 },

  // Asia & Middle East
  { name: "Tokyo", countryKey: "392", countryName: "Japan", continent: "Asia", lat: 35.6762, lng: 139.6503 },
  { name: "Kyoto", countryKey: "392", countryName: "Japan", continent: "Asia", lat: 35.0116, lng: 135.7681 },
  { name: "Osaka", countryKey: "392", countryName: "Japan", continent: "Asia", lat: 34.6937, lng: 135.5023 },
  { name: "Seoul", countryKey: "410", countryName: "South Korea", continent: "Asia", lat: 37.5665, lng: 126.978 },
  { name: "Busan", countryKey: "410", countryName: "South Korea", continent: "Asia", lat: 35.1796, lng: 129.0756 },
  { name: "Beijing", countryKey: "156", countryName: "China", continent: "Asia", lat: 39.9042, lng: 116.4074 },
  { name: "Shanghai", countryKey: "156", countryName: "China", continent: "Asia", lat: 31.2304, lng: 121.4737 },
  { name: "Taipei", countryKey: "158", countryName: "Taiwan", continent: "Asia", lat: 25.033, lng: 121.5654 },
  { name: "Bangkok", countryKey: "764", countryName: "Thailand", continent: "Asia", lat: 13.7563, lng: 100.5018 },
  { name: "Chiang Mai", countryKey: "764", countryName: "Thailand", continent: "Asia", lat: 18.7883, lng: 98.9853 },
  { name: "Hanoi", countryKey: "704", countryName: "Vietnam", continent: "Asia", lat: 21.0278, lng: 105.8342 },
  { name: "Ho Chi Minh City", countryKey: "704", countryName: "Vietnam", continent: "Asia", lat: 10.8231, lng: 106.6297 },
  { name: "Bali (Denpasar)", countryKey: "360", countryName: "Indonesia", continent: "Asia", lat: -8.6705, lng: 115.2126 },
  { name: "Jakarta", countryKey: "360", countryName: "Indonesia", continent: "Asia", lat: -6.2088, lng: 106.8456 },
  { name: "Kuala Lumpur", countryKey: "458", countryName: "Malaysia", continent: "Asia", lat: 3.139, lng: 101.6869 },
  { name: "Manila", countryKey: "608", countryName: "Philippines", continent: "Asia", lat: 14.5995, lng: 120.9842 },
  { name: "Mumbai", countryKey: "356", countryName: "India", continent: "Asia", lat: 19.076, lng: 72.8777 },
  { name: "New Delhi", countryKey: "356", countryName: "India", continent: "Asia", lat: 28.6139, lng: 77.209 },
  { name: "Jaipur", countryKey: "356", countryName: "India", continent: "Asia", lat: 26.9124, lng: 75.7873 },
  { name: "Kathmandu", countryKey: "524", countryName: "Nepal", continent: "Asia", lat: 27.7172, lng: 85.324 },
  { name: "Istanbul", countryKey: "792", countryName: "Turkey", continent: "Asia", lat: 41.0082, lng: 28.9784 },
  { name: "Cappadocia", countryKey: "792", countryName: "Turkey", continent: "Asia", lat: 38.6431, lng: 34.8289 },
  { name: "Dubai", countryKey: "784", countryName: "United Arab Emirates", continent: "Asia", lat: 25.2048, lng: 55.2708 },
  { name: "Abu Dhabi", countryKey: "784", countryName: "United Arab Emirates", continent: "Asia", lat: 24.4539, lng: 54.3773 },
  { name: "Doha", countryKey: "634", countryName: "Qatar", continent: "Asia", lat: 25.2854, lng: 51.531 },
  { name: "Amman", countryKey: "400", countryName: "Jordan", continent: "Asia", lat: 31.9454, lng: 35.9284 },
  { name: "Tel Aviv", countryKey: "376", countryName: "Israel", continent: "Asia", lat: 32.0853, lng: 34.7818 },
  { name: "Riyadh", countryKey: "682", countryName: "Saudi Arabia", continent: "Asia", lat: 24.7136, lng: 46.6753 },
  { name: "Tbilisi", countryKey: "268", countryName: "Georgia", continent: "Asia", lat: 41.7151, lng: 44.8271 },

  // Africa
  { name: "Marrakesh", countryKey: "504", countryName: "Morocco", continent: "Africa", lat: 31.6295, lng: -7.9811 },
  { name: "Casablanca", countryKey: "504", countryName: "Morocco", continent: "Africa", lat: 33.5731, lng: -7.5898 },
  { name: "Cairo", countryKey: "818", countryName: "Egypt", continent: "Africa", lat: 30.0444, lng: 31.2357 },
  { name: "Tunis", countryKey: "788", countryName: "Tunisia", continent: "Africa", lat: 36.8065, lng: 10.1815 },
  { name: "Cape Town", countryKey: "710", countryName: "South Africa", continent: "Africa", lat: -33.9249, lng: 18.4241 },
  { name: "Johannesburg", countryKey: "710", countryName: "South Africa", continent: "Africa", lat: -26.2041, lng: 28.0473 },
  { name: "Nairobi", countryKey: "404", countryName: "Kenya", continent: "Africa", lat: -1.2921, lng: 36.8219 },
  { name: "Zanzibar", countryKey: "834", countryName: "Tanzania", continent: "Africa", lat: -6.1659, lng: 39.2026 },
  { name: "Accra", countryKey: "288", countryName: "Ghana", continent: "Africa", lat: 5.6037, lng: -0.187 },
  { name: "Lagos", countryKey: "566", countryName: "Nigeria", continent: "Africa", lat: 6.5244, lng: 3.3792 },
  { name: "Dakar", countryKey: "686", countryName: "Senegal", continent: "Africa", lat: 14.7167, lng: -17.4677 },
  { name: "Addis Ababa", countryKey: "231", countryName: "Ethiopia", continent: "Africa", lat: 9.032, lng: 38.7469 },

  // Oceania
  { name: "Sydney", countryKey: "036", countryName: "Australia", continent: "Oceania", lat: -33.8688, lng: 151.2093 },
  { name: "Melbourne", countryKey: "036", countryName: "Australia", continent: "Oceania", lat: -37.8136, lng: 144.9631 },
  { name: "Auckland", countryKey: "554", countryName: "New Zealand", continent: "Oceania", lat: -36.8509, lng: 174.7645 },
  { name: "Queenstown", countryKey: "554", countryName: "New Zealand", continent: "Oceania", lat: -45.0312, lng: 168.6626 },
  { name: "Suva", countryKey: "242", countryName: "Fiji", continent: "Oceania", lat: -18.1416, lng: 178.4419 },
];

export const TRAVEL_RANKS: TravelRankMilestone[] = [
  {
    id: "first-stamp",
    title: "First Stamp",
    subtitle: "Journey underway",
    requirementLabel: "1+ country",
    isUnlocked: ({ countries }) => countries >= 1,
  },
  {
    id: "city-collector",
    title: "City Collector",
    subtitle: "Urban wayfinder",
    requirementLabel: "5+ cities",
    isUnlocked: ({ cities }) => cities >= 5,
  },
  {
    id: "continental-drifter",
    title: "Continental Drifter",
    subtitle: "Cross-border explorer",
    requirementLabel: "2+ continents",
    isUnlocked: ({ continents }) => continents >= 2,
  },
  {
    id: "polyglot-nomad",
    title: "Polyglot Nomad",
    subtitle: "Fluent across borders",
    requirementLabel: "5+ countries",
    isUnlocked: ({ countries }) => countries >= 5,
  },
  {
    id: "hemisphere-hopper",
    title: "Hemisphere Hopper",
    subtitle: "Long-haul traveler",
    requirementLabel: "4+ continents",
    isUnlocked: ({ continents }) => continents >= 4,
  },
  {
    id: "global-citizen",
    title: "Global Citizen",
    subtitle: "World atlas curator",
    requirementLabel: "12+ countries",
    isUnlocked: ({ countries }) => countries >= 12,
  },
];

export function getHighestUnlockedRank(counts: {
  countries: number;
  cities: number;
  continents: number;
}): TravelRankMilestone {
  const unlocked = TRAVEL_RANKS.filter((r) => r.isUnlocked(counts));
  if (unlocked.length === 0) {
    return {
      id: "ready-for-takeoff",
      title: "Passport Ready",
      subtitle: "Ready to explore",
      requirementLabel: "Pin your first country",
      isUnlocked: () => true,
    };
  }
  return unlocked[unlocked.length - 1];
}
