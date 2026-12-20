import { useEffect, useState } from 'react';
import { Bell, Download, Share, Smartphone, X } from 'lucide-react';
import { requestNotificationPermissionSafe } from '../utils/firstNotification.js';

// Module-level cache so beforeinstallprompt is never lost between Login & Header mounts.
let cachedInstallPrompt = null;
const promptListeners = new Set();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    cachedInstallPrompt = e;
    promptListeners.forEach((fn) => fn(e));
  });
  window.addEventListener('appinstalled', () => {
    cachedInstallPrompt = null;
    promptListeners.forEach((fn) => fn(null));
  });
}

function isRunningInstalled() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true
  );
}

function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/**
 * Reusable PWA Install App button.
 * Triggers native Android / Chrome / Edge / PC install dialog when available,
 * and shows Share -> Add to Home Screen instructions on iPhone Safari.
 * Automatically hides once installed.
 */
export default function InstallAppButton({ variant = 'compact' }) {
  const [installed, setInstalled] = useState(isRunningInstalled);
  const [deferredPrompt, setDeferredPrompt] = useState(() => cachedInstallPrompt);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const onPrompt = (p) => setDeferredPrompt(p);
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
      requestNotificationPermissionSafe().catch(() => {});
    };
    const mql = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayChange = (e) => {
      if (e.matches) setInstalled(true);
    };

    promptListeners.add(onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    mql?.addEventListener?.('change', onDisplayChange);

    return () => {
      promptListeners.delete(onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      mql?.removeEventListener?.('change', onDisplayChange);
    };
  }, []);

  if (installed) return null;

  const handleInstallClick = async () => {
    const promptEvent = deferredPrompt || cachedInstallPrompt;
    if (promptEvent) {
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      cachedInstallPrompt = null;
      setDeferredPrompt(null);
      if (outcome === 'accepted') {
        setInstalled(true);
        requestNotificationPermissionSafe().catch(() => {});
      }
      return;
    }
    setShowGuide(true);
  };

  const ios = isIosDevice();

  return (
    <>
      {variant === 'banner' ? (
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#b7dcc6] bg-[#f2f9f5] p-3.5 text-[#163a2b] sm:flex-row sm:items-center sm:justify-between dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#e6f3ec]">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#163a2b] text-white dark:bg-[#2f855a]">
              <Smartphone className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold">Install FieldFrost App</p>
              <p className="mt-0.5 text-[11px] opacity-85">
                Install on your phone or PC for quick access, alerts, and daily market price notifications.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            className="btn-primary inline-flex shrink-0 items-center justify-center gap-1.5 px-3.5 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Install App
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#b7dcc6] bg-[#e6f3ec] px-2.5 text-xs font-semibold text-[#163a2b] hover:bg-[#d5ebd9] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8] cursor-pointer"
          aria-label="Install FieldFrost app on your device"
          title="Install app on mobile or PC"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Install</span>
        </button>
      )}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install FieldFrost App"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-subtle bg-[var(--ff-surface)] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-[#2f855a]" />
                <h2 className="text-base font-semibold text-ink">Install FieldFrost</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-full p-1 text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {ios ? (
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-ink-secondary">
                <li>
                  1. Tap the <Share className="inline h-3.5 w-3.5 text-[#2f855a]" />{' '}
                  <strong>Share</strong> button in Safari.
                </li>
                <li>
                  2. Tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  3. Tap <strong>Add</strong>. Apple requires this manual step to install web apps
                  on iPhone &amp; iPad.
                </li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-ink-secondary">
                <li>
                  1. Open your browser menu (<strong>⋮</strong> in Chrome or Edge) or look for the
                  install icon in the address bar.
                </li>
                <li>
                  2. Tap <strong>Install FieldFrost</strong> / <strong>Add to Home screen</strong>.
                </li>
                <li>
                  3. Confirm to install FieldFrost directly on your phone or PC.
                </li>
              </ol>
            )}

            <p className="mt-3 flex items-start gap-2 rounded-xl bg-[#f2f9f5] p-3 text-[11px] text-[#163a2b] dark:bg-[#1a3326] dark:text-[#cde0d6]">
              <Bell className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2f855a] dark:text-[#7ee2a8]" />
              <span>
                On Android &amp; PC, once the refreshed manifest loads, tapping{' '}
                <strong>Install</strong> opens the native install popup automatically.
              </span>
            </p>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="btn-primary mt-4 w-full py-2 text-xs"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
