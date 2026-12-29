import { useMemo, useState } from "react";

const BEST_SCORE_KEY = "comparebuy_quiz_best_v1";
const OPTION_LETTERS = ["A", "B", "C", "D"];

const QUIZ_QUESTIONS = [
  {
    id: "mrp-overcharge",
    topic: "Overcharging",
    law: "Legal Metrology Rules & CPA 2019",
    question: "A local shop charges ₹45 for a sealed water bottle whose printed MRP is ₹35. What is your legal position?",
    options: [
      "Shops can charge anything above MRP for cooling.",
      "Charging above printed MRP is illegal overcharging and an unfair trade practice.",
      "You can only complain if the bill exceeds ₹10,000.",
      "You have no right if you paid by cash.",
    ],
    correct: 1,
    explanation: "No seller can charge above the printed Maximum Retail Price (MRP) on a pre-packaged commodity. Point out the MRP, keep the bill/photo, and report violations to National Consumer Helpline 1915 or Legal Metrology.",
  },
  {
    id: "no-refund-stamp",
    topic: "Unfair Trade",
    law: "CPA 2019 · Sec 2(46) & 2(47)",
    question: "A store bill is stamped 'No refund or replacement under any condition.' Your new mixer fails on day 2. Which applies?",
    options: [
      "The printed stamp cancels all consumer laws.",
      "You must pay full price again for repairs.",
      "Statutory rights under CPA 2019 still apply; one-sided unfair terms cannot waive your rights.",
      "You can only leave a negative review online.",
    ],
    correct: 2,
    explanation: "A bill note or blanket disclaimer cannot take away rights guaranteed by the Consumer Protection Act, 2019. For defective products, you are legally entitled to repair, replacement, or refund.",
  },
  {
    id: "consumer-definition",
    topic: "CPA 2019",
    law: "CPA 2019 · Sec 2(7)",
    question: "Who qualifies as a 'consumer' under the Consumer Protection Act, 2019?",
    options: [
      "A wholesaler buying 100 mixers strictly to resell for profit.",
      "Anyone buying goods or availing services for personal use (including online apps).",
      "Only people who bought products from government stores.",
      "Only buyers who hired a lawyer before purchasing.",
    ],
    correct: 1,
    explanation: "The Act protects anyone buying goods or hiring services for personal use (or self-employment livelihood in certain cases), whether offline, online, or through tele-shopping. Bulk resale purchases are generally excluded.",
  },
  {
    id: "forced-addon",
    topic: "Basic Rights",
    law: "Right to Choose · Sec 2(9)(iii)",
    question: "A mobile shop says, 'We will sell this phone only if you also buy our ₹2,500 extended warranty.' Which right is violated?",
    options: [
      "Right to Safety",
      "Right to Consumer Education",
      "Right to Choose",
      "Right to Information only",
    ],
    correct: 2,
    explanation: "Your Right to Choose protects you from forced bundling and coercive add-ons. You are free to pick the product and decline optional insurance, covers, or extended warranties.",
  },
  {
    id: "district-limit",
    topic: "Complaint Filing",
    law: "CPA 2019 · Jurisdiction Rules",
    question: "Up to what value (price actually paid) can you file a complaint before a District Consumer Commission?",
    options: [
      "Up to ₹5 lakh",
      "Up to ₹20 lakh",
      "Up to ₹50 lakh",
      "Up to ₹2 crore",
    ],
    correct: 2,
    explanation: "Under the revised jurisdiction rules for CPA 2019, District Commissions hear cases up to ₹50 lakh (based on price actually paid), State Commissions handle above ₹50 lakh to ₹2 crore, and the National Commission handles above ₹2 crore.",
  },
  {
    id: "helpline-number",
    topic: "Official Help",
    law: "National Consumer Helpline",
    question: "What is India's official toll-free National Consumer Helpline (NCH) number?",
    options: [
      "1098",
      "1915",
      "112",
      "1930",
    ],
    correct: 1,
    explanation: "Dial 1915 (toll-free) or visit consumerhelpline.gov.in to register a consumer grievance, get pre-litigation guidance, and obtain a tracking docket number before filing a formal Commission case.",
  },
  {
    id: "time-limit",
    topic: "Complaint Filing",
    law: "CPA 2019 · Sec 69",
    question: "What is the general time limit to file a consumer complaint from the date the problem (cause of action) occurred?",
    options: [
      "30 days",
      "6 months",
      "2 years",
      "10 years",
    ],
    correct: 2,
    explanation: "Under Section 69 of the Consumer Protection Act, 2019, a complaint should generally be filed within 2 years from when the cause of action arose. (Commissions may condone delay if sufficient cause is shown.)",
  },
  {
    id: "ccpa-ads",
    topic: "Red Flags",
    law: "CPA 2019 · Sec 21 (CCPA)",
    question: "Which body can order product recalls and impose penalties up to ₹10 lakh (₹50 lakh for repeat offences) for misleading ads?",
    options: [
      "Local Traffic Police",
      "Central Consumer Protection Authority (CCPA)",
      "Municipal Parking Board",
      "Postal Department",
    ],
    correct: 1,
    explanation: "CPA 2019 created the Central Consumer Protection Authority (CCPA), empowered to investigate unfair trade practices, recall unsafe goods, order refunds, and fine misleading advertisements.",
  },
  {
    id: "lost-bill",
    topic: "Evidence",
    law: "Consumer Proof Best Practices",
    question: "You misplaced the paper bill for a defective toaster bought using UPI. Can you still complain?",
    options: [
      "No — paper bills are the only accepted proof.",
      "Yes — UPI/bank statements, order emails, SMS, and warranty cards can support your claim.",
      "Only if the seller admits the fault verbally.",
      "Only if you re-buy the same product.",
    ],
    correct: 1,
    explanation: "While a tax invoice makes proof easiest, digital records such as UPI transaction references, bank/card statements, online order emails, delivery SMS, and warranty cards are valuable supporting evidence.",
  },
  {
    id: "quality-marks",
    topic: "Responsibilities",
    law: "Right to Safety & Education",
    question: "Which certification marks should you check before buying electrical appliances and packaged food in India?",
    options: [
      "No marks are needed if the seller offers a discount.",
      "BIS / ISI mark for electrical appliances and FSSAI licence number for packaged food.",
      "Only the shop's phone number on the bag.",
      "FSSAI for electrical appliances and ISI for milk packets.",
    ],
    correct: 1,
    explanation: "Checking BIS/ISI marks on electrical items (like irons or heaters) and the FSSAI licence number/expiry date on packaged food is a core habit of responsible, safe shopping.",
  },
];

function loadBestScore() {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // ignore storage errors
  }
}

export default function ConsumerRightsQuiz({ onOpenComplaint }) {
  const [mode, setMode] = useState("step"); // "step" | "all"
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showSummary, setShowSummary] = useState(false);
  const [reviewFilter, setReviewFilter] = useState("all");
  const [bestScore, setBestScore] = useState(loadBestScore);

  const total = QUIZ_QUESTIONS.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correct).length,
    [answers]
  );
  const wrongCount = answeredCount - correctCount;
  const accuracyPct = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const finalPct = Math.round((correctCount / total) * 100);

  function handleSelect(qId, optIdx) {
    if (answers[qId] !== undefined) return;
    const next = { ...answers, [qId]: optIdx };
    setAnswers(next);
    const nextCorrect = QUIZ_QUESTIONS.filter((q) => next[q.id] === q.correct).length;
    if (nextCorrect > bestScore) {
      setBestScore(nextCorrect);
      saveBestScore(nextCorrect);
    }
  }

  function handleRetake() {
    setAnswers({});
    setCurrentIdx(0);
    setShowSummary(false);
    setReviewFilter("all");
  }

  function handleRetryWrong() {
    const kept = {};
    QUIZ_QUESTIONS.forEach((q) => {
      if (answers[q.id] === q.correct) kept[q.id] = answers[q.id];
    });
    const firstWrongIdx = QUIZ_QUESTIONS.findIndex((q) => kept[q.id] === undefined);
    setAnswers(kept);
    setShowSummary(false);
    setReviewFilter("all");
    setCurrentIdx(firstWrongIdx >= 0 ? firstWrongIdx : 0);
  }

  const badge = useMemo(() => {
    if (finalPct >= 80) return { label: "Consumer Champion", tone: "good", msg: "Outstanding! You know your Indian consumer rights and remedies inside out." };
    if (finalPct >= 50) return { label: "Smart Shopper", tone: "mid", msg: "Good job! Review the highlighted explanations below to sharpen your legal awareness." };
    return { label: "Keep Learning", tone: "low", msg: "A great start — check the correct answers and explanations to shop more confidently." };
  }, [finalPct]);

  const activeQ = QUIZ_QUESTIONS[currentIdx];
  const activeChosen = answers[activeQ.id];
  const activeAnswered = activeChosen !== undefined;
  const activeCorrect = activeChosen === activeQ.correct;

  const filteredQuestions = QUIZ_QUESTIONS.filter((q) => {
    const ans = answers[q.id];
    if (reviewFilter === "correct") return ans === q.correct;
    if (reviewFilter === "wrong") return ans !== undefined && ans !== q.correct;
    if (reviewFilter === "unanswered") return ans === undefined;
    return true;
  });

  const ringSize = 112;
  const ringStroke = 10;
  const ringR = (ringSize - ringStroke) / 2;
  const ringCirc = 2 * Math.PI * ringR;
  const ringDash = (finalPct / 100) * ringCirc;

  return (
    <div className="card crq-card" aria-labelledby="crq-title">
      <div className="crq-header">
        <div>
          <span className="crq-eyebrow">Interactive Quiz · {total} Multiple-Choice Questions</span>
          <h3 id="crq-title">Consumer Rights Knowledge Quiz</h3>
          <p className="crq-lead">
            Test your understanding of CPA 2019, MRP rules, complaint filing, and Helpline 1915 with instant answers and explanations.
          </p>
        </div>
        <div className="crq-mode-pills" role="group" aria-label="Quiz view mode">
          <button
            type="button"
            className={`crq-pill${mode === "step" && !showSummary ? " is-active" : ""}`}
            aria-pressed={mode === "step" && !showSummary}
            onClick={() => { setMode("step"); setShowSummary(false); }}
          >
            One by One
          </button>
          <button
            type="button"
            className={`crq-pill${mode === "all" && !showSummary ? " is-active" : ""}`}
            aria-pressed={mode === "all" && !showSummary}
            onClick={() => { setMode("all"); setShowSummary(false); }}
          >
            All Questions
          </button>
          <button
            type="button"
            className={`crq-pill${showSummary ? " is-active" : ""}`}
            aria-pressed={showSummary}
            onClick={() => setShowSummary(true)}
          >
            Results ({correctCount}/{total})
          </button>
        </div>
      </div>

      <div className="crq-scorebar" aria-live="polite">
        <div className="crq-stat">
          <span>Score</span>
          <strong>{correctCount} / {total}</strong>
        </div>
        <div className="crq-stat">
          <span>Answered</span>
          <strong>{answeredCount} / {total}</strong>
        </div>
        <div className="crq-stat">
          <span>Accuracy</span>
          <strong className={accuracyPct >= 70 ? "good" : ""}>{answeredCount > 0 ? `${accuracyPct}%` : "—"}</strong>
        </div>
        <div className="crq-stat">
          <span>Best Score</span>
          <strong>{bestScore} / {total}</strong>
        </div>
        <div className="crq-score-actions">
          {answeredCount > 0 && (
            <button type="button" className="btn btn-ghost btn-small" onClick={handleRetake}>
              Reset Quiz
            </button>
          )}
        </div>
      </div>

      <div className="crq-progress-track" aria-hidden="true">
        <span
          className="crq-progress-fill"
          style={{ width: `${(answeredCount / total) * 100}%` }}
        />
      </div>

      {showSummary ? (
        <div className="crq-summary">
          <div className="crq-summary-top">
            <div className="crq-ring-box">
              <svg viewBox={`0 0 ${ringSize} ${ringSize}`} width={ringSize} height={ringSize} role="img" aria-label={`Final score ${finalPct}%`}>
                <circle cx={ringSize / 2} cy={ringSize / 2} r={ringR} fill="none" stroke="#e6eef3" strokeWidth={ringStroke} />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={ringR}
                  fill="none"
                  stroke={finalPct >= 80 ? "#176d61" : finalPct >= 50 ? "#de7a3a" : "#b43c3c"}
                  strokeWidth={ringStroke}
                  strokeLinecap="round"
                  strokeDasharray={`${Math.max(0.1, ringDash)} ${ringCirc}`}
                  transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
                />
              </svg>
              <div className="crq-ring-center">
                <strong>{finalPct}%</strong>
                <small>{correctCount}/{total}</small>
              </div>
            </div>

            <div className="crq-summary-copy">
              <span className={`crq-badge ${badge.tone}`}>{badge.label}</span>
              <h4>You scored {correctCount} out of {total}</h4>
              <p>{badge.msg}</p>
              <div className="crq-summary-counts">
                <span className="ok">✓ {correctCount} Correct</span>
                <span className="bad">✕ {wrongCount} Incorrect</span>
                <span className="muted">• {total - answeredCount} Unanswered</span>
              </div>
              <div className="crq-summary-btns">
                <button type="button" className="btn btn-primary btn-small" onClick={handleRetake}>
                  Retake Full Quiz
                </button>
                {wrongCount > 0 && (
                  <button type="button" className="btn btn-outline-teal btn-small" onClick={handleRetryWrong}>
                    Retry Incorrect ({wrongCount})
                  </button>
                )}
                {onOpenComplaint && (
                  <button type="button" className="btn btn-ghost btn-small" onClick={onOpenComplaint}>
                    Draft a Complaint →
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="crq-review-head">
            <h4>Answer Key &amp; Explanations</h4>
            <div className="crq-mode-pills" role="group" aria-label="Filter quiz review">
              {[
                { id: "all", label: `All (${total})` },
                { id: "correct", label: `Correct (${correctCount})` },
                { id: "wrong", label: `Wrong (${wrongCount})` },
                { id: "unanswered", label: `Skipped (${total - answeredCount})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`crq-pill${reviewFilter === f.id ? " is-active" : ""}`}
                  aria-pressed={reviewFilter === f.id}
                  onClick={() => setReviewFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="crq-review-list">
            {filteredQuestions.length === 0 ? (
              <p className="crq-empty-review">No questions in this filter category.</p>
            ) : (
              filteredQuestions.map((q) => {
                const idx = QUIZ_QUESTIONS.indexOf(q);
                const chosen = answers[q.id];
                const isRight = chosen === q.correct;
                return (
                  <div key={q.id} className={`crq-review-item${chosen === undefined ? "" : isRight ? " is-right" : " is-wrong"}`}>
                    <div className="crq-review-meta">
                      <span className="crq-q-num">Q{idx + 1}</span>
                      <span className="crq-topic-pill">{q.topic}</span>
                      <span className="crq-law-pill">{q.law}</span>
                    </div>
                    <p className="crq-review-q">{q.question}</p>
                    <p className="crq-review-ans">
                      <strong>Correct Answer ({OPTION_LETTERS[q.correct]}):</strong> {q.options[q.correct]}
                    </p>
                    {chosen !== undefined && !isRight && (
                      <p className="crq-review-yours">
                        <strong>Your Answer ({OPTION_LETTERS[chosen]}):</strong> {q.options[chosen]}
                      </p>
                    )}
                    <p className="crq-review-exp">{q.explanation}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : mode === "step" ? (
        <div className="crq-step-wrap">
          <div className="crq-step-dots" aria-label="Jump to question">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const ans = answers[q.id];
              const cls = ans === undefined ? "" : ans === q.correct ? "is-right" : "is-wrong";
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`crq-dot${idx === currentIdx ? " is-current" : ""} ${cls}`}
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`Question ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="crq-question-box">
            <div className="crq-review-meta">
              <span className="crq-q-num">Question {currentIdx + 1} of {total}</span>
              <span className="crq-topic-pill">{activeQ.topic}</span>
              <span className="crq-law-pill">{activeQ.law}</span>
            </div>
            <p className="crq-question-text">{activeQ.question}</p>

            <div className="crq-options">
              {activeQ.options.map((opt, oi) => {
                let stateCls = "";
                if (activeAnswered) {
                  if (oi === activeQ.correct) stateCls = "is-correct";
                  else if (oi === activeChosen) stateCls = "is-wrong";
                  else stateCls = "is-dim";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={activeAnswered}
                    className={`crq-option ${stateCls}`}
                    onClick={() => handleSelect(activeQ.id, oi)}
                  >
                    <span className="crq-letter">{OPTION_LETTERS[oi]}</span>
                    <span className="crq-opt-text">{opt}</span>
                    {activeAnswered && oi === activeQ.correct && <span className="crq-mark">✓ Correct</span>}
                    {activeAnswered && oi === activeChosen && oi !== activeQ.correct && <span className="crq-mark bad">✕ Your pick</span>}
                  </button>
                );
              })}
            </div>

            {activeAnswered && (
              <div className={`crq-explanation ${activeCorrect ? "good" : "warn"}`} role="status">
                <strong>{activeCorrect ? "✓ Correct!" : `✕ Incorrect — Correct answer is ${OPTION_LETTERS[activeQ.correct]}.`}</strong>
                <p>{activeQ.explanation}</p>
              </div>
            )}
          </div>

          <div className="crq-step-nav">
            <button
              type="button"
              className="btn btn-secondary btn-small"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              ← Previous
            </button>
            <div className="crq-step-nav-right">
              {currentIdx < total - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary btn-small"
                  onClick={() => setCurrentIdx((i) => Math.min(total - 1, i + 1))}
                >
                  Next Question →
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-small"
                  onClick={() => setShowSummary(true)}
                >
                  Finish &amp; View Results →
                </button>
              )}
              {answeredCount === total && currentIdx < total - 1 && (
                <button
                  type="button"
                  className="btn btn-outline-teal btn-small"
                  onClick={() => setShowSummary(true)}
                >
                  View Results
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="crq-all-list">
          {QUIZ_QUESTIONS.map((q, idx) => {
            const chosen = answers[q.id];
            const isAnswered = chosen !== undefined;
            const isRight = chosen === q.correct;
            return (
              <div key={q.id} className="crq-question-box">
                <div className="crq-review-meta">
                  <span className="crq-q-num">Q{idx + 1}</span>
                  <span className="crq-topic-pill">{q.topic}</span>
                  <span className="crq-law-pill">{q.law}</span>
                </div>
                <p className="crq-question-text">{q.question}</p>
                <div className="crq-options">
                  {q.options.map((opt, oi) => {
                    let stateCls = "";
                    if (isAnswered) {
                      if (oi === q.correct) stateCls = "is-correct";
                      else if (oi === chosen) stateCls = "is-wrong";
                      else stateCls = "is-dim";
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isAnswered}
                        className={`crq-option ${stateCls}`}
                        onClick={() => handleSelect(q.id, oi)}
                      >
                        <span className="crq-letter">{OPTION_LETTERS[oi]}</span>
                        <span className="crq-opt-text">{opt}</span>
                        {isAnswered && oi === q.correct && <span className="crq-mark">✓ Correct</span>}
                        {isAnswered && oi === chosen && oi !== q.correct && <span className="crq-mark bad">✕ Your pick</span>}
                      </button>
                    );
                  })}
                </div>
                {isAnswered && (
                  <div className={`crq-explanation ${isRight ? "good" : "warn"}`} role="status">
                    <strong>{isRight ? "✓ Correct!" : `✕ Incorrect — Correct answer is ${OPTION_LETTERS[q.correct]}.`}</strong>
                    <p>{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
          <div className="crq-all-footer">
            <button type="button" className="btn btn-primary" onClick={() => setShowSummary(true)}>
              View Score &amp; Full Review ({correctCount}/{total}) →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
