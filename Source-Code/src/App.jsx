import { useEffect, useState } from "react";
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
import Footer from "./components/Footer";
import AddPurchaseModal from "./components/AddPurchaseModal";
import ConfirmDialog from "./components/ConfirmDialog";
import { loadRecords, saveRecords, STORAGE_KEY, uid } from "./utils/storage";
import { loadSession, clearSession, updateSessionName } from "./utils/auth";
import { loadWishlist, saveWishlist, WISHLIST_KEY } from "./utils/wishlist";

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
    const timer = setTimeout(() => setToast(""), 4500);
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
    if (id === "wishlist" || id === "analytics" || id === "profile") {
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
    setToastTarget({ label: "View history", id: "history" });
    if (!persisted) {
      setToast("Warning: changes could not be saved to localStorage in this browser.");
    } else if (!isEdit) {
      setToast(`Saved "${record.product}" to localStorage.`);
    } else {
      setToast(`Updated "${record.product}" in localStorage.`);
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

  function handleUpdateProfileName(name) {
    const updated = updateSessionName(name);
    if (updated) setSession(updated);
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
    const next = records.filter((r) => r.id !== pendingDelete.id);
    saveRecords(next);
    setRecords(next);
    if (selectedRecord && selectedRecord.id === pendingDelete.id) {
      setSelectedRecord(null);
      setOpenCounter((c) => c + 1);
    }
    setToastTarget({ label: "View history", id: "history" });
    setToast(`Deleted "${pendingDelete.product}" from your saved records.`);
    setPendingDelete(null);
  }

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
          seed={compareSeed}
          onBack={goHome}
          onSave={handleSave}
          onOpenStoreWorkspace={() => openStoreWorkspace(null)}
          onViewHistory={() => navigate("history")}
        />
      )}
      {view === "complaint" && (
        <ComplaintDraftPage
          records={records}
          onBack={goHome}
          onOpenAwareness={() => { setView("home"); setActivePage("awareness"); setTimeout(() => scrollToSection("awareness"), 30); }}
        />
      )}
      {view === "wishlist" && (
        <WishlistPage
          items={wishlist}
          onAdd={handleAddToWishlist}
          onRemove={handleRemoveFromWishlist}
          onCompareItem={handleCompareWishlistItem}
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
            ? `Are you sure you want to delete "${pendingDelete.product}"? This will permanently remove it from your saved records and localStorage. This action cannot be undone.`
            : ""
        }
        confirmLabel="Yes, delete"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
      {toast && (
        <div className="app-toast" role="status">
          <span>{toast}</span>
          <button className="app-toast-link" onClick={() => { const target = toastTarget.id; setToast(""); navigate(target); }}>{toastTarget.label}</button>
        </div>
      )}
    </div>
  );
}
