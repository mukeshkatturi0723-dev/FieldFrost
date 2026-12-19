import { INITIAL_DEMO_FIELDS } from '../data/mockFields.js';

const STORAGE_KEY = 'fieldfrost_fields';

export function loadFields() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return INITIAL_DEMO_FIELDS;
}

export function saveFields(fields) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fields));
  } catch {
    // ignore
  }
  return fields;
}

export function createField(fields, payload) {
  const newField = {
    id: `fld-${Date.now()}`,
    name: payload.name.trim(),
    cropId: payload.cropId,
    location: payload.location.trim(),
    size: Number(payload.size),
    unit: payload.unit || 'acres',
    notes: payload.notes?.trim() || '',
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  return saveFields([newField, ...fields]);
}

export function updateField(fields, id, payload) {
  const next = fields.map((f) =>
    f.id === id
      ? {
          ...f,
          name: payload.name.trim(),
          cropId: payload.cropId,
          location: payload.location.trim(),
          size: Number(payload.size),
          unit: payload.unit || f.unit,
          notes: payload.notes?.trim() || '',
          updatedAt: new Date().toISOString().slice(0, 10),
        }
      : f
  );
  return saveFields(next);
}

export function deleteField(fields, id) {
  return saveFields(fields.filter((f) => f.id !== id));
}
