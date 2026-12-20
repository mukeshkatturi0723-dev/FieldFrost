import { CloudSun, Home, IndianRupee, Leaf, MapPin, ShieldCheck, Sprout } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

/**
 * Clean primary desktop sidebar for FieldFrost:
 * Home · Weather · Disease Intelligence · Alerts · My Fields
 * Shows Admin Dashboard link strictly when `isAdmin` is true.
 */
export default function Sidebar({ activeTab, onSelectTab, unreadCount = 0, isAdmin = false }) {
  const { language } = useLanguage();
  const isTe = language === 'te';

  const navItems = [
    { id: 'dashboard', label: isTe ? 'హోమ్' : 'Home', icon: Home },
    { id: 'weather', label: isTe ? 'వాతావరణం' : 'Weather', icon: CloudSun },
    { id: 'crops', label: isTe ? 'తెగుళ్ళ సమాచారం' : 'Disease Intelligence', icon: Leaf },
    { id: 'market', label: isTe ? 'మార్కెట్ ధరలు' : 'Market Prices', icon: IndianRupee },
    { id: 'fields', label: isTe ? 'నా పొలాలు' : 'My Fields', icon: MapPin },
    ...(isAdmin
      ? [{ id: 'admin', label: isTe ? 'అడ్మిన్' : 'Administration', icon: ShieldCheck }]
      : []),
  ];

  return (
    <aside
      aria-label="Primary navigation"
      className="hidden w-60 shrink-0 flex-col bg-[#163a2b] text-white dark:bg-[#0d2219] lg:flex"
    >
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2f855a] text-white">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-semibold leading-tight">FieldFrost</p>
            <p className="text-[10px] text-[#b9d4c6]">Family Guardian</p>
          </div>
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {navItems.map(({ id, label, icon: Icon, badge }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#2f855a] text-white shadow-sm'
                  : 'text-[#cde0d6] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span className="truncate">{label}</span>
              </span>
              {badge > 0 && (
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#163a2b]">
                  {badge > 9 ? '9+' : badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={() => onSelectTab('family')}
          className={`w-full rounded-xl px-3.5 py-3 text-left text-xs transition-colors cursor-pointer ${
            activeTab === 'family'
              ? 'bg-[#2f855a] text-white'
              : 'bg-[#0f291e]/80 text-[#e6f3ec] hover:bg-[#0f291e]'
          }`}
        >
          <p className="font-semibold">Family Guardian</p>
          <p className="mt-0.5 text-[11px] opacity-80">
            Protecting Every Field, Connecting Every Family.
          </p>
        </button>
      </div>
    </aside>
  );
}
