import {
  Bell,
  CloudSun,
  IndianRupee,
  Leaf,
  LogIn,
  MapPin,
  MessageSquare,
  Sprout,
  UserPlus,
  X,
} from 'lucide-react';

const STEPS = [
  {
    icon: UserPlus,
    title: '1. Create Account & Verify OTP',
    desc: 'Register with your name, email, phone, and password. Enter the 6-digit email OTP sent by Amazon Cognito to activate your farmer account.',
  },
  {
    icon: LogIn,
    title: '2. Sign In Securely',
    desc: 'Log in from any phone or computer. Your fields and records stay private and protected to your account.',
  },
  {
    icon: MapPin,
    title: '3. Add Your Fields',
    desc: 'Open My Fields to add your crop (Paddy, Lemon, Oil Palm, Chilli, etc.), village location, and farm size.',
  },
  {
    icon: CloudSun,
    title: '4. Check Climate & Frost Risk',
    desc: 'See live temperature, humidity, rain probability, and cold-night warnings tailored to your village.',
  },
  {
    icon: IndianRupee,
    title: '5. Nearest Market Prices & Calculator',
    desc: 'View per-kg rates for your added field crops at major nearby markets (like Eluru Lemon Market or Pedavegi Oil Palm Yard), check tomorrow’s estimated rate, and enter Kgs to calculate total value instantly.',
  },
  {
    icon: Leaf,
    title: '6. Solve Diseases & Precautions',
    desc: 'Check common diseases, symptoms, organic remedies, and officer-guided treatments specifically for your added field crops. You can also explore 75+ other Indian crops.',
  },
  {
    icon: Bell,
    title: '7. Alerts & Daily WhatsApp / SMS Prices',
    desc: 'Tap the Bell icon anytime for weather & field alerts. Share your added fields’ daily price summary via WhatsApp or SMS with family in one tap (automated background SMS delivery is planned).',
  },
];

export default function AppTutorialModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FieldFrost App Guide & Tutorial"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-subtle bg-[var(--ff-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 bg-[#163a2b] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2f855a]">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold leading-tight">How to Use FieldFrost</h2>
              <p className="text-xs text-[#cde0d6]">
                Complete step-by-step guide &amp; farmer benefits
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
            aria-label="Close tutorial"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {STEPS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-3 rounded-xl border border-subtle bg-[var(--ff-surface-muted)] p-3.5"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e6f3ec] text-[#163a2b] dark:bg-[#1a3326] dark:text-[#7ee2a8]">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{desc}</p>
              </div>
            </div>
          ))}

          <div className="flex items-start gap-2.5 rounded-xl border border-[#b7dcc6] bg-[#f2f9f5] p-3.5 text-xs text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#cde0d6]">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#2f855a] dark:text-[#7ee2a8]" />
            <span>
              <strong>SMS &amp; WhatsApp Benefit:</strong> Keep your family informed with one-tap
              daily price summaries for your added fields. Free Kisan Helpline:{' '}
              <strong>1800-180-1551</strong>.
            </span>
          </div>
        </div>

        <div className="border-t border-subtle px-5 py-3 text-right">
          <button type="button" onClick={onClose} className="btn-primary px-5 py-2 text-xs">
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
