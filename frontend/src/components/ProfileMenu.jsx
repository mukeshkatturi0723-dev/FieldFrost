import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, MapPin, Settings, User } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function ProfileMenu({ user, onNavigate, onLogout }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const { t } = useLanguage();

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const initials = (user?.fullName || 'F')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-xl border border-subtle bg-[var(--ff-surface)] py-1 pl-1.5 pr-2.5 text-left transition-colors hover:bg-[var(--ff-surface-muted)] cursor-pointer"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Open profile menu"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#163a2b] text-xs font-semibold text-white">
          {initials}
        </div>
        <div className="hidden sm:block">
          <p className="max-w-[110px] truncate text-xs font-semibold leading-tight text-ink">
            {user?.fullName || 'Farmer'}
          </p>
          <p className="text-[10px] leading-tight text-ink-muted">Demo mode</p>
        </div>
        <ChevronDown className="hidden h-3.5 w-3.5 text-ink-muted sm:block" />
      </button>

      {open && (
        <div
          role="menu"
          className="card-surface absolute right-0 z-40 mt-2 w-60 overflow-hidden shadow-xl"
        >
          <div className="border-b border-subtle px-4 py-3">
            <p className="truncate text-sm font-semibold text-ink">
              {user?.fullName || 'Demo Farmer'}
            </p>
            <p className="truncate text-xs text-ink-muted">{user?.email}</p>
            <span className="mt-1.5 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
              Demo local session
            </span>
          </div>

          <div className="p-1.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('fields');
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-ink-muted" />
              {t('navMyFields')}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('settings');
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer"
            >
              <Settings className="h-4 w-4 text-ink-muted" />
              {t('settings')}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('about');
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-[var(--ff-surface-muted)] cursor-pointer"
            >
              <User className="h-4 w-4 text-ink-muted" />
              {t('navAbout')}
            </button>
          </div>

          <div className="border-t border-subtle p-1.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              {t('signOut')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
