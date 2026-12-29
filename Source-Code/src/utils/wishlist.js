export const WISHLIST_KEY = "comparebuy_wishlist_v1";

function sanitizeWishlist(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => item && typeof item === "object" && item.id && item.name);
}

export function loadWishlist() {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    return raw ? sanitizeWishlist(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function saveWishlist(items) {
  if (typeof window === "undefined" || !window.localStorage) return false;
  try {
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(sanitizeWishlist(items)));
    return true;
  } catch {
    return false;
  }
}
