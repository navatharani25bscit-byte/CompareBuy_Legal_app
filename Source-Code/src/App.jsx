import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PurchaseHistoryPage from "./pages/PurchaseHistoryPage";
import ProductComparePage from "./pages/ProductComparePage";
import ComplaintDraftPage from "./pages/ComplaintDraftPage";
import WishlistPage from "./pages/WishlistPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ProfilePage from "./pages/ProfilePage";
import LegalAwarenessPage from "./pages/LegalAwarenessPage";
import Footer from "./components/Footer";
import AddPurchaseModal from "./components/AddPurchaseModal";
import ConfirmDialog from "./components/ConfirmDialog";
import { loadRecords, saveRecords, STORAGE_KEY, uid } from "./utils/storage";
import { evaluateOptions, bestOption, calcPriceBreakdown, formatCurrency, toMoney } from "./utils/compare";
import { loadSession, clearSession, updateSessionName } from "./utils/auth";
import { loadWishlist, saveWishlist, WISHLIST_KEY } from "./utils/wishlist";

function recordBestTotal(record) {
  const opts = Array.isArray(record?.options) ? record.options : [];
  if (opts.length) {
    const win = bestOption(evaluateOptions(opts, record.budget));
    if (win) return win.total;
  }
  if (record?.totalPaid !== undefined) return toMoney(record.totalPaid);
  return calcPriceBreakdown(record || {}).total;
}

const PAGE_IDS = ["home", "dashboard", "compare", "history", "awareness", "complaint", "about"];
const ROUTE_ALIASES = { purchases: "history", analystics: "analytics" };

function headerOffset() {
  const header = typeof document !== "undefined" ? document.querySelector(".site-header") : null;
  return (header ? header.offsetHeight : 110) + 18;
}

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [view, setView] = useState("home");
  const [session, setSession] = useState(() => loadSession());
  const [records, setRecords] = useState(() => loadRecords());
  const [wishlist, setWishlist] = useState(() => loadWishlist());
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [prefill, setPrefill] = useState(null);
  const [compareSeed, setCompareSeed] = useState(null);
  const [openCounter, setOpenCounter] = useState(0);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [lastDeleted, setLastDeleted] = useState(null);
  const [toast, setToast] = useState("");
  const [toastTarget, setToastTarget] = useState({ label: "View history", id: "history" });

  useEffect(() => {
    function onStorageChange(e) {
      if (e.key === STORAGE_KEY || e.key === null) {
        setRecords(loadRecords());
      }
      if (e.key === WISHLIST_KEY || e.key === null) {
        setWishlist(loadWishlist());
      }
    }
    window.addEventListener("storage", onStorageChange);
    return () => window.removeEventListener("storage", onStorageChange);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      setToast("");
      setLastDeleted(null);
    }, 5500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const header = document.querySelector(".site-header");
    if (!header || typeof ResizeObserver === "undefined") return undefined;
    const syncHeaderHeight = () => {
      document.documentElement.style.setProperty("--cb-header-h", `${header.offsetHeight}px`);
    };
    syncHeaderHeight();
    const observer = new ResizeObserver(syncHeaderHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (view !== "home") return undefined;
    const onScroll = () => {
      const offset = headerOffset() + 22;
      let current = "home";
      for (const id of PAGE_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      setActivePage(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [view]);

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset());
      window.scrollTo({ top, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function openAuth(nextView) {
    setView(nextView);
    window.scrollTo({ top: 0 });
  }

  function handleAuthSuccess(nextSession, isNewAccount) {
    setSession(nextSession);
    setView("home");
    setToastTarget({ label: "View history", id: "history" });
    setToast(isNewAccount ? `Welcome to CompareBuy, ${nextSession.name}!` : `Welcome back, ${nextSession.name}. You are signed in.`);
    setTimeout(() => scrollToSection("dashboard"), 30);
  }

  function navigate(rawId, options) {
    const id = ROUTE_ALIASES[rawId] || rawId;
    if (id === "wishlist" || id === "analytics" || id === "profile" || id === "awareness") {
      setActivePage(id);
      setView(id);
      window.scrollTo({ top: 0 });
      return;
    }
    if (!PAGE_IDS.includes(id)) return;
    setActivePage(id);
    if (id === "history") {
      setView("history");
      window.scrollTo({ top: 0 });
      return;
    }
    if (id === "complaint") {
      setView("complaint");
      window.scrollTo({ top: 0 });
      return;
    }
    if (id === "compare") {
      if (!options?.keepSeed) setCompareSeed(null);
      setSelectedRecord(null);
      setPrefill(null);
      setOpenCounter((c) => c + 1);
      setView("comparePage");
      window.scrollTo({ top: 0 });
      return;
    }
    if (view !== "home") {
      setView("home");
      setTimeout(() => scrollToSection(id), 30);
    } else {
      scrollToSection(id);
    }
  }

  function handleSearchSelect(entry) {
    setSelectedRecord(null);
    setPrefill(null);
    setCompareSeed(entry);
    navigate("compare", { keepSeed: true });
  }

  function openStoreWorkspace(record) {
    if (record) {
      setSelectedRecord(record);
      setPrefill(null);
      setOpenCounter((c) => c + 1);
    }
    setView("home");
    setActivePage("compare");
    setTimeout(() => scrollToSection("compare"), 30);
  }

  function handleSave(record, isEdit) {
    const next = (isEdit ? records.map((r) => (r.id === record.id ? record : r)) : [record, ...records])
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    const persisted = saveRecords(next);
    setRecords(next);
    setLastDeleted(null);
    if (isEdit && selectedRecord && selectedRecord.id === record.id) {
      setSelectedRecord(record);
      setOpenCounter((c) => c + 1);
    }
    setToastTarget({ label: "View history", id: "history" });
    if (!persisted) {
      setToast("Warning: changes could not be saved to localStorage in this browser.");
    } else if (!isEdit) {
      setToast(`Saved "${record.product}" — dashboard & statistics updated.`);
    } else {
      setToast(`Updated "${record.product}" — dashboard, analytics & history updated.`);
    }
  }

  function handleAddToWishlist(item) {
    const key = `${item.name.trim().toLowerCase()}|${(item.seller || "").trim().toLowerCase()}`;
    const exists = wishlist.some((w) => `${(w.name || "").toLowerCase()}|${(w.seller || "").toLowerCase()}` === key);
    if (exists) return false;
    const entry = { ...item, id: uid(), addedAt: new Date().toISOString() };
    const next = [entry, ...wishlist];
    const persisted = saveWishlist(next);
    setWishlist(next);
    setToastTarget({ label: "View wishlist", id: "wishlist" });
    setToast(persisted ? `Added "${entry.name}" to your wishlist.` : `Added "${entry.name}" to your wishlist (storage unavailable).`);
    return true;
  }

  function handleRemoveFromWishlist(id) {
    const target = wishlist.find((w) => w.id === id);
    const next = wishlist.filter((w) => w.id !== id);
    saveWishlist(next);
    setWishlist(next);
    if (target) {
      setToastTarget({ label: "View wishlist", id: "wishlist" });
      setToast(`Removed "${target.name}" from your wishlist.`);
    }
  }

  function handleCompareWishlistItem(item) {
    setCompareSeed({ type: "wishlist", item });
    navigate("compare", { keepSeed: true });
  }

  function handleCompareWishlistItems(items) {
    if (!Array.isArray(items) || items.length === 0) return;
    if (items.length === 1) {
      handleCompareWishlistItem(items[0]);
      return;
    }
    setCompareSeed({ type: "wishlistBatch", items: items.slice(0, 4) });
    navigate("compare", { keepSeed: true });
  }

  function handleUpdateProfileName(name) {
    const updated = updateSessionName(name);
    if (updated) setSession(updated);
  }

  function handleReplaceRecords(nextRecords) {
    const safe = Array.isArray(nextRecords)
      ? nextRecords.filter((item) => item && typeof item === "object" && item.id && item.product)
      : [];
    const persisted = saveRecords(safe);
    setRecords(safe);
    if (safe.length === 0) {
      setSelectedRecord(null);
      setOpenCounter((c) => c + 1);
    }
    setLastDeleted(null);
    return persisted;
  }

  function handleReplaceWishlist(nextWishlist) {
    const safe = Array.isArray(nextWishlist)
      ? nextWishlist.filter((item) => item && typeof item === "object" && item.id && item.name)
      : [];
    const persisted = saveWishlist(safe);
    setWishlist(safe);
    return persisted;
  }

  function handleProfileToast(message, target = { label: "View history", id: "history" }) {
    setToastTarget(target);
    setToast(message);
  }

  function openNewPurchase() {
    setEditingRecord(null);
    setAddModalOpen(true);
  }

  function handleEditRecord(record) {
    setEditingRecord(record);
    setAddModalOpen(true);
  }

  function closePurchaseModal() {
    setAddModalOpen(false);
    setEditingRecord(null);
  }

  function requestDelete(id) {
    const target = records.find((r) => r.id === id) || null;
    if (target) setPendingDelete(target);
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    const removed = pendingDelete;
    const next = records.filter((r) => r.id !== removed.id);
    const persisted = saveRecords(next);
    setRecords(next);
    if (selectedRecord && selectedRecord.id === removed.id) {
      setSelectedRecord(null);
      setOpenCounter((c) => c + 1);
    }
    setLastDeleted(removed);
    setToastTarget({ label: "Undo delete", action: "undo" });
    setToast(
      persisted
        ? `Deleted "${removed.product}" — stats updated (${next.length} saved).`
        : `Deleted "${removed.product}" from session (localStorage unavailable).`
    );
    setPendingDelete(null);
  }

  function handleUndoDelete() {
    if (!lastDeleted) return;
    const restored = [lastDeleted, ...records.filter((r) => r.id !== lastDeleted.id)]
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
    const persisted = saveRecords(restored);
    setRecords(restored);
    setToastTarget({ label: "View history", id: "history" });
    setToast(
      persisted
        ? `Restored "${lastDeleted.product}" — dashboard & statistics updated.`
        : `Restored "${lastDeleted.product}" in session (localStorage unavailable).`
    );
    setLastDeleted(null);
  }

  const deleteImpactDetails = useMemo(() => {
    if (!pendingDelete) return [];
    const removedTotal = recordBestTotal(pendingDelete);
    const currentTotal = records.reduce((sum, r) => sum + recordBestTotal(r), 0);
    const nextTotal = Math.max(0, currentTotal - removedTotal);
    const seller = pendingDelete.shop || pendingDelete.options?.[0]?.seller || "—";
    return [
      { label: "Record", value: pendingDelete.product },
      { label: "Category / Store", value: `${pendingDelete.category || "Other"} · ${seller}` },
      { label: "Record amount", value: formatCurrency(removedTotal) },
      { label: "Saved records", value: `${records.length} → ${Math.max(0, records.length - 1)}`, highlight: true },
      { label: "Total spending", value: `${formatCurrency(currentTotal)} → ${formatCurrency(nextTotal)}`, highlight: true },
    ];
  }, [pendingDelete, records]);

  function handleLogout() {
    clearSession();
    setSession(null);
    setToastTarget({ label: "View history", id: "history" });
    setToast("You have been signed out.");
  }

  const isAuthPage = view === "login" || view === "register";
  const goHome = () => { setView("home"); setActivePage("home"); };

  return (
    <div className="app">
      <Header
        activePage={activePage}
        onNavigate={navigate}
        onOpenLogin={() => openAuth("login")}
        onOpenRegister={() => openAuth("register")}
        session={session}
        onLogout={handleLogout}
        authPage={isAuthPage ? view : null}
        records={records}
        onSearchSelect={handleSearchSelect}
        wishlistCount={wishlist.length}
      />
      {view === "login" && (
        <LoginPage
          onBack={() => setView("home")}
          onSwitchToRegister={() => openAuth("register")}
          onSuccess={(nextSession) => handleAuthSuccess(nextSession, false)}
        />
      )}
      {view === "register" && (
        <RegisterPage
          onBack={() => setView("home")}
          onSwitchToLogin={() => openAuth("login")}
          onSuccess={(nextSession) => handleAuthSuccess(nextSession, true)}
        />
      )}
      {view === "history" && (
        <PurchaseHistoryPage
          records={records}
          onDelete={requestDelete}
          onEdit={handleEditRecord}
          onOpenRecord={openStoreWorkspace}
          onBack={goHome}
          onAddPurchase={openNewPurchase}
        />
      )}
      {view === "comparePage" && (
        <ProductComparePage
          key={openCounter}
          records={records}
          wishlist={wishlist}
          seed={compareSeed}
          onBack={goHome}
          onSave={handleSave}
          onDelete={requestDelete}
          onOpenStoreWorkspace={() => openStoreWorkspace(null)}
          onViewHistory={() => navigate("history")}
          onOpenWishlist={() => navigate("wishlist")}
        />
      )}
      {view === "complaint" && (
        <ComplaintDraftPage
          records={records}
          onBack={goHome}
          onOpenAwareness={() => navigate("awareness")}
        />
      )}
      {view === "awareness" && (
        <LegalAwarenessPage
          onBack={goHome}
          onOpenComplaint={() => navigate("complaint")}
          onNavigate={navigate}
        />
      )}
      {view === "wishlist" && (
        <WishlistPage
          items={wishlist}
          onAdd={handleAddToWishlist}
          onRemove={handleRemoveFromWishlist}
          onCompareItem={handleCompareWishlistItem}
          onCompareItems={handleCompareWishlistItems}
          onBack={goHome}
        />
      )}
      {view === "analytics" && (
        <AnalyticsPage
          records={records}
          wishlist={wishlist}
          onBack={goHome}
          onNavigate={navigate}
          onAddPurchase={openNewPurchase}
          onOpenRecord={openStoreWorkspace}
        />
      )}
      {view === "profile" && (
        <ProfilePage
          session={session}
          records={records}
          wishlist={wishlist}
          onBack={goHome}
          onNavigate={navigate}
          onOpenLogin={() => openAuth("login")}
          onOpenRegister={() => openAuth("register")}
          onLogout={handleLogout}
          onUpdateName={handleUpdateProfileName}
          onReplaceRecords={handleReplaceRecords}
          onReplaceWishlist={handleReplaceWishlist}
          onNotify={handleProfileToast}
        />
      )}
      {view === "home" && (
        <HomePage
          records={records}
          selectedRecord={selectedRecord}
          prefill={prefill}
          formKey={openCounter}
          onSearchSelect={handleSearchSelect}
          onSave={handleSave}
          onDelete={requestDelete}
          onEdit={handleEditRecord}
          onNavigate={navigate}
          onAddPurchase={openNewPurchase}
          onOpenRecord={openStoreWorkspace}
          onOpenComplaint={() => navigate("complaint")}
        />
      )}
      <Footer onNavigate={navigate} />
      <AddPurchaseModal
        open={addModalOpen}
        onClose={closePurchaseModal}
        onSave={handleSave}
        editingRecord={editingRecord}
      />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete saved purchase record?"
        message={
          pendingDelete
            ? `Delete "${pendingDelete.product}" from your saved records? Related statistics across your Dashboard, Analytics, and Purchase History will update automatically.`
            : ""
        }
        details={deleteImpactDetails}
        note="You can undo this deletion briefly from the confirmation toast."
        confirmLabel="Yes, delete record"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
      {toast && (
        <div className="app-toast" role="status">
          <span>{toast}</span>
          <button
            className="app-toast-link"
            onClick={() => {
              if (toastTarget.action === "undo") {
                handleUndoDelete();
              } else {
                const target = toastTarget.id;
                setToast("");
                setLastDeleted(null);
                navigate(target);
              }
            }}
          >
            {toastTarget.label}
          </button>
        </div>
      )}
    </div>
  );
}
