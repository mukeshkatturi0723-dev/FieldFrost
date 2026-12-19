/**
 * Low-latency Voice Service for FieldFrost.
 *
 * - Parallel chunk pre-fetching + in-memory blob cache => zero awkward gaps & instant replay.
 * - Uses same-origin `/api/tts` MP3 stream for authentic Telugu, Tamil, Hindi,
 *   Kannada, and Malayalam pronunciation on every browser/OS.
 * - Clean English SpeechSynthesis fallback only if offline.
 */

let activeAudio = null;
let audioCancelled = false;
const clientAudioCache = new Map();

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported() {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

export function getAvailableVoices() {
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices() || [];
}

export function findVoiceForLocale(locale = 'en-IN') {
  const voices = getAvailableVoices();
  const baseLang = locale.split('-')[0].toLowerCase();
  const exact = voices.find((v) => v.lang?.toLowerCase() === locale.toLowerCase());
  if (exact) return exact;
  return voices.find((v) => v.lang?.toLowerCase().startsWith(baseLang)) || null;
}

function splitTextForTts(text, maxLen = 175) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const rawParts = clean.split(/(?<=[.!?।])\s+/);
  const chunks = [];
  let current = '';

  for (const part of rawParts) {
    if ((current + ' ' + part).trim().length <= maxLen) {
      current = (current + ' ' + part).trim();
    } else {
      if (current) chunks.push(current);
      if (part.length <= maxLen) {
        current = part;
      } else {
        const words = part.split(' ');
        let sub = '';
        for (const w of words) {
          if ((sub + ' ' + w).trim().length <= maxLen) {
            sub = (sub + ' ' + w).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = w;
          }
        }
        current = sub;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function fetchChunkBlobUrl(chunk, langCode) {
  const key = `${langCode}:${chunk}`;
  if (clientAudioCache.has(key)) {
    return clientAudioCache.get(key);
  }
  const url = `/api/tts?tl=${encodeURIComponent(langCode)}&q=${encodeURIComponent(chunk)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('TTS HTTP error');
  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  clientAudioCache.set(key, blobUrl);
  return blobUrl;
}

/**
 * Warms TTS audio in the background so pressing Listen feels instantaneous.
 */
export function prefetchSpeech(text, locale = 'en-IN') {
  const langCode = locale.split('-')[0].toLowerCase();
  if (langCode === 'en' || !text) return;
  const chunks = splitTextForTts(text, 175);
  chunks.slice(0, 2).forEach((chunk) => {
    fetchChunkBlobUrl(chunk, langCode).catch(() => {});
  });
}

function playProxyTts(text, langCode, { rate = 1.05, onEnd, onError } = {}) {
  const chunks = splitTextForTts(text, 175);
  if (chunks.length === 0) {
    onEnd?.();
    return;
  }

  audioCancelled = false;

  // Start fetching ALL chunks in parallel immediately (eliminates dead pauses)
  const chunkPromises = chunks.map((chunk) => fetchChunkBlobUrl(chunk, langCode));
  let index = 0;

  const playNext = async () => {
    if (audioCancelled) return;
    if (index >= chunkPromises.length) {
      activeAudio = null;
      onEnd?.();
      return;
    }

    try {
      const blobUrl = await chunkPromises[index];
      if (audioCancelled) return;
      const audio = new Audio(blobUrl);
      audio.playbackRate = Math.min(1.35, Math.max(0.8, rate));
      activeAudio = audio;

      audio.onended = () => {
        index += 1;
        playNext();
      };
      audio.onerror = () => {
        activeAudio = null;
        if (!audioCancelled) onError?.('audio-play-error');
      };

      await audio.play();
    } catch {
      activeAudio = null;
      if (!audioCancelled) onError?.('proxy-tts-failed');
    }
  };

  playNext();
}

export function stopSpeech() {
  audioCancelled = true;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function pauseSpeech() {
  if (activeAudio) {
    activeAudio.pause();
    return;
  }
  if (isSpeechSynthesisSupported()) window.speechSynthesis.pause();
}

export function resumeSpeech() {
  if (activeAudio) {
    activeAudio.play().catch(() => {});
    return;
  }
  if (isSpeechSynthesisSupported()) window.speechSynthesis.resume();
}

function speakWithNative(text, locale, rate, onEnd, onError) {
  if (!isSpeechSynthesisSupported()) {
    onError?.('tts-unavailable');
    return false;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale;
  utterance.rate = rate;
  const matchedVoice = findVoiceForLocale(locale);
  if (matchedVoice) utterance.voice = matchedVoice;
  utterance.onend = () => onEnd?.();
  utterance.onerror = (e) => onError?.(e?.error || 'tts-error');
  window.speechSynthesis.speak(utterance);
  return true;
}

export function speakText(
  text,
  { locale = 'en-IN', fallbackText = '', rate = 1.05, onEnd, onError } = {}
) {
  stopSpeech();

  const langCode = locale.split('-')[0].toLowerCase();
  const isNonEnglish = langCode !== 'en';

  if (isNonEnglish) {
    playProxyTts(text, langCode, {
      rate,
      onEnd,
      onError: () => {
        const nativeVoice = findVoiceForLocale(locale);
        if (nativeVoice) {
          speakWithNative(text, locale, rate, onEnd, onError);
        } else if (fallbackText) {
          speakWithNative(fallbackText, 'en-IN', rate, onEnd, onError);
        } else {
          onError?.('tts-unavailable');
        }
      },
    });
    return { ok: true, hasVoice: true, usedProxyTts: true };
  }

  if (speakWithNative(text, locale, rate, onEnd, onError)) {
    return { ok: true, hasVoice: true, usedProxyTts: false };
  }

  onError?.('Speech playback is not supported in this browser.');
  return { ok: false, hasVoice: false, usedProxyTts: false };
}

export function startListening({ locale = 'en-IN', onResult, onError, onEnd }) {
  if (!isSpeechRecognitionSupported()) {
    onError?.('unsupported');
    return null;
  }

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new Recognition();
  recognition.lang = locale;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    onResult?.(transcript);
  };

  recognition.onerror = (event) => {
    onError?.(event.error || 'error');
  };

  recognition.onend = () => {
    onEnd?.();
  };

  try {
    recognition.start();
  } catch {
    onError?.('start-failed');
  }

  return recognition;
}

export function parseFarmerIntent(text = '') {
  const s = String(text || '').toLowerCase().trim();

  if (/(మా ఊరు|నా ఊరు|మా గ్రామం|నా గ్రామం|మండలం|జిల్లా|పిన్|my village|change village|i live in|मेरा गाँव|मेरा गांव)/.test(s)) {
    return { type: 'village', raw: text };
  }
  if (/(నీరు నిలిచి|నీరు నిలిచింది|waterlog|damage|నష్టం|పంట సమస్య|పురుగు|pest|dry|ఎండిపో|पानी भरा)/.test(s)) {
    return { type: 'report', category: /(నీరు|water|पानी)/.test(s) ? 'Waterlogging' : 'Crop damage', raw: text };
  }
  if (/(నా పొలాలు|పొలాలను చూపించు|my fields|show fields|मेरे खेत)/.test(s)) {
    return { type: 'fields', raw: text };
  }
  if (/(spray|పిచికారీ|మందు చల్ల)/.test(s)) {
    return { type: 'spray', raw: text };
  }
  if (/(రేపు.*వర్షం|వర్షం పడుతుందా|tomorrow.*rain|rain tomorrow|कल बारिश)/.test(s)) {
    return { type: 'rain_tomorrow', raw: text };
  }
  if (/(వరి|paddy|rice|धान)/.test(s)) return { type: 'crop_risk', cropId: 'paddy', raw: text };
  if (/(మొక్కజొన్న|maize|corn|मक्का)/.test(s)) return { type: 'crop_risk', cropId: 'maize', raw: text };
  if (/(గోధుమ|wheat|गेहूँ)/.test(s)) return { type: 'crop_risk', cropId: 'wheat', raw: text };
  if (/(మిరప|chilli|chili|मिर्च)/.test(s)) return { type: 'crop_risk', cropId: 'chilli', raw: text };
  if (/(రోగం|మందు|disease|remedy|medicine|blast|rust|curl)/.test(s)) {
    return { type: 'disease', raw: text };
  }
  if (/(పంట|ప్రమాదం|పరిస్థితి|crop risk|risk|फसल)/.test(s)) {
    return { type: 'crop_risk', cropId: null, raw: text };
  }
  if (/(సూచన|సలహా|advice|advisory|వినిపించు|सलाह)/.test(s)) {
    return { type: 'advice', raw: text };
  }
  if (/(వాతావరణం|చలి|ఉష్ణోగ్రత|weather|temperature|cold|forecast|मौसम|ठंड)/.test(s)) {
    return { type: 'weather_today', raw: text };
  }

  return { type: 'unknown', raw: text };
}
