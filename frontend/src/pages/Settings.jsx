import { useState } from 'react';
import {
  Bell,
  Globe,
  LogOut,
  MapPin,
  Moon,
  Save,
  Smartphone,
  Sun,
  Thermometer,
  User,
  Volume2,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { findVoiceForLocale } from '../services/voiceService.js';
import SpeakButton from '../components/SpeakButton.jsx';

export default function Settings({
  notificationPrefs,
  onUpdateNotificationPrefs,
  activeLocation,
  onOpenVillageSearch,
  onLogout,
  dailySlots = [],
  onTestDailyNotification = null,
}) {
  const { theme, setTheme } = useTheme();
  const {
    language,
    setLanguage,
    languages,
    locale,
    tempUnit,
    setTempUnit,
    uiMode,
    setUiMode,
    speechRate,
    setSpeechRate,
    lowDataMode,
    setLowDataMode,
    t,
  } = useLanguage();
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const matchedVoice = findVoiceForLocale(locale);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Full name cannot be empty.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ fullName, phone });
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(err?.message || 'Unable to update profile right now.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePref = (key) => {
    const next = { ...notificationPrefs, [key]: !notificationPrefs[key] };
    onUpdateNotificationPrefs(next);
    showToast('Notification preference saved.', 'info');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {t('settings')}
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Customize language, Simple Farmer Mode, voice speed, theme, and alerts.
        </p>
      </section>

      {/* Operating Mode */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4.5 w-4.5 text-[#2f855a] dark:text-[#6ed497]" />
          <h2 className="text-base font-semibold text-ink">{t('modeLabel')}</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setUiMode('simple');
              showToast(`${t('modeSimple')} enabled.`, 'info');
            }}
            className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
              uiMode === 'simple'
                ? 'border-[#163a2b] bg-[#f2f9f5] ring-1 ring-[#163a2b]/20 dark:border-[#3da368] dark:bg-[#1a2f24]'
                : 'border-subtle bg-[var(--ff-surface)] hover:bg-[var(--ff-surface-muted)]'
            }`}
          >
            <p className="text-sm font-semibold text-ink">{t('modeSimple')}</p>
            <p className="mt-1 text-xs text-ink-secondary">
              Large crop photos, big microphone, speaker buttons, minimal text.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setUiMode('advanced');
              showToast(`${t('modeAdvanced')} enabled.`, 'info');
            }}
            className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
              uiMode === 'advanced'
                ? 'border-[#163a2b] bg-[#f2f9f5] ring-1 ring-[#163a2b]/20 dark:border-[#3da368] dark:bg-[#1a2f24]'
                : 'border-subtle bg-[var(--ff-surface)] hover:bg-[var(--ff-surface-muted)]'
            }`}
          >
            <p className="text-sm font-semibold text-ink">{t('modeAdvanced')}</p>
            <p className="mt-1 text-xs text-ink-secondary">
              Detailed weather charts, tables, crop comparisons, technical metrics.
            </p>
          </button>
        </div>
      </section>

      {/* 6 Languages */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="h-4.5 w-4.5 text-[#2f855a] dark:text-[#6ed497]" />
          <h2 className="text-base font-semibold text-ink">Language (6 Indian Languages)</h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {languages.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => {
                setLanguage(lang.code);
                showToast(`Language changed to ${lang.nativeName}.`, 'info');
              }}
              className={`rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                language === lang.code
                  ? 'border-[#163a2b] bg-[#163a2b] text-white dark:border-[#2f855a] dark:bg-[#2f855a]'
                  : 'border-subtle bg-[var(--ff-surface-muted)] text-ink hover:border-[#2f855a]'
              }`}
            >
              <p className="text-sm font-semibold">{lang.nativeName}</p>
              <p className="text-[11px] opacity-80">{lang.name}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Voice, Theme & Units */}
      <section className="card-surface p-6 space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
              {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              Theme
            </p>
            <div className="grid grid-cols-2 gap-2">
              {['light', 'dark'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setTheme(mode);
                    showToast(`Switched to ${mode} mode.`, 'info');
                  }}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold capitalize cursor-pointer ${
                    theme === mode
                      ? 'border-[#163a2b] bg-[#163a2b] text-white dark:border-[#2f855a] dark:bg-[#2f855a]'
                      : 'border-subtle bg-[var(--ff-surface-muted)] text-ink-secondary'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
              <Thermometer className="h-4 w-4" />
              Temperature Unit
            </p>
            <div className="grid grid-cols-2 gap-2">
              {['C', 'F'].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setTempUnit(u);
                    showToast(`Temperature unit set to °${u}.`, 'info');
                  }}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    tempUnit === u
                      ? 'border-[#163a2b] bg-[#163a2b] text-white dark:border-[#2f855a] dark:bg-[#2f855a]'
                      : 'border-subtle bg-[var(--ff-surface-muted)] text-ink-secondary'
                  }`}
                >
                  °{u} ({u === 'C' ? 'Celsius' : 'Fahrenheit'})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Speech settings */}
        <div className="border-t border-subtle pt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Volume2 className="h-4.5 w-4.5 text-[#2f855a]" />
              Voice Speed: {speechRate.toFixed(2)}x
            </p>
            <SpeakButton
              text={
                language === 'te'
                  ? 'ఫీల్డ్‌ఫ్రాస్ట్ వాయిస్ పరీక్ష విజయవంతమైంది.'
                  : 'FieldFrost voice playback test.'
              }
              label="Test voice"
            />
          </div>
          <input
            type="range"
            min="0.65"
            max="1.35"
            step="0.05"
            value={speechRate}
            onChange={(e) => setSpeechRate(Number(e.target.value))}
            className="w-full accent-[#2f855a]"
            aria-label="Speech playback speed"
          />
          <p className="text-xs text-ink-muted">
            {matchedVoice
              ? `Detected device voice for ${locale}: ${matchedVoice.name}`
              : `No dedicated voice for ${locale} was detected on this browser/device. Text will always be displayed clearly.`}
          </p>
        </div>

        {/* Low-Data Mode toggle for slow rural internet */}
        <div className="flex items-center justify-between gap-4 border-t border-subtle pt-5">
          <div>
            <p className="text-sm font-semibold text-ink">Low-Data Mode (2G/3G Friendly)</p>
            <p className="text-xs text-ink-muted">
              Hides large crop &amp; disease photos while keeping weather, voice, and remedies fast.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(lowDataMode)}
            onClick={() => {
              setLowDataMode((prev) => !prev);
              showToast(!lowDataMode ? 'Low-Data Mode enabled.' : 'Images restored.', 'info');
            }}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              lowDataMode ? 'bg-[#2f855a]' : 'bg-[var(--ff-border)]'
            }`}
          >
            <span
              className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
                lowDataMode ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* Saved village */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-subtle pt-5">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4.5 w-4.5 text-[#2f855a]" />
            <div>
              <p className="text-sm font-semibold text-ink">Saved Village</p>
              <p className="text-xs text-ink-muted">
                {activeLocation?.fullLabel || 'Visakhapatnam, Andhra Pradesh'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onOpenVillageSearch} className="btn-secondary text-xs">
            {t('changeVillage')}
          </button>
        </div>
      </section>

      {/* Notification preferences */}
      <section className="card-surface p-6">
        <div className="flex items-center gap-2">
          <Bell className="h-4.5 w-4.5 text-[#2f855a]" />
          <h2 className="text-base font-semibold text-ink">Notification Preferences</h2>
        </div>
        <div className="mt-4 divide-y divide-[var(--ff-border)]">
          {[
            { key: 'dailyPrices', label: '3× Daily Price & Weather Alerts', desc: 'Morning (7 AM), Afternoon (1 PM), and Evening (6 PM) with sound.' },
            { key: 'weather', label: 'Weather Alerts', desc: 'Rain, humidity, and cool-night alerts.' },
            { key: 'risk', label: 'Crop Monitoring Alerts', desc: 'Experimental risk reminders.' },
            { key: 'report', label: 'Field Report Updates', desc: 'Updates when observations are logged.' },
            { key: 'general', label: 'General Announcements', desc: 'Platform updates.' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-ink">{item.label}</p>
                <p className="text-xs text-ink-muted">{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(notificationPrefs[item.key])}
                onClick={() => togglePref(item.key)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  notificationPrefs[item.key] ? 'bg-[#2f855a]' : 'bg-[var(--ff-border)]'
                }`}
              >
                <span
                  className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
                    notificationPrefs[item.key] ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {dailySlots.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#b7dcc6] bg-[#f2f9f5] p-4 dark:border-[#2a543e] dark:bg-[#1a3326]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#163a2b] dark:text-[#7ee2a8]">
                Today&apos;s 3× Daily Notification Schedule
              </p>
              {onTestDailyNotification && (
                <button
                  type="button"
                  onClick={onTestDailyNotification}
                  className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1 text-[11px]"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#2f855a]" />
                  Test Sound Alert
                </button>
              )}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {dailySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-lg bg-white/90 px-3 py-2 text-xs dark:bg-black/25"
                >
                  <div>
                    <p className="font-semibold text-ink">{slot.timeLabel}</p>
                    <p className="text-[10px] text-ink-muted">{slot.label}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      slot.sentToday
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {slot.sentToday ? 'Sent' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-[10px] leading-relaxed text-[#385849] dark:text-[#b9d4c6]">
              Fires automatically with sound while FieldFrost is open or reopened on your device.
              Background delivery while the app is fully closed requires server-side Web Push
              (VAPID + daily cloud scheduler).
            </p>
          </div>
        )}
      </section>

      {/* Demo profile */}
      <section className="card-surface p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <User className="h-4.5 w-4.5 text-[#2f855a]" />
            <h2 className="text-base font-semibold text-ink">Profile</h2>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            Local demo session
          </span>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-name" className="mb-1.5 block text-xs font-semibold text-ink">
                Full name
              </label>
              <input
                id="set-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="set-phone" className="mb-1.5 block text-xs font-semibold text-ink">
                Phone number
              </label>
              <input
                id="set-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving…' : 'Save profile'}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="btn-secondary text-red-600 dark:text-red-400"
            >
              <LogOut className="h-4 w-4" />
              {t('signOut')}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
