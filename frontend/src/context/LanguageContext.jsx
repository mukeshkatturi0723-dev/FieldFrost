import { createContext, useContext, useEffect, useState } from 'react';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../data/translations.js';

const LanguageContext = createContext(null);
const LANG_KEY = 'fieldfrost_lang';
const UNIT_KEY = 'fieldfrost_temp_unit';
const UI_MODE_KEY = 'fieldfrost_ui_mode';
const SPEECH_RATE_KEY = 'fieldfrost_speech_rate';
const AUTO_SPEAK_KEY = 'fieldfrost_auto_speak';
const LOW_DATA_KEY = 'fieldfrost_low_data';

export function convertTemp(tempC, unit) {
  if (typeof tempC !== 'number' || Number.isNaN(tempC)) return tempC;
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && TRANSLATIONS[saved]) return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const [tempUnit, setTempUnit] = useState(() => {
    try {
      const saved = localStorage.getItem(UNIT_KEY);
      if (saved === 'C' || saved === 'F') return saved;
    } catch {
      // ignore
    }
    return 'C';
  });

  // Default to Simple Farmer Mode for accessibility
  const [uiMode, setUiMode] = useState(() => {
    try {
      const saved = localStorage.getItem(UI_MODE_KEY);
      if (saved === 'simple' || saved === 'advanced') return saved;
    } catch {
      // ignore
    }
    return 'simple';
  });

  const [speechRate, setSpeechRate] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(SPEECH_RATE_KEY));
      if (saved >= 0.6 && saved <= 1.5) return saved;
    } catch {
      // ignore
    }
    return 0.95;
  });

  const [autoSpeak, setAutoSpeak] = useState(() => {
    try {
      return localStorage.getItem(AUTO_SPEAK_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [lowDataMode, setLowDataMode] = useState(() => {
    try {
      return localStorage.getItem(LOW_DATA_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, language);
      document.documentElement.lang = language;
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(UNIT_KEY, tempUnit);
    } catch {
      // ignore
    }
  }, [tempUnit]);

  useEffect(() => {
    try {
      localStorage.setItem(UI_MODE_KEY, uiMode);
    } catch {
      // ignore
    }
  }, [uiMode]);

  useEffect(() => {
    try {
      localStorage.setItem(SPEECH_RATE_KEY, String(speechRate));
    } catch {
      // ignore
    }
  }, [speechRate]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_SPEAK_KEY, String(autoSpeak));
    } catch {
      // ignore
    }
  }, [autoSpeak]);

  useEffect(() => {
    try {
      localStorage.setItem(LOW_DATA_KEY, String(lowDataMode));
    } catch {
      // ignore
    }
  }, [lowDataMode]);

  const t = (key) => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
    const parts = key.split('.');
    let value = dict;
    for (const part of parts) {
      value = value?.[part];
    }
    if (value !== undefined) return value;

    let fallback = TRANSLATIONS.en;
    for (const part of parts) {
      fallback = fallback?.[part];
    }
    return fallback ?? '';
  };

  const formatTemp = (tempC, withUnit = true) => {
    const val = convertTemp(tempC, tempUnit);
    return withUnit ? `${val}°${tempUnit}` : `${val}°`;
  };

  const currentLangMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[1];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        languages: SUPPORTED_LANGUAGES,
        locale: currentLangMeta.locale,
        tempUnit,
        setTempUnit,
        uiMode,
        setUiMode,
        isSimpleMode: uiMode === 'simple',
        speechRate,
        setSpeechRate,
        autoSpeak,
        setAutoSpeak,
        lowDataMode,
        setLowDataMode,
        t,
        formatTemp,
        convertTemp: (c) => convertTemp(c, tempUnit),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
