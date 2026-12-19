import axios from 'axios';

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const SAVED_LOCS_KEY = 'fieldfrost_saved_locations';
const RECENT_LOCS_KEY = 'fieldfrost_recent_locations';
const ACTIVE_LOC_KEY = 'fieldfrost_active_location';

export const DEFAULT_LOCATIONS = [
  {
    id: 'visakhapatnam-in',
    name: 'Visakhapatnam',
    admin1: 'Andhra Pradesh',
    admin2: 'Visakhapatnam',
    country: 'India',
    latitude: 17.6868,
    longitude: 83.2185,
    resolution: 'city',
    fullLabel: 'Visakhapatnam, Andhra Pradesh',
  },
  {
    id: 'vijayawada-in',
    name: 'Vijayawada',
    admin1: 'Andhra Pradesh',
    admin2: 'NTR',
    country: 'India',
    latitude: 16.5062,
    longitude: 80.648,
    resolution: 'city',
    fullLabel: 'Vijayawada, Andhra Pradesh',
  },
  {
    id: 'anantapur-in',
    name: 'Anantapur',
    admin1: 'Andhra Pradesh',
    admin2: 'Anantapur',
    country: 'India',
    latitude: 14.6819,
    longitude: 77.6006,
    resolution: 'city',
    fullLabel: 'Anantapur, Andhra Pradesh',
  },
];

/**
 * Extracts a clean place/village query from spoken farmer sentences in
 * Telugu, English, or Hindi.
 */
export function extractLocationQuery(rawSpeech = '') {
  let cleaned = String(rawSpeech || '').trim();
  // Remove common trailing punctuation
  cleaned = cleaned.replace(/[.,!?।]+$/g, '').trim();

  // Telugu prefixes
  cleaned = cleaned
    .replace(/^(మా|నా)\s*(ఊరు|గ్రామం|జిల్లా|మండలం|పట్టణం)\s*/gi, '')
    .replace(/\s*(లో|లోన|లోని)?\s*(ఈరోజు|రేపు)?\s*(వాతావరణం|వర్షం).*$/gi, '')
    .replace(/\s*(మండలం|జిల్లా|గ్రామం|ఊరు|పిన్\s*కోడ్|పిన్)$/gi, '');

  // English prefixes
  cleaned = cleaned
    .replace(
      /^(my\s+village\s+is|my\s+town\s+is|i\s+live\s+in|i\s+am\s+from|set\s+location\s+to|change\s+village\s+to|location\s+is|weather\s+in|show\s+weather\s+for)\s+/i,
      ''
    )
    .replace(/\s+(village|mandal|district|state|pin\s*code|weather)$/i, '');

  // Hindi prefixes
  cleaned = cleaned
    .replace(/^(मेरा\s+गाँव|मेरा\s+गांव|मेरा\s+जिला|मौसम)\s*/gi, '')
    .replace(/\s*(में|का|की)?\s*(मौसम|बारिश).*$/gi, '');

  return cleaned.trim() || rawSpeech.trim();
}

export async function searchLocations(query, count = 8) {
  const cleaned = extractLocationQuery(query);
  if (!cleaned || cleaned.length < 2) return [];

  const response = await axios.get(GEOCODE_URL, {
    params: {
      name: cleaned,
      count,
      language: 'en',
      format: 'json',
    },
    timeout: 8000,
  });

  const results = response.data?.results || [];
  // Prioritize India matches first
  const sorted = [...results].sort((a, b) => {
    const aIn = a.country_code === 'IN' ? 0 : 1;
    const bIn = b.country_code === 'IN' ? 0 : 1;
    return aIn - bIn;
  });

  return sorted.map((r) => {
    const parts = [r.name, r.admin2, r.admin1, r.country].filter(Boolean);
    const resolution =
      r.feature_code === 'PPL' || r.feature_code === 'PPLX'
        ? 'village/town'
        : 'region';
    return {
      id: `${r.id || `${r.latitude}-${r.longitude}`}`,
      name: r.name,
      admin1: r.admin1 || '',
      admin2: r.admin2 || '',
      country: r.country || '',
      countryCode: r.country_code || '',
      latitude: r.latitude,
      longitude: r.longitude,
      population: r.population || null,
      resolution,
      fullLabel: parts.slice(0, 3).join(', '),
    };
  });
}

export async function reverseLookupFromCoords(latitude, longitude) {
  return {
    id: `gps-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: 'Device Location',
    admin1: `${latitude.toFixed(3)}° N`,
    admin2: `${longitude.toFixed(3)}° E`,
    country: '',
    latitude,
    longitude,
    resolution: 'gps',
    fullLabel: `GPS (${latitude.toFixed(3)}°, ${longitude.toFixed(3)}°)`,
  };
}

export function loadActiveLocation() {
  try {
    const raw = localStorage.getItem(ACTIVE_LOC_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.latitude && parsed?.longitude) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_LOCATIONS[0];
}

export function saveActiveLocation(location) {
  try {
    localStorage.setItem(ACTIVE_LOC_KEY, JSON.stringify(location));
    const recent = loadRecentLocations().filter((l) => l.id !== location.id);
    localStorage.setItem(
      RECENT_LOCS_KEY,
      JSON.stringify([location, ...recent].slice(0, 6))
    );
  } catch {
    // ignore
  }
  return location;
}

export function loadSavedLocations() {
  try {
    const raw = localStorage.getItem(SAVED_LOCS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_LOCATIONS;
}

export function addSavedLocation(location) {
  const current = loadSavedLocations();
  const exists = current.some((l) => l.id === location.id);
  const next = exists ? current : [location, ...current].slice(0, 10);
  try {
    localStorage.setItem(SAVED_LOCS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function removeSavedLocation(id) {
  const next = loadSavedLocations().filter((l) => l.id !== id);
  try {
    localStorage.setItem(SAVED_LOCS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadRecentLocations() {
  try {
    const raw = localStorage.getItem(RECENT_LOCS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
