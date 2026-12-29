import HeroIllustration from "./HeroIllustration";
import SearchBar from "./SearchBar";
import { navigateTo } from "../utils/navigation";

export default function Hero({ onNavigate, onAddPurchase, records, onSearchSelect }) {
  const go = (id) => (onNavigate ? onNavigate(id) : navigateTo(id));

  return (
    <section className="hero">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-pattern" />
        <div className="hero-glow hero-glow-a" />
        <div className="hero-glow hero-glow-b" />
        <div className="hero-glow hero-glow-c" />
      </div>

      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-welcome-pill">
            <span className="welcome-spark" aria-hidden="true">✦</span>
            <span>Welcome to CompareBuy · Legal Awareness</span>
          </div>

          <h1>
            Compare Smart.{" "}
            <span className="accent">Shop Better.</span>{" "}
            <span className="rights-accent">Your Rights.</span>
          </h1>

          <p className="hero-lead">
            Welcome! Compare prices in ₹ across trusted Indian stores, keep every bill and warranty
            safe on your device, and learn your consumer rights before you spend a rupee.
          </p>

          <SearchBar records={records} onSelectResult={onSearchSelect} />

          <div className="hero-actions">
            <button type="button" className="btn hero-btn-primary" onClick={() => go("compare")}>
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" aria-hidden="true">
                <path d="M3 4h2.2l2.1 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="9.5" cy="19.5" r="1.5" fill="currentColor"/>
                <circle cx="17" cy="19.5" r="1.5" fill="currentColor"/>
              </svg>
              Compare Prices Now
            </button>
            <button type="button" className="btn hero-btn-glass" onClick={onAddPurchase}>
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" aria-hidden="true">
                <path d="M5.5 8h13l-1 12h-11l-1-12Zm3 0V6.5a3.5 3.5 0 0 1 7 0V8M12 11.5v5m-2.5-2.5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Add Purchase
            </button>
            <button type="button" className="btn hero-btn-outline" onClick={() => go("awareness")}>
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" aria-hidden="true">
                <path d="M12 3 20 6.8v5.1c0 4.9-3.4 7.7-8 9.1-4.6-1.4-8-4.2-8-9.1V6.8L12 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
                <path d="m8.8 12 2.2 2.2 4.3-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Explore Legal Rights
            </button>
          </div>

          <div className="hero-trust">
            <span className="trust-item">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true" className="trust-check">
                <circle cx="10" cy="10" r="9" fill="rgba(61, 214, 181, 0.16)"/>
                <path d="m6.2 10.2 2.4 2.4 5.2-5.2" stroke="#3DD6B5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Private on-device records
            </span>
            <span className="trust-item">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true" className="trust-check">
                <circle cx="10" cy="10" r="9" fill="rgba(61, 214, 181, 0.16)"/>
                <path d="m6.2 10.2 2.4 2.4 5.2-5.2" stroke="#3DD6B5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              INR &amp; GST transparency
            </span>
            <span className="trust-item">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true" className="trust-check">
                <circle cx="10" cy="10" r="9" fill="rgba(232, 194, 122, 0.18)"/>
                <path d="m6.2 10.2 2.4 2.4 5.2-5.2" stroke="#E8C27A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Consumer Protection Act, 2019
            </span>
          </div>
        </div>

        <div className="hero-panel hero-illustration-wrap hero-stage-wrap">
          <div className="hero-stage">
            <div className="hero-float-card hero-float-deal" aria-hidden="true">
              <span className="float-icon float-icon-green">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                  <path d="M4 7h6v6M4 7l6.5 6.5M20 17H10M17 14l3 3-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="float-text">
                <strong>Best deal highlighted</strong>
                <small>Save ₹1,500 at Flipkart</small>
              </span>
            </div>

            <HeroIllustration className="hero-illustration" />

            <div className="hero-float-card hero-float-helpline" aria-hidden="true">
              <span className="float-icon float-icon-gold">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                  <path d="M12 3 20 7v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
                  <path d="M9.5 9.5c0 3 2 5 5 5l1-1.5-2-1-1 1c-1-.5-1.5-1-2-2l1-1-1-2-1 1.5Z" fill="currentColor"/>
                </svg>
              </span>
              <span className="float-text">
                <strong>Consumer Helpline 1915</strong>
                <small>Guidance on your rights</small>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
