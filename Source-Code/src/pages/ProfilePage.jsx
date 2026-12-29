import { useEffect, useState } from "react";
import { evaluateOptions, bestOption, formatCurrency } from "../utils/compare";

const PREFS_KEY = "comparebuy_profile_prefs_v1";

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

export default function ProfilePage({
  session,
  records = [],
  wishlist = [],
  onBack,
  onNavigate,
  onOpenLogin,
  onOpenRegister,
  onLogout,
  onUpdateName,
}) {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [displayName, setDisplayName] = useState(() => session?.name || prefs.displayName || "");
  const [language, setLanguage] = useState(() => prefs.language || "en");
  const [defaultBudget, setDefaultBudget] = useState(() => prefs.defaultBudget || "25000");
  const [budgetAlerts, setBudgetAlerts] = useState(() => prefs.budgetAlerts !== false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(""), 3500);
    return () => clearTimeout(timer);
  }, [feedback]);

  const accountLabel = displayName.trim() || session?.email?.split("@")[0] || "Guest Shopper";
  const initials = accountLabel
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const bestTotalSum = records.reduce((sum, record) => {
    const winner = bestOption(evaluateOptions(record.options || [], record.budget));
    return sum + (winner ? winner.total : 0);
  }, 0);

  function handleSave(e) {
    e.preventDefault();
    const cleanName = displayName.trim();
    if (!cleanName) {
      setFeedback("Please enter a display name before saving.");
      return;
    }
    if (session) {
      onUpdateName(cleanName);
    }
    const nextPrefs = { ...prefs, displayName: cleanName, language, defaultBudget, budgetAlerts };
    const ok = savePrefs(nextPrefs);
    setPrefs(nextPrefs);
    setFeedback(ok ? "Profile and preferences saved on this device." : "Could not write to browser storage.");
  }

  return (
    <section className="subpage profile-page">
      <div className="container">
        <div className="subpage-top">
          <div>
            <button type="button" className="subpage-back" onClick={onBack}>
              <span aria-hidden="true">←</span> Back to Home
            </button>
            <p className="eyebrow">Profile</p>
            <h1>Your Profile</h1>
            <p className="section-lead">
              Manage your display name and shopping preferences, and see a quick summary of your CompareBuy activity. Data stays on your device.
            </p>
          </div>
        </div>

        <div className="pf-layout">
          <div className="pf-left">
            <div className="card pf-card">
              <div className="pf-identity">
                <span className="pf-avatar" aria-hidden="true">{initials || "CS"}</span>
                <div>
                  <h2>{accountLabel}</h2>
                  <p className="pf-email">{session?.email || "Browsing as guest (no account needed)"}</p>
                  <span className={`pf-status ${session ? "signed-in" : "guest"}`}>
                    {session ? "Signed in locally" : "Guest mode"}
                  </span>
                </div>
              </div>

              {session ? (
                <div className="pf-session-actions">
                  <span className="pf-signed-since">
                    Signed in {session.loginAt ? new Date(session.loginAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""}
                  </span>
                  <button type="button" className="btn btn-ghost btn-small danger" onClick={onLogout}>Sign out</button>
                </div>
              ) : (
                <div className="pf-guest-box">
                  <p>Sign in or create a free local account to personalize your CompareBuy experience.</p>
                  <div className="pf-session-actions">
                    <button type="button" className="btn btn-outline-teal btn-small" onClick={onOpenLogin}>Sign In</button>
                    <button type="button" className="btn btn-primary btn-small" onClick={onOpenRegister}>Create Account</button>
                  </div>
                </div>
              )}
            </div>

            <form className="card pf-card" onSubmit={handleSave}>
              <h2>Profile &amp; preferences</h2>
              <p className="pf-card-sub">Saved in your browser's local storage.</p>

              <label className="pf-field">
                <span>Display name</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  maxLength={60}
                />
              </label>

              <div className="pf-field-grid">
                <label className="pf-field">
                  <span>Preferred language</span>
                  <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                  </select>
                </label>
                <label className="pf-field">
                  <span>Default budget (₹)</span>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={defaultBudget}
                    onChange={(e) => setDefaultBudget(e.target.value)}
                  />
                </label>
              </div>

              <label className="pf-checkbox">
                <input
                  type="checkbox"
                  checked={budgetAlerts}
                  onChange={(e) => setBudgetAlerts(e.target.checked)}
                />
                <span>Highlight offers that exceed my budget when comparing</span>
              </label>

              <div className="pf-save-row">
                <button type="submit" className="btn btn-primary">Save Changes</button>
                {feedback && <span className="pf-feedback" role="status">{feedback}</span>}
              </div>
            </form>
          </div>

          <div className="pf-right">
            <div className="card pf-card">
              <h2>My activity snapshot</h2>
              <div className="pf-stats-list">
                <div>
                  <span>Purchase records saved</span>
                  <strong>{records.length}</strong>
                </div>
                <div>
                  <span>Wishlist items</span>
                  <strong>{wishlist.length}</strong>
                </div>
                <div>
                  <span>Value of best deals saved</span>
                  <strong>{formatCurrency(bestTotalSum)}</strong>
                </div>
              </div>
            </div>

            <div className="card pf-card">
              <h2>Quick shortcuts</h2>
              <div className="pf-shortcuts">
                <button type="button" className="pf-shortcut" onClick={() => onNavigate("history")}>
                  <span>Purchases &amp; Records</span><span aria-hidden="true">→</span>
                </button>
                <button type="button" className="pf-shortcut" onClick={() => onNavigate("wishlist")}>
                  <span>Wishlist</span><span aria-hidden="true">→</span>
                </button>
                <button type="button" className="pf-shortcut" onClick={() => onNavigate("analytics")}>
                  <span>Analytics</span><span aria-hidden="true">→</span>
                </button>
                <button type="button" className="pf-shortcut" onClick={() => onNavigate("compare")}>
                  <span>Compare Prices</span><span aria-hidden="true">→</span>
                </button>
                <button type="button" className="pf-shortcut" onClick={() => onNavigate("awareness")}>
                  <span>Legal Awareness</span><span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
