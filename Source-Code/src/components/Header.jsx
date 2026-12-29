import { useEffect, useState } from "react";
import BrandLogo from "./BrandLogo";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "dashboard", label: "Dashboard" },
  { id: "compare", label: "Compare" },
  { id: "history", label: "Purchase History" },
  { id: "awareness", label: "Legal Awareness" },
  { id: "complaint", label: "Complaint Draft" },
  { id: "about", label: "About" },
];

export default function Header({ activePage, onNavigate, onOpenLogin, onOpenRegister, session, onLogout, authPage }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 1180) setOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  function go(id) {
    onNavigate(id);
    setOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand" onClick={() => go("home")} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && go("home")}>
          <BrandLogo className="brand-mark-svg" size={44} />
          <div>
            <div className="brand-name">CompareBuy</div>
            <div className="brand-tag">Consumer Purchase Clarity</div>
          </div>
        </div>

        <button
          className={`menu-toggle ${open ? "is-open" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav id="site-nav" className={`nav ${open ? "is-open" : ""}`}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-link ${!authPage && activePage === item.id ? "active" : ""}`}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ))}

          <div className="header-auth">
            {session ? (
              <>
                <div className="user-chip" title={session.email}>
                  <span className="user-avatar">{(session.name || session.email).charAt(0).toUpperCase()}</span>
                  <span className="user-name">{(session.name || "User").split(" ")[0]}</span>
                </div>
                <button className="btn btn-outline-teal btn-auth" onClick={() => { onLogout(); setOpen(false); }}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  className={`btn btn-outline-teal btn-auth ${authPage === "login" ? "is-current" : ""}`}
                  onClick={() => { onOpenLogin(); setOpen(false); }}
                >
                  Sign In
                </button>
                <button
                  className={`btn btn-primary btn-auth ${authPage === "register" ? "is-current" : ""}`}
                  onClick={() => { onOpenRegister(); setOpen(false); }}
                >
                  Create Account
                </button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
