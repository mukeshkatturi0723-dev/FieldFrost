/**
 * Family Guardian Service — manages registered family farmers, farms, and
 * family contact metadata in local demo persistence.
 *
 * PRIVACY: Phone numbers are stored only in private family records and NEVER
 * exposed in public community observations. Registration requires consent.
 */

const FARMERS_KEY = 'fieldfrost_family_farmers_v1';
const CONTACTS_KEY = 'fieldfrost_family_contacts_v1';

export const RELATIONSHIPS = [
  'Father',
  'Mother',
  'Grandfather',
  'Grandmother',
  'Other family member',
];

export function loadFarmers() {
  try {
    const raw = localStorage.getItem(FARMERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveFarmers(list) {
  try {
    localStorage.setItem(FARMERS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}

export function addFarmer(current, payload) {
  if (!payload.consentGiven) {
    throw new Error('Consent is required before registering another person’s farm or phone number.');
  }
  const farmer = {
    id: `fm-${Date.now()}`,
    fullName: String(payload.fullName || '').trim(),
    relationship: payload.relationship || 'Father',
    phone: String(payload.phone || '').trim(),
    village: String(payload.village || '').trim(),
    mandal: String(payload.mandal || '').trim(),
    district: String(payload.district || '').trim(),
    state: String(payload.state || 'Andhra Pradesh').trim(),
    preferredLanguage: payload.preferredLanguage || 'te',
    consentGiven: true,
    consentTimestamp: new Date().toISOString(),
    farms: [],
    createdAt: new Date().toISOString(),
  };
  return saveFarmers([farmer, ...current]);
}

export function deleteFarmer(current, farmerId) {
  return saveFarmers(current.filter((f) => f.id !== farmerId));
}

export function addFarmToFarmer(current, farmerId, farmPayload) {
  const farm = {
    id: `frm-${Date.now()}`,
    name: String(farmPayload.name || '').trim(),
    village: String(farmPayload.village || '').trim(),
    mandal: String(farmPayload.mandal || '').trim(),
    district: String(farmPayload.district || '').trim(),
    size: Number(farmPayload.size) || 1,
    unit: farmPayload.unit || 'acres',
    createdAt: new Date().toISOString(),
  };
  const next = current.map((f) =>
    f.id === farmerId ? { ...f, farms: [...(f.farms || []), farm] } : f
  );
  return saveFarmers(next);
}

export function loadFamilyContacts() {
  try {
    const raw = localStorage.getItem(CONTACTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addFamilyContact(current, payload) {
  const contact = {
    id: `ct-${Date.now()}`,
    name: String(payload.name || '').trim(),
    relationship: payload.relationship || 'Family member',
    phone: String(payload.phone || '').trim(),
    consentGiven: Boolean(payload.consentGiven),
  };
  const next = [contact, ...current];
  try {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
