import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  MapPin,
  Mic,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import {
  addSavedLocation,
  loadSavedLocations,
  reverseLookupFromCoords,
  searchLocations,
} from '../services/locationService.js';
import { startListening } from '../services/voiceService.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { INDIA_STATES } from '../data/indianCrops.js';

export default function LocationSearchModal({
  open,
  onClose,
  activeLocation,
  initialQuery = '',
  onConfirmLocation,
}) {
  const { t, locale } = useLanguage();
  const { showToast } = useToast();

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [savedLocs, setSavedLocs] = useState(() => loadSavedLocations());

  const [country, setCountry] = useState('India');
  const [selectedState, setSelectedState] = useState('Andhra Pradesh');
  const [selectedTown, setSelectedTown] = useState('Visakhapatnam');

  const debounceRef = useRef(null);

  useEffect(() => {
    if (open) {
      setSavedLocs(loadSavedLocations());
      if (initialQuery) {
        setQuery(initialQuery);
        runSearch(initialQuery, 3);
      }
    }
  }, [open, initialQuery]);

  // Fast 1-letter live autocomplete (local instant match for 1 char, Open-Meteo for 2+)
  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.length < 1) {
      setResults([]);
      return;
    }

    const ql = q.toLowerCase();
    const localMatches = savedLocs
      .filter((loc) =>
        `${loc.name} ${loc.admin1 || ''} ${loc.admin2 || ''}`
          .toLowerCase()
          .includes(ql)
      )
      .slice(0, 3);

    if (q.length === 1) {
      setResults(localMatches);
      return;
    }

    if (localMatches.length > 0) setResults(localMatches);
    debounceRef.current = setTimeout(() => {
      runSearch(q, 3);
    }, 180);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, open]);

  if (!open) return null;

  const runSearch = async (textToSearch, limit = 3) => {
    const q = (textToSearch ?? query).trim();
    if (q.length < 1) return;
    setSearching(true);
    setError('');
    try {
      const found = await searchLocations(q, limit);
      setResults(found.slice(0, 3));
      if (found.length === 0 && q.length >= 2) {
        setError(`No matches for "${q}". Try the manual Country / State / Village selector below.`);
      }
    } catch {
      setError('Could not search locations right now.');
    } finally {
      setSearching(false);
    }
  };

  const handleManualApply = async () => {
    setSearching(true);
    setError('');
    try {
      const found = await searchLocations(selectedTown, 3);
      if (found.length > 0) {
        handleSelect(found[0]);
      } else {
        setError(`Could not find coordinates for ${selectedTown}.`);
      }
    } catch {
      setError('Unable to fetch coordinates right now.');
    } finally {
      setSearching(false);
    }
  };

  const handleVoiceSearch = () => {
    setError('');
    setListening(true);
    startListening({
      locale,
      onResult: (transcript) => {
        setListening(false);
        setQuery(transcript);
      },
      onError: () => {
        setListening(false);
        setError('Could not hear clearly. Please type your village name.');
      },
      onEnd: () => setListening(false),
    });
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setError('GPS is not supported in this browser.');
      return;
    }
    setSearching(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc = await reverseLookupFromCoords(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setSearching(false);
        handleSelect(loc);
      },
      () => {
        setSearching(false);
        setError('Location permission denied.');
      },
      { timeout: 8000 }
    );
  };

  const handleSelect = (loc) => {
    setSavedLocs(addSavedLocation(loc));
    onConfirmLocation(loc);
    showToast(`Location set to ${loc.fullLabel}.`, 'success');
    onClose();
  };

  const stateList = Object.keys(INDIA_STATES);
  const townList = INDIA_STATES[selectedState] || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="card-surface flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-subtle px-5 py-4">
          <h2 className="text-base font-semibold text-ink">
            {t('villageSearchTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Fast 1-letter live autocomplete + Voice */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type 1+ letter for village suggestions…"
                className="input-field pl-9 pr-8"
                autoFocus
              />
              {searching && (
                <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#2f855a]" />
              )}
            </div>
            <button
              type="button"
              onClick={handleVoiceSearch}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white cursor-pointer ${
                listening ? 'bg-red-600 animate-pulse' : 'bg-[#2f855a] hover:bg-[#163a2b]'
              }`}
              aria-label="Speak village name"
            >
              <Mic className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Instant Top-3 Suggestions */}
          {results.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Top Suggestions
              </p>
              {results.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => handleSelect(loc)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-subtle bg-[var(--ff-surface)] px-3.5 py-2.5 text-left hover:border-[#2f855a] hover:bg-[#f2f9f5] dark:hover:bg-[#1a2f24] cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{loc.name}</p>
                    <p className="text-[11px] text-ink-muted">
                      {[loc.admin2, loc.admin1, loc.country].filter(Boolean).join(', ')} ·{' '}
                      {loc.latitude.toFixed(2)}°N, {loc.longitude.toFixed(2)}°E
                    </p>
                  </div>
                  <Check className="h-4 w-4 shrink-0 text-[#2f855a]" />
                </button>
              ))}
            </div>
          )}

          {/* GPS Current Location */}
          <button
            type="button"
            onClick={handleUseGps}
            className="btn-secondary w-full justify-center text-xs"
          >
            <Navigation className="h-4 w-4 text-[#2f855a]" />
            Use Current GPS Location
          </button>

          {/* Manual Cascading Selector: Country -> State -> Village/City */}
          <div className="surface-muted space-y-3 rounded-xl p-4">
            <p className="text-xs font-semibold text-ink">Manual Selection</p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                  Country
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="input-field py-2 text-xs"
                >
                  <option value="India">India</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                  State
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => {
                    const st = e.target.value;
                    setSelectedState(st);
                    setSelectedTown((INDIA_STATES[st] || [])[0] || '');
                  }}
                  className="input-field py-2 text-xs"
                >
                  {stateList.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                  Village / City
                </label>
                <select
                  value={selectedTown}
                  onChange={(e) => setSelectedTown(e.target.value)}
                  className="input-field py-2 text-xs"
                >
                  {townList.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="button"
              disabled={searching}
              onClick={handleManualApply}
              className="btn-primary w-full py-2 text-xs"
            >
              Get Weather &amp; Coordinates for {selectedTown}
            </button>
          </div>

          {error && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {savedLocs.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelect(loc)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                  loc.id === activeLocation?.id
                    ? 'border-[#163a2b] bg-[#163a2b] text-white'
                    : 'border-subtle bg-[var(--ff-surface)] text-ink-secondary'
                }`}
              >
                <MapPin className="h-3 w-3" />
                {loc.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
