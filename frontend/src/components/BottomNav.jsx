import { Bell, CloudSun, Home, Leaf, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function BottomNav({ activeTab, onSelectTab, unreadCount = 0 }) {
  const { language } = useLanguage();
  const isTe = language === 'te';

  const items = [
    { id: 'dashboard', label: isTe ? 'హోమ్' : 'Home', icon: Home },
    { id: 'weather', label: isTe ? 'వాతావరణం' : 'Weather', icon: CloudSun },
    { id: 'crops', label: isTe ? 'తెగుళ్ళు' : 'Diseases', icon: Leaf },
    { id: 'alerts', label: isTe ? 'అలర్ట్స్' : 'Alerts', icon: Bell, badge: unreadCount },
    { id: 'fields', label: isTe ? 'పొలాలు' : 'Fields', icon: MapPin },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-subtle bg-[var(--ff-surface)]/95 px-2 py-1.5 backdrop-blur-md shadow-[0_-2px_10px_rgba(0,0,0,0.06)] lg:hidden"
    >
      <div className="mx-auto flex max-w-xl items-center justify-around">
        {items.map(({ id, label, icon: Icon, badge }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-w-[60px] flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#e6f3ec] text-[#163a2b] dark:bg-[#1f3b2e] dark:text-[#7ee2a8]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="h-5 w-5" />
              {badge > 0 && (
                <span className="absolute right-2.5 top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#2f855a] px-1 text-[9px] font-bold text-white">
                  {badge > 9 ? '9+' : badge}
                </span>
              )}
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
