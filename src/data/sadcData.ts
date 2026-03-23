// ============================================================
// SADC Countries & Cities — POL-POD Destination Data
// ============================================================

export interface SADCCity {
  name: string;
  lat: number;
  lng: number;
}

export interface SADCCountry {
  name: string;
  code: string;
  lat: number;
  lng: number;
  cities: SADCCity[];
}

export const ORIGIN_CITY: SADCCity = { name: "Ndola", lat: -12.9587, lng: 28.6366 };
export const ORIGIN_COUNTRY = "Zambia";

export const SADC_COUNTRIES: SADCCountry[] = [
  {
    name: "Angola", code: "AO", lat: -8.839, lng: 13.289,
    cities: [
      { name: "Luanda", lat: -8.839, lng: 13.289 },
      { name: "Lobito", lat: -12.348, lng: 13.536 },
      { name: "Benguela", lat: -12.578, lng: 13.405 },
      { name: "Huambo", lat: -12.776, lng: 15.739 },
      { name: "Cabinda", lat: -5.556, lng: 12.189 },
      { name: "Namibe", lat: -15.196, lng: 12.152 },
    ],
  },
  {
    name: "Botswana", code: "BW", lat: -24.628, lng: 25.923,
    cities: [
      { name: "Gaborone", lat: -24.628, lng: 25.923 },
      { name: "Francistown", lat: -21.170, lng: 27.513 },
      { name: "Maun", lat: -19.995, lng: 23.418 },
      { name: "Kasane", lat: -17.795, lng: 25.153 },
      { name: "Nata", lat: -20.217, lng: 26.233 },
      { name: "Selebi-Phikwe", lat: -21.978, lng: 27.842 },
    ],
  },
  {
    name: "Comoros", code: "KM", lat: -11.717, lng: 43.247,
    cities: [
      { name: "Moroni", lat: -11.717, lng: 43.247 },
      { name: "Mutsamudu", lat: -12.163, lng: 44.394 },
    ],
  },
  {
    name: "DRC", code: "CD", lat: -11.665, lng: 27.480,
    cities: [
      { name: "Lubumbashi", lat: -11.665, lng: 27.480 },
      { name: "Kinshasa", lat: -4.441, lng: 15.266 },
      { name: "Kolwezi", lat: -10.716, lng: 25.473 },
      { name: "Likasi", lat: -10.982, lng: 26.732 },
      { name: "Kipushi", lat: -11.764, lng: 27.248 },
      { name: "Kalemie", lat: -5.947, lng: 29.195 },
      { name: "Mbuji-Mayi", lat: -6.136, lng: 23.589 },
      { name: "Kananga", lat: -5.896, lng: 22.417 },
      { name: "Fungurume", lat: -10.617, lng: 26.300 },
    ],
  },
  {
    name: "Eswatini", code: "SZ", lat: -26.305, lng: 31.136,
    cities: [
      { name: "Mbabane", lat: -26.305, lng: 31.136 },
      { name: "Manzini", lat: -26.499, lng: 31.380 },
      { name: "Big Bend", lat: -26.825, lng: 31.933 },
    ],
  },
  {
    name: "Lesotho", code: "LS", lat: -29.310, lng: 27.478,
    cities: [
      { name: "Maseru", lat: -29.310, lng: 27.478 },
      { name: "Teyateyaneng", lat: -29.147, lng: 27.747 },
      { name: "Mafeteng", lat: -29.824, lng: 27.236 },
    ],
  },
  {
    name: "Madagascar", code: "MG", lat: -18.880, lng: 47.508,
    cities: [
      { name: "Antananarivo", lat: -18.880, lng: 47.508 },
      { name: "Toamasina", lat: -18.155, lng: 49.379 },
      { name: "Mahajanga", lat: -15.720, lng: 46.317 },
      { name: "Antsirabe", lat: -19.866, lng: 47.033 },
    ],
  },
  {
    name: "Malawi", code: "MW", lat: -13.963, lng: 33.774,
    cities: [
      { name: "Lilongwe", lat: -13.963, lng: 33.774 },
      { name: "Blantyre", lat: -15.786, lng: 35.006 },
      { name: "Mzuzu", lat: -11.465, lng: 34.022 },
      { name: "Zomba", lat: -15.387, lng: 35.319 },
      { name: "Mangochi", lat: -14.478, lng: 35.264 },
    ],
  },
  {
    name: "Mauritius", code: "MU", lat: -20.164, lng: 57.504,
    cities: [
      { name: "Port Louis", lat: -20.164, lng: 57.504 },
      { name: "Beau Bassin-Rose Hill", lat: -20.229, lng: 57.468 },
    ],
  },
  {
    name: "Mozambique", code: "MZ", lat: -25.966, lng: 32.573,
    cities: [
      { name: "Maputo", lat: -25.966, lng: 32.573 },
      { name: "Beira", lat: -19.844, lng: 34.871 },
      { name: "Nampula", lat: -15.117, lng: 39.267 },
      { name: "Nacala", lat: -14.543, lng: 40.673 },
      { name: "Tete", lat: -16.156, lng: 33.587 },
      { name: "Chimoio", lat: -19.116, lng: 33.483 },
    ],
  },
  {
    name: "Namibia", code: "NA", lat: -22.560, lng: 17.084,
    cities: [
      { name: "Windhoek", lat: -22.560, lng: 17.084 },
      { name: "Walvis Bay", lat: -22.958, lng: 14.505 },
      { name: "Swakopmund", lat: -22.678, lng: 14.527 },
      { name: "Oshakati", lat: -17.788, lng: 15.698 },
      { name: "Rundu", lat: -17.930, lng: 19.768 },
      { name: "Katima Mulilo", lat: -17.504, lng: 24.272 },
    ],
  },
  {
    name: "Seychelles", code: "SC", lat: -4.619, lng: 55.451,
    cities: [
      { name: "Victoria", lat: -4.619, lng: 55.451 },
    ],
  },
  {
    name: "South Africa", code: "ZA", lat: -26.204, lng: 28.046,
    cities: [
      { name: "Johannesburg", lat: -26.204, lng: 28.046 },
      { name: "Cape Town", lat: -33.925, lng: 18.424 },
      { name: "Durban", lat: -29.858, lng: 31.022 },
      { name: "Pretoria", lat: -25.747, lng: 28.229 },
      { name: "Port Elizabeth", lat: -33.918, lng: 25.570 },
      { name: "East London", lat: -33.015, lng: 27.912 },
      { name: "Bloemfontein", lat: -29.087, lng: 26.154 },
      { name: "Polokwane", lat: -23.905, lng: 29.449 },
      { name: "Nelspruit", lat: -25.475, lng: 30.970 },
      { name: "Richards Bay", lat: -28.783, lng: 32.038 },
    ],
  },
  {
    name: "Tanzania", code: "TZ", lat: -6.792, lng: 39.208,
    cities: [
      { name: "Dar es Salaam", lat: -6.792, lng: 39.208 },
      { name: "Dodoma", lat: -6.163, lng: 35.752 },
      { name: "Arusha", lat: -3.387, lng: 36.683 },
      { name: "Mwanza", lat: -2.517, lng: 32.900 },
      { name: "Mbeya", lat: -8.900, lng: 33.450 },
      { name: "Tanga", lat: -5.069, lng: 39.098 },
      { name: "Zanzibar City", lat: -6.165, lng: 39.199 },
    ],
  },
  {
    name: "Zambia", code: "ZM", lat: -15.387, lng: 28.323,
    cities: [
      { name: "Lusaka", lat: -15.387, lng: 28.323 },
      { name: "Kitwe", lat: -12.802, lng: 28.213 },
      { name: "Ndola", lat: -12.959, lng: 28.637 },
      { name: "Livingstone", lat: -17.842, lng: 25.854 },
      { name: "Kabwe", lat: -14.431, lng: 28.451 },
      { name: "Chipata", lat: -13.633, lng: 32.650 },
      { name: "Solwezi", lat: -12.169, lng: 25.861 },
      { name: "Kasama", lat: -10.213, lng: 31.180 },
      { name: "Kapiri Mposhi", lat: -14.971, lng: 28.683 },
      { name: "Nakonde", lat: -9.339, lng: 32.745 },
      { name: "Chirundu", lat: -15.741, lng: 28.849 },
      { name: "Kasumbalesa", lat: -12.600, lng: 28.517 },
      { name: "Mpika", lat: -11.831, lng: 31.456 },
      { name: "Mufulira", lat: -12.533, lng: 28.233 },
    ],
  },
  {
    name: "Zimbabwe", code: "ZW", lat: -17.829, lng: 31.054,
    cities: [
      { name: "Harare", lat: -17.829, lng: 31.054 },
      { name: "Bulawayo", lat: -20.149, lng: 28.580 },
      { name: "Mutare", lat: -18.971, lng: 32.673 },
      { name: "Gweru", lat: -19.450, lng: 29.817 },
      { name: "Masvingo", lat: -20.067, lng: 30.833 },
      { name: "Victoria Falls", lat: -17.933, lng: 25.850 },
      { name: "Beitbridge", lat: -22.217, lng: 30.000 },
    ],
  },
];

// Get recent trips from localStorage
const RECENT_KEY = "nexuz-recent-routes";
const MAX_RECENT = 5;

export interface RecentRoute {
  country: string;
  cities: string[];
  timestamp: number;
}

export function getRecentRoutes(): RecentRoute[] {
  try {
    const stored = localStorage.getItem(RECENT_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch { return []; }
}

export function addRecentRoute(country: string, cities: string[]) {
  const recent = getRecentRoutes();
  const entry: RecentRoute = { country, cities, timestamp: Date.now() };
  // Remove duplicate
  const filtered = recent.filter(r => !(r.country === country && JSON.stringify(r.cities) === JSON.stringify(cities)));
  const updated = [entry, ...filtered].slice(0, MAX_RECENT);
  localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
}
