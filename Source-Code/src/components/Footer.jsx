import BrandLogo from "./BrandLogo";

const YEAR = 2026;
const LINKS = [
  { id: "home", label: "Home" },
  { id: "dashboard", label: "Dashboard" },
  { id: "compare", label: "Compare" },
  { id: "history", label: "Purchase History" },
  { id: "wishlist", label: "Wishlist" },
  { id: "analytics", label: "Analytics" },
  { id: "awareness", label: "Legal Awareness" },
  { id: "complaint", label: "Complaint Draft Generator" },
  { id: "about", label: "About" },
];

export default function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-brand-lockup">
            <BrandLogo className="footer-logo" size={46} />
            <div className="brand-name">CompareBuy</div>
          </div>
          <p className="footer-tag">A professional consumer technology platform for clear purchase comparisons and lawful awareness.</p>
        </div>
        <div className="footer-cols">
          <div className="footer-col">
            <h4>Platform</h4>
            <ul className="footer-links">
              {LINKS.map((l) => (
                <li key={l.id}><button className="footer-link" onClick={() => onNavigate(l.id)}>{l.label}</button></li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h4>What you get</h4>
            <ul>
              <li>Comparison records</li>
              <li>Side-by-side results</li>
              <li>Local, private storage</li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Disclaimer</h4>
            <p className="footer-note">General information only. Not legal advice. For guidance on your situation, consult a qualified professional or local consumer protection authority.</p>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {YEAR} CompareBuy. Built for informed consumer decisions.</span>
        <span className="footer-bottom-right">Compare clearly. Decide confidently.</span>
      </div>
    </footer>
  );
}
