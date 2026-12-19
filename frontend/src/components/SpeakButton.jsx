import { useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  isSpeechSynthesisSupported,
  speakText,
  stopSpeech,
} from '../services/voiceService.js';

export default function SpeakButton({
  text,
  fallbackText = '',
  label,
  size = 'sm',
  className = '',
}) {
  const { locale, speechRate, t } = useLanguage();
  const { showToast } = useToast();
  const [speaking, setSpeaking] = useState(false);

  const handleToggle = (e) => {
    e.stopPropagation();
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }

    if (!isSpeechSynthesisSupported()) {
      showToast(t('voiceNoVoiceInstalled'), 'warning');
      return;
    }

    setSpeaking(true);
    const res = speakText(text, {
      locale,
      fallbackText: fallbackText || text,
      rate: speechRate,
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });

    if (!res.ok) {
      setSpeaking(false);
      showToast(t('voiceNoVoiceInstalled'), 'warning');
    }
  };

  const sizeClass =
    size === 'lg'
      ? 'px-4 py-2.5 text-sm rounded-xl'
      : size === 'icon'
      ? 'h-9 w-9 rounded-xl p-0 justify-center'
      : 'px-3 py-1.5 text-xs rounded-xl';

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`inline-flex shrink-0 items-center gap-1.5 border border-subtle bg-[var(--ff-surface)] font-medium text-[#163a2b] transition-colors hover:bg-[#e6f3ec] dark:text-[#7ee2a8] dark:hover:bg-[#1f3b2e] cursor-pointer ${sizeClass} ${className}`}
      aria-label={speaking ? t('voiceStop') : label || t('voicePlay')}
      title={speaking ? t('voiceStop') : label || t('voicePlay')}
    >
      {speaking ? (
        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Volume2 className="h-4 w-4" aria-hidden="true" />
      )}
      {size !== 'icon' && (
        <span>{speaking ? t('voiceStop') : label || t('voicePlay')}</span>
      )}
    </button>
  );
}
