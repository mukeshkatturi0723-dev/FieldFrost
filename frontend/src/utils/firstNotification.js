import { buildMorningBriefing } from './morningBriefing.js';

const SENT_KEY_PREFIX = 'fieldfrost_first_notif_sent_v1';

function getSentKey(userId) {
  return `${SENT_KEY_PREFIX}_${userId || 'default'}`;
}

export function isStandaloneInstalled() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true
  );
}

export function hasSentFirstNotification(userId) {
  try {
    return localStorage.getItem(getSentKey(userId)) === '1';
  } catch {
    return false;
  }
}

export function markFirstNotificationSent(userId) {
  try {
    localStorage.setItem(getSentKey(userId), '1');
  } catch {
    // ignore storage errors
  }
}

/**
 * Plays a gentle 3-note chime (C5 -> E5 -> G5) using Web Audio API.
 * Safe and zero-dependency; silently skips if audio is blocked by autoplay policy.
 */
export function playNotificationChime() {
  if (typeof window === 'undefined') return false;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return false;

  try {
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.4);
    });

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    setTimeout(() => ctx.close().catch(() => {}), 1000);
    return true;
  } catch {
    return false;
  }
}

export async function requestNotificationPermissionSafe() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission || 'default';
  }
}

/**
 * Fires the first FieldFrost notification (OS notification bar + sound + chime)
 * built from the farmer's added fields, nearest market rates, alerts, and climate.
 */
export async function sendFirstFieldNotification({
  userId,
  userName,
  language = 'en',
  activeLocation,
  fields = [],
  alerts = [],
  weather = null,
  convertTemp,
  tempUnit,
}) {
  if (!fields || fields.length === 0) return { sent: false, reason: 'no_fields' };
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { sent: false, reason: 'unsupported' };
  }
  if (Notification.permission !== 'granted') {
    return { sent: false, reason: 'permission_needed', permission: Notification.permission };
  }

  const briefing = buildMorningBriefing({
    language,
    userName,
    activeLocation,
    fields,
    alerts,
    weather,
    convertTemp,
    tempUnit,
  });

  const fieldNames = briefing.fieldItems.map((i) => i.name).slice(0, 3).join(', ');
  const firstItem = briefing.fieldItems[0];
  const title = firstItem
    ? `FieldFrost: ${firstItem.name} ₹${firstItem.currentPrice}/kg`
    : 'FieldFrost Farm Update Ready';

  const bodyParts = [];
  if (briefing.fieldItems.length > 0) {
    bodyParts.push(
      briefing.fieldItems
        .slice(0, 2)
        .map((i) => `${i.name}: ₹${i.currentPrice}/kg (${i.adviceType === 'wait' ? 'may rise' : i.adviceType === 'sell' ? 'may fall' : 'steady'})`)
        .join(' · ')
    );
  }
  if (briefing.hasDangerAlert) {
    bodyParts.push(briefing.alertText);
  } else if (briefing.climateText) {
    bodyParts.push(briefing.climateText);
  }
  const body = bodyParts.join('\n') || `Tracking ${fieldNames || 'your fields'} — open FieldFrost for full details.`;

  const options = {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: 'fieldfrost-first-briefing',
    renotify: true,
    silent: false, // let Android / OS play default notification sound
    vibrate: [200, 100, 200],
    data: { url: '/' },
  };

  playNotificationChime();

  let shown = false;
  if ('serviceWorker' in navigator) {
    try {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((resolve) => setTimeout(() => resolve(null), 2000)),
      ]);
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        shown = true;
      }
    } catch {
      // fall through to window.Notification
    }
  }

  if (!shown) {
    try {
      // Fallback for browsers where SW registration isn't ready yet
      new Notification(title, options);
      shown = true;
    } catch {
      return { sent: false, reason: 'show_failed' };
    }
  }

  markFirstNotificationSent(userId);
  return { sent: true, title, body };
}
