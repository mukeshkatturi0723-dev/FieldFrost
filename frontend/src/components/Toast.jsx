import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext.jsx';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-emerald-950 dark:border-emerald-800 dark:bg-[#162820] dark:text-emerald-100',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    container: 'border-red-200 bg-white text-red-950 dark:border-red-800 dark:bg-[#2a1717] dark:text-red-100',
    icon: AlertCircle,
    iconColor: 'text-red-600 dark:text-red-400',
  },
  warning: {
    container: 'border-amber-200 bg-white text-amber-950 dark:border-amber-800 dark:bg-[#2a2315] dark:text-amber-100',
    icon: AlertCircle,
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  info: {
    container: 'border-subtle bg-white text-ink dark:bg-[#18241e]',
    icon: Info,
    iconColor: 'text-[#2f855a] dark:text-[#3da368]',
  },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0 lg:bottom-6"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-lg ${style.container}`}
          >
            <Icon className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
            <p className="flex-1 text-xs font-medium leading-relaxed sm:text-sm">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="rounded-lg p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
