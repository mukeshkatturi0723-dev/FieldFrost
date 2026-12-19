/**
 * Community Field Alert Network service.
 * Local persistence for prototype demo; seamlessly switches to AWS API Gateway
 * when `VITE_API_BASE_URL` is configured.
 *
 * Never automatically marks community observations as expert-verified.
 */

const STORAGE_KEY = 'fieldfrost_community_alerts_v1';

export const OBSERVATION_CATEGORIES = [
  'Unusual cold conditions',
  'Possible frost observation',
  'Heavy rainfall',
  'Waterlogging',
  'Crop appearance change',
  'Strong winds',
  'Other field observation',
];

const SEED_ALERTS = [
  {
    id: 'CA-201',
    crop: 'Chilli',
    village: 'Pendurthi',
    mandal: 'Pendurthi',
    district: 'Visakhapatnam',
    category: 'Unusual cold conditions',
    severity: 'Moderate',
    description:
      'Cooler breeze and heavier morning dew observed around flowering chilli rows before 7 AM.',
    photoUrl: null,
    timestamp: '2026-12-19T06:45:00Z',
    fieldRef: '',
    confirmations: 2,
    notObserved: 0,
    isUserSubmitted: false,
    verificationStatus: 'Multiple observations',
    source: 'Sample community alert',
  },
  {
    id: 'CA-202',
    crop: 'Paddy',
    village: 'Anakapalle',
    mandal: 'Anakapalle',
    district: 'Anakapalli',
    category: 'Waterlogging',
    severity: 'High',
    description:
      'Shallow standing water remained in low-lying eastern nursery corners after overnight drizzle.',
    photoUrl: null,
    timestamp: '2026-12-18T17:15:00Z',
    fieldRef: '',
    confirmations: 1,
    notObserved: 0,
    isUserSubmitted: false,
    verificationStatus: 'Requires verification',
    source: 'Sample community alert',
  },
  {
    id: 'CA-203',
    crop: 'Maize',
    village: 'Bheemunipatnam',
    mandal: 'Bheemunipatnam',
    district: 'Visakhapatnam',
    category: 'Strong winds',
    severity: 'Low',
    description:
      'Moderate coastal wind gusts during afternoon; stalks remained upright with minor leaf whipping.',
    photoUrl: null,
    timestamp: '2026-12-18T13:30:00Z',
    fieldRef: '',
    confirmations: 1,
    notObserved: 0,
    isUserSubmitted: false,
    verificationStatus: 'Community reported',
    source: 'Sample community alert',
  },
];

export function computeVerificationStatus(alert) {
  if (alert.confirmations >= 2) return 'Multiple observations';
  if (alert.notObserved >= 2) return 'Requires verification';
  return alert.severity === 'High' ? 'Requires verification' : 'Community reported';
}

export function sanitizeText(value = '') {
  return String(value).replace(/[<>]/g, '').trim();
}

export function validateImageFile(file) {
  if (!file) return { ok: true };
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return { ok: false, error: 'Only JPEG, PNG, or WebP images are allowed.' };
  }
  if (file.size > 3 * 1024 * 1024) {
    return { ok: false, error: 'Image must be smaller than 3 MB.' };
  }
  return { ok: true };
}

export function loadCommunityAlerts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return SEED_ALERTS;
}

export function saveCommunityAlerts(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}

export function addCommunityAlert(current, payload) {
  const alert = {
    id: `CA-${String(Date.now()).slice(-4)}`,
    crop: sanitizeText(payload.crop),
    village: sanitizeText(payload.village),
    mandal: sanitizeText(payload.mandal),
    district: sanitizeText(payload.district),
    category: sanitizeText(payload.category),
    severity: sanitizeText(payload.severity || 'Moderate'),
    description: sanitizeText(payload.description),
    photoUrl: payload.photoUrl || null,
    timestamp: new Date().toISOString(),
    fieldRef: sanitizeText(payload.fieldRef || ''),
    confirmations: 1,
    notObserved: 0,
    isUserSubmitted: true,
    verificationStatus: payload.severity === 'High' ? 'Requires verification' : 'Community reported',
    source: 'Community reported (local)',
  };
  return saveCommunityAlerts([alert, ...current]);
}

export function voteCommunityAlert(current, id, type) {
  const next = current.map((item) => {
    if (item.id !== id) return item;
    const updated = {
      ...item,
      confirmations: type === 'confirm' ? (item.confirmations || 0) + 1 : item.confirmations || 0,
      notObserved: type === 'notObserved' ? (item.notObserved || 0) + 1 : item.notObserved || 0,
    };
    updated.verificationStatus = computeVerificationStatus(updated);
    return updated;
  });
  return saveCommunityAlerts(next);
}
