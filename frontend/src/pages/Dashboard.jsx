import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Camera,
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  HeartHandshake,
  MapPin,
  Mic,
  Phone,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sprout,
  Sun,
  Wind,
} from 'lucide-react';
import CropSelector from '../components/CropSelector.jsx';
import CropSoilAdvisor from '../components/CropSoilAdvisor.jsx';
import DailyMorningBriefing from '../components/DailyMorningBriefing.jsx';
import DeveloperCredit from '../components/DeveloperCredit.jsx';
import DiseaseCard from '../components/DiseaseCard.jsx';
import FarmActionCards from '../components/FarmActionCards.jsx';
import FieldPrioritySummary from '../components/FieldPrioritySummary.jsx';
import RiskTimeline from '../components/RiskTimeline.jsx';
import SpeakButton from '../components/SpeakButton.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { getDiseaseInfo } from '../data/cropDiseases.js';
import { INDIAN_CROPS, getCropSuggestions } from '../data/indianCrops.js';
import { buildWeatherSpeech } from '../data/spokenWeather.js';
import { prefetchSpeech } from '../services/voiceService.js';
import { evaluateFieldPriority } from '../services/fieldPriorityEngine.js';
import { loadFields } from '../services/fieldsService.js';

const FAMILY_COPY = {
  en: {
    tag: 'Family Guardian',
    title: "Monitor Your Family's Farm",
    desc: "Keep track of your father's or mother's fields, even when you are away.",
    btn: 'Monitor Family Farm',
    viewBtn: 'View Farm',
    cropSugTitle: 'Suggested Crops for Your Area',
    benefitsTitle: 'Alerts & Key Benefits',
  },
  te: {
    tag: 'కుటుంబ రక్షకుడు',
    title: 'మీ కుటుంబ పొలాన్ని పర్యవేక్షించండి',
    desc: 'మీరు దూరంగా ఉన్నా మీ నాన్న లేదా అమ్మ పొలం పరిస్థితిని తెలుసుకోండి.',
    btn: 'కుటుంబ పొలం చూడండి',
    viewBtn: 'పొలం చూడండి',
    cropSugTitle: 'మీ ప్రాంతానికి అనుకూలమైన పంటలు',
    benefitsTitle: 'హెచ్చరికలు & యాప్ ప్రయోజనాలు',
  },
  hi: {
    tag: 'परिवार संरक्षक',
    title: 'अपने परिवार के खेत की निगरानी करें',
    desc: 'दूर रहकर भी अपने माता-पिता के खेत के मौसम और स्थिति की जानकारी रखें।',
    btn: 'खेत की निगरानी करें',
    viewBtn: 'खेत देखें',
    cropSugTitle: 'आपके क्षेत्र के लिए उपयुक्त फसलें',
    benefitsTitle: 'अलर्ट और ऐप के लाभ',
  },
  ta: {
    tag: 'குடும்ப பாதுகாவலர்',
    title: 'உங்கள் குடும்ப வயலை கண்காணிக்கவும்',
    desc: 'தூரத்தில் இருந்தாலும் உங்கள் பெற்றோர் வயல் நிலையை அறியுங்கள்.',
    btn: 'வயலை கண்காணிக்கவும்',
    viewBtn: 'வயல் பார்வை',
    cropSugTitle: 'உங்கள் பகுதிக்கு ஏற்ற பயிர்கள்',
    benefitsTitle: 'எச்சரிக்கைகள் & பயன்கள்',
  },
  kn: {
    tag: 'ಕುಟುಂಬ ರಕ್ಷಕ',
    title: 'ನಿಮ್ಮ ಕುಟುಂಬದ ಹೊಲವನ್ನು ಗಮನಿಸಿ',
    desc: 'ದೂರದಲ್ಲಿದ್ದರೂ ನಿಮ್ಮ ತಂದೆ-ತಾಯಿ ಹೊಲದ ಹವಾಮಾನ ಮತ್ತು ಸ್ಥಿತಿ ತಿಳಿಯಿರಿ.',
    btn: 'ಹೊಲ ಗಮನಿಸಿ',
    viewBtn: 'ಹೊಲ ನೋಡಿ',
    cropSugTitle: 'ನಿಮ್ಮ ಪ್ರದೇಶಕ್ಕೆ ಸೂಕ್ತ ಬೆಳೆಗಳು',
    benefitsTitle: 'ಎಚ್ಚರಿಕೆಗಳು ಮತ್ತು ಪ್ರಯೋಜನಗಳು',
  },
  ml: {
    tag: 'കുടുംബ സംരക്ഷകൻ',
    title: 'കുടുംബത്തിന്റെ വയൽ നിരീക്ഷിക്കുക',
    desc: 'അകലെയാണെങ്കിലും മാതാപിതാക്കളുടെ വയലിന്റെ കാലാവസ്ഥ അറിയുക.',
    btn: 'വയൽ നിരീക്ഷിക്കുക',
    viewBtn: 'വയൽ കാണുക',
    cropSugTitle: 'നിങ്ങളുടെ പ്രദേശത്തിന് അനുയോജ്യമായ വിളകൾ',
    benefitsTitle: 'അറിയിപ്പുകളും നേട്ടങ്ങളും',
  },
};

function WeatherHeroIcon({ icon, className = 'h-10 w-10' }) {
  if (icon === 'sun') return <Sun className={`${className} text-amber-500`} />;
  if (icon === 'cloud' || icon === 'fog') return <Cloud className={`${className} text-slate-400`} />;
  if (icon === 'rain' || icon === 'heavyRain') return <CloudRain className={`${className} text-sky-500`} />;
  if (icon === 'storm') return <CloudLightning className={`${className} text-indigo-500`} />;
  if (icon === 'drizzle') return <CloudDrizzle className={`${className} text-sky-400`} />;
  return <CloudSun className={`${className} text-amber-500`} />;
}

export default function Dashboard({
  data,
  user,
  farmers = [],
  fields = null,
  alerts = [],
  isLiveBackend = false,
  liveStatsLoading = false,
  liveStatsError = '',
  summaryHasMore = { fields: false, farmers: false, alerts: false },
  onRetryLiveStats = null,
  selectedCropId,
  onSelectCrop,
  onRefresh,
  isRefreshing,
  onNavigate,
  onOpenVoice,
  onOpenVillageSearch,
}) {
  const { t, language, locale, convertTemp, tempUnit } = useLanguage();
  const { weather, forecast = [], hourlyForecast = [], crops = [], activeLocation } = data;
  const [hasChosenCrop, setHasChosenCrop] = useState(false);

  const selectedCrop = crops.find((c) => c.id === selectedCropId);
  const catalogCrop = INDIAN_CROPS.find((c) => c.id === selectedCropId);
  const activeCropId = selectedCropId || crops[0]?.id || 'paddy';
  const selectedDisease = getDiseaseInfo(activeCropId);
  const cropName =
    selectedCrop?.name ||
    catalogCrop?.name ||
    t(`cropNames.${activeCropId}`) ||
    activeCropId;
  const firstName = (user?.fullName || 'Farmer').split(' ')[0];
  const copy = FAMILY_COPY[language] || FAMILY_COPY.en;

  const condLabel = weather
    ? t(`weatherConditions.${weather.conditionKey}`) || weather.conditionKey
    : '';

  const unitWord = tempUnit === 'F' ? 'Fahrenheit' : 'Celsius';
  const weatherSpeechEn = buildWeatherSpeech({
    language: 'en',
    weather,
    temp: weather ? convertTemp(weather.temperatureC) : 0,
    unitWord,
  });
  const weatherSpeechLocalized = buildWeatherSpeech({
    language,
    weather,
    temp: weather ? convertTemp(weather.temperatureC) : 0,
    unitWord,
  });

  useEffect(() => {
    if (weather && language !== 'en') {
      prefetchSpeech(weatherSpeechLocalized, locale);
    }
  }, [weather?.location, weather?.temperatureC, language, locale]);

  const savedFields = isLiveBackend ? fields || [] : fields || loadFields();
  const fieldPriorities = evaluateFieldPriority(savedFields, data);
  const suggestedCrops = getCropSuggestions(weather, activeLocation);
  const recentAlerts = (alerts || []).slice(0, 3);
  const unreadAlerts = (alerts || []).filter((a) => !a.read && !a.acknowledged).length;

  // Build unique added field crop list so Home shows added fields' disease details first.
  const addedFieldCrops = [];
  const seenFieldCropIds = new Set();
  for (const field of savedFields) {
    const id = String(field?.cropId || field?.crop || '').toLowerCase().trim();
    if (!id || seenFieldCropIds.has(id)) continue;
    seenFieldCropIds.add(id);
    const catalog = INDIAN_CROPS.find((c) => c.id === id);
    const core = crops.find((c) => c.id === id);
    addedFieldCrops.push({
      id,
      name: catalog?.name || core?.name || field?.crop || id,
    });
  }

  const effectiveDiseaseCropId = hasChosenCrop
    ? activeCropId
    : addedFieldCrops[0]?.id || activeCropId;
  const effectiveDisease = getDiseaseInfo(effectiveDiseaseCropId);
  const effectiveCatalogCrop = INDIAN_CROPS.find((c) => c.id === effectiveDiseaseCropId);
  const effectiveCoreCrop = crops.find((c) => c.id === effectiveDiseaseCropId);
  const effectiveDiseaseCropName =
    effectiveCoreCrop?.name ||
    effectiveCatalogCrop?.name ||
    t(`cropNames.${effectiveDiseaseCropId}`) ||
    effectiveDiseaseCropId;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Greeting */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {t('greetingMorning')}, {firstName}
            </h1>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                isLiveBackend
                  ? 'border-[#b7dcc6] bg-[#e6f3ec] text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]'
                  : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
              }`}
            >
              {isLiveBackend ? 'LIVE' : 'DEMO'}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenVillageSearch}
            className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#163a2b] hover:underline dark:text-[#6ed497] cursor-pointer"
          >
            <MapPin className="h-4 w-4" />
            <span>{activeLocation?.name || weather?.location || 'Select village'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="btn-secondary p-2"
          aria-label={t('refreshData')}
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Account Summary Strip (reflects real backend counts in LIVE mode) */}
      <section className="space-y-3">
        {isLiveBackend && liveStatsError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
          >
            <span className="flex items-center gap-2 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {liveStatsError}
            </span>
            {onRetryLiveStats && (
              <button
                type="button"
                onClick={onRetryLiveStats}
                className="font-semibold underline hover:no-underline cursor-pointer"
              >
                Retry
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('fields')}
            title={
              isLiveBackend && summaryHasMore?.fields
                ? 'Showing count from the first 50 loaded records'
                : undefined
            }
            className="card-surface p-3.5 text-left transition-colors hover:border-[#2f855a] cursor-pointer"
          >
            <p className="text-[11px] font-medium text-ink-muted">My Fields</p>
            <p className="mt-1 text-xl font-semibold text-ink">
              {isLiveBackend && liveStatsLoading
                ? '—'
                : isLiveBackend && liveStatsError
                ? '!'
                : `${savedFields.length}${isLiveBackend && summaryHasMore?.fields ? '+' : ''}`}
            </p>
            {isLiveBackend && summaryHasMore?.fields && !liveStatsLoading && !liveStatsError && (
              <p className="mt-0.5 text-[10px] text-ink-muted">First 50 loaded</p>
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('family')}
            title={
              isLiveBackend && summaryHasMore?.farmers
                ? 'Showing count from the first 50 loaded records'
                : undefined
            }
            className="card-surface p-3.5 text-left transition-colors hover:border-[#2f855a] cursor-pointer"
          >
            <p className="text-[11px] font-medium text-ink-muted">Family Farmers</p>
            <p className="mt-1 text-xl font-semibold text-ink">
              {isLiveBackend && liveStatsLoading
                ? '—'
                : isLiveBackend && liveStatsError
                ? '!'
                : `${farmers.length}${isLiveBackend && summaryHasMore?.farmers ? '+' : ''}`}
            </p>
            {isLiveBackend && summaryHasMore?.farmers && !liveStatsLoading && !liveStatsError && (
              <p className="mt-0.5 text-[10px] text-ink-muted">First 50 loaded</p>
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            title={
              isLiveBackend && summaryHasMore?.alerts
                ? 'Showing unread count from the first 50 loaded alerts'
                : undefined
            }
            className="card-surface p-3.5 text-left transition-colors hover:border-[#2f855a] cursor-pointer"
          >
            <p className="text-[11px] font-medium text-ink-muted">Unread Alerts</p>
            <p className="mt-1 text-xl font-semibold text-ink">
              {isLiveBackend && liveStatsLoading
                ? '—'
                : isLiveBackend && liveStatsError
                ? '!'
                : `${unreadAlerts}${isLiveBackend && summaryHasMore?.alerts ? '+' : ''}`}
            </p>
            {isLiveBackend && summaryHasMore?.alerts && !liveStatsLoading && !liveStatsError && (
              <p className="mt-0.5 text-[10px] text-ink-muted">First 50 loaded</p>
            )}
          </button>
        </div>

        {recentAlerts.length > 0 && (
          <div className="card-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Bell className="h-3.5 w-3.5 text-[#2f855a]" />
                Recent Alerts
              </p>
              <button
                type="button"
                onClick={() => onNavigate('alerts')}
                className="text-xs font-semibold text-[#163a2b] hover:underline dark:text-[#6ed497] cursor-pointer"
              >
                View all
              </button>
            </div>
            <ul className="mt-2.5 divide-y divide-[var(--ff-border)] text-xs">
              {recentAlerts.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 py-2">
                  <span className="truncate font-medium text-ink">{a.title || a.message || 'Alert'}</span>
                  <span className="shrink-0 text-[10px] font-semibold uppercase text-ink-muted">
                    {a.acknowledged ? 'Ack' : a.severity || 'Info'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Daily Morning Briefing (Greeting + Field Prices + Wait/Sell Advice + Alert + Climate + Speaker/Call Preview) */}
      <DailyMorningBriefing
        user={user}
        activeLocation={activeLocation}
        fields={savedFields}
        alerts={alerts}
        weather={weather}
      />

      {/* 1. Family Guardian Banner (Translated into all 6 languages) */}
      <section className="overflow-hidden rounded-2xl bg-[#163a2b] p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <HeartHandshake className="h-6 w-6 text-[#7ee2a8]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#b9d4c6]">
                {copy.tag}
              </p>
              <h2 className="mt-0.5 text-lg font-semibold">
                {farmers.length > 0
                  ? `${farmers[0].relationship}'s Farm · ${farmers[0].fullName}`
                  : copy.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#cde0d6]">
                {farmers.length > 0
                  ? `${farmers[0].village} · ${(farmers[0].farms || []).length} farm(s)`
                  : copy.desc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('family')}
            className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#163a2b] hover:bg-[#e6f3ec] cursor-pointer"
          >
            {farmers.length > 0 ? copy.viewBtn : copy.btn}
          </button>
        </div>
      </section>

      {/* 2. Clean Weather Hero */}
      {!weather ? (
        <section className="card-surface flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle className="h-8 w-8 text-amber-600" />
          <p className="text-sm font-semibold text-ink">{t('unavailableData')}</p>
          <button type="button" onClick={onRefresh} className="btn-primary text-xs">
            {t('retry')}
          </button>
        </section>
      ) : (
        <section className="card-surface p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f2f9f5] dark:bg-[#1a2f24]">
                <WeatherHeroIcon icon={weather.icon} />
              </div>
              <div>
                <p className="text-4xl font-semibold tracking-tight text-ink">
                  {convertTemp(weather.temperatureC)}°{tempUnit}
                </p>
                <p className="text-sm text-ink-secondary">{condLabel}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <SpeakButton
                text={weatherSpeechLocalized}
                fallbackText={weatherSpeechEn}
                label={t('listenWeather')}
                size="lg"
              />
              <button type="button" onClick={onOpenVoice} className="btn-primary px-4 py-2.5">
                <Mic className="h-4.5 w-4.5" />
                {t('askFieldFrost')}
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-subtle pt-4 text-center">
            <div>
              <p className="flex items-center justify-center gap-1 text-xs text-ink-muted">
                <Droplets className="h-3.5 w-3.5 text-sky-500" /> {t('humidity')}
              </p>
              <p className="mt-0.5 text-lg font-semibold text-ink">{weather.humidityPercent}%</p>
            </div>
            <div>
              <p className="flex items-center justify-center gap-1 text-xs text-ink-muted">
                <CloudRain className="h-3.5 w-3.5 text-[#2f855a]" /> {t('rainProbability')}
              </p>
              <p className="mt-0.5 text-lg font-semibold text-ink">{weather.rainProbabilityPercent}%</p>
            </div>
            <div>
              <p className="flex items-center justify-center gap-1 text-xs text-ink-muted">
                <Wind className="h-3.5 w-3.5 text-ink-secondary" /> {t('windSpeed')}
              </p>
              <p className="mt-0.5 text-lg font-semibold text-ink">
                {weather.windSpeedKmh} <span className="text-xs font-normal text-ink-muted">km/h</span>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 3. Irrigation Planner & Cold-Night Watch */}
      {weather && (
        <FarmActionCards
          weather={weather}
          forecast={forecast}
          selectedCrop={selectedCrop}
        />
      )}

      {/* 4. Field Risk Overview & Upcoming Risk Timeline */}
      <FieldPrioritySummary
        priorities={fieldPriorities}
        onSelectFieldCrop={(cropId) => {
          onSelectCrop(cropId);
          setHasChosenCrop(true);
        }}
        onViewAllFields={() => onNavigate('fields')}
      />

      {weather && (
        <RiskTimeline
          hourlyForecast={hourlyForecast}
          forecast={forecast}
          selectedCrop={selectedCrop}
        />
      )}

      {/* 5. Disease & Monitoring: Mainly Added Field Crops first, Explore More Crops below */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-ink sm:text-lg">
              {language === 'te'
                ? 'మీ పొలాల పంట తెగుళ్ళు & నివారణ'
                : 'Disease & Monitoring for Your Fields'}
            </h2>
            <p className="text-xs text-ink-secondary">
              {addedFieldCrops.length > 0
                ? 'Showing disease & precaution details for your added field crops first.'
                : 'Add a field or choose a crop below to view common diseases and precautions.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('crops')}
            className="btn-primary text-xs"
          >
            <Camera className="h-4 w-4" />
            Upload Leaf Photo for {effectiveDiseaseCropName}
          </button>
        </div>

        {addedFieldCrops.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {addedFieldCrops.map((fc) => {
              const active = effectiveDiseaseCropId === fc.id;
              return (
                <button
                  key={fc.id}
                  type="button"
                  onClick={() => {
                    onSelectCrop(fc.id);
                    setHasChosenCrop(true);
                  }}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'border-[#163a2b] bg-[#163a2b] text-white dark:border-[#7ee2a8] dark:bg-[#2f855a]'
                      : 'border-[#b7dcc6] bg-[#f2f9f5] text-[#163a2b] hover:bg-[#e6f3ec] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#cde0d6]'
                  }`}
                >
                  {fc.name}
                </button>
              );
            })}
          </div>
        )}

        {(addedFieldCrops.length > 0 || hasChosenCrop) && (
          <DiseaseCard disease={effectiveDisease} cropName={effectiveDiseaseCropName} />
        )}

        {/* Explore More Crops below */}
        <div className="space-y-2.5 pt-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {language === 'te' ? 'మరిన్ని పంటలను చూడండి' : 'Explore More Crops'}
          </p>
          <CropSelector
            crops={crops}
            selectedCropId={selectedCrop?.id}
            onSelectCrop={(id) => {
              onSelectCrop(id);
              setHasChosenCrop(true);
            }}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('crops')}
              className="btn-secondary text-xs"
            >
              <Camera className="h-4 w-4 text-[#2f855a]" />
              Explore All {INDIAN_CROPS.length}+ Crops in Disease Intelligence
            </button>
          </div>
        </div>
      </section>

      {/* 6. Suggested Crops for Your Area */}
      <section className="card-surface p-5">
        <div className="flex items-center gap-2">
          <Sprout className="h-4.5 w-4.5 text-[#2f855a]" />
          <h2 className="text-base font-semibold text-ink">{copy.cropSugTitle}</h2>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestedCrops.map((name) => (
            <span
              key={name}
              className="rounded-full border border-[#b7dcc6] bg-[#f2f9f5] px-3 py-1 text-xs font-semibold text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]"
            >
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* 7. Notifications, SMS/Voice Call Features & App Benefits */}
      <section className="card-surface p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">{copy.benefitsTitle}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="surface-muted rounded-xl p-4">
            <Bell className="h-5 w-5 text-[#2f855a]" />
            <p className="mt-2 text-sm font-semibold text-ink">Smart Alerts</p>
            <p className="mt-1 text-xs text-ink-secondary">
              Instant in-app notifications for cold nights, rain shifts, and community reports.
            </p>
          </div>
          <div className="surface-muted rounded-xl p-4">
            <div className="flex items-center gap-2 text-[#2f855a]">
              <Smartphone className="h-5 w-5" />
              <Phone className="h-4 w-4" />
            </div>
            <p className="mt-2 text-sm font-semibold text-ink">SMS &amp; Voice Calls</p>
            <p className="mt-1 text-xs text-ink-secondary">
              Planned integration to alert parents on basic phones in Telugu without requiring a smartphone.
            </p>
          </div>
          <div className="surface-muted rounded-xl p-4">
            <ShieldCheck className="h-5 w-5 text-[#2f855a]" />
            <p className="mt-2 text-sm font-semibold text-ink">Family Peace of Mind</p>
            <p className="mt-1 text-xs text-ink-secondary">
              Monitor multiple fields remotely, share care cards on WhatsApp, and call Kisan Helpline 1800-180-1551.
            </p>
          </div>
        </div>
      </section>
      {/* 8. Location, Soil Type & Multi-Crop Starter Advisor */}
      <CropSoilAdvisor
        activeLocation={activeLocation}
        defaultCropIds={addedFieldCrops.map((fc) => fc.id)}
      />

      <DeveloperCredit className="border-t border-subtle pt-6 pb-2" />
    </div>
  );
}
