import { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  Mic,
  Pause,
  Play,
  Send,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  parseFarmerIntent,
  pauseSpeech,
  resumeSpeech,
  speakText,
  startListening,
  stopSpeech,
} from '../services/voiceService.js';
import { extractLocationQuery } from '../services/locationService.js';
import { computeSprayWindow } from './SprayWindowCard.jsx';
import { CROP_DISEASES } from '../data/cropDiseases.js';

export default function VoiceAssistant({
  open,
  onOpen,
  onClose,
  weatherData,
  crops,
  selectedCropId,
  onSelectCrop,
  onNavigate,
  onOpenVillageSearch,
  onDraftFieldReport,
}) {
  const { t, language, locale, speechRate, convertTemp, tempUnit } = useLanguage();
  const { showToast } = useToast();

  const [listening, setListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [messages, setMessages] = useState([]);
  const [speakingId, setSpeakingId] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const recognitionRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, processing]);

  useEffect(() => {
    return () => {
      stopSpeech();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const readAloud = (msgId, text, fallbackText = '') => {
    if (!isSpeechSynthesisSupported()) {
      showToast(t('voiceNoVoiceInstalled'), 'warning');
      return;
    }
    stopSpeech();
    setIsPaused(false);
    setSpeakingId(msgId);
    const res = speakText(text, {
      locale,
      fallbackText: fallbackText || text,
      rate: speechRate,
      onEnd: () => {
        setSpeakingId(null);
        setIsPaused(false);
      },
      onError: () => {
        setSpeakingId(null);
        setIsPaused(false);
      },
    });
    if (!res.ok) {
      setSpeakingId(null);
      showToast(t('voiceNoVoiceInstalled'), 'warning');
    }
  };

  const buildResponse = (intent) => {
    const weather = weatherData?.weather;
    const forecast = weatherData?.forecast || [];
    const locName = weather?.location || 'your area';
    const isTe = language === 'te';

    if (intent.type === 'village') {
      const extracted = extractLocationQuery(intent.raw);
      onOpenVillageSearch(extracted);
      return isTe
        ? `"${extracted}" కోసం ఊర్లను వెతుకుతున్నాను. దయచేసి సరైన గ్రామాన్ని నిర్ధారించండి.`
        : `Searching locations for "${extracted}". Please confirm the right village.`;
    }

    if (intent.type === 'report') {
      onDraftFieldReport({
        category: intent.category || 'Waterlogging',
        description: intent.raw,
        location: locName,
      });
      return isTe
        ? `మీ పరిశీలనను ("${intent.raw}") నివేదికలో సిద్ధం చేశాను. దయచేసి పొలం ఎంచుకుని నిర్ధారించండి.`
        : `I drafted a field observation report for "${intent.raw}". Please confirm your field and submit.`;
    }

    if (intent.type === 'fields') {
      onNavigate('fields');
      return isTe
        ? 'మీ పొలాల పేజీని చూపిస్తున్నాను.'
        : 'Opening your saved fields.';
    }

    if (intent.type === 'spray') {
      const sp = computeSprayWindow(weather);
      if (!sp) {
        return isTe ? 'ప్రస్తుతం వాతావరణ డేటా లేదు.' : 'Weather data is unavailable right now.';
      }
      return {
        text: isTe ? `${sp.titleTe}. ${sp.reasonTe}` : `${sp.titleEn}. ${sp.reasonEn}`,
        fallbackText: `${sp.titleEn}. ${sp.reasonEn}`,
      };
    }

    if (intent.type === 'disease') {
      const d = CROP_DISEASES[selectedCropId] || CROP_DISEASES.paddy;
      onNavigate('crops');
      return {
        text: isTe
          ? `${d.nameTe}. ఇంటి నివారణ: ${d.homeRemedyTe} మందుల సూచన: ${d.medicineTe}`
          : d.speechEn,
        fallbackText: d.speechEn,
      };
    }

    if (intent.type === 'rain_tomorrow') {
      const tmrw = forecast[1] || forecast[0];
      if (!tmrw) {
        return isTe
          ? 'ప్రస్తుతం వర్షపు అంచనా అందుబాటులో లేదు.'
          : 'Tomorrow rain forecast is currently unavailable.';
      }
      return isTe
        ? `రేపు ${locName}లో వర్షపు అవకాశం ${tmrw.rainChance}% ఉంది. ఉష్ణోగ్రత ${convertTemp(tmrw.minTemp)}°${tempUnit} నుండి ${convertTemp(tmrw.maxTemp)}°${tempUnit} వరకు ఉండవచ్చు.`
        : `Tomorrow in ${locName}, rain probability is ${tmrw.rainChance}%. Temperatures range from ${convertTemp(tmrw.minTemp)}°${tempUnit} to ${convertTemp(tmrw.maxTemp)}°${tempUnit}.`;
    }

    if (intent.type === 'crop_risk') {
      const targetId = intent.cropId || selectedCropId;
      if (intent.cropId) onSelectCrop(intent.cropId);
      const crop = crops.find((c) => c.id === targetId) || crops[0];
      const cropName = t(`cropNames.${crop.id}`) || crop.name;
      if (crop.risk.unavailable) {
        return isTe
          ? `${cropName} పంట స్థితి చెప్పడానికి వాతావరణ డేటా అందుబాటులో లేదు.`
          : `Weather data is unavailable right now to check ${cropName}.`;
      }
      return isTe
        ? `${cropName} పంటకు ప్రయోగాత్మక సూచిక ${crop.risk.score}/100 (${crop.risk.level === 'High' ? 'ఎక్కువ జాగ్రత్త' : crop.risk.level === 'Moderate' ? 'మధ్యస్థ జాగ్రత్త' : 'తక్కువ ప్రమాదం'}). ${crop.risk.summaryTe}`
        : `${cropName} experimental risk indicator is ${crop.risk.score}/100 (${crop.risk.level} Risk). ${crop.risk.summary} Note: This is not a validated scientific prediction.`;
    }

    if (intent.type === 'advice') {
      const crop = crops.find((c) => c.id === selectedCropId) || crops[0];
      const firstAdv = crop?.advisories?.[0];
      if (!firstAdv) {
        return isTe ? 'ప్రస్తుతం సూచనలు అందుబాటులో లేవు.' : 'No advice notes available right now.';
      }
      return isTe
        ? `${firstAdv.titleTe}. ${firstAdv.descriptionTe} (సాధారణ జాగ్రత్తలు మాత్రమే.)`
        : `${firstAdv.title}. ${firstAdv.description} (General guidance only.)`;
    }

    if (intent.type === 'weather_today') {
      if (!weather) {
        return {
          text: isTe
            ? 'ప్రస్తుతం వాతావరణ వివరాలు అందుబాటులో లేవు. దయచేసి ఇంటర్నెట్ తనిఖీ చేయండి.'
            : 'Weather data is unavailable right now. Please check your connection.',
          fallbackText: 'Weather data is unavailable right now. Please check your connection.',
        };
      }
      const enText = `In ${locName}, current weather is ${convertTemp(weather.temperatureC)} degrees ${tempUnit === 'F' ? 'Fahrenheit' : 'Celsius'}. Humidity is ${weather.humidityPercent} percent. Wind speed is ${weather.windSpeedKmh} kilometers per hour. Rain chance today is ${weather.rainProbabilityPercent} percent.`;
      return {
        text: isTe
          ? `${locName}లో ప్రస్తుతం ఉష్ణోగ్రత ${convertTemp(weather.temperatureC)}°${tempUnit}, తేమ ${weather.humidityPercent}%, గాలి వేగం ${weather.windSpeedKmh} కి.మీ./గం., వర్షపు అవకాశం ${weather.rainProbabilityPercent}% ఉంది.`
          : enText,
        fallbackText: enText,
      };
    }

    // Fallback: offer helpful guidance
    const fallbackEn =
      'I can help with today’s weather, tomorrow’s rain, crop risk, your fields, or changing your village.';
    return {
      text: isTe
        ? 'నేను వాతావరణం, వర్షం, పంట ప్రమాదం, నా పొలాలు లేదా మీ ఊరి పేరు గురించి సహాయం చేయగలను.'
        : fallbackEn,
      fallbackText: fallbackEn,
    };
  };

  const handleAsk = (text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    setDraftText('');
    const userMsgId = `u-${Date.now()}`;
    setMessages((prev) => [...prev, { id: userMsgId, role: 'user', text: clean }]);
    setProcessing(true);

    setTimeout(() => {
      const intent = parseFarmerIntent(clean);
      const result = buildResponse(intent);
      const reply = typeof result === 'string' ? result : result.text;
      const fallbackText = typeof result === 'string' ? result : result.fallbackText;
      const botMsgId = `b-${Date.now() + 1}`;
      setMessages((prev) => [
        ...prev,
        { id: botMsgId, role: 'assistant', text: reply, fallbackText },
      ]);
      setProcessing(false);
      readAloud(botMsgId, reply, fallbackText);
    }, 280);
  };

  const handleMicPress = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      showToast(t('voiceNoSpeechSupport'), 'warning', 4500);
      return;
    }

    stopSpeech();
    setListening(true);
    recognitionRef.current = startListening({
      locale,
      onResult: (transcript) => {
        setListening(false);
        setDraftText(transcript);
      },
      onError: (err) => {
        setListening(false);
        if (err === 'not-allowed') {
          showToast(t('voiceMicDenied'), 'warning', 4500);
        } else if (err === 'unsupported') {
          showToast(t('voiceNoSpeechSupport'), 'warning', 4500);
        } else {
          showToast('Could not hear speech clearly. Please try again.', 'info');
        }
      },
      onEnd: () => setListening(false),
    });
  };

  const handleEndChat = () => {
    stopSpeech();
    setSpeakingId(null);
    setMessages([]);
    setDraftText('');
  };

  const quickButtons = [
    {
      label: t('quickQuestions.todayWeather'),
      prompt: language === 'te' ? 'ఈరోజు వాతావరణం ఎలా ఉంది?' : "Today's weather",
    },
    {
      label: t('quickQuestions.tomorrowRain'),
      prompt: language === 'te' ? 'రేపు వర్షం పడుతుందా?' : 'Will it rain tomorrow?',
    },
    {
      label: t('quickQuestions.myCropRisk'),
      prompt: language === 'te' ? 'నా వరి పంటకు ఏమైనా ప్రమాదం ఉందా?' : 'Check my crop risk',
    },
    {
      label: t('quickQuestions.myFields'),
      prompt: language === 'te' ? 'నా పొలాలను చూపించు' : 'Show my fields',
    },
    {
      label: t('quickQuestions.advice'),
      prompt: language === 'te' ? 'వాతావరణ సూచనలు వినిపించు' : 'Read field advice',
    },
    {
      label: t('quickQuestions.waterlogging'),
      prompt: language === 'te' ? 'మా పొలంలో నీరు నిలిచింది' : 'Waterlogging in my field',
    },
  ];

  return (
    <>
      {/* Always-accessible Floating Microphone Button */}
      {!open && (
        <button
          type="button"
          onClick={onOpen}
          className="fixed bottom-20 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#163a2b] text-white shadow-xl ring-4 ring-[#2f855a]/25 transition-transform hover:scale-105 hover:bg-[#1f4e3a] dark:bg-[#2f855a] dark:ring-[#3da368]/30 cursor-pointer"
          aria-label={t('askFieldFrost')}
          title={t('askFieldFrost')}
        >
          <Mic className="h-7 w-7" />
        </button>
      )}

      {/* Voice Drawer / Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="voice-assistant-title"
          onClick={onClose}
        >
          <div
            className="card-surface flex h-[86vh] w-full flex-col overflow-hidden rounded-b-none shadow-2xl sm:h-[640px] sm:max-w-lg sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#163a2b] px-5 py-4 text-white">
              <div>
                <h2 id="voice-assistant-title" className="text-base font-semibold">
                  {t('voiceTitle')}
                </h2>
                <p className="text-[11px] text-[#b9d4c6]">
                  {t('voiceSubtitle')} ({locale})
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleEndChat}
                    className="rounded-lg p-1.5 text-[#b9d4c6] hover:bg-white/10 hover:text-white cursor-pointer"
                    title={t('voiceClear')}
                    aria-label={t('voiceClear')}
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    onClose();
                  }}
                  className="rounded-lg p-1.5 text-[#b9d4c6] hover:bg-white/10 hover:text-white cursor-pointer"
                  aria-label="Close voice assistant"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Conversation area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[var(--ff-canvas)]">
              {messages.length === 0 && (
                <div className="rounded-2xl border border-subtle bg-[var(--ff-surface)] p-4 text-center">
                  <p className="text-sm font-semibold text-ink">
                    {t('askFieldFrost')}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Tap the big microphone or choose a quick question below.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {quickButtons.map((btn) => (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={() => handleAsk(btn.prompt)}
                        className="rounded-xl border border-subtle bg-[var(--ff-surface-muted)] px-3 py-2.5 text-left text-xs font-medium text-ink transition-colors hover:border-[#2f855a] hover:bg-[#e6f3ec] dark:hover:bg-[#1f3b2e] cursor-pointer"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#163a2b] text-white'
                        : 'border border-subtle bg-[var(--ff-surface)] text-ink'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.role === 'assistant' && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-subtle pt-2">
                        {speakingId === msg.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                if (isPaused) {
                                  resumeSpeech();
                                  setIsPaused(false);
                                } else {
                                  pauseSpeech();
                                  setIsPaused(true);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#e6f3ec] px-2 py-1 text-[11px] font-semibold text-[#163a2b] dark:bg-[#1f3b2e] dark:text-[#7ee2a8] cursor-pointer"
                            >
                              {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                              {isPaused ? t('voiceResume') : t('voicePause')}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                stopSpeech();
                                setSpeakingId(null);
                                setIsPaused(false);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300 cursor-pointer"
                            >
                              <Square className="h-3 w-3 fill-current" />
                              {t('voiceStop')}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => readAloud(msg.id, msg.text)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#e6f3ec] px-2 py-1 text-[11px] font-semibold text-[#163a2b] dark:bg-[#1f3b2e] dark:text-[#7ee2a8] cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            {t('voicePlay')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {processing && (
                <div className="flex items-center gap-2 text-xs text-ink-muted">
                  <Loader2 className="h-4 w-4 animate-spin text-[#2f855a]" />
                  {t('voiceProcessing')}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Bottom input & giant mic */}
            <div className="border-t border-subtle bg-[var(--ff-surface)] p-4 space-y-3">
              {draftText && (
                <p className="text-[11px] font-medium text-ink-muted">
                  {t('voiceEditPrompt')}
                </p>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAsk(draftText);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder={t('voiceSubtitle')}
                  className="input-field"
                />
                <button
                  type="submit"
                  disabled={!draftText.trim()}
                  className="btn-primary h-10 w-10 shrink-0 p-0"
                  aria-label="Send question"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleMicPress}
                  className={`inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all cursor-pointer ${
                    listening
                      ? 'bg-red-600 ring-4 ring-red-500/30 animate-pulse'
                      : 'bg-[#2f855a] hover:bg-[#163a2b]'
                  }`}
                >
                  <Mic className="h-5 w-5" />
                  <span>{listening ? t('voiceListening') : t('voiceTapToSpeak')}</span>
                </button>
              </div>
              <p className="text-center text-[10px] text-ink-muted">
                Audio is never recorded or stored. Browser voice support varies by device.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
