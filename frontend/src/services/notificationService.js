import { INITIAL_DEMO_NOTIFICATIONS } from '../data/mockNotifications.js';
import {
  IS_LIVE_BACKEND_CONFIGURED,
  fetchBackendNotifications,
} from './api.js';

const STORAGE_KEY = 'fieldfrost_notifications';
const PREFS_KEY = 'fieldfrost_notification_prefs';

export const DEFAULT_NOTIFICATION_PREFS = {
  weather: true,
  risk: true,
  report: true,
  general: true,
  dailyPrices: true,
};

/**
 * Fetch notifications from the authenticated backend when live mode is configured.
 * Separates retrieval from read status, delivery channels, and local preferences.
 */
export async function fetchLiveNotifications(options = {}) {
  if (!IS_LIVE_BACKEND_CONFIGURED) {
    return {
      mode: 'demo',
      isSampleData: true,
      notifications: loadNotifications(),
      nextToken: null,
    };
  }

  const res = await fetchBackendNotifications(options);
  return {
    mode: 'live',
    isSampleData: false,
    notifications: res.notifications || [],
    nextToken: res.nextToken || null,
  };
}

export function loadNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return INITIAL_DEMO_NOTIFICATIONS;
}

export function saveNotifications(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}

export function resetDemoNotifications() {
  return saveNotifications(INITIAL_DEMO_NOTIFICATIONS);
}

export function loadNotificationPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      return { ...DEFAULT_NOTIFICATION_PREFS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_NOTIFICATION_PREFS };
}

export function saveNotificationPrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
  return prefs;
}
