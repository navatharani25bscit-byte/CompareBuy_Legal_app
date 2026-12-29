const SESSION_KEY = "comparebuy_session";

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(email, remember = true, nameOverride = "") {
  const clean = email.trim();
  const fallbackName = clean.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const displayName = nameOverride.trim() || fallbackName;
  const session = { email: clean, name: displayName, loginAt: new Date().toISOString() };
  try {
    if (remember) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore storage errors in restricted environments
  }
  return session;
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function updateSessionName(name) {
  const clean = (name || "").trim();
  if (!clean) return null;
  try {
    for (const store of [localStorage, sessionStorage]) {
      const raw = store.getItem(SESSION_KEY);
      if (!raw) continue;
      const current = JSON.parse(raw);
      const next = { ...current, name: clean };
      store.setItem(SESSION_KEY, JSON.stringify(next));
      return next;
    }
  } catch {
    return null;
  }
  return null;
}
