import { useEffect, useRef, useState } from "react";

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" width="17" height="17" fill="none" aria-hidden="true">
      <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function CheckBullet() {
  return (
    <span className="fx-bullet-icon" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none">
        <path d="m3 8.3 3.1 3.1L13 4.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </span>
  );
}

export default function FeatureHighlights({ onNavigate, onAddPurchase, onOpenComplaint }) {
  const [revealed, setRevealed] = useState(() => typeof IntersectionObserver === "undefined");
  const gridRef = useRef(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const fallback = setTimeout(() => setRevealed(true), 1400);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          clearTimeout(fallback);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    observer.observe(el);
    return () => {
      clearTimeout(fallback);
      observer.disconnect();
    };
  }, []);

  const features = [
    {
      key: "compare",
      theme: "teal",
      title: "Product Comparison",
      tag: "Best Deal Finder",
      desc: "Compare offers from India's top stores in rupees with GST, shipping, discounts, and warranty weighed together.",
      points: [
        "Total cost in ₹ after GST & discounts",
        "Warranty and return windows compared",
        "Automatic best-price winner highlight",
      ],
      icon: (
        <svg viewBox="0 0 64 64" width="52" height="52" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="29" fill="#FFFFFF" fillOpacity="0.5" />
          <rect x="8" y="20" width="22" height="30" rx="6" fill="url(#fx-bag-teal)" />
          <path d="M14 21v-2a5 5 0 0 1 10 0v2" stroke="#176D61" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M13 31h12M13 37h8" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="34" y="14" width="22" height="36" rx="6" fill="url(#fx-bag-gold)" />
          <path d="M40 15v-2a5 5 0 0 1 10 0v2" stroke="#B45822" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M39 25h12M39 31h8" stroke="#FFF8EB" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="45" cy="43" r="10" fill="#0F2234" stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="41" y="47" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="13" fill="#F7D896">₹</text>
          <path d="M24 53h16" stroke="#1F8A7A" strokeWidth="3" strokeLinecap="round" />
          <path d="M21 53l3-3m-3 3 3 3m16-3-3-3m3 3-3 3" stroke="#1F8A7A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="fx-bag-teal" x1="8" y1="16" x2="30" y2="50" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2AB3A0" />
              <stop offset="1" stopColor="#176D61" />
            </linearGradient>
            <linearGradient id="fx-bag-gold" x1="34" y1="12" x2="56" y2="50" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F6CF7E" />
              <stop offset="1" stopColor="#DE7A3A" />
            </linearGradient>
          </defs>
        </svg>
      ),
      preview: (
        <div className="fx-mini-widget fx-widget-compare" aria-hidden="true">
          <div className="fx-widget-row">
            <span className="fx-shop-name">Amazon.in</span>
            <span className="fx-bar-track">
              <span className="fx-bar-fill fx-bar-muted" style={{ "--fx-w": "88%" }} />
            </span>
            <span className="fx-price-val">₹12,999</span>
          </div>
          <div className="fx-widget-row is-best">
            <span className="fx-shop-name">Flipkart</span>
            <span className="fx-bar-track">
              <span className="fx-bar-fill fx-bar-best" style={{ "--fx-w": "68%" }} />
            </span>
            <span className="fx-price-val">₹11,499</span>
          </div>
          <div className="fx-widget-foot">
            <span className="fx-save-chip">Best deal highlighted</span>
            <span className="fx-save-amount">Save ₹1,500</span>
          </div>
        </div>
      ),
      primaryLabel: "Compare Prices",
      primaryAction: () => onNavigate && onNavigate("compare"),
      secondaryLabel: "Open Wishlist",
      secondaryAction: () => onNavigate && onNavigate("wishlist"),
    },
    {
      key: "purchases",
      theme: "navy",
      title: "Purchase Management",
      tag: "Private on Device",
      desc: "Keep bills, seller details, GST invoices, and warranty dates neatly organized in your browser — completely private.",
      points: [
        "One-click save from compare results",
        "Search, edit, or reopen any record",
        "Track warranty and return deadlines",
      ],
      icon: (
        <svg viewBox="0 0 64 64" width="52" height="52" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="29" fill="#FFFFFF" fillOpacity="0.55" />
          <path d="M16 15h28l4 4v32H16V15Z" fill="#FFFFFF" stroke="#C9D8E3" strokeWidth="1.5" />
          <path d="M16 15h24l8 8H16v-8Z" fill="url(#fx-receipt-top)" />
          <path d="M22 28h18M22 34h12M22 40h9" stroke="#D6E1E8" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="22" y="21" width="12" height="3" rx="1.5" fill="#FFFFFF" fillOpacity="0.85" />
          <circle cx="45" cy="42" r="13" fill="url(#fx-coin-gold)" stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="40.5" y="47.5" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="15" fill="#5A3509">₹</text>
          <circle cx="15" cy="12" r="9" fill="#1F8A7A" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M15 7.5v9M10.5 12h9" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <defs>
            <linearGradient id="fx-receipt-top" x1="16" y1="15" x2="48" y2="23" gradientUnits="userSpaceOnUse">
              <stop stopColor="#254762" />
              <stop offset="1" stopColor="#162A3D" />
            </linearGradient>
            <linearGradient id="fx-coin-gold" x1="33" y1="30" x2="57" y2="55" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F8D68C" />
              <stop offset="1" stopColor="#E9A442" />
            </linearGradient>
          </defs>
        </svg>
      ),
      preview: (
        <div className="fx-mini-widget fx-widget-records" aria-hidden="true">
          <div className="fx-record-mini">
            <span className="fx-record-dot" />
            <div className="fx-record-meta">
              <strong>Wireless Headphones</strong>
              <small>Flipkart • GST invoice saved</small>
            </div>
            <span className="fx-record-price">₹11,499</span>
          </div>
          <div className="fx-widget-foot">
            <span className="fx-warranty-chip">Warranty 12 mo</span>
            <span className="fx-local-chip">LocalStorage</span>
          </div>
        </div>
      ),
      primaryLabel: "Manage Purchases",
      primaryAction: () => onNavigate && onNavigate("history"),
      secondaryLabel: "Add Purchase",
      secondaryAction: () => onAddPurchase && onAddPurchase(),
    },
    {
      key: "rights",
      theme: "orange",
      title: "Consumer Rights",
      tag: "CPA 2019 Aware",
      desc: "Understand your protections under Indian consumer law, spot unfair trade practices, and act with confidence.",
      points: [
        "Plain-English rights and red-flag guide",
        "Return, refund & warranty essentials",
        "Ready-to-use complaint letter drafts",
      ],
      icon: (
        <svg viewBox="0 0 64 64" width="52" height="52" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="29" fill="#FFFFFF" fillOpacity="0.55" />
          <path d="M30 8 52 17v14c0 12.5-9 20.5-22 25-13-4.5-22-12.5-22-25V17l22-9Z" fill="url(#fx-shield-navy)" />
          <path d="M30 14 46 20.5V30c0 9.5-6.2 16-16 19.8C20.2 46 14 39.5 14 30v-9.5L30 14Z" stroke="#E8C27A" strokeOpacity="0.5" strokeWidth="1.6" fill="none" />
          <path d="M30 20v20M21 25h18" stroke="#F6CF7E" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M17 25l-3.5 8h7L17 25Zm26 0-3.5 8h7L43 25Z" fill="#F6CF7E" />
          <path d="M25 42h10" stroke="#F6CF7E" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="50" cy="46" r="11" fill="url(#fx-check-orange)" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="m45 46 3.2 3.2 6.6-6.6" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="fx-shield-navy" x1="8" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
              <stop stopColor="#24445F" />
              <stop offset="1" stopColor="#0E1F30" />
            </linearGradient>
            <linearGradient id="fx-check-orange" x1="39" y1="35" x2="61" y2="57" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F28E4E" />
              <stop offset="1" stopColor="#D4632A" />
            </linearGradient>
          </defs>
        </svg>
      ),
      preview: (
        <div className="fx-mini-widget fx-widget-rights" aria-hidden="true">
          <div className="fx-rights-line">
            <span className="fx-law-pill">Consumer Protection Act, 2019</span>
          </div>
          <div className="fx-widget-foot">
            <span className="fx-helpline-chip">Helpline 1915</span>
            <span className="fx-free-chip">Free complaint drafts</span>
          </div>
        </div>
      ),
      primaryLabel: "Explore Rights",
      primaryAction: () => onNavigate && onNavigate("awareness"),
      secondaryLabel: "Draft Complaint",
      secondaryAction: () => onOpenComplaint && onOpenComplaint(),
    },
  ];

  return (
    <section className="section features-section fx-section" id="features" aria-labelledby="fx-features-heading">
      <div className="container">
        <div className="section-head section-head-split fx-head">
          <div>
            <p className="eyebrow">Platform Features</p>
            <h2 id="fx-features-heading">Compare smart. Track every purchase. Know your rights.</h2>
          </div>
          <p className="section-lead">
            Three powerful tools built for Indian shoppers — jump straight into price comparison, purchase records, or consumer guidance.
          </p>
        </div>

        <div ref={gridRef} className={`premium-features-grid fx-grid${revealed ? " is-revealed" : ""}`}>
          {features.map((feature, index) => (
            <article
              key={feature.key}
              className={`fx-card theme-${feature.theme}`}
              style={{ "--fx-delay": `${index * 130}ms` }}
            >
              <span className="fx-top-border" aria-hidden="true" />
              <div className="fx-hero-row">
                <div className="fx-icon-tile">
                  <span className="fx-icon-inner">{feature.icon}</span>
                </div>
                <span className="fx-tag">
                  <span className="fx-tag-dot" aria-hidden="true" />
                  {feature.tag}
                </span>
              </div>

              <h3 className="fx-title">{feature.title}</h3>
              <p className="fx-desc">{feature.desc}</p>

              {feature.preview}

              <ul className="fx-points">
                {feature.points.map((point) => (
                  <li key={point}>
                    <CheckBullet />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="fx-actions">
                <button type="button" className="fx-btn fx-btn-primary" onClick={feature.primaryAction}>
                  <span>{feature.primaryLabel}</span>
                  <ArrowRightIcon />
                </button>
                <button type="button" className="fx-btn fx-btn-secondary" onClick={feature.secondaryAction}>
                  {feature.secondaryLabel}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
