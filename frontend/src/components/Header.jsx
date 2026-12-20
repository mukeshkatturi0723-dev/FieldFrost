import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Globe,
  HeartHandshake,
  Info,
  LogOut,
  MapPin,
  Moon,
  MoreVertical,
  Settings,
  ShieldCheck,
  Smartphone,
  Sprout,
  Sun,
  Thermometer,
  User,
} from 'lucide-react';
import AppTutorialModal from './AppTutorialModal.jsx';
import InstallAppButton from './InstallAppButton.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

/**
 * Minimal Top Header for FieldFrost 4.0:
 * Left: FieldFrost logo (mobile) + clickable location
 * Right: Notification bell + Three-Dot Settings Menu
 */
export default function Header({
  activeLocation,
  onOpenVillageSearch,
  unreadCount = 0,
  onNavigate,
  user,
  onLogout,
  isAdmin = false,
}) {
  const { language, setLanguage, languages, tempUnit, setTempUnit, uiMode, setUiMode } =
    useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const go = (tab) => {
    setMenuOpen(false);
    onNavigate(tab);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-subtle bg-[var(--ff-surface)]/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#163a2b] text-white lg:hidden cursor-pointer"
          aria-label="FieldFrost Home"
        >
          <Sprout className="h-4.5 w-4.5" />
        </button>

        <button
          type="button"
          onClick={onOpenVillageSearch}
          className="flex min-w-0 items-center gap-1.5 rounded-xl border border-subtle bg-[var(--ff-surface-muted)] px-3 py-1.5 text-left transition-colors hover:border-[#2f855a] cursor-pointer"
        >
          <MapPin className="h-4 w-4 shrink-0 text-[#2f855a] dark:text-[#6ed497]" />
          <span className="truncate text-xs font-semibold text-ink sm:text-sm">
            {activeLocation?.name || 'Visakhapatnam'}
          </span>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {/* Mobile PWA Install button (auto-hides once installed) */}
        <InstallAppButton variant="compact" />

        {/* About / App Tutorial (!) button */}
        <button
          type="button"
          onClick={() => setTutorialOpen(true)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary hover:bg-[var(--ff-surface-muted)] hover:text-[#163a2b] dark:hover:text-[#7ee2a8] cursor-pointer"
          aria-label="App guide and tutorial"
          title="How to use FieldFrost"
        >
          <AlertCircle className="h-4.5 w-4.5" />
        </button>

        {/* Notification bell (Alerts) */}
        <button
          type="button"
          onClick={() => onNavigate('alerts')}
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary hover:bg-[var(--ff-surface-muted)] hover:text-ink cursor-pointer"
          aria-label={`Alerts (${unreadCount} unread)`}
        >
          <Bell className="h-4.5 w-4.5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[1.125rem] items-center justify-center rounded-full bg-[#2f855a] px-1 text-[10px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Three-Dot Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((p) => !p)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary hover:bg-[var(--ff-surface-muted)] hover:text-ink cursor-pointer"
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <MoreVertical className="h-4.5 w-4.5" />
          </button>

          {menuOpen && (
            <div className="card-surface absolute right-0 z-40 mt-2 w-72 overflow-hidden shadow-2xl">
              <div className="border-b border-subtle px-4 py-3">
                <p className="truncate text-sm font-semibold text-ink">{user?.fullName || 'Farmer'}</p>
                <p className="truncate text-xs text-ink-muted">{user?.email || 'Demo account'}</p>
              </div>

              <div className="max-h-[70vh] overflow-y-auto p-1.5 text-xs">
                <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                  Family &amp; Account
                </p>
                <button type="button" onClick={() => go('family')} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer">
                  <HeartHandshake className="h-4 w-4 text-[#2f855a]" />
                  Family Guardian
                </button>
                <button type="button" onClick={() => go('settings')} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer">
                  <User className="h-4 w-4 text-ink-muted" />
                  Profile &amp; Settings
                </button>
                <button type="button" onClick={() => go('reports')} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer">
                  <Settings className="h-4 w-4 text-ink-muted" />
                  Field Reports
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => go('admin')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-semibold text-[#163a2b] hover:bg-[#e6f3ec] dark:text-[#7ee2a8] dark:hover:bg-[#1a3326] cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#2f855a] dark:text-[#6ed497]" />
                    Administration
                  </button>
                )}

                <div className="my-1 border-t border-subtle" />
                <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                  Preferences
                </p>

                <div className="flex items-center justify-between px-3 py-2">
                  <span className="flex items-center gap-2 font-medium text-ink">
                    <Globe className="h-4 w-4 text-[#2f855a]" /> Language
                  </span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="rounded-lg border border-subtle bg-[var(--ff-surface)] px-2 py-1 text-xs font-semibold text-ink outline-none"
                  >
                    {languages.map((l) => (
                      <option key={l.code} value={l.code}>{l.nativeName}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setUiMode(uiMode === 'simple' ? 'advanced' : 'simple')}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-ink-muted" /> Display Mode
                  </span>
                  <span className="font-semibold text-[#2f855a] dark:text-[#6ed497]">
                    {uiMode === 'simple' ? 'Simple' : 'Advanced'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-ink-muted" />}
                    Theme
                  </span>
                  <span className="font-semibold">{isDark ? 'Dark' : 'Light'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTempUnit(tempUnit === 'C' ? 'F' : 'C')}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Thermometer className="h-4 w-4 text-ink-muted" /> Temperature Unit
                  </span>
                  <span className="font-semibold">°{tempUnit}</span>
                </button>

                <div className="my-1 border-t border-subtle" />
                <button type="button" onClick={() => go('about')} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer">
                  <Info className="h-4 w-4 text-ink-muted" />
                  About &amp; AWS Architecture
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AppTutorialModal open={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </header>
  );
}
