export default function FeatureHighlights({ onNavigate }) {
  const features = [
    {
      title: "Smart Comparison",
      tag: "Side-by-side clarity",
      desc: "Weigh price, shipping, warranty, and return terms together to see which offer is truly the best value.",
      points: ["Live total cost & value scores", "Instant budget-fit indicators", "Best-deal highlight summary"],
      cta: "Start comparing",
      target: "compare",
      theme: "teal",
      icon: (
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">
          <path d="M12 3v18M7 21h10M4 7h16M6 7l-3 6h6L6 7Zm12 0-3 6h6l-3-6Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
    {
      title: "Purchase Management",
      tag: "Records you own",
      desc: "Save every purchase detail in one private place so you can review terms, track options, and stay organized.",
      points: ["Local browser storage", "Searchable purchase history", "Edit, reopen, or delete records"],
      cta: "Manage purchases",
      target: "history",
      theme: "navy",
      icon: (
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">
          <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
          <path d="M8 13h8M8 16h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
        </svg>
      ),
    },
    {
      title: "Consumer Legal Awareness",
      tag: "Know your rights",
      desc: "Understand clear consumer protections, spot warning signs early, and take practical, lawful next steps.",
      points: ["Plain-language rights basics", "Red-flag warning checklist", "Guidance on lawful next steps"],
      cta: "Explore rights",
      target: "awareness",
      theme: "orange",
      icon: (
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">
          <path d="M12 3 20 7v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
          <path d="m8.8 12 2.2 2.2 4.2-4.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
  ];

  return (
    <section className="section features-section" id="features">
      <div className="container">
        <div className="section-head section-head-split">
          <div>
            <p className="eyebrow">Why CompareBuy</p>
            <h2>Built for calm, confident purchase decisions.</h2>
          </div>
          <p className="section-lead">Three core tools working together to help you compare clearly, stay organized, and buy with your rights in mind.</p>
        </div>

        <div className="premium-features-grid">
          {features.map((feature) => (
            <article
              key={feature.title}
              className={`premium-feature-card theme-${feature.theme}`}
              onClick={() => onNavigate && onNavigate(feature.target)}
              role={onNavigate ? "button" : undefined}
              tabIndex={onNavigate ? 0 : undefined}
              onKeyDown={(e) => {
                if (onNavigate && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onNavigate(feature.target);
                }
              }}
            >
              <span className="pf-accent-line" aria-hidden="true" />
              <div className="pf-top-row">
                <div className="pf-icon-wrap">{feature.icon}</div>
                <span className="pf-tag">{feature.tag}</span>
              </div>
              <h3 className="pf-title">{feature.title}</h3>
              <p className="pf-desc">{feature.desc}</p>
              <ul className="pf-points">
                {feature.points.map((point) => (
                  <li key={point}>
                    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
                      <path d="m3 8.2 3.2 3.2L13 4.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="pf-footer">
                <span className="pf-cta">{feature.cta}</span>
                <span className="pf-arrow" aria-hidden="true">
                  <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
                    <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
