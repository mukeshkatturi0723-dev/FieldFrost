import { buildMorningBriefing } from './morningBriefing.js';

const SENT_KEY_PREFIX = 'fieldfrost_first_notif_sent_v1';
const SLOT_KEY_PREFIX = 'fieldfrost_daily_slot_v1';

/**
 * Three daily notification slots (local device time).
 * - Morning (7:00 AM): Greeting, field prices, wait/sell advice, climate & alerts
 * - Afternoon (1:00 PM): Midday market check, climate/rain check & alerts
 * - Evening (6:00 PM): Tomorrow price prediction, night climate & alerts
 */
export const DAILY_NOTIFICATION_SLOTS = [
  { id: 'morning', label: 'Morning Briefing', timeLabel: '7:00 AM', hour: 7 },
  { id: 'afternoon', label: 'Afternoon Update', timeLabel: '1:00 PM', hour: 13 },
  { id: 'evening', label: 'Evening Forecast', timeLabel: '6:00 PM', hour: 18 },
];

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getSentKey(userId) {
  return `${SENT_KEY_PREFIX}_${userId || 'default'}`;
}

function getSlotKey(userId, slotId, dateKey) {
  return `${SLOT_KEY_PREFIX}_${userId || 'default'}_${dateKey}_${slotId}`;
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

export function hasSentDailySlot(userId, slotId, dateKey = getLocalDateKey()) {
  try {
    return localStorage.getItem(getSlotKey(userId, slotId, dateKey)) === '1';
  } catch {
    return false;
  }
}

export function markDailySlotSent(userId, slotId, dateKey = getLocalDateKey()) {
  try {
    localStorage.setItem(getSlotKey(userId, slotId, dateKey), '1');
  } catch {
    // ignore storage errors
  }
}

export function getDueDailySlot(now = new Date()) {
  const hour = now.getHours();
  for (let i = DAILY_NOTIFICATION_SLOTS.length - 1; i >= 0; i -= 1) {
    if (hour >= DAILY_NOTIFICATION_SLOTS[i].hour) {
      return DAILY_NOTIFICATION_SLOTS[i];
    }
  }
  return null;
}

export function getTodaySlotStatuses(userId) {
  const dateKey = getLocalDateKey();
  return DAILY_NOTIFICATION_SLOTS.map((slot) => ({
    ...slot,
    sentToday: hasSentDailySlot(userId, slot.id, dateKey),
  }));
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

function buildSlotMessage(slotId, briefing) {
  const topItems = briefing.fieldItems.slice(0, 2);
  const priceSummary = topItems
    .map((i) => {
      const hint =
        i.adviceType === 'wait' ? 'may rise' : i.adviceType === 'sell' ? 'may fall' : 'steady';
      return `${i.name}: ₹${i.currentPrice}/kg (tmrw ₹${i.predictedTomorrowPrice}/kg, ${hint})`;
    })
    .join(' · ');

  if (slotId === 'afternoon') {
    const title = topItems[0]
      ? `FieldFrost Afternoon: ${topItems[0].name} ₹${topItems[0].currentPrice}/kg`
      : 'FieldFrost Afternoon Update';
    const parts = [priceSummary, briefing.hasDangerAlert ? briefing.alertText : briefing.climateText]
      .filter(Boolean);
    return { title, body: parts.join('\n') || 'Check midday weather and mandi prices.' };
  }

  if (slotId === 'evening') {
    const title = topItems[0]
      ? `FieldFrost Evening: ${topItems[0].name} Est. Tmrw ₹${topItems[0].predictedTomorrowPrice}/kg`
      : 'FieldFrost Evening Summary';
    const parts = [
      topItems
        .map((i) => `${i.name}: Tmrw ₹${i.predictedTomorrowPrice}/kg (${i.adviceType === 'wait' ? 'wait' : i.adviceType === 'sell' ? 'sell early' : 'steady'})`)
        .join(' · '),
      briefing.hasDangerAlert ? briefing.alertText : briefing.climateText,
    ].filter(Boolean);
    return { title, body: parts.join('\n') || 'Review tomorrow’s predicted prices & night weather.' };
  }

  // Morning (default / first notification)
  const title = topItems[0]
    ? `FieldFrost Morning: ${topItems[0].name} ₹${topItems[0].currentPrice}/kg`
    : 'FieldFrost Morning Briefing';
  const parts = [
    priceSummary,
    briefing.hasDangerAlert ? briefing.alertText : briefing.climateText,
  ].filter(Boolean);
  return { title, body: parts.join('\n') || 'Open FieldFrost for your daily prices and weather.' };
}

/**
 * Displays a notification (OS notification bar + sound + chime) for a specific daily slot.
 */
export async function sendSlotNotification({
  slotId = 'morning',
  userId,
  userName,
  language = 'en',
  activeLocation,
  fields = [],
  alerts = [],
  weather = null,
  convertTemp,
  tempUnit,
  markSent = true,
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

  const { title, body } = buildSlotMessage(slotId, briefing);

  const options = {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: `fieldfrost-daily-${slotId}`,
    renotify: true,
    silent: false,
    vibrate: [200, 100, 200],
    data: { url: '/', slotId },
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
      // fall through
    }
  }

  if (!shown) {
    try {
      new Notification(title, options);
      shown = true;
    } catch {
      return { sent: false, reason: 'show_failed' };
    }
  }

  if (markSent) {
    markFirstNotificationSent(userId);
    markDailySlotSent(userId, slotId);
  }
  return { sent: true, slotId, title, body };
}

/**
 * Fires the first FieldFrost notification right after install + fields added.
 */
export async function sendFirstFieldNotification(params) {
  const due = getDueDailySlot() || DAILY_NOTIFICATION_SLOTS[0];
  return sendSlotNotification({ ...params, slotId: due.id, markSent: true });
}
