export default function QuickActions({ onCompare, onAddPurchase, onExploreRights }) {
  const actions = [
    {
      title: "Compare Prices",
      desc: "Check total cost, shipping, and terms side by side.",
      onClick: onCompare,
      accent: "teal",
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <path d="M12 4v16M5 7h14M7 7l-3 6h6l-3-6Zm10 0-3 6h6l-3-6Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
    {
      title: "Add Purchase",
      desc: "Record a purchase with price, seller, and warranty details.",
      onClick: onAddPurchase,
      accent: "orange",
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <path d="M5 8h14l-1.2 12H6.2L5 8Zm3 0V6a4 4 0 0 1 8 0v2M12 11v6m-3-3h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
    {
      title: "Explore Legal Rights",
      desc: "Learn consumer rights, red flags, and lawful next steps.",
      onClick: onExploreRights,
      accent: "navy",
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <path d="M12 3 20 7v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
          <path d="m9 12 2 2 4-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
  ];

  return (
    <section className="quick-actions-section" aria-label="Quick actions">
      <div className="container quick-actions-grid">
        {actions.map((action) => (
          <button key={action.title} type="button" className={`quick-action-card accent-${action.accent}`} onClick={action.onClick}>
            <span className="quick-action-icon">{action.icon}</span>
            <span className="quick-action-body">
              <span className="quick-action-title">{action.title}</span>
              <span className="quick-action-desc">{action.desc}</span>
            </span>
            <span className="quick-action-arrow" aria-hidden="true">→</span>
          </button>
        ))}
      </div>
    </section>
  );
}
