import { useMemo, useState } from "react";
import {
  COMPLAINT_ISSUES,
  REMEDY_OPTIONS,
  BILLING_ERROR_TYPES,
  PAYMENT_METHODS,
  OFFICIAL_NCH_RESOURCES,
  createDefaultDraftForm,
  loadDraftForm,
  persistDraftForm,
  getIssueMeta,
  calculateDraftAmounts,
  getMissingDraftFields,
  generateComplaintBlocks,
  blocksToPlainText,
  recordToDraftPatch,
} from "../utils/complaintDrafts";

const DRAFT_KINDS = [
  { id: "letter", label: "Seller Complaint Letter", desc: "Formal letter to customer care / grievance officer" },
  { id: "notice", label: "Legal Notice", desc: "Pre-litigation legal notice before filing a case" },
  { id: "commission", label: "Consumer Commission", desc: "Court-style complaint format for e-Daakhil / filing" },
];

const ISSUE_ICONS = {
  overcharging: (
    <path d="M20.6 13.4 11 3H4v7l9.6 10.4a2 2 0 0 0 2.8 0l4.2-4.2a2 2 0 0 0 0-2.8ZM7.5 7.5h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  ),
  defective: (
    <>
      <path d="M12 3 3 19h18L12 3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 10v4m0 2.5h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  billing: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  misleading: (
    <>
      <path d="M3 10v4h3l5 4V6L6 10H3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M15 9.5a4 4 0 0 1 0 5M17.5 7a7.5 7.5 0 0 1 0 10M4 14l1 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  unfair: (
    <path d="M12 3v18M8 21h8M4 8h16M5.5 8 3 14h5L5.5 8ZM18.5 8 16 14h5l-2.5-6Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  ),
};

function DraftBlock({ block }) {
  if (block.t === "list") {
    const Tag = block.ordered === false ? "ul" : "ol";
    return (
      <Tag className="cd-block-list">
        {block.items.map((item, i) => <li key={i}>{item}</li>)}
      </Tag>
    );
  }
  if (block.t === "address" || block.t === "sign") {
    return <p className={`cd-block cd-block-${block.t}`}>{block.text}</p>;
  }
  if (block.t === "title") return <h4 className="cd-block cd-block-title">{block.text}</h4>;
  if (block.t === "subject") return <p className="cd-block cd-block-subject">{block.text}</p>;
  if (block.t === "date") return <p className="cd-block cd-block-date">{block.text}</p>;
  return <p className="cd-block cd-block-p">{block.text}</p>;
}

export default function ComplaintDraftPage({ records, onBack, onOpenAwareness }) {
  const [form, setForm] = useState(loadDraftForm);
  const [kind, setKind] = useState("letter");
  const [copied, setCopied] = useState(false);
  const [copiedRes, setCopiedRes] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const [recordPick, setRecordPick] = useState("");

  const issueMeta = getIssueMeta(form.issueType);
  const amounts = useMemo(() => calculateDraftAmounts(form), [form]);
  const missing = useMemo(() => getMissingDraftFields(form), [form]);
  const blocks = useMemo(() => generateComplaintBlocks(form, kind), [form, kind]);
  const plainText = useMemo(() => blocksToPlainText(blocks), [blocks]);

  function commitForm(next) {
    setForm(next);
    const ok = persistDraftForm(next);
    setSavedMsg(ok ? "Saved locally" : "Local save unavailable");
  }

  function updateField(field, value) {
    commitForm({ ...form, [field]: value });
  }

  function handleIssueChange(issueId) {
    const meta = getIssueMeta(issueId);
    commitForm({ ...form, issueType: issueId, remedies: [...meta.defaultRemedies] });
  }

  function toggleRemedy(id) {
    const exists = form.remedies.includes(id);
    const next = exists ? form.remedies.filter((r) => r !== id) : [...form.remedies, id];
    updateField("remedies", next);
  }

  function handleImportRecord(id) {
    setRecordPick("");
    const rec = (records || []).find((r) => r.id === id);
    if (!rec) return;
    commitForm({ ...form, ...recordToDraftPatch(rec) });
    setSavedMsg("Details imported from saved record");
  }

  async function handleCopy() {
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(plainText);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = plainText;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      document.body.removeChild(ta);
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } else {
      setSavedMsg("Copy failed — select the text to copy manually");
    }
  }

  async function handleCopyResource(id, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRes(id);
      setTimeout(() => setCopiedRes(""), 2000);
    } catch {
      setSavedMsg("Copy unavailable — note down: " + text);
    }
  }

  function handleDownload() {
    const blob = new Blob([plainText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (form.issueType || "complaint").toLowerCase();
    a.href = url;
    a.download = `consumer-complaint-${slug}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleReset() {
    commitForm(createDefaultDraftForm());
  }

  return (
    <section className="cd-page">
      <div className="container">
        <div className="cd-top">
          <div>
            <div className="breadcrumb">
              <button type="button" onClick={onBack}>Home</button>
              <span>/</span>
              <button type="button" onClick={onOpenAwareness}>Legal Awareness</button>
              <span>/</span>
              <span>Complaint Draft Generator</span>
            </div>
            <p className="eyebrow">Consumer legal tools · India</p>
            <h1>Consumer Complaint Draft Generator</h1>
            <p className="section-lead">
              Create a professional complaint draft for overcharging, defective products, incorrect billing, or misleading advertisements — tailored to the Consumer Protection Act, 2019.
            </p>
          </div>
          <div className="cd-top-actions">
            <button type="button" className="btn btn-outline-teal" onClick={onBack}>← Back to home</button>
            <button type="button" className="btn btn-secondary" onClick={onOpenAwareness}>Consumer rights guide</button>
          </div>
        </div>

        <div className="cd-layout">
          <div className="cd-form-col">
            <div className="card cd-card">
              <div className="cd-card-head">
                <h2>1. Choose the complaint category</h2>
                <p>Select the problem you faced. The law references, wording, and suggested remedies adjust automatically.</p>
              </div>
              <div className="cd-issue-grid" role="radiogroup" aria-label="Complaint category">
                {COMPLAINT_ISSUES.map((issue) => (
                  <button
                    type="button"
                    key={issue.id}
                    role="radio"
                    aria-checked={form.issueType === issue.id}
                    className={`cd-issue-card ${form.issueType === issue.id ? "active" : ""}`}
                    onClick={() => handleIssueChange(issue.id)}
                  >
                    <span className="cd-issue-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="none">{ISSUE_ICONS[issue.id]}</svg>
                    </span>
                    <strong>{issue.label}</strong>
                    <span className="cd-issue-tag">{issue.tagline}</span>
                  </button>
                ))}
              </div>
              {records && records.length > 0 && (
                <div className="cd-import-row">
                  <label htmlFor="cd-import-record">Auto-fill from a saved purchase record (optional):</label>
                  <select id="cd-import-record" value={recordPick} onChange={(e) => handleImportRecord(e.target.value)}>
                    <option value="">Choose a saved record...</option>
                    {records.map((r) => <option key={r.id} value={r.id}>{r.product}</option>)}
                  </select>
                </div>
              )}
            </div>

            <div className="card cd-card">
              <div className="cd-card-head">
                <h2>2. Consumer and seller details</h2>
                <p>Used in the header and verification sections of your draft.</p>
              </div>
              <div className="cd-sub-label">Your details (Complainant)</div>
              <div className="cd-fields-grid">
                <label className="cd-field">
                  <span>Full name *</span>
                  <input value={form.consumerName} onChange={(e) => updateField("consumerName", e.target.value)} placeholder="e.g., Rahul Sharma" />
                </label>
                <label className="cd-field">
                  <span>Phone number</span>
                  <input value={form.consumerPhone} onChange={(e) => updateField("consumerPhone", e.target.value)} placeholder="e.g., +91 98765 43210" />
                </label>
                <label className="cd-field cd-span-2">
                  <span>Postal address *</span>
                  <input value={form.consumerAddress} onChange={(e) => updateField("consumerAddress", e.target.value)} placeholder="House / Street, Area, City, State, PIN" />
                </label>
                <label className="cd-field cd-span-2">
                  <span>Email address</span>
                  <input type="email" value={form.consumerEmail} onChange={(e) => updateField("consumerEmail", e.target.value)} placeholder="you@example.com" />
                </label>
              </div>

              <div className="cd-sub-label">Seller / company (Opposite Party)</div>
              <div className="cd-fields-grid">
                <label className="cd-field">
                  <span>Seller / company name *</span>
                  <input value={form.sellerName} onChange={(e) => updateField("sellerName", e.target.value)} placeholder="e.g., ABC Electronics Pvt. Ltd." />
                </label>
                <label className="cd-field">
                  <span>City / District & State</span>
                  <input value={form.districtName} onChange={(e) => updateField("districtName", e.target.value)} placeholder="e.g., Bengaluru, Karnataka" />
                </label>
                <label className="cd-field cd-span-2">
                  <span>Shop address / website</span>
                  <input value={form.sellerAddress} onChange={(e) => updateField("sellerAddress", e.target.value)} placeholder="Showroom address or website name" />
                </label>
              </div>
            </div>

            <div className="card cd-card">
              <div className="cd-card-head">
                <h2>3. Purchase and issue details</h2>
                <p>Amount differences and legal references are calculated automatically.</p>
              </div>
              <div className="cd-fields-grid">
                <label className="cd-field cd-span-2">
                  <span>Product / service name *</span>
                  <input value={form.product} onChange={(e) => updateField("product", e.target.value)} placeholder="e.g., Samsung Refrigerator 253L / Smartphone XYZ" />
                </label>
                <label className="cd-field">
                  <span>Brand (optional)</span>
                  <input value={form.brand || ""} onChange={(e) => updateField("brand", e.target.value)} placeholder="e.g., Samsung, Sony, Boat" />
                </label>
                <label className="cd-field">
                  <span>Quantity</span>
                  <input type="number" min="1" step="1" value={form.quantity || "1"} onChange={(e) => updateField("quantity", e.target.value)} />
                </label>
                <label className="cd-field">
                  <span>Order ID / Bill number</span>
                  <input value={form.orderId} onChange={(e) => updateField("orderId", e.target.value)} placeholder="e.g., INV-2026-4582" />
                </label>
                <label className="cd-field">
                  <span>Purchase date *</span>
                  <input type="date" value={form.purchaseDate} onChange={(e) => updateField("purchaseDate", e.target.value)} />
                </label>
                <label className="cd-field">
                  <span>Amount paid (₹) *</span>
                  <input type="number" min="0" step="0.01" value={form.amountPaid} onChange={(e) => updateField("amountPaid", e.target.value)} placeholder="e.g., 18500" />
                </label>
                <label className="cd-field">
                  <span>Complaint / notice date</span>
                  <input type="date" value={form.complaintDate} onChange={(e) => updateField("complaintDate", e.target.value)} />
                </label>
                <label className="cd-field">
                  <span>Payment method</span>
                  <select value={form.paymentMethod || PAYMENT_METHODS[0]} onChange={(e) => updateField("paymentMethod", e.target.value)}>
                    {PAYMENT_METHODS.map((pm) => <option key={pm} value={pm}>{pm}</option>)}
                  </select>
                </label>
                <label className="cd-field">
                  <span>Seller ticket / NCH docket ID</span>
                  <input value={form.ticketId || ""} onChange={(e) => updateField("ticketId", e.target.value)} placeholder="Optional reference no." />
                </label>
              </div>

              {form.issueType === "overcharging" && (
                <div className="cd-specific-box">
                  <div className="cd-fields-grid">
                    <label className="cd-field">
                      <span>MRP / advertised price (₹) *</span>
                      <input type="number" min="0" step="0.01" value={form.expectedPrice} onChange={(e) => updateField("expectedPrice", e.target.value)} placeholder="e.g., 16990" />
                    </label>
                    <div className="cd-calc-box">
                      <span>Auto-calculated excess amount</span>
                      <strong>{form.expectedPrice !== "" && Number(form.expectedPrice) > 0 ? (amounts.difference > 0 ? `₹${amounts.difference.toLocaleString("en-IN")}` : "₹0 (check MRP)") : "Enter MRP above"}</strong>
                    </div>
                  </div>
                </div>
              )}

              {form.issueType === "defective" && (
                <div className="cd-specific-box">
                  <div className="cd-fields-grid">
                    <label className="cd-field">
                      <span>Defect noticed on</span>
                      <input type="date" value={form.issueDate} onChange={(e) => updateField("issueDate", e.target.value)} />
                    </label>
                    <label className="cd-field">
                      <span>Warranty details (optional)</span>
                      <input value={form.warrantyDetails} onChange={(e) => updateField("warrantyDetails", e.target.value)} placeholder="e.g., 2 years manufacturer warranty" />
                    </label>
                    <label className="cd-field cd-span-2 cd-check-field">
                      <input type="checkbox" checked={form.underWarranty} onChange={(e) => updateField("underWarranty", e.target.checked)} />
                      <span>Product is still within its warranty period</span>
                    </label>
                    <label className="cd-field cd-span-2">
                      <span>Describe the defect clearly *</span>
                      <textarea rows={3} value={form.defectDetails} onChange={(e) => updateField("defectDetails", e.target.value)} placeholder="e.g., Refrigerator compressor makes loud noise and fails to cool below 15°C despite authorised service visit." />
                    </label>
                  </div>
                </div>
              )}

              {form.issueType === "billing" && (
                <div className="cd-specific-box">
                  <div className="cd-fields-grid">
                    <label className="cd-field cd-span-2">
                      <span>Type of billing error</span>
                      <select value={form.billingErrorType} onChange={(e) => updateField("billingErrorType", e.target.value)}>
                        {BILLING_ERROR_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </label>
                    <label className="cd-field">
                      <span>Correct payable amount (₹)</span>
                      <input type="number" min="0" step="0.01" value={form.correctAmount} onChange={(e) => updateField("correctAmount", e.target.value)} placeholder="e.g., 12500" />
                    </label>
                    <div className="cd-calc-box">
                      <span>Auto-calculated excess billed</span>
                      <strong>{form.correctAmount !== "" ? `₹${amounts.difference.toLocaleString("en-IN")}` : "Enter correct amount"}</strong>
                    </div>
                  </div>
                </div>
              )}

              {form.issueType === "misleading" && (
                <div className="cd-specific-box">
                  <div className="cd-fields-grid">
                    <label className="cd-field cd-span-2">
                      <span>Where did you see the advertisement?</span>
                      <input value={form.adSource} onChange={(e) => updateField("adSource", e.target.value)} placeholder="e.g., Instagram ad / Product listing page / Newspaper" />
                    </label>
                    <label className="cd-field cd-span-2">
                      <span>What did the advertisement claim / promise? *</span>
                      <textarea rows={2} value={form.adClaim} onChange={(e) => updateField("adClaim", e.target.value)} placeholder="e.g., '100% pure copper motor with 10-year warranty and 5-star energy rating'" />
                    </label>
                    <label className="cd-field cd-span-2">
                      <span>What did you actually receive? *</span>
                      <textarea rows={2} value={form.actualReceived} onChange={(e) => updateField("actualReceived", e.target.value)} placeholder="e.g., Product has an aluminium motor, no warranty card included, and 3-star sticker." />
                    </label>
                  </div>
                </div>
              )}

              {form.issueType === "unfair" && (
                <div className="cd-specific-box">
                  <div className="cd-fields-grid">
                    <label className="cd-field cd-span-2">
                      <span>Describe the unfair practice or one-sided term *</span>
                      <textarea rows={3} value={form.unfairDetails || ""} onChange={(e) => updateField("unfairDetails", e.target.value)} placeholder="e.g., Store refused to sell the phone without an extra ₹2,499 warranty add-on, or stamped 'No refund ever' to refuse a defective product return." />
                    </label>
                  </div>
                </div>
              )}

              <div className="cd-sub-label">Relief / remedies you want to ask for</div>
              <div className="cd-remedies-grid">
                {REMEDY_OPTIONS.map((opt) => (
                  <label key={opt.id} className={`cd-remedy-item ${form.remedies.includes(opt.id) ? "checked" : ""}`}>
                    <input type="checkbox" checked={form.remedies.includes(opt.id)} onChange={() => toggleRemedy(opt.id)} />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <div className="cd-fields-grid cd-bottom-fields">
                <label className="cd-field">
                  <span>Compensation amount for loss / harassment (₹)</span>
                  <input type="number" min="0" step="100" value={form.compensationAmount} onChange={(e) => updateField("compensationAmount", e.target.value)} />
                </label>
                <label className="cd-field">
                  <span>Response deadline (days)</span>
                  <input type="number" min="1" max="90" value={form.responseDays} onChange={(e) => updateField("responseDays", e.target.value)} />
                </label>
              </div>

              <div className="cd-form-footer">
                <span className="cd-legal-basis"><strong>Law applied:</strong> {issueMeta.lawBasis}</span>
                <button type="button" className="btn btn-ghost danger" onClick={handleReset}>Reset all fields</button>
              </div>
            </div>
          </div>

          <div className="cd-preview-col">
            <div className="cd-preview-sticky">
              <div className="card cd-preview-bar">
                <div className="cd-kind-tabs" role="tablist" aria-label="Draft format">
                  {DRAFT_KINDS.map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      role="tab"
                      aria-selected={kind === k.id}
                      className={`cd-kind-tab ${kind === k.id ? "active" : ""}`}
                      onClick={() => setKind(k.id)}
                    >
                      {k.label}
                    </button>
                  ))}
                </div>
                <p className="cd-kind-desc">{DRAFT_KINDS.find((k) => k.id === kind)?.desc}</p>

                <div className="cd-preview-actions">
                  <button type="button" className="btn btn-primary" onClick={handleCopy}>{copied ? "Copied!" : "Copy Draft"}</button>
                  <button type="button" className="btn btn-outline-teal" onClick={handleDownload}>Download .txt</button>
                  <button type="button" className="btn btn-secondary" onClick={() => window.print()}>Print</button>
                </div>
                <div className="cd-preview-status">
                  <span className="cd-save-dot">{savedMsg || "Auto-saves to localStorage as you type"}</span>
                </div>

                {missing.length > 0 && (
                  <div className="cd-missing-note">
                    <strong>Complete before sending ({missing.length} remaining):</strong> {missing.join(", ")}. Missing fields appear in [brackets] in the preview.
                  </div>
                )}
              </div>

              <div className="card cd-paper" id="complaint-print-area">
                <div className="cd-paper-banner">Draft preview · Review and edit details before sending</div>
                {blocks.map((b, i) => <DraftBlock key={i} block={b} />)}
              </div>
            </div>
          </div>
        </div>

        <section className="card cdn-section" aria-labelledby="cdn-heading">
          <div className="cdn-head">
            <div>
              <p className="eyebrow">Official Government Resources · India</p>
              <h2 id="cdn-heading">National Consumer Helpline &amp; Official Filing Channels</h2>
              <p>Use these official channels from the Department of Consumer Affairs to submit your complaint draft, track your docket, or file electronically.</p>
            </div>
            <span className="cdn-tollfree-pill">
              <span>Toll-Free Helpline</span>
              <strong>1915</strong>
            </span>
          </div>

          <div className="cdn-grid">
            {OFFICIAL_NCH_RESOURCES.map((res) => (
              <article key={res.id} className="cdn-card">
                <span className="cdn-badge">{res.badge}</span>
                <h3>{res.title}</h3>
                <strong className="cdn-value">{res.value}</strong>
                <small className="cdn-alt">{res.alt}</small>
                <p>{res.desc}</p>
                <div className="cdn-actions">
                  <a
                    href={res.href}
                    className="btn btn-primary btn-small"
                    {...(res.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {res.actionLabel}
                  </a>
                  <button
                    type="button"
                    className="btn btn-ghost btn-small"
                    onClick={() => handleCopyResource(res.id, res.copyText)}
                  >
                    {copiedRes === res.id ? "Copied!" : "Copy"}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="cdn-checklist-box">
            <strong>Keep these ready before filing on NCH (1915) or e-Daakhil:</strong>
            <ul>
              <li>Tax invoice / bill or order confirmation</li>
              <li>UPI / card / bank payment reference</li>
              <li>Product / defect photos or ad screenshots</li>
              <li>Warranty card &amp; serial / model number</li>
              <li>Copy of prior email/chat complaint to seller</li>
              <li>Written draft generated above</li>
            </ul>
          </div>
        </section>

        <div className="notice-banner cd-disclaimer">
          <div className="notice-banner-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="M12 9v4m0 4h.01M10.3 4.5l-7.4 12.8A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.7l-7.4-12.8a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </div>
          <div>
            <strong>Important notice.</strong> This generator produces general template drafts for consumer self-help based on the Consumer Protection Act, 2019. It is not a substitute for professional legal advice. Verify all names, dates, amounts, and legal citations before submitting. For court filings, attach documentary proof (bill, payment record, photographs, ad screenshots).
          </div>
        </div>
      </div>
    </section>
  );
}
