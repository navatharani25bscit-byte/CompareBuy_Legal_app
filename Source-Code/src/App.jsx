import { useEffect, useState } from "react";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PurchaseHistoryPage from "./pages/PurchaseHistoryPage";
import ProductComparePage from "./pages/ProductComparePage";
import ComplaintDraftPage from "./pages/ComplaintDraftPage";
import Footer from "./components/Footer";
import AddPurchaseModal from "./components/AddPurchaseModal";
import ConfirmDialog from "./components/ConfirmDialog";
import { loadRecords, saveRecords, STORAGE_KEY } from "./utils/storage";
import { loadSession, clearSession } from "./utils/auth";

const PAGE_IDS = ["home", "dashboard", "compare", "history", "awareness", "complaint", "about"];

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [view, setView] = useState("home");
  const [session, setSession] = useState(() => loadSession());
  const [records, setRecords] = useState(() => loadRecords());
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [prefill, setPrefill] = useState(null);
  const [compareSeed, setCompareSeed] = useState(null);
  const [openCounter, setOpenCounter] = useState(0);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    function onStorageChange(e) {
      if (e.key === STORAGE_KEY || e.key === null) {
        setRecords(loadRecords());
      }
    }
    window.addEventListener("storage", onStorageChange);
    return () => window.removeEventListener("storage", onStorageChange);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (view !== "home") return;
    const onScroll = () => {
      const offset = 150;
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
      const top = el.getBoundingClientRect().top + window.scrollY - 76;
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
    setToast(isNewAccount ? `Welcome to CompareBuy, ${nextSession.name}!` : `Welcome back, ${nextSession.name}. You are signed in.`);
    setTimeout(() => scrollToSection("dashboard"), 0);
  }

  function navigate(id, options) {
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
      setTimeout(() => scrollToSection(id), 0);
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
    setTimeout(() => scrollToSection("compare"), 0);
  }

  function handleSave(record, isEdit) {
    const next = (isEdit ? records.map((r) => (r.id === record.id ? record : r)) : [record, ...records])
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    const persisted = saveRecords(next);
    setRecords(next);
    if (!persisted) {
      setToast("Warning: changes could not be saved to localStorage in this browser.");
    } else if (!isEdit) {
      setToast(`Saved "${record.product}" to localStorage.`);
    } else {
      setToast(`Updated "${record.product}" in localStorage.`);
    }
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
    setToast(`Deleted "${pendingDelete.product}" from your saved records.`);
    setPendingDelete(null);
  }

  function handleLogout() {
    clearSession();
    setSession(null);
    setToast("You have been signed out.");
  }

  const isAuthPage = view === "login" || view === "register";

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
          onBack={() => { setView("home"); setActivePage("home"); }}
          onAddPurchase={openNewPurchase}
        />
      )}
      {view === "comparePage" && (
        <ProductComparePage
          key={openCounter}
          records={records}
          seed={compareSeed}
          onBack={() => { setView("home"); setActivePage("home"); }}
          onSave={handleSave}
          onOpenStoreWorkspace={() => openStoreWorkspace(null)}
          onViewHistory={() => navigate("history")}
        />
      )}
      {view === "complaint" && (
        <ComplaintDraftPage
          records={records}
          onBack={() => { setView("home"); setActivePage("home"); }}
          onOpenAwareness={() => { setView("home"); setActivePage("awareness"); setTimeout(() => scrollToSection("awareness"), 0); }}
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
          <button className="app-toast-link" onClick={() => { setToast(""); navigate("history"); }}>View history</button>
        </div>
      )}
    </div>
  );
}
