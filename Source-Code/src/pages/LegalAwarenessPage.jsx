import { useState } from "react";
import { INDIA_RIGHTS_CONTENT } from "../utils/indiaRights";

const RIGHT_VISUALS = {
  safety: {
    theme: "teal",
    badge: "01",
    clause: "Safety & Protection",
    clauseHi: "सुरक्षा और बचाव",
    highlightsEn: [
      "Check BIS / ISI, AGMARK & FSSAI safety marks before buying.",
      "Stop using hazardous items immediately and keep packaging/proof.",
      "Claim repair, replacement, refund, or product-liability compensation.",
    ],
    highlightsHi: [
      "खरीदने से पहले BIS / ISI, AGMARK और FSSAI सुरक्षा मार्क जाँचें।",
      "खतरनाक सामान का उपयोग तुरंत रोकें और पैकेजिंग व सबूत सुरक्षित रखें।",
      "मरम्मत, बदली, रिफंड या उत्पाद-देयता मुआवज़े का दावा करें।",
    ],
    icon: (
      <svg viewBox="0 0 48 48" width="38" height="38" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#laSafetyBg)" />
        <defs>
          <linearGradient id="laSafetyBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e1f7f1" />
            <stop offset="1" stopColor="#b8ebe0" />
          </linearGradient>
        </defs>
        <path d="M24 10 36 15.2v8.2c0 7.6-5.2 12.6-12 14.8-6.8-2.2-12-7.2-12-14.8v-8.2L24 10Z" fill="#176d61" />
        <path d="M24 13.4 33 17.3v6.1c0 5.7-3.8 9.6-9 11.4-5.2-1.8-9-5.7-9-11.4v-6.1l9-3.9Z" fill="#26a391" />
        <path d="m19.2 24.4 3.4 3.4 6.6-7.2" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  informed: {
    theme: "navy",
    badge: "02",
    clause: "MRP & Transparency",
    clauseHi: "MRP और पारदर्शिता",
    highlightsEn: [
      "Verify printed MRP, net weight, expiry date, and GST breakdown.",
      "Refuse hidden packing fees or prices higher than the MRP.",
      "Save product photos, screenshots, and digital invoices.",
    ],
    highlightsHi: [
      "प्रिंटेड MRP, नेट वज़न, एक्सपायरी तारीख और GST बिल की जाँच करें।",
      "छिपे हुए पैकिंग शुल्क या MRP से अधिक दाम देने से मना करें।",
      "उत्पाद की फोटो, स्क्रीनशॉट और डिजिटल इनवॉइस सहेज कर रखें।",
    ],
    icon: (
      <svg viewBox="0 0 48 48" width="38" height="38" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#laInfoBg)" />
        <defs>
          <linearGradient id="laInfoBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e6f0f8" />
            <stop offset="1" stopColor="#c5dced" />
          </linearGradient>
        </defs>
        <rect x="11" y="10" width="21" height="27" rx="4" fill="#1f4f73" />
        <rect x="15" y="15" width="13" height="3" rx="1.5" fill="#d9ebf8" />
        <rect x="15" y="21" width="9" height="2.6" rx="1.3" fill="#9bc0dc" />
        <rect x="15" y="26.5" width="11" height="2.6" rx="1.3" fill="#9bc0dc" />
        <circle cx="31" cy="30" r="8" fill="#de7a3a" stroke="#ffffff" strokeWidth="2.2" />
        <path d="M31 29.2v4.3M31 26.2h.01" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  choice: {
    theme: "gold",
    badge: "03",
    clause: "Fair Competition",
    clauseHi: "निष्पक्ष चुनाव",
    highlightsEn: [
      "Say no to forced add-ons like extended warranty, covers, or insurance.",
      "Compare multiple brands, stores, and return terms side by side.",
      "You are free to buy only the product you actually want.",
    ],
    highlightsHi: [
      "जबरदस्ती जोड़े गए एक्सटेंडेड वारंटी, कवर या इंश्योरेंस से मना करें।",
      "कई ब्रांड, दुकानों और रिटर्न शर्तों की साथ-साथ तुलना करें।",
      "आप केवल वही सामान खरीदने के लिए स्वतंत्र हैं जो आप चाहते हैं।",
    ],
    icon: (
      <svg viewBox="0 0 48 48" width="38" height="38" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#laChoiceBg)" />
        <defs>
          <linearGradient id="laChoiceBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff6e3" />
            <stop offset="1" stopColor="#f8dfad" />
          </linearGradient>
        </defs>
        <rect x="9" y="13" width="13" height="22" rx="3.5" fill="#d99a32" />
        <rect x="26" y="13" width="13" height="22" rx="3.5" fill="#176d61" />
        <path d="M13 20h5M13 25h5" stroke="#fff6e3" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="32.5" cy="24" r="4.5" fill="#ffffff" />
        <path d="m30.3 24.1 1.6 1.6 3.1-3.3" stroke="#176d61" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="11" r="2.2" fill="#b9741a" />
      </svg>
    ),
  },
  heard: {
    theme: "indigo",
    badge: "04",
    clause: "Grievance Voice",
    clauseHi: "शिकायत की सुनवाई",
    highlightsEn: [
      "Contact the seller/brand in writing and note the complaint ticket ID.",
      "Escalate unresolved cases to the platform's Grievance Officer.",
      "District, State & National Consumer Commissions must hear valid claims.",
    ],
    highlightsHi: [
      "विक्रेता या कंपनी को लिखित शिकायत भेजें और टिकट ID सहेजें।",
      "समाधान न होने पर प्लेटफॉर्म के ग्रीवेंस ऑफिसर तक मामला बढ़ाएँ।",
      "ज़िला, राज्य और राष्ट्रीय उपभोक्ता आयोग आपकी वैध शिकायत सुनते हैं।",
    ],
    icon: (
      <svg viewBox="0 0 48 48" width="38" height="38" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#laHeardBg)" />
        <defs>
          <linearGradient id="laHeardBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#eceeff" />
            <stop offset="1" stopColor="#cfd5f7" />
          </linearGradient>
        </defs>
        <path d="M10 15a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5H21l-7 6v-6h1a5 5 0 0 1-5-5V15Z" fill="#43488a" />
        <path d="M18 19h12M18 24h8" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="33" cy="14" r="5" fill="#e09b3e" stroke="#ffffff" strokeWidth="2" />
        <path d="M33 12v2.4l1.6 1" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  redressal: {
    theme: "orange",
    badge: "05",
    clause: "Refund & Relief",
    clauseHi: "रिफंड और राहत",
    highlightsEn: [
      "Demand repair, brand-new replacement, or full refund for defects.",
      "Seek fair compensation for loss, injury, or unfair trade practices.",
      "File online via e-Daakhil within 2 years — no lawyer required.",
    ],
    highlightsHi: [
      "खराबी पर मरम्मत, नया सामान या पूरा पैसा वापस (रिफंड) माँगें।",
      "नुकसान, चोट या गलत व्यापार प्रथा पर उचित मुआवज़े का दावा करें।",
      "2 साल के भीतर e-Daakhil पर ऑनलाइन शिकायत दें — वकील ज़रूरी नहीं।",
    ],
    icon: (
      <svg viewBox="0 0 48 48" width="38" height="38" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#laRedressBg)" />
        <defs>
          <linearGradient id="laRedressBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff0e6" />
            <stop offset="1" stopColor="#fad0b4" />
          </linearGradient>
        </defs>
        <path d="M12.5 24A11.5 11.5 0 1 1 16 32.3" stroke="#c25926" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M12 16v8h8" stroke="#c25926" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="24" r="7.5" fill="#de7a3a" />
        <text x="24" y="28.2" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">₹</text>
      </svg>
    ),
  },
  education: {
    theme: "sage",
    badge: "06",
    clause: "Smart Awareness",
    clauseHi: "स्मार्ट जागरूकता",
    highlightsEn: [
      "Learn to spot misleading ads, fake discounts & unfair contract terms.",
      "Keep bills, warranty cards, and UPI receipts in one organized place.",
      "Use National Consumer Helpline 1915 to know your lawful options.",
    ],
    highlightsHi: [
      "भ्रामक विज्ञापन, फर्जी छूट और गलत अनुबंध शर्तों को पहचानना सीखें।",
      "बिल, वारंटी कार्ड और UPI रसीदें एक व्यवस्थित जगह सुरक्षित रखें।",
      "सही कानूनी विकल्प जानने के लिए हेल्पलाइन 1915 का उपयोग करें।",
    ],
    icon: (
      <svg viewBox="0 0 48 48" width="38" height="38" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#laEduBg)" />
        <defs>
          <linearGradient id="laEduBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e8f6ef" />
            <stop offset="1" stopColor="#c1e6d5" />
          </linearGradient>
        </defs>
        <path d="M10 17c0-2 1.6-3.5 3.6-3.5H23v21h-9.4A3.6 3.6 0 0 0 10 38V17Z" fill="#1d6a54" />
        <path d="M38 17c0-2-1.6-3.5-3.6-3.5H25v21h9.4A3.6 3.6 0 0 1 38 38V17Z" fill="#2c8f73" />
        <path d="M24 10v6" stroke="#de7a3a" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="10" r="3" fill="#e8ac4e" />
        <path d="M14 21h5M14 26h5M29 21h5M29 26h5" stroke="#d9f2e6" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
};

const MECH_ICONS = {
  authority: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M12 3 4 7v2h16V7l-8-4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M6 10v7M10 10v7M14 10v7M18 10v7M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  court: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M12 3v18M7 21h10M5 7h14M6 7l-2.5 6h5L6 7ZM18 7l-2.5 6h5L18 7Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.36 2.3.55 3.6.55a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.55 3.55a1 1 0 0 1-.25 1l-2.2 2.25Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  ),
  portal: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 20h8M12 17v3m-3.5-9.5L11 13l4.5-4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  handshake: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M3 11 7.5 6.5a2 2 0 0 1 2.8 0L12 8.2l1.7-1.7a2 2 0 0 1 2.8 0L21 11l-4 6-3-2-2 2-2-2-3 2-4-6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  ),
  standards: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <circle cx="12" cy="9" r="6" stroke="currentColor" strokeWidth="1.7" />
      <path d="m9.2 9 1.9 1.9 3.7-3.8M8.5 14.5 7 21l5-2.6L17 21l-1.5-6.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

const ISSUE_ICONS = {
  tag: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V4a1 1 0 0 1 1-1h9l7.6 7.6a2 2 0 0 1 0 2.8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" />
    </svg>
  ),
  alert: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M12 9v4m0 4h.01M10.3 4.5l-7.4 12.8A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.7l-7.4-12.8a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  megaphone: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M3 11v2a2 2 0 0 0 2 2h2l5 4v-5l7 2V8l-7 2V5L7 9H5a2 2 0 0 0-2 2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M7 15v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  receipt: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  scale: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M12 3v18M8 21h8M4 8h16M5.5 8 3 14h5L5.5 8ZM18.5 8 16 14h5l-2.5-6Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

export default function LegalAwarenessPage({ onBack, onOpenComplaint, onNavigate }) {
  const [lang, setLang] = useState("en");
  const [expandedRight, setExpandedRight] = useState(null);
  const [checkedDuties, setCheckedDuties] = useState({});
  const [issueFilter, setIssueFilter] = useState("all");
  const [openFaq, setOpenFaq] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});

  const t = INDIA_RIGHTS_CONTENT[lang];
  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = t.quiz.filter((q, qi) => quizAnswers[qi] === q.correct).length;
  const checkedDutiesCount = Object.values(checkedDuties).filter(Boolean).length;

  function toggleDuty(idx) {
    setCheckedDuties((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  function scrollToBlock(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="subpage la-page">
      <div className="la-hero">
        <div className="container">
          <button type="button" className="subpage-back la-back" onClick={onBack}>
            <span aria-hidden="true">←</span> Back to Home
          </button>

          <div className="la-hero-grid">
            <div>
              <span className="la-eyebrow-pill">
                <span aria-hidden="true">⚖</span> {t.eyebrow} · CPA 2019
              </span>
              <h1>{lang === "en" ? "Six Major Indian Consumer Rights" : "भारत के छह प्रमुख उपभोक्ता अधिकार"}</h1>
              <p className="la-hero-lead">{t.lead}</p>
              <div className="la-hero-actions">
                <div className="ir-lang-switch la-lang-switch" role="group" aria-label={t.switchLabel}>
                  <button
                    type="button"
                    className={`ir-lang-btn ${lang === "en" ? "active" : ""}`}
                    onClick={() => setLang("en")}
                    aria-pressed={lang === "en"}
                  >
                    Simple English
                  </button>
                  <button
                    type="button"
                    className={`ir-lang-btn ${lang === "hi" ? "active" : ""}`}
                    onClick={() => setLang("hi")}
                    aria-pressed={lang === "hi"}
                  >
                    सरल हिन्दी
                  </button>
                </div>
                {onOpenComplaint && (
                  <button type="button" className="btn la-btn-gold" onClick={onOpenComplaint}>
                    Draft a Complaint →
                  </button>
                )}
              </div>
            </div>

            <div className="la-hero-facts">
              {t.quickFacts.map((f) => (
                <div className="la-fact-card" key={f.value}>
                  <strong>{f.value}</strong>
                  <span>{f.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="la-jump-row" role="navigation" aria-label="Jump to legal awareness section">
            <button type="button" onClick={() => scrollToBlock("la-six-rights")}>
              {lang === "en" ? "6 Rights" : "6 अधिकार"}
            </button>
            <button type="button" onClick={() => scrollToBlock("la-cpa")}>CPA 2019</button>
            <button type="button" onClick={() => scrollToBlock("la-mechanisms")}>
              {lang === "en" ? "Mechanisms" : "सुरक्षा तंत्र"}
            </button>
            <button type="button" onClick={() => scrollToBlock("la-resp")}>
              {lang === "en" ? "Responsibilities" : "कर्तव्य"}
            </button>
            <button type="button" onClick={() => scrollToBlock("la-issues")}>
              {lang === "en" ? "Common Issues" : "आम समस्याएँ"}
            </button>
            <button type="button" onClick={() => scrollToBlock("la-steps")}>
              {lang === "en" ? "How to Complain" : "शिकायत कैसे करें"}
            </button>
            <button type="button" onClick={() => scrollToBlock("la-quiz")}>
              {lang === "en" ? "Quick Quiz" : "क्विज़"}
            </button>
            <button type="button" onClick={() => scrollToBlock("la-faq")}>FAQs</button>
          </div>
        </div>
      </div>

      <div className="container la-body">
        <section id="la-six-rights" className="la-rights-section" aria-labelledby="la-rights-heading">
          <div className="la-section-head">
            <div>
              <p className="eyebrow">{lang === "en" ? "Protected by Law" : "कानून द्वारा संरक्षित"}</p>
              <h2 id="la-rights-heading">{t.rightsTitle}</h2>
              <p className="section-lead">{t.rightsLead}</p>
            </div>
            <span className="la-count-pill">
              {lang === "en" ? "Consumer Protection Act, 2019" : "उपभोक्ता संरक्षण अधिनियम, 2019"}
            </span>
          </div>

          <div className="la-rights-grid">
            {t.rights.map((r) => {
              const vis = RIGHT_VISUALS[r.id] || RIGHT_VISUALS.safety;
              const isExpanded = expandedRight === r.id;
              const points = lang === "en" ? vis.highlightsEn : vis.highlightsHi;
              return (
                <article
                  key={r.id}
                  className={`la-right-card theme-${vis.theme}${isExpanded ? " is-expanded" : ""}`}
                >
                  <div className="la-card-accent" aria-hidden="true" />
                  <div className="la-card-top">
                    <div className="la-icon-badge">{vis.icon}</div>
                    <div className="la-meta-pills">
                      <span className="la-num-pill">{lang === "en" ? `RIGHT ${vis.badge}` : `अधिकार ${vis.badge}`}</span>
                      <span className="la-clause-pill">{lang === "en" ? vis.clause : vis.clauseHi}</span>
                    </div>
                  </div>

                  <h3>{r.title.replace(/^\d+\.\s*/, "")}</h3>
                  <p className="la-right-desc">{r.simple}</p>

                  <div className="la-example-box">
                    <strong>{t.exampleLabel}</strong>
                    <span>{r.example}</span>
                  </div>

                  <button
                    type="button"
                    className="la-expand-btn"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedRight(isExpanded ? null : r.id)}
                  >
                    <span>
                      {isExpanded
                        ? lang === "en" ? "Hide action tips" : "सुझाव छिपाएँ"
                        : lang === "en" ? "What you can do" : "आप क्या कर सकते हैं"}
                    </span>
                    <span aria-hidden="true">{isExpanded ? "−" : "+"}</span>
                  </button>

                  {isExpanded && (
                    <ul className="la-action-list">
                      {points.map((pt) => (
                        <li key={pt}>
                          <span aria-hidden="true">✓</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section id="la-cpa" className="ir-edu-block">
          <div className="ir-block-head">
            <p className="eyebrow">Consumer education</p>
            <h3>{t.actTitle}</h3>
            <p>{t.actLead}</p>
          </div>
          <div className="card ir-act-summary">
            <span className="ir-act-badge">CPA 2019</span>
            <p>{t.actSummary}</p>
          </div>
          <div className="ir-act-grid">
            {t.actFacts.map((f, idx) => (
              <article className="card ir-act-card" key={f.title}>
                <span className="ir-act-num">{String(idx + 1).padStart(2, "0")}</span>
                <h4>{f.title}</h4>
                <p>{f.text}</p>
              </article>
            ))}
          </div>

          {Array.isArray(t.actCompareRows) && t.actCompareRows.length > 0 && (
            <div className="card lam-compare-card">
              <div className="lam-compare-head">
                <h4>{t.actCompareTitle}</h4>
                <span className="lam-badge-new">
                  {lang === "en" ? "Modernised Law" : "आधुनिक कानून"}
                </span>
              </div>
              <div className="lam-table-scroll">
                <table className="lam-compare-table">
                  <thead>
                    <tr>
                      <th>{lang === "en" ? "Feature" : "विशेषता"}</th>
                      <th>{lang === "en" ? "CPA 1986 (Old)" : "अधिनियम 1986 (पुराना)"}</th>
                      <th>{lang === "en" ? "CPA 2019 (Current)" : "अधिनियम 2019 (वर्तमान)"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {t.actCompareRows.map((row) => (
                      <tr key={row.feature}>
                        <td><strong>{row.feature}</strong></td>
                        <td className="lam-old">{row.oldAct}</td>
                        <td className="lam-new">✓ {row.newAct}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {Array.isArray(t.mechanisms) && t.mechanisms.length > 0 && (
          <section id="la-mechanisms" className="ir-edu-block lam-section" aria-labelledby="la-mech-heading">
            <div className="ir-block-head">
              <p className="eyebrow">{t.mechEyebrow}</p>
              <h3 id="la-mech-heading">{t.mechTitle}</h3>
              <p>{t.mechLead}</p>
            </div>
            <div className="lam-grid">
              {t.mechanisms.map((m, idx) => (
                <article className={`card lam-card lam-c${idx % 6}`} key={m.id}>
                  <div className="lam-card-top">
                    <span className="lam-icon-wrap">{MECH_ICONS[m.icon] || MECH_ICONS.authority}</span>
                    <span className="lam-tag">{m.tag}</span>
                  </div>
                  <h4>{m.title}</h4>
                  <p className="lam-simple">{m.simple}</p>
                  <div className="lam-detail-box">
                    <p><strong>{t.mechLabelAction}</strong> {m.action}</p>
                    <p><strong>{t.mechLabelAccess}</strong> {m.access}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <section id="la-resp" className="ir-edu-block lam-section">
          <div className="ir-block-head lam-resp-head-row">
            <div>
              <p className="eyebrow">Responsible shopping</p>
              <h3>{t.respTitle}</h3>
              <p>{t.respLead}</p>
            </div>
            <span className="lam-duty-progress" role="status">
              {lang === "en"
                ? `${checkedDutiesCount} / ${t.responsibilities.length} habits checked`
                : `${checkedDutiesCount} / ${t.responsibilities.length} आदतें जाँचीं`}
            </span>
          </div>
          <div className="ir-resp-grid">
            {t.responsibilities.map((r, idx) => {
              const isChecked = Boolean(checkedDuties[idx]);
              return (
                <div className={`card ir-resp-card lam-resp-card${isChecked ? " is-checked" : ""}`} key={r.title}>
                  <div className="ir-resp-head lam-resp-top">
                    <button
                      type="button"
                      className={`lam-duty-check${isChecked ? " is-checked" : ""}`}
                      aria-pressed={isChecked}
                      aria-label={`Mark "${r.title}" as practiced`}
                      onClick={() => toggleDuty(idx)}
                    >
                      {isChecked ? "✓" : String(idx + 1)}
                    </button>
                    <div>
                      <span className="lam-duty-label">
                        {lang === "en" ? `DUTY ${String(idx + 1).padStart(2, "0")}` : `कर्तव्य ${String(idx + 1).padStart(2, "0")}`}
                      </span>
                      <h4>{r.title}</h4>
                    </div>
                  </div>
                  <p>{r.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        {Array.isArray(t.issues) && t.issues.length > 0 && (
          <section id="la-issues" className="ir-edu-block lai-section" aria-labelledby="la-issues-heading">
            <div className="ir-block-head">
              <p className="eyebrow">{t.issuesEyebrow}</p>
              <h3 id="la-issues-heading">{t.issuesTitle}</h3>
              <p>{t.issuesLead}</p>
            </div>

            <div className="lai-filter-row" role="group" aria-label="Filter consumer issues">
              <button
                type="button"
                className={`lai-filter-pill${issueFilter === "all" ? " is-active" : ""}`}
                aria-pressed={issueFilter === "all"}
                onClick={() => setIssueFilter("all")}
              >
                {t.issuesAllLabel}
              </button>
              {t.issues.map((iss) => (
                <button
                  key={iss.id}
                  type="button"
                  className={`lai-filter-pill${issueFilter === iss.id ? " is-active" : ""}`}
                  aria-pressed={issueFilter === iss.id}
                  onClick={() => setIssueFilter(iss.id)}
                >
                  {iss.shortLabel}
                </button>
              ))}
            </div>

            <div className="lai-grid">
              {t.issues
                .filter((iss) => issueFilter === "all" || iss.id === issueFilter)
                .map((iss, idx) => (
                  <article className={`card lai-card lai-t${idx % 5}`} key={iss.id}>
                    <div className="lai-card-head">
                      <div className="lai-head-left">
                        <span className="lai-icon">{ISSUE_ICONS[iss.icon] || ISSUE_ICONS.alert}</span>
                        <div>
                          <span className="lai-tag">{iss.tag}</span>
                          <h4>{iss.title}</h4>
                        </div>
                      </div>
                    </div>

                    <p className="lai-simple">{iss.simple}</p>

                    <div className="lai-example">
                      <strong>{t.issuesExampleLabel}</strong> {iss.example}
                    </div>

                    <div className="lai-evidence">
                      <strong>{t.issuesEvidenceLabel}</strong>
                      <div className="lai-chips">
                        {iss.evidence.map((ev) => (
                          <span className="lai-chip" key={ev}>✓ {ev}</span>
                        ))}
                      </div>
                    </div>

                    <div className="lai-steps">
                      <strong>{t.issuesStepsLabel}</strong>
                      <ol>
                        {iss.nextSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    {onOpenComplaint && (
                      <div className="lai-card-foot">
                        <button type="button" className="btn btn-outline-teal btn-small" onClick={onOpenComplaint}>
                          {t.issuesDraftBtn}
                        </button>
                      </div>
                    )}
                  </article>
                ))}
            </div>
          </section>
        )}

        <section id="la-quiz" className="card ir-quiz-card">
          <div className="ir-quiz-head">
            <div>
              <h3>{t.quizTitle}</h3>
              <p>{t.quizLead}</p>
            </div>
            <div className="ir-quiz-meta">
              <span className="ir-quiz-score">{t.quizScoreLabel(correctCount, answeredCount, t.quiz.length)}</span>
              {answeredCount > 0 && (
                <button type="button" className="btn btn-ghost" onClick={() => setQuizAnswers({})}>Reset</button>
              )}
            </div>
          </div>
          <div className="ir-quiz-grid">
            {t.quiz.map((q, qi) => {
              const chosen = quizAnswers[qi];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === q.correct;
              return (
                <div className="ir-quiz-q" key={q.q}>
                  <p className="ir-quiz-prompt">{q.q}</p>
                  <div className="ir-quiz-opts">
                    {q.options.map((opt, oi) => {
                      let cls = "";
                      if (isAnswered) {
                        if (oi === q.correct) cls = "correct";
                        else if (oi === chosen) cls = "wrong";
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered}
                          className={`ir-quiz-opt ${cls}`}
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [qi]: oi }))}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className={`ir-quiz-feedback ${isCorrect ? "good" : "retry"}`}>
                      {isCorrect ? "✓ " : "→ "}{q.explain}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section id="la-steps" className="ir-two-col">
          <div className="card ir-steps-card">
            <h3>{t.stepsTitle}</h3>
            <p className="ir-card-lead">{t.stepsLead}</p>
            <ol className="ir-steps-list">
              {t.steps.map((s, idx) => (
                <li key={s.title} className="ir-step">
                  <span className="ir-step-num">{idx + 1}</span>
                  <div>
                    <h4>{s.title}</h4>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="ir-helpline-box">
              <span className="ir-hl-title">{t.helplineBox.title}</span>
              <strong className="ir-hl-number">{t.helplineBox.number}</strong>
              <p>{t.helplineBox.note}</p>
            </div>
          </div>

          <div className="ir-side-stack">
            <div className="card ir-info-card">
              <h3>{t.onlineTitle}</h3>
              <p className="ir-card-lead">{t.onlineLead}</p>
              <ul className="check-list">
                {t.onlineItems.map((item) => (
                  <li key={item}>
                    <span className="check" aria-hidden="true">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card ir-info-card">
              <h3>{t.jurisdictionTitle}</h3>
              <p className="ir-card-lead">{t.jurisdictionLead}</p>
              <div className="ir-levels">
                {t.levels.map((lv) => (
                  <div className="ir-level-row" key={lv.name}>
                    <span>{lv.name}</span>
                    <strong>{lv.range}</strong>
                  </div>
                ))}
              </div>
              <p className="ir-small-note">{t.placeText}</p>
              <p className="ir-small-note">{t.limitText}</p>
            </div>
          </div>
        </section>

        {onOpenComplaint && (
          <div className="ir-draft-cta">
            <div>
              <span className="ir-draft-cta-kicker">
                {lang === "en" ? "Free legal drafting tool" : "मुफ़्त शिकायत ड्राफ्ट टूल"}
              </span>
              <h3>
                {lang === "en"
                  ? "Need to write a formal complaint? Generate a ready-to-send draft."
                  : "औपचारिक शिकायत लिखनी है? भेजने के लिए तैयार ड्राफ्ट बनाएँ।"}
              </h3>
              <p>
                {lang === "en"
                  ? "For overcharging, defective products, incorrect billing, or misleading advertisements — as a seller letter, legal notice, or Consumer Commission complaint."
                  : "ज़्यादा दाम, खराब उत्पाद, गलत बिल या भ्रामक विज्ञापन के लिए — विक्रेता पत्र, कानूनी नोटिस या उपभोक्ता आयोग शिकायत तैयार करें।"}
              </p>
            </div>
            <div className="la-cta-btns">
              <button type="button" className="btn btn-primary" onClick={onOpenComplaint}>
                {lang === "en" ? "Open Complaint Draft Generator →" : "शिकायत ड्राफ्ट खोलें →"}
              </button>
              {onNavigate && (
                <button type="button" className="btn btn-outline-teal" onClick={() => onNavigate("compare")}>
                  {lang === "en" ? "Compare Prices" : "दाम तुलना करें"}
                </button>
              )}
            </div>
          </div>
        )}

        <section id="la-faq" className="card ir-faq-card">
          <h3>{t.faqTitle}</h3>
          <div className="ir-faq-list">
            {t.faqs.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div className={`ir-faq-item ${isOpen ? "open" : ""}`} key={f.q}>
                  <button
                    type="button"
                    className="ir-faq-q"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{f.q}</span>
                    <span className="ir-faq-chevron" aria-hidden="true">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && <p className="ir-faq-a">{f.a}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <div className="notice-banner">
          <div className="notice-banner-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
              <path d="M12 9v4m0 4h.01M10.3 4.5l-7.4 12.8A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.7l-7.4-12.8a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <strong>{t.disclaimerTitle}</strong> {t.disclaimer}
          </div>
        </div>
      </div>
    </section>
  );
}
