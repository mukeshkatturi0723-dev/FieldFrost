import { useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  CloudRain,
  FileText,
  Megaphone,
  RotateCcw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'weather', label: 'Weather Alerts' },
  { id: 'risk', label: 'Crop Risk Alerts' },
  { id: 'report', label: 'Field Reports' },
  { id: 'general', label: 'Announcements' },
];

const CATEGORY_META = {
  weather: {
    label: 'Weather alert',
    icon: CloudRain,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-50 dark:bg-sky-950/50',
  },
  risk: {
    label: 'Crop risk alert',
    icon: ShieldAlert,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/50',
  },
  report: {
    label: 'Report update',
    icon: FileText,
    color: 'text-[#2f855a] dark:text-[#6ed497]',
    bg: 'bg-[#e6f3ec] dark:bg-[#1f3b2e]',
  },
  general: {
    label: 'Announcement',
    icon: Megaphone,
    color: 'text-ink-secondary',
    bg: 'bg-[var(--ff-surface-muted)]',
  },
};

function formatTime(ts) {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return ts;
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Notifications({
  notifications,
  unreadCount,
  onMarkAsRead,
  onMarkAllRead,
  onClearAll,
  onResetDemo,
}) {
  const [filter, setFilter] = useState('all');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const visible =
    filter === 'all'
      ? notifications
      : notifications.filter((item) => item.category === filter);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Demo alerts across weather, crop risk, and field report updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            Demo notifications · {unreadCount} unread
          </span>
          {unreadCount > 0 && (
            <button type="button" onClick={onMarkAllRead} className="btn-secondary text-xs">
              <CheckCheck className="h-4 w-4" />
              Mark all as read
            </button>
          )}
          {notifications.length > 0 ? (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="btn-secondary text-xs text-red-600 dark:text-red-400"
            >
              <Trash2 className="h-4 w-4" />
              Clear all
            </button>
          ) : (
            <button type="button" onClick={onResetDemo} className="btn-secondary text-xs">
              <RotateCcw className="h-4 w-4" />
              Restore demo alerts
            </button>
          )}
        </div>
      </section>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Notification categories">
        {CATEGORIES.map((cat) => {
          const isActive = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilter(cat.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#163a2b] bg-[#163a2b] text-white dark:border-[#2f855a] dark:bg-[#2f855a]'
                  : 'border-subtle bg-[var(--ff-surface)] text-ink-secondary hover:bg-[var(--ff-surface-muted)]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* List */}
      <section className="card-surface overflow-hidden">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Bell className="h-9 w-9 text-ink-muted opacity-50" />
            <h2 className="mt-3 text-base font-semibold text-ink">
              No notifications found
            </h2>
            <p className="mt-1 max-w-sm text-xs text-ink-muted">
              {notifications.length === 0
                ? 'Your demo notification list has been cleared. Restore demo alerts anytime to test again.'
                : 'No alerts match the selected category filter.'}
            </p>
            {notifications.length === 0 && (
              <button
                type="button"
                onClick={onResetDemo}
                className="btn-primary mt-4 text-xs"
              >
                <RotateCcw className="h-4 w-4" />
                Restore demo alerts
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-[var(--ff-border)]">
            {visible.map((item) => {
              const meta = CATEGORY_META[item.category] || CATEGORY_META.general;
              const Icon = meta.icon;
              return (
                <li
                  key={item.id}
                  className={`flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-start sm:justify-between ${
                    !item.read ? 'bg-[#f2f9f5]/75 dark:bg-[#192b22]' : ''
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.bg} ${meta.color}`}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink">
                          {item.title}
                        </h3>
                        <span className="rounded-full border border-subtle bg-[var(--ff-surface)] px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                          {meta.label}
                        </span>
                        {!item.read && (
                          <span className="rounded-full bg-[#2f855a] px-2 py-0.5 text-[10px] font-semibold text-white">
                            New
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                        {item.message}
                      </p>
                      <p className="mt-1.5 text-xs text-ink-muted">
                        {formatTime(item.timestamp)} · Demo notification
                      </p>
                    </div>
                  </div>

                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => onMarkAsRead(item.id)}
                      className="btn-secondary shrink-0 self-start text-xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark read
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all notifications?"
        description="This will remove all demo notifications from your local inbox. You can restore the sample alerts later if needed."
        confirmLabel="Clear all"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          onClearAll();
          setConfirmClearOpen(false);
        }}
      />
    </div>
  );
}
