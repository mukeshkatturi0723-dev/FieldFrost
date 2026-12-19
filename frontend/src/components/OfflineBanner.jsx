import { RefreshCw, WifiOff } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function OfflineBanner({ isOffline, isCached, fetchedAt, onRetry }) {
  const { t } = useLanguage();
  if (!isOffline && !isCached) return null;

  const tsLabel = fetchedAt
    ? new Date(fetchedAt).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-100 sm:px-6 lg:px-8"
    >
      <div className="flex items-center gap-2">
        <WifiOff className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
        <span>
          <strong>{isOffline ? t('offlineTitle') : t('cachedData')}:</strong>{' '}
          {t('offlineDesc')}
          {tsLabel ? ` (${t('lastUpdated')}: ${tsLabel})` : ''}
        </span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-900/50 dark:text-amber-100 cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          {t('retry')}
        </button>
      )}
    </div>
  );
}
