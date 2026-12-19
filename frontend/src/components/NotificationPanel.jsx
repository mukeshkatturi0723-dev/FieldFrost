import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  CloudRain,
  FileText,
  Megaphone,
  ShieldAlert,
} from 'lucide-react';

const CATEGORY_META = {
  weather: { icon: CloudRain, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-950/50' },
  risk: { icon: ShieldAlert, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/50' },
  report: { icon: FileText, color: 'text-[#2f855a] dark:text-[#6ed497]', bg: 'bg-[#e6f3ec] dark:bg-[#1f3b2e]' },
  general: { icon: Megaphone, color: 'text-ink-secondary', bg: 'bg-[var(--ff-surface-muted)]' },
};

function formatRelative(ts) {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return ts;
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function NotificationPanel({
  notifications,
  unreadCount,
  onMarkAsRead,
  onMarkAllRead,
  onViewAll,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const preview = notifications.slice(0, 5);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary transition-colors hover:bg-[var(--ff-surface-muted)] hover:text-ink cursor-pointer"
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Bell className="h-4.5 w-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[1.125rem] items-center justify-center rounded-full bg-[#2f855a] px-1 text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="card-surface absolute right-0 mt-2 w-80 overflow-hidden shadow-xl sm:w-96 z-40"
        >
          <div className="flex items-center justify-between border-b border-subtle px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink">Notifications</p>
              <p className="text-[11px] text-ink-muted">
                Demo alerts · {unreadCount} unread
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#2f855a] hover:bg-[#e6f3ec] dark:text-[#6ed497] dark:hover:bg-[#1f3b2e] cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--ff-border)]">
            {preview.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bell className="mx-auto h-6 w-6 text-ink-muted opacity-60" />
                <p className="mt-2 text-xs font-medium text-ink">
                  You are all caught up
                </p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  No demo notifications in your inbox.
                </p>
              </div>
            ) : (
              preview.map((item) => {
                const meta = CATEGORY_META[item.category] || CATEGORY_META.general;
                const Icon = meta.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onMarkAsRead(item.id)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--ff-surface-muted)] cursor-pointer ${
                      !item.read ? 'bg-[#f2f9f5]/70 dark:bg-[#1a2c23]' : ''
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.bg} ${meta.color}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-xs ${!item.read ? 'font-semibold text-ink' : 'font-medium text-ink-secondary'}`}>
                          {item.title}
                        </p>
                        {!item.read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2f855a]" />
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">
                        {item.message}
                      </p>
                      <p className="mt-1 text-[10px] text-ink-muted">
                        {formatRelative(item.timestamp)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="border-t border-subtle bg-[var(--ff-surface-muted)] px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onViewAll();
              }}
              className="text-xs font-semibold text-[#163a2b] hover:underline dark:text-[#6ed497] cursor-pointer"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
