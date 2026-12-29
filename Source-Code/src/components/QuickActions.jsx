export default function QuickActions({ onCompare, onAddPurchase, onExploreRights }) {
  const actions = [
    {
      title: "Compare Prices",
      desc: "See item price, delivery, GST and returns side by side to spot the real best deal.",
      ctaLabel: "Start comparing",
      onClick: onCompare,
      accent: "teal",
      icon: (
        <svg viewBox="0 0 56 56" width="46" height="46" fill="none" aria-hidden="true">
          <rect x="8" y="6" width="40" height="12" rx="5" fill="url(#qa-teal-top)" />
          <path d="M8 14h10v5a5 5 0 0 1-10 0v-5Zm10 0h10v5a5 5 0 0 1-10 0v-5Zm10 0h10v5a5 5 0 0 1-10 0v-5Zm10 0h10v5a5 5 0 0 1-10 0v-5Z" fill="#E7F4F2" fillOpacity="0.55" />
          <path d="M12 20h32v24a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V20Z" fill="#FFFFFF" />
          <path d="M16 27h5l2 9h11l2-6h-14" stroke="#1F8A7A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="25" cy="41" r="2" fill="#162A3D" />
          <circle cx="33" cy="41" r="2" fill="#162A3D" />
          <path d="M32 25h14l5 6-5 6H32V25Z" fill="url(#qa-gold-tag)" />
          <circle cx="37" cy="31" r="1.8" fill="#FFF8EB" />
          <text x="40" y="34.5" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="8.5" fill="#4A2E0B">₹</text>
          <defs>
            <linearGradient id="qa-teal-top" x1="5" y1="6" x2="51" y2="18" gradientUnits="userSpaceOnUse">
              <stop stopColor="#26A391" />
              <stop offset="1" stopColor="#176D61" />
            </linearGradient>
            <linearGradient id="qa-gold-tag" x1="32" y1="25" x2="51" y2="37" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F4CC7E" />
              <stop offset="1" stopColor="#DE7A3A" />
            </linearGradient>
          </defs>
        </svg>
      ),
    },
    {
      title: "Add Purchase",
      desc: "Save bills, warranty dates, and seller info privately in your browser for easy claims.",
      ctaLabel: "Record a purchase",
      onClick: onAddPurchase,
      accent: "orange",
      icon: (
        <svg viewBox="0 0 56 56" width="46" height="46" fill="none" aria-hidden="true">
          <path d="M15 17h22l2 32H13l2-32Z" fill="url(#qa-bag-grad)" />
          <path d="M20 19v-3a6 6 0 0 1 12 0v3" stroke="#B84D2B" strokeWidth="3" strokeLinecap="round" />
          <rect x="30" y="9" width="20" height="32" rx="3" fill="#FFFFFF" stroke="#F2D5C5" />
          <rect x="34" y="14" width="12" height="3" rx="1.5" fill="#1F8A7A" />
          <rect x="34" y="21" width="12" height="2" rx="1" fill="#D7E3E8" />
          <rect x="34" y="26" width="9" height="2" rx="1" fill="#D7E3E8" />
          <text x="34" y="36" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="8" fill="#162A3D">₹499</text>
          <circle cx="20" cy="33" r="9" fill="#FFF7F1" />
          <text x="15" y="37" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="12" fill="#C9652A">₹</text>
          <path d="M31 9h7l-1.5 2L38 9h4l-1.5 2L42 9h8" stroke="#F2D5C5" fill="none" />
          <defs>
            <linearGradient id="qa-bag-grad" x1="13" y1="14" x2="39" y2="49" gradientUnits="userSpaceOnUse">
              <stop stopColor="#EE8F52" />
              <stop offset="1" stopColor="#D45E2B" />
            </linearGradient>
          </defs>
        </svg>
      ),
    },
    {
      title: "Explore Legal Rights",
      desc: "Understand warranties, returns, unfair trade practices and escalation under Indian law.",
      ctaLabel: "Learn your rights",
      onClick: onExploreRights,
      accent: "navy",
      icon: (
        <svg viewBox="0 0 56 56" width="46" height="46" fill="none" aria-hidden="true">
          <path d="M28 5 48 13v13c0 11-8 18-20 23C16 44 8 37 8 26V13L28 5Z" fill="url(#qa-shield-grad)" />
          <path d="M28 10 43 16v10c0 8.5-5.8 14-15 18-9.2-4-15-9.5-15-18V16l15-6Z" stroke="#3DD6B5" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
          <path d="M28 17v19M20 21h16" stroke="#E8C27A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 21l-4 8h8l-4-8Zm16 0-4 8h8l-4-8Z" fill="#E8C27A" />
          <path d="M23 38h10" stroke="#E8C27A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="45" cy="42" r="9" fill="#3DD6B5" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="m41 42 2.6 2.6 5.4-5.4" stroke="#0F2A36" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="qa-shield-grad" x1="8" y1="5" x2="48" y2="49" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1E3A52" />
              <stop offset="1" stopColor="#0B1A2A" />
            </linearGradient>
          </defs>
        </svg>
      ),
    },
  ];

  return (
    <section className="quick-actions-section" aria-labelledby="qa-welcome-heading">
      <div className="container">
        <div className="qa-welcome">
          <p className="eyebrow">Welcome to CompareBuy</p>
          <h2 className="qa-welcome-title" id="qa-welcome-heading">
            Shop with confidence from the very first click
          </h2>
          <p className="qa-welcome-sub">
            Choose where you want to begin — compare store prices in rupees, save a purchase record
            for warranty, or discover how Indian consumer law protects you.
          </p>
        </div>

        <div className="quick-actions-grid">
          {actions.map((action) => (
            <button
              key={action.title}
              type="button"
              className={`quick-action-card accent-${action.accent}`}
              onClick={action.onClick}
            >
              <span className="quick-action-top">
                <span className="quick-action-icon">{action.icon}</span>
                <span className="quick-action-arrow-circle" aria-hidden="true">
                  <svg viewBox="0 0 20 20" width="16" height="16" fill="none">
                    <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
              </span>
              <span className="quick-action-body">
                <span className="quick-action-title">{action.title}</span>
                <span className="quick-action-desc">{action.desc}</span>
                <span className="quick-action-cta">{action.ctaLabel}<span aria-hidden="true">→</span></span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
