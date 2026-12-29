import { useEffect, useMemo, useRef, useState } from "react";
import { evaluateOptions, bestOption, calcPriceBreakdown, formatCurrency, roundMoney } from "../utils/compare";
import { STORAGE_KEY } from "../utils/storage";
import { WISHLIST_KEY } from "../utils/wishlist";
import { DRAFT_STORAGE_KEY, sanitizeDraftForm } from "../utils/complaintDrafts";
import {
  ACTIVE_COMPARISON_KEY,
  clearActiveComparison,
  exportComparisonsCsv,
  exportRecordsCsv,
  exportRecordsPdf,
} from "../utils/exportData";

const PREFS_KEY = "comparebuy_profile_prefs_v1";
const QUIZ_BEST_KEY = "comparebuy_quiz_best_v1";
const GST_OPTIONS = ["0", "5", "12", "18", "28"];

const DEFAULT_PREFS = {
  displayName: "",
  phone: "",
  cityState: "",
  email: "",
  language: "en",
  defaultBudget: "25000",
  defaultGst: "18",
  budgetAlerts: true,
  warrantyReminders: true,
  confirmDeletes: true,
  density: "comfortable",
};

function sanitizePrefs(input) {
  const out = { ...DEFAULT_PREFS };
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  for (const key of ["displayName", "phone", "cityState", "email", "defaultBudget"]) {
    const val = input[key];
    if (val !== undefined && val !== null && typeof val !== "object" && typeof val !== "function") {
      out[key] = String(val);
    }
  }
  if (GST_OPTIONS.includes(String(input.defaultGst))) out.defaultGst = String(input.defaultGst);
  if (input.density === "compact" || input.density === "comfortable") out.density = input.density;
  out.budgetAlerts = typeof input.budgetAlerts === "boolean" ? input.budgetAlerts : DEFAULT_PREFS.budgetAlerts;
  out.warrantyReminders = typeof input.warrantyReminders === "boolean" ? input.warrantyReminders : DEFAULT_PREFS.warrantyReminders;
  out.confirmDeletes = typeof input.confirmDeletes === "boolean" ? input.confirmDeletes : DEFAULT_PREFS.confirmDeletes;
  out.language = "en";
  return out;
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? sanitizePrefs(JSON.parse(raw)) : { ...DEFAULT_PREFS };
  } catch {
    return { ...DEFAULT_PREFS };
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

function readRawSizeBytes(key) {
  try {
    const val = localStorage.getItem(key);
    return val ? val.length * 2 : 0;
  } catch {
    return 0;
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function readJsonSafe(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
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
  onReplaceRecords,
  onReplaceWishlist,
  onNotify,
}) {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [displayName, setDisplayName] = useState(() => (typeof session?.name === "string" && session.name) || prefs.displayName || "");
  const [email, setEmail] = useState(() => (typeof session?.email === "string" && session.email) || prefs.email || "");
  const [phone, setPhone] = useState(() => prefs.phone || "");
  const [cityState, setCityState] = useState(() => prefs.cityState || "");
  const [language] = useState("en");
  const [defaultBudget, setDefaultBudget] = useState(() => prefs.defaultBudget || "25000");
  const [defaultGst, setDefaultGst] = useState(() => String(prefs.defaultGst ?? "18"));
  const [budgetAlerts, setBudgetAlerts] = useState(() => prefs.budgetAlerts !== false);
  const [warrantyReminders, setWarrantyReminders] = useState(() => prefs.warrantyReminders !== false);
  const [confirmDeletes, setConfirmDeletes] = useState(() => prefs.confirmDeletes !== false);
  const [density, setDensity] = useState(() => prefs.density || "comfortable");
  const [feedback, setFeedback] = useState("");
  const [dataFeedback, setDataFeedback] = useState("");
  const [confirmAction, setConfirmAction] = useState("");
  const [storageTick, setStorageTick] = useState(0);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(""), 3800);
    return () => clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (!dataFeedback) return undefined;
    const timer = setTimeout(() => setDataFeedback(""), 4500);
    return () => clearTimeout(timer);
  }, [dataFeedback]);

  const accountLabel = String(displayName || "").trim() || (typeof session?.email === "string" ? session.email.split("@")[0] : "") || "Guest Shopper";
  const initials = accountLabel
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const snapshot = useMemo(() => {
    let bestTotalSum = 0;
    let totalSaved = 0;
    records.forEach((record) => {
      if (!record || typeof record !== "object") return;
      const ev = evaluateOptions(record.options || [], record.budget);
      const winner = bestOption(ev);
      if (winner) {
        bestTotalSum += winner.total;
        const maxT = Math.max(...ev.map((o) => o.total));
        if (maxT > winner.total) totalSaved += maxT - winner.total;
      } else {
        bestTotalSum += calcPriceBreakdown(record || {}).total;
      }
    });
    return {
      bestTotalSum: roundMoney(bestTotalSum),
      totalSaved: roundMoney(totalSaved),
    };
  }, [records]);

  const storageInfo = useMemo(() => {
    const recBytes = readRawSizeBytes(STORAGE_KEY);
    const wlBytes = readRawSizeBytes(WISHLIST_KEY);
    const draftBytes = readRawSizeBytes(DRAFT_STORAGE_KEY);
    const prefsBytes = readRawSizeBytes(PREFS_KEY);
    const quizBytes = readRawSizeBytes(QUIZ_BEST_KEY);
    const activeCompBytes = readRawSizeBytes(ACTIVE_COMPARISON_KEY);
    const totalBytes = recBytes + wlBytes + draftBytes + prefsBytes + quizBytes + activeCompBytes;
    const hasDraft = draftBytes > 0;
    const quizBest = (() => {
      try {
        const n = Number(localStorage.getItem(QUIZ_BEST_KEY) || 0);
        return Number.isFinite(n) ? n : 0;
      } catch {
        return 0;
      }
    })();
    return {
      recBytes,
      wlBytes,
      draftBytes,
      prefsBytes,
      quizBytes,
      activeCompBytes,
      totalBytes,
      hasDraft,
      quizBest,
      usagePct: Math.min(100, Math.max(totalBytes > 0 ? 3 : 0, (totalBytes / (512 * 1024)) * 100)),
    };
    // storageTick explicitly refreshes byte counts after localStorage writes/clears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records.length, wishlist.length, storageTick]);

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
    const nextPrefs = {
      ...prefs,
      displayName: cleanName,
      email: email.trim(),
      phone: phone.trim(),
      cityState: cityState.trim(),
      language: "en",
      defaultBudget,
      defaultGst,
      budgetAlerts,
      warrantyReminders,
      confirmDeletes,
      density,
      updatedAt: new Date().toISOString(),
    };
    const ok = savePrefs(nextPrefs);
    setPrefs(nextPrefs);
    setStorageTick((t) => t + 1);
    setFeedback(ok ? "Profile and settings saved on this device." : "Could not write to browser storage.");
    if (ok && onNotify) onNotify("Profile and preferences updated.", { label: "Profile", id: "profile" });
  }

  function handleResetPrefs() {
    const next = { ...DEFAULT_PREFS, displayName: session?.name || "" };
    setDisplayName(next.displayName);
    setEmail(session?.email || "");
    setPhone("");
    setCityState("");
    setDefaultBudget(next.defaultBudget);
    setDefaultGst(next.defaultGst);
    setBudgetAlerts(next.budgetAlerts);
    setWarrantyReminders(next.warrantyReminders);
    setConfirmDeletes(next.confirmDeletes);
    setDensity(next.density);
    savePrefs(next);
    setPrefs(next);
    setStorageTick((t) => t + 1);
    setFeedback("Preferences reset to default values.");
  }

  function handleExportJson() {
    const payload = {
      app: "CompareBuy - Legal Awareness",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        records,
        wishlist,
        preferences: prefs,
        complaintDraft: readJsonSafe(DRAFT_STORAGE_KEY, null),
        quizBestScore: storageInfo.quizBest,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `comparebuy-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDataFeedback(`Exported full JSON backup (${records.length} records, ${wishlist.length} wishlist items).`);
  }

  function handleExportCsv() {
    if (!records.length) {
      setDataFeedback("No purchase records available to export as CSV.");
      return;
    }
    exportRecordsCsv(records);
    setDataFeedback(`Exported ${records.length} purchase record${records.length === 1 ? "" : "s"} to CSV.`);
  }

  function handleExportComparisonsCsv() {
    if (!records.length) {
      setDataFeedback("No comparison records available to export as CSV.");
      return;
    }
    exportComparisonsCsv(records);
    setDataFeedback(`Exported detailed comparison offers from ${records.length} record${records.length === 1 ? "" : "s"} to CSV.`);
  }

  function handleExportPdf() {
    const res = exportRecordsPdf(records, "CompareBuy Purchase & Comparison Report");
    setDataFeedback(res.message);
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("Invalid backup root");
        }
        const container =
          parsed.data && typeof parsed.data === "object" && !Array.isArray(parsed.data)
            ? parsed.data
            : parsed;
        const hasRecords = Array.isArray(container.records);
        const hasWishlist = Array.isArray(container.wishlist);
        const hasPrefs = !!(container.preferences && typeof container.preferences === "object" && !Array.isArray(container.preferences));
        const hasDraft = !!(container.complaintDraft && typeof container.complaintDraft === "object" && !Array.isArray(container.complaintDraft));
        const hasQuiz = typeof container.quizBestScore === "number" && Number.isFinite(container.quizBestScore);

        if (container.records !== undefined && !hasRecords) throw new Error("Invalid records");
        if (container.wishlist !== undefined && !hasWishlist) throw new Error("Invalid wishlist");
        if (!hasRecords && !hasWishlist && !hasPrefs && !hasDraft && !hasQuiz) {
          throw new Error("Unrecognized backup file");
        }

        const validRecords = hasRecords
          ? container.records.filter((r) => r && typeof r === "object" && r.id && r.product)
          : null;
        const validWishlist = hasWishlist
          ? container.wishlist.filter((w) => w && typeof w === "object" && w.id && w.name)
          : null;
        if ((validRecords && container.records.length > 0 && validRecords.length === 0) ||
            (validWishlist && container.wishlist.length > 0 && validWishlist.length === 0)) {
          throw new Error("No valid items in backup arrays");
        }

        const sessionName = typeof session?.name === "string" ? session.name : "";
        const sessionEmail = typeof session?.email === "string" ? session.email : "";
        let restoredRec = 0;
        let restoredWl = 0;
        let skipped = 0;

        if (validRecords) {
          skipped += container.records.length - validRecords.length;
          if (onReplaceRecords) {
            onReplaceRecords(validRecords);
          } else {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(validRecords));
          }
          restoredRec = validRecords.length;
        }
        if (validWishlist) {
          skipped += container.wishlist.length - validWishlist.length;
          if (onReplaceWishlist) {
            onReplaceWishlist(validWishlist);
          } else {
            localStorage.setItem(WISHLIST_KEY, JSON.stringify(validWishlist));
          }
          restoredWl = validWishlist.length;
        }
        if (hasPrefs) {
          const merged = sanitizePrefs(container.preferences);
          savePrefs(merged);
          setPrefs(merged);
          setDisplayName(merged.displayName || sessionName);
          setEmail(merged.email || sessionEmail);
          setPhone(merged.phone);
          setCityState(merged.cityState);
          setDefaultBudget(merged.defaultBudget);
          setDefaultGst(merged.defaultGst);
          setBudgetAlerts(merged.budgetAlerts);
          setWarrantyReminders(merged.warrantyReminders);
          setConfirmDeletes(merged.confirmDeletes);
          setDensity(merged.density);
        }
        if (hasDraft) {
          localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(sanitizeDraftForm(container.complaintDraft)));
        }
        if (hasQuiz) {
          const clamped = Math.min(10, Math.max(0, Math.round(container.quizBestScore)));
          localStorage.setItem(QUIZ_BEST_KEY, String(clamped));
        }
        setStorageTick((t) => t + 1);
        const skipNote = skipped > 0 ? ` (${skipped} invalid item${skipped === 1 ? "" : "s"} skipped)` : "";
        setDataFeedback(`Backup imported: ${restoredRec} records, ${restoredWl} wishlist items restored${skipNote}.`);
        if (onNotify) onNotify(`Imported backup (${restoredRec} records, ${restoredWl} wishlist).`, { label: "View history", id: "history" });
      } catch {
        setDataFeedback("Could not import file. Please select a valid CompareBuy JSON backup.");
      }
    };
    reader.readAsText(file);
  }

  function runConfirmedClear(actionId) {
    try {
      if (actionId === "records") {
        if (onReplaceRecords) onReplaceRecords([]);
        else localStorage.removeItem(STORAGE_KEY);
        setDataFeedback("All saved purchase and comparison records cleared.");
      } else if (actionId === "wishlist") {
        if (onReplaceWishlist) onReplaceWishlist([]);
        else localStorage.removeItem(WISHLIST_KEY);
        setDataFeedback("All wishlist items cleared.");
      } else if (actionId === "draft") {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        setDataFeedback("Saved complaint draft cleared.");
      } else if (actionId === "quiz") {
        localStorage.removeItem(QUIZ_BEST_KEY);
        setDataFeedback("Quiz best score reset to 0.");
      } else if (actionId === "activeComp") {
        clearActiveComparison();
        setDataFeedback("Active comparison workspace cleared.");
      } else if (actionId === "all") {
        clearActiveComparison();
        if (onReplaceRecords) onReplaceRecords([]);
        else localStorage.removeItem(STORAGE_KEY);
        if (onReplaceWishlist) onReplaceWishlist([]);
        else localStorage.removeItem(WISHLIST_KEY);
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        localStorage.removeItem(QUIZ_BEST_KEY);
        localStorage.removeItem(PREFS_KEY);
        setPrefs({ ...DEFAULT_PREFS });
        setDisplayName(session?.name || "");
        setEmail(session?.email || "");
        setPhone("");
        setCityState("");
        setDefaultBudget("25000");
        setDefaultGst("18");
        setBudgetAlerts(true);
        setWarrantyReminders(true);
        setConfirmDeletes(true);
        setDensity("comfortable");
        setDataFeedback("All local CompareBuy data has been reset cleanly.");
        if (onNotify) onNotify("All local saved data reset.", { label: "Home", id: "home" });
      }
    } catch {
      setDataFeedback("Unable to modify local storage in this browser.");
    }
    setConfirmAction("");
    setStorageTick((t) => t + 1);
  }

  return (
    <section className="subpage profile-page">
      <div className="container">
        <div className="subpage-top">
          <div>
            <button type="button" className="subpage-back" onClick={onBack}>
              <span aria-hidden="true">←</span> Back to Home
            </button>
            <p className="eyebrow">Profile &amp; Settings</p>
            <h1>Profile, Preferences &amp; Data</h1>
            <p className="section-lead">
              Manage your shopper details, comparison preferences, and local saved data backups. Everything stays privately in your browser on this device.
            </p>
          </div>
          <div className="pfs-top-pill">
            <span>Local Storage</span>
            <strong>{formatBytes(storageInfo.totalBytes)}</strong>
          </div>
        </div>

        <div className="pf-layout">
          <div className="pf-left">
            <div className="card pf-card">
              <div className="pf-identity">
                <span className="pf-avatar" aria-hidden="true">{initials || "CS"}</span>
                <div>
                  <h2>{accountLabel}</h2>
                  <p className="pf-email">{email || session?.email || "Browsing as guest (no account needed)"}</p>
                  {cityState && <p className="pfs-city-line">{cityState}</p>}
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
              <div className="pfs-card-head">
                <div>
                  <h2>User information &amp; preferences</h2>
                  <p className="pf-card-sub">Saved locally in your browser. English-only interface configured.</p>
                </div>
                <button type="button" className="btn btn-ghost btn-small" onClick={handleResetPrefs}>
                  Reset defaults
                </button>
              </div>

              <div className="pf-field-grid">
                <label className="pf-field">
                  <span>Display name *</span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    maxLength={60}
                  />
                </label>
                <label className="pf-field">
                  <span>Contact email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    maxLength={80}
                  />
                </label>
                <label className="pf-field">
                  <span>Phone number</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    maxLength={20}
                  />
                </label>
                <label className="pf-field">
                  <span>City &amp; State</span>
                  <input
                    type="text"
                    value={cityState}
                    onChange={(e) => setCityState(e.target.value)}
                    placeholder="e.g., Bengaluru, Karnataka"
                    maxLength={60}
                  />
                </label>
              </div>

              <div className="pfs-divider" />

              <div className="pf-field-grid">
                <label className="pf-field">
                  <span>Language</span>
                  <select value={language} disabled aria-label="Language (English only)">
                    <option value="en">English (only)</option>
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
                <label className="pf-field">
                  <span>List density</span>
                  <select value={density} onChange={(e) => setDensity(e.target.value)}>
                    <option value="comfortable">Comfortable</option>
                    <option value="compact">Compact</option>
                  </select>
                </label>
                <div className="pf-field">
                  <span>Default GST slab (%)</span>
                  <div className="pfs-gst-row" role="group" aria-label="Default GST slab">
                    {GST_OPTIONS.map((slab) => (
                      <button
                        key={slab}
                        type="button"
                        className={`pfs-gst-chip${defaultGst === slab ? " is-active" : ""}`}
                        onClick={() => setDefaultGst(slab)}
                      >
                        {slab}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pfs-checks">
                <label className="pf-checkbox">
                  <input
                    type="checkbox"
                    checked={budgetAlerts}
                    onChange={(e) => setBudgetAlerts(e.target.checked)}
                  />
                  <span>Highlight offers that exceed my budget when comparing</span>
                </label>
                <label className="pf-checkbox">
                  <input
                    type="checkbox"
                    checked={warrantyReminders}
                    onChange={(e) => setWarrantyReminders(e.target.checked)}
                  />
                  <span>Show warranty &amp; return-window reminders in purchase tips</span>
                </label>
                <label className="pf-checkbox">
                  <input
                    type="checkbox"
                    checked={confirmDeletes}
                    onChange={(e) => setConfirmDeletes(e.target.checked)}
                  />
                  <span>Always ask for confirmation before deleting saved records</span>
                </label>
              </div>

              <div className="pf-save-row">
                <button type="submit" className="btn btn-primary">Save Changes</button>
                {feedback && <span className="pf-feedback" role="status">{feedback}</span>}
              </div>
            </form>

            <div className="card pf-card pfs-data-card">
              <div className="pfs-card-head">
                <div>
                  <h2>Saved data management</h2>
                  <p className="pf-card-sub">Export backups, restore from JSON, or selectively clear browser-stored data.</p>
                </div>
                <span className="pfs-storage-pill">{formatBytes(storageInfo.totalBytes)} used</span>
              </div>

              <div className="pfs-storage-bar" aria-hidden="true">
                <span style={{ width: `${storageInfo.usagePct}%` }} />
              </div>

              <div className="pfs-backup-actions">
                <button type="button" className="btn btn-primary btn-small" onClick={handleExportJson}>
                  Download JSON Backup
                </button>
                <button type="button" className="btn btn-outline-teal btn-small" onClick={handleExportPdf}>
                  Export PDF Report
                </button>
                <button type="button" className="btn btn-outline-teal btn-small" onClick={handleExportCsv}>
                  Export Purchases CSV
                </button>
                <button type="button" className="btn btn-secondary btn-small" onClick={handleExportComparisonsCsv}>
                  Export Comparisons CSV
                </button>
                <button type="button" className="btn btn-secondary btn-small" onClick={() => fileInputRef.current?.click()}>
                  Import JSON Backup
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="pfs-hidden-input"
                  onChange={handleImportFile}
                />
              </div>

              {dataFeedback && (
                <div className="pfs-data-feedback" role="status">{dataFeedback}</div>
              )}

              <div className="pfs-bucket-list">
                {[
                  {
                    id: "records",
                    title: "Purchase & comparison records",
                    meta: `${records.length} record${records.length === 1 ? "" : "s"} · ${formatBytes(storageInfo.recBytes)}`,
                    btn: "Clear records",
                    disabled: records.length === 0,
                  },
                  {
                    id: "wishlist",
                    title: "Saved wishlist items",
                    meta: `${wishlist.length} item${wishlist.length === 1 ? "" : "s"} · ${formatBytes(storageInfo.wlBytes)}`,
                    btn: "Clear wishlist",
                    disabled: wishlist.length === 0,
                  },
                  {
                    id: "draft",
                    title: "Complaint draft autosave",
                    meta: `${storageInfo.hasDraft ? "Draft saved" : "Empty"} · ${formatBytes(storageInfo.draftBytes)}`,
                    btn: "Clear draft",
                    disabled: !storageInfo.hasDraft,
                  },
                  {
                    id: "activeComp",
                    title: "Active comparison workspace",
                    meta: `${storageInfo.activeCompBytes > 0 ? "Draft saved" : "Empty"} · ${formatBytes(storageInfo.activeCompBytes)}`,
                    btn: "Clear draft",
                    disabled: storageInfo.activeCompBytes === 0,
                  },
                  {
                    id: "quiz",
                    title: "Consumer rights quiz best score",
                    meta: `Best: ${storageInfo.quizBest}/10 · ${formatBytes(storageInfo.quizBytes)}`,
                    btn: "Reset score",
                    disabled: storageInfo.quizBest === 0,
                  },
                ].map((bucket) => (
                  <div className="pfs-bucket-row" key={bucket.id}>
                    <div>
                      <strong>{bucket.title}</strong>
                      <small>{bucket.meta}</small>
                    </div>
                    {confirmAction === bucket.id ? (
                      <div className="pfs-confirm-inline">
                        <button type="button" className="btn btn-primary btn-small pfs-danger-btn" onClick={() => runConfirmedClear(bucket.id)}>
                          Confirm
                        </button>
                        <button type="button" className="btn btn-ghost btn-small" onClick={() => setConfirmAction("")}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-ghost btn-small danger"
                        disabled={bucket.disabled}
                        onClick={() => setConfirmAction(bucket.id)}
                      >
                        {bucket.btn}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="pfs-danger-zone">
                <div>
                  <strong>Reset all local data</strong>
                  <small>Clears records, wishlist, complaint draft, quiz score, and preferences on this device.</small>
                </div>
                {confirmAction === "all" ? (
                  <div className="pfs-confirm-inline">
                    <button type="button" className="btn btn-primary btn-small pfs-danger-btn" onClick={() => runConfirmedClear("all")}>
                      Yes, reset everything
                    </button>
                    <button type="button" className="btn btn-ghost btn-small" onClick={() => setConfirmAction("")}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button type="button" className="btn btn-outline-teal btn-small pfs-danger-outline" onClick={() => setConfirmAction("all")}>
                    Reset all data
                  </button>
                )}
              </div>
            </div>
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
                  <strong>{formatCurrency(snapshot.bestTotalSum)}</strong>
                </div>
                <div>
                  <span>Savings found vs highest</span>
                  <strong className="pfs-teal-text">{formatCurrency(snapshot.totalSaved)}</strong>
                </div>
                <div>
                  <span>Quiz best score</span>
                  <strong>{storageInfo.quizBest} / 10</strong>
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
                  <span>Legal Awareness &amp; Quiz</span><span aria-hidden="true">→</span>
                </button>
                <button type="button" className="pf-shortcut" onClick={() => onNavigate("complaint")}>
                  <span>Complaint Draft Generator</span><span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
