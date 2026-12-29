export const STORAGE_KEY = "comparebuy_records_v1";

function sanitizeRecords(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => item && typeof item === "object" && item.id && item.product);
}

export function loadRecords() {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitizeRecords(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveRecords(records) {
  if (typeof window === "undefined" || !window.localStorage) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeRecords(records)));
    return true;
  } catch {
    return false;
  }
}

export function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
