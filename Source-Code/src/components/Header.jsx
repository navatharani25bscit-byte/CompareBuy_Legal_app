import { useEffect, useRef, useState } from "react";
import BrandLogo from "./BrandLogo";
import SearchBar from "./SearchBar";

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: "home" },
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "history", label: "Purchases", icon: "purchases" },
  { id: "compare", label: "Compare", icon: "compare" },
  { id: "wishlist", label: "Wishlist", icon: "wishlist" },
  { id: "analytics", label: "Analytics", icon: "analytics" },
  { id: "awareness", label: "Legal Awareness", icon: "awareness" },
  { id: "profile", label: "Profile", icon: "profile" },
];

function MenuIcon({ name }) {
  const common = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  switch (name) {
    case "home":
      return <svg {...common}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/></svg>;
    case "dashboard":
      return <svg {...common}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>;
    case "purchases":
      return <svg {...common}><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7V6a3 3 0 0 1 6 0v1"/></svg>;
    case "compare":
      return <svg {...common}><path d="M4 8h16m0 0-3.5-3.5M20 8l-3.5 3.5"/><path d="M20 16H4m0 0 3.5-3.5M4 16l3.5 3.5"/></svg>;
    case "wishlist":
      return <svg {...common}><path d="M12 20.5s-7.5-4.6-9.3-9.1C1.4 8 3.5 4.8 7 4.8c2 0 3.6 1.2 5 2.9 1.4-1.7 3-2.9 5-2.9 3.5 0 5.6 3.2 4.3 6.6-1.8 4.5-9.3 9.1-9.3 9.1Z"/></svg>;
    case "analytics":
      return <svg {...common}><path d="M4 20h16"/><path d="M7 20v-7"/><path d="M12 20V5"/><path d="M17 20v-10"/></svg>;
    case "awareness":
      return <svg {...common}><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>;
    case "profile":
      return <svg {...common}><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-3.5 3.5-5 7-5s6 1.5 7 5"/></svg>;
    default:
      return null;
  }
}

export default function Header({
  activePage,
  onNavigate,
  onOpenLogin,
  onOpenRegister,
  session,
  onLogout,
  authPage,
  records = [],
  onSearchSelect,
  wishlistCount = 0,
}) {
  const [menuOpen, setMenuOpen] = useState(() => (typeof window !== "undefined" ? window.innerWidth >= 1100 : true));
  const [isDesktop, setIsDesktop] = useState(() => (typeof window !== "undefined" ? window.innerWidth >= 1100 : true));
  const headerRef = useRef(null);

  useEffect(() => {
    const onResize = () => {
      const desktop = window.innerWidth >= 1100;
      setIsDesktop((prev) => {
        if (prev !== desktop) setMenuOpen(desktop);
        return desktop;
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    function onMouseDown(e) {
      if (!isDesktop && headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [menuOpen, isDesktop]);

  function go(id) {
    onNavigate(id);
    if (!isDesktop) setMenuOpen(false);
  }

  function handleSearchSelect(entry) {
    if (onSearchSelect) onSearchSelect(entry);
    if (!isDesktop) setMenuOpen(false);
  }

  function openLogin() {
    onOpenLogin();
    setMenuOpen(false);
  }

  function openRegister() {
    onOpenRegister();
    setMenuOpen(false);
  }

  return (
    <header className={`site-header cb-header${menuOpen ? " cb-menu-open" : ""}`} ref={headerRef}>
      <div className="container cb-topbar">
        <button type="button" className="cb-brand" onClick={() => go("home")} aria-label="CompareBuy home">
          <BrandLogo className="brand-mark-svg" size={40} />
          <span className="cb-brand-text">
            <span className="brand-name">CompareBuy</span>
            <span className="brand-tag">Consumer Purchase Clarity</span>
          </span>
        </button>

        <div className="cb-search-slot">
          <SearchBar variant="compact" records={records} onSelectResult={handleSearchSelect} />
        </div>

        <div className="cb-topbar-actions">
          {session ? (
            <div className="cb-auth-group">
              <button type="button" className="cb-user-pill" onClick={() => go("profile")} title={session.email}>
                <span className="cb-user-avatar">{(session.name || session.email || "U").charAt(0).toUpperCase()}</span>
                <span className="cb-user-name">{String(session.name || "User").split(" ")[0]}</span>
              </button>
              <button type="button" className="cb-signout-btn cb-hide-sm" onClick={onLogout}>
                Sign out
              </button>
            </div>
          ) : (
            <div className="cb-auth-group cb-hide-sm">
              <button type="button" className={`cb-auth-link ${authPage === "login" ? "is-current" : ""}`} onClick={openLogin}>
                Sign In
              </button>
              <button type="button" className="btn btn-primary cb-signup-btn" onClick={openRegister}>
                Sign Up
              </button>
            </div>
          )}

          <button
            type="button"
            className={`cb-menu-toggle ${menuOpen ? "is-open" : ""}`}
            aria-label={menuOpen ? "Close menu bar" : "Open menu bar"}
            aria-expanded={menuOpen}
            aria-controls="cb-menu-bar"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
              )}
            </svg>
            <span>Menu</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="cb-menu-bar" className={`cb-menubar ${isDesktop ? "cb-menubar-desktop" : "cb-menubar-mobile"}`} aria-label="Primary navigation">
          <div className="container cb-menubar-inner">
            <ul className="cb-menu-items">
              {NAV_ITEMS.map((item) => {
                const isActive = !authPage && activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`cb-menu-item ${isActive ? "active" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => go(item.id)}
                    >
                      <span className="cb-menu-icon">
                        <MenuIcon name={item.icon} />
                      </span>
                      <span className="cb-menu-label">{item.label}</span>
                      {item.id === "wishlist" && wishlistCount > 0 && (
                        <span className="cb-menu-badge" aria-label={`${wishlistCount} wishlist items`}>{wishlistCount}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="cb-mobile-extras">
              <div className="cb-extra-links">
                <button type="button" className={`cb-extra-link ${!authPage && activePage === "complaint" ? "active" : ""}`} onClick={() => go("complaint")}>
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>
                  Complaint Draft Generator
                </button>
                <button type="button" className={`cb-extra-link ${!authPage && activePage === "about" ? "active" : ""}`} onClick={() => go("about")}>
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>
                  About CompareBuy
                </button>
              </div>
              <div className="cb-mobile-auth">
                {session ? (
                  <button type="button" className="btn btn-outline-teal btn-small" onClick={() => { onLogout(); setMenuOpen(false); }}>
                    Sign out ({(session.name || "User").split(" ")[0]})
                  </button>
                ) : (
                  <>
                    <button type="button" className="btn btn-outline-teal btn-small" onClick={openLogin}>Sign In</button>
                    <button type="button" className="btn btn-primary btn-small" onClick={openRegister}>Create Account</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
