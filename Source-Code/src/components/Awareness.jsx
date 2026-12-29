import { useState } from "react";
import { INDIA_RIGHTS_CONTENT } from "../utils/indiaRights";

const ICON_PATHS = {
  shield: (
    <>
      <path d="M12 3 20 7v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  choice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="m8.5 12 2.5 2.5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  hear: (
    <>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="3" y="12" width="4" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <rect x="17" y="12" width="4" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  refund: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M3 4v5h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 8v8M9.5 10h3.8a1.5 1.5 0 0 1 0 3h-2.6a1.5 1.5 0 0 0 0 3h3.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5v-16ZM20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5v-16Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </>
  ),
};

export default function Awareness({ onOpenComplaint }) {
  const [lang, setLang] = useState("en");
  const [openFaq, setOpenFaq] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const t = INDIA_RIGHTS_CONTENT[lang];

  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = t.quiz.filter((q, qi) => quizAnswers[qi] === q.correct).length;

  return (
    <section className="section section-alt" id="awareness">
      <div className="container">
        <div className="section-head ir-head row-between">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h2>{t.title}</h2>
            <p className="section-lead">{t.lead}</p>
          </div>
          <div className="ir-lang-switch" role="group" aria-label={t.switchLabel}>
            <button type="button" className={`ir-lang-btn ${lang === "en" ? "active" : ""}`} onClick={() => setLang("en")} aria-pressed={lang === "en"}>
              Simple English
            </button>
            <button type="button" className={`ir-lang-btn ${lang === "hi" ? "active" : ""}`} onClick={() => setLang("hi")} aria-pressed={lang === "hi"}>
              सरल हिन्दी
            </button>
          </div>
        </div>

        <div className="ir-quick-facts">
          {t.quickFacts.map((f) => (
            <div className="ir-fact" key={f.value}>
              <strong>{f.value}</strong>
              <span>{f.label}</span>
            </div>
          ))}
        </div>

        <div className="ir-block-head">
          <h3>{t.rightsTitle}</h3>
          <p>{t.rightsLead}</p>
        </div>

        <div className="ir-rights-grid">
          {t.rights.map((r) => (
            <article className="card ir-right-card" key={r.id}>
              <div className="ir-right-top">
                <span className="awareness-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">{ICON_PATHS[r.icon]}</svg>
                </span>
                <h4>{r.title}</h4>
              </div>
              <p className="ir-right-simple">{r.simple}</p>
              <div className="ir-example">
                <strong>{t.exampleLabel}</strong> {r.example}
              </div>
            </article>
          ))}
        </div>

        <div className="ir-edu-block">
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
        </div>

        <div className="ir-edu-block">
          <div className="ir-block-head">
            <p className="eyebrow">Responsible shopping</p>
            <h3>{t.respTitle}</h3>
            <p>{t.respLead}</p>
          </div>
          <div className="ir-resp-grid">
            {t.responsibilities.map((r) => (
              <div className="card ir-resp-card" key={r.title}>
                <div className="ir-resp-head">
                  <span className="ir-resp-check" aria-hidden="true">✓</span>
                  <h4>{r.title}</h4>
                </div>
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card ir-quiz-card">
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
        </div>

        <div className="ir-two-col">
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
        </div>

        {lang === "en" && onOpenComplaint && (
          <div className="ir-draft-cta">
            <div>
              <span className="ir-draft-cta-kicker">Free legal drafting tool</span>
              <h3>Need to write a formal complaint? Generate a ready-to-send draft.</h3>
              <p>For overcharging, defective products, incorrect billing, or misleading advertisements — as a seller letter, legal notice, or Consumer Commission complaint.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={onOpenComplaint}>Open Complaint Draft Generator →</button>
          </div>
        )}

        <div className="card ir-faq-card">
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
        </div>

        <div className="notice-banner">
          <div className="notice-banner-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="M12 9v4m0 4h.01M10.3 4.5l-7.4 12.8A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.7l-7.4-12.8a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </div>
          <div>
            <strong>{t.disclaimerTitle}</strong> {t.disclaimer}
          </div>
        </div>
      </div>
    </section>
  );
}
