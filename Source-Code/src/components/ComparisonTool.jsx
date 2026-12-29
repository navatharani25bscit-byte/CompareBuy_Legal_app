import { useMemo, useState } from "react";
import { evaluateOptions, bestOption, calcPriceBreakdown, formatCurrency, formatDate } from "../utils/compare";
import { uid } from "../utils/storage";
import { navigateTo } from "../utils/navigation";

const GST_SLABS = ["0", "5", "12", "18", "28"];

const emptyOption = () => ({
  id: uid(),
  seller: "",
  quantity: "1",
  price: "",
  discount: "",
  discountType: "percent",
  taxRate: "",
  shipping: "",
  warrantyMonths: "",
  returnDays: "",
  notes: "",
});

function normalizeOption(opt = {}) {
  return {
    id: opt.id || uid(),
    seller: opt.seller || "",
    quantity: opt.quantity !== undefined && opt.quantity !== null && opt.quantity !== "" ? String(opt.quantity) : "1",
    price: opt.price !== undefined && opt.price !== null ? String(opt.price) : "",
    discount: opt.discount !== undefined && opt.discount !== null && opt.discount !== 0 && opt.discount !== "" ? String(opt.discount) : "",
    discountType: opt.discountType === "amount" ? "amount" : "percent",
    taxRate: opt.taxRate !== undefined && opt.taxRate !== null && opt.taxRate !== 0 && opt.taxRate !== "" ? String(opt.taxRate) : "",
    shipping: opt.shipping !== undefined && opt.shipping !== null ? String(opt.shipping) : "",
    warrantyMonths: opt.warrantyMonths !== undefined && opt.warrantyMonths !== null ? String(opt.warrantyMonths) : "",
    returnDays: opt.returnDays !== undefined && opt.returnDays !== null ? String(opt.returnDays) : "",
    notes: opt.notes || "",
  };
}

const emptyForm = () => ({
  product: "",
  budget: "",
  category: "Electronics",
  options: [
    { ...emptyOption(), seller: "Amazon.in" },
    { ...emptyOption(), seller: "Flipkart" },
  ],
});

function formFromRecord(record) {
  if (!record) return emptyForm();
  return {
    product: record.product || "",
    budget: record.budget || "",
    category: record.category || "Electronics",
    options: record.options && record.options.length
      ? record.options.map((o) => normalizeOption(o))
      : emptyForm().options,
  };
}

function formFromPrefill(prefill) {
  const base = emptyForm();
  if (!prefill) return base;
  const next = { ...base, options: base.options.map((o) => ({ ...o })) };
  if (prefill.product) next.product = prefill.product;
  if (prefill.category) next.category = prefill.category;
  if (prefill.brand) {
    next.options = next.options.map((o, i) => (i === 0 ? { ...o, notes: `Brand: ${prefill.brand}` } : o));
  }
  if (prefill.seller) {
    next.options = next.options.map((o, i) => (i === 0 ? { ...o, seller: prefill.seller } : o));
  }
  return next;
}

export default function ComparisonTool({ records, selectedRecord, prefill, onSave, onDelete }) {
  const [form, setForm] = useState(() => (selectedRecord ? formFromRecord(selectedRecord) : formFromPrefill(prefill)));
  const [editingId, setEditingId] = useState(selectedRecord?.id || null);
  const [recordQuery, setRecordQuery] = useState("");
  const [recordCategory, setRecordCategory] = useState("All");
  const [notice, setNotice] = useState(
    selectedRecord ? "Record loaded." : prefill ? "Details prefilled from search. Add prices, discount, tax, and terms to compare." : ""
  );

  const breakdowns = useMemo(
    () => form.options.map((o) => calcPriceBreakdown(o)),
    [form.options]
  );

  const evaluated = useMemo(
    () => evaluateOptions(form.options, form.budget).map((opt, idx) => ({ ...opt, breakdown: breakdowns[idx] })),
    [form.options, form.budget, breakdowns]
  );

  const winner = useMemo(() => bestOption(evaluated), [evaluated]);
  const budgetValue = Number(form.budget) || 0;

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function updateOption(id, field, value) {
    setForm((f) => ({
      ...f,
      options: f.options.map((o) => {
        if (o.id !== id) return o;
        if (field === "discountType" && value === "percent" && Number(o.discount) > 100) {
          return { ...o, discountType: value, discount: "100" };
        }
        return { ...o, [field]: value };
      }),
    }));
  }

  function addOption() {
    setForm((f) => ({
      ...f,
      options: [
        ...f.options,
        { ...emptyOption(), seller: `Store ${String.fromCharCode(65 + f.options.length)}` },
      ],
    }));
  }

  function removeOption(id) {
    setForm((f) => ({
      ...f,
      options: f.options.length > 1 ? f.options.filter((o) => o.id !== id) : f.options,
    }));
  }

  function reset() {
    setForm(emptyForm());
    setEditingId(null);
  }

  function handleSave(e) {
    e.preventDefault();
    if (!form.product.trim()) {
      setNotice("Please enter a product name before saving.");
      return;
    }
    const now = new Date().toISOString();
    const record = {
      id: editingId || uid(),
      product: form.product.trim(),
      budget: form.budget,
      category: form.category,
      options: form.options.map((o) => ({
        ...o,
        quantity: Number(o.quantity) > 0 ? Number(o.quantity) : 1,
        price: o.price === "" ? 0 : Number(o.price),
        discount: o.discount === "" ? 0 : Number(o.discount),
        discountType: o.discountType === "amount" ? "amount" : "percent",
        taxRate: o.taxRate === "" ? 0 : Number(o.taxRate),
        shipping: o.shipping === "" ? 0 : Number(o.shipping),
      })),
      createdAt: editingId ? (records.find((r) => r.id === editingId)?.createdAt || now) : now,
      updatedAt: now,
    };
    onSave(record, Boolean(editingId));
    setNotice(editingId ? "Comparison record updated." : "Comparison record saved locally.");
    reset();
    setTimeout(() => setNotice(""), 3000);
  }

  function loadRecord(record) {
    setForm(formFromRecord(record));
    setEditingId(record.id);
    setNotice("Record loaded for editing.");
    navigateTo("compare");
  }

  const maxTotal = evaluated.length ? Math.max(...evaluated.map((e) => e.total)) : 0;

  const recordCategories = useMemo(() => {
    const set = new Set((records || []).map((r) => r.category || "Other"));
    return ["All", ...Array.from(set).sort()];
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = recordQuery.trim().toLowerCase();
    return (records || []).filter((r) => {
      if (recordCategory !== "All" && (r.category || "Other") !== recordCategory) return false;
      if (!q) return true;
      const optText = (r.options || []).map((o) => `${o.seller || ""} ${o.brand || ""} ${o.notes || ""}`).join(" ");
      return [r.product, r.brand, r.shop, r.category, r.notes, optText]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [records, recordQuery, recordCategory]);

  return (
    <section className="section" id="compare">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Comparison workspace</p>
            <h2>Build a consumer purchase comparison record</h2>
            <p className="section-lead">
              Enter prices, discounts, GST / tax, shipping, warranty, and return terms. Final purchase amounts and step-by-step calculation breakdowns update automatically.
            </p>
          </div>
        </div>

        <div className="workspace">
          <form className="card form-card" onSubmit={handleSave}>
            <div className="card-header">
              <h3>Purchase details</h3>
              <p>Use the numbers from the listing, invoice, or quote in ₹.</p>
            </div>

            <div className="field-grid">
              <label className="field">
                <span>Product / service name</span>
                <input
                  value={form.product}
                  onChange={(e) => updateField("product", e.target.value)}
                  placeholder="e.g., Laptop 14-inch, Model X"
                />
              </label>
              <label className="field">
                <span>Category</span>
                <select value={form.category} onChange={(e) => updateField("category", e.target.value)}>
                  {["Electronics", "Appliances", "Home & Kitchen", "Personal care", "Services", "Other"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Budget (₹, optional)</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.budget}
                  onChange={(e) => updateField("budget", e.target.value)}
                  placeholder="0.00"
                />
              </label>
            </div>

            <div className="options-block">
              <div className="options-head">
                <div>
                  <h4>Options to compare</h4>
                  <p>Final = (Subtotal − Discount) + GST / Tax + Shipping.</p>
                </div>
                <button type="button" className="btn btn-ghost" onClick={addOption}>+ Add option</button>
              </div>

              <div className="option-list">
                {form.options.map((option, index) => {
                  const bd = breakdowns[index];
                  const qtyNum = Number(option.quantity) > 0 ? Number(option.quantity) : 1;
                  const pctOver = option.discountType === "percent" && Number(option.discount) > 100;
                  const amtOver = option.discountType === "amount" && bd.subtotal > 0 && Number(option.discount) > bd.subtotal;
                  const taxOver = Number(option.taxRate) > 100;
                  const discTag = option.discountType === "percent"
                    ? `${Math.min(Math.max(Number(option.discount) || 0, 0), 100)}%`
                    : formatCurrency(bd.discountAmount);

                  return (
                    <div className="option-card ctx-option-card" key={option.id}>
                      <div className="option-card-head">
                        <span className="option-index">Option {index + 1}</span>
                        {form.options.length > 1 && (
                          <button type="button" className="link-danger" onClick={() => removeOption(option.id)}>Remove</button>
                        )}
                      </div>
                      <div className="option-grid">
                        <label className="field">
                          <span>Seller / store</span>
                          <input
                            value={option.seller}
                            onChange={(e) => updateOption(option.id, "seller", e.target.value)}
                            placeholder="Store name"
                          />
                        </label>
                        <label className="field">
                          <span>Price per unit (₹)</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={option.price}
                            onChange={(e) => updateOption(option.id, "price", e.target.value)}
                            placeholder="0.00"
                          />
                        </label>
                        <label className="field">
                          <span>Quantity</span>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={option.quantity}
                            onChange={(e) => updateOption(option.id, "quantity", e.target.value)}
                            placeholder="1"
                          />
                        </label>

                        <div className="field ctx-discount-field">
                          <label htmlFor={`ctx-disc-${option.id}`}>Discount</label>
                          <div className="discount-input-group">
                            <select
                              aria-label={`Option ${index + 1} discount type`}
                              className="discount-type-select"
                              value={option.discountType}
                              onChange={(e) => updateOption(option.id, "discountType", e.target.value)}
                            >
                              <option value="percent">% Off</option>
                              <option value="amount">₹ Off</option>
                            </select>
                            <input
                              id={`ctx-disc-${option.id}`}
                              type="number"
                              min="0"
                              max={option.discountType === "percent" ? "100" : undefined}
                              step="0.01"
                              value={option.discount}
                              onChange={(e) => updateOption(option.id, "discount", e.target.value)}
                              placeholder={option.discountType === "percent" ? "e.g., 10" : "e.g., 500"}
                            />
                          </div>
                          {(pctOver || amtOver) && (
                            <span className="ctx-inline-warn">
                              {pctOver ? "Capped at 100% in calculation." : "Capped at subtotal in calculation."}
                            </span>
                          )}
                        </div>

                        <div className="field">
                          <label htmlFor={`ctx-tax-${option.id}`}>GST / Tax (%)</label>
                          <input
                            id={`ctx-tax-${option.id}`}
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={option.taxRate}
                            onChange={(e) => updateOption(option.id, "taxRate", e.target.value)}
                            placeholder="e.g., 18"
                          />
                          <div className="ctx-gst-chips" aria-label={`Quick GST slabs for option ${index + 1}`}>
                            {GST_SLABS.map((slab) => (
                              <button
                                key={slab}
                                type="button"
                                className={`ctx-gst-chip${String(option.taxRate) === slab ? " is-active" : ""}`}
                                onClick={() => updateOption(option.id, "taxRate", slab)}
                              >
                                {slab}%
                              </button>
                            ))}
                          </div>
                          {taxOver && <span className="ctx-inline-warn">Capped at 100% in calculation.</span>}
                        </div>

                        <label className="field">
                          <span>Shipping / fees (₹)</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={option.shipping}
                            onChange={(e) => updateOption(option.id, "shipping", e.target.value)}
                            placeholder="0.00"
                          />
                        </label>
                        <label className="field">
                          <span>Warranty (months)</span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={option.warrantyMonths}
                            onChange={(e) => updateOption(option.id, "warrantyMonths", e.target.value)}
                            placeholder="0"
                          />
                        </label>
                        <label className="field">
                          <span>Return window (days)</span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={option.returnDays}
                            onChange={(e) => updateOption(option.id, "returnDays", e.target.value)}
                            placeholder="0"
                          />
                        </label>
                        <label className="field field-wide">
                          <span>Notes (policy, condition, delivery)</span>
                          <input
                            value={option.notes}
                            onChange={(e) => updateOption(option.id, "notes", e.target.value)}
                            placeholder="e.g., sealed box, official warranty, delivery in 3 days"
                          />
                        </label>
                      </div>

                      <div className="ctx-live-strip" aria-live="polite">
                        <span>Subtotal ({qtyNum}×): <strong>{formatCurrency(bd.subtotal)}</strong></span>
                        <span className="is-disc">− Discount ({discTag}): <strong>{formatCurrency(bd.discountAmount)}</strong></span>
                        <span>+ GST ({Math.min(Math.max(Number(option.taxRate) || 0, 0), 100)}%): <strong>{formatCurrency(bd.taxAmount)}</strong></span>
                        <span>+ Shipping: <strong>{formatCurrency(bd.shippingAmount)}</strong></span>
                        <span className="ctx-live-final">= Final: <strong>{formatCurrency(bd.total)}</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">{editingId ? "Update record" : "Save comparison record"}</button>
              <button type="button" className="btn btn-secondary" onClick={reset}>Clear form</button>
              {notice && <span className="notice">{notice}</span>}
            </div>
            <p className="form-disclaimer">For personal record-keeping and general awareness. This tool does not provide legal advice.</p>
          </form>

          <div className="card result-card">
            <div className="card-header row-between">
              <div>
                <h3>Side-by-side results</h3>
                <p>Final purchase amounts calculated automatically from price, discount, GST / tax, and shipping.</p>
              </div>
              {budgetValue > 0 && <span className="budget-pill">Budget: {formatCurrency(budgetValue)}</span>}
            </div>

            {winner && (
              <div className="winner-banner">
                <div className="winner-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="m9 12 2 2 4-5M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                <div>
                  <div className="winner-title">Best final total: {winner.seller || "Unnamed option"}</div>
                  <div className="winner-sub">
                    {formatCurrency(winner.total)} final
                    {winner.savingsVsMax > 0 ? ` • saves ${formatCurrency(winner.savingsVsMax)} vs highest option` : ""}
                    {winner.breakdown?.discountAmount > 0 ? ` • includes ${formatCurrency(winner.breakdown.discountAmount)} discount` : ""}
                    {winner.breakdown?.taxAmount > 0 ? ` • incl. ${formatCurrency(winner.breakdown.taxAmount)} GST` : ""}.
                  </div>
                </div>
              </div>
            )}

            <div className="table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Seller</th>
                    <th>Subtotal</th>
                    <th>Discount</th>
                    <th>GST / Tax</th>
                    <th>Shipping</th>
                    <th>Final Total</th>
                    <th>Warranty</th>
                    <th>Return</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluated.map((o) => {
                    const bd = o.breakdown;
                    return (
                      <tr key={o.id} className={o.isBestPrice ? "row-best" : ""}>
                        <td className="cell-seller">
                          <div className="seller-name">{o.seller || "—"}</div>
                          {o.notes && <div className="seller-note">{o.notes}</div>}
                        </td>
                        <td>{formatCurrency(bd.subtotal)}</td>
                        <td className={bd.discountAmount > 0 ? "ctx-cell-disc" : "muted"}>
                          {bd.discountAmount > 0 ? `−${formatCurrency(bd.discountAmount)}` : formatCurrency(0)}
                        </td>
                        <td>{formatCurrency(bd.taxAmount)}</td>
                        <td>{formatCurrency(bd.shippingAmount)}</td>
                        <td className="cell-total">{formatCurrency(o.total)}</td>
                        <td>{o.warrantyMonths ? `${o.warrantyMonths} mo` : "—"}</td>
                        <td>{o.returnDays ? `${o.returnDays} days` : "—"}</td>
                        <td>
                          <div className="score">
                            <div className="score-bar"><div className="score-fill" style={{ width: `${o.valueScore}%` }} /></div>
                            <span className="score-num">{o.valueScore}</span>
                          </div>
                        </td>
                        <td>
                          {o.isBestPrice && <span className="pill pill-good">Best total</span>}
                          {o.withinBudget === true && !o.isBestPrice && <span className="pill pill-neutral">Within budget</span>}
                          {o.withinBudget === false && <span className="pill pill-warn">Over budget</span>}
                          {o.withinBudget === null && !o.isBestPrice && <span className="muted">—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="ctx-breakdown-section">
              <div className="ctx-breakdown-head">
                <h4>Calculation breakdown</h4>
                <span>Formula: (Subtotal − Discount) + GST / Tax + Shipping</span>
              </div>
              <div className="ctx-breakdown-grid">
                {evaluated.map((o, idx) => {
                  const bd = o.breakdown;
                  const qtyNum = Number(o.quantity) > 0 ? Number(o.quantity) : 1;
                  const safeTax = Math.min(Math.max(Number(o.taxRate) || 0, 0), 100);
                  const discLabel = o.discountType === "percent"
                    ? `Discount (${Math.min(Math.max(Number(o.discount) || 0, 0), 100)}%)`
                    : "Discount (flat ₹)";
                  return (
                    <article key={o.id} className={`ctx-receipt${o.isBestPrice ? " is-best" : ""}`}>
                      <div className="ctx-receipt-top">
                        <strong>{o.seller || `Option ${idx + 1}`}</strong>
                        {o.isBestPrice && <span className="pill pill-good">Lowest</span>}
                      </div>
                      <dl className="ctx-receipt-lines">
                        <div>
                          <dt>Subtotal <small>({qtyNum} × {formatCurrency(o.price)})</small></dt>
                          <dd>{formatCurrency(bd.subtotal)}</dd>
                        </div>
                        <div className="ctx-line-disc">
                          <dt>{discLabel}</dt>
                          <dd>{bd.discountAmount > 0 ? `−${formatCurrency(bd.discountAmount)}` : formatCurrency(0)}</dd>
                        </div>
                        <div className="ctx-line-sub">
                          <dt>Taxable amount</dt>
                          <dd>{formatCurrency(bd.taxable)}</dd>
                        </div>
                        <div>
                          <dt>GST / Tax ({safeTax}%)</dt>
                          <dd>+{formatCurrency(bd.taxAmount)}</dd>
                        </div>
                        <div>
                          <dt>Shipping / fees</dt>
                          <dd>+{formatCurrency(bd.shippingAmount)}</dd>
                        </div>
                      </dl>
                      <div className="ctx-receipt-total">
                        <span>Final amount</span>
                        <strong>{formatCurrency(bd.total)}</strong>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="result-foot">
              <div className="result-foot-item">
                <span className="rf-label">Options compared</span>
                <span className="rf-value">{evaluated.length}</span>
              </div>
              <div className="result-foot-item">
                <span className="rf-label">Lowest final total</span>
                <span className="rf-value">{winner ? formatCurrency(winner.total) : "—"}</span>
              </div>
              <div className="result-foot-item">
                <span className="rf-label">Best discount</span>
                <span className="rf-value">{winner?.breakdown ? formatCurrency(winner.breakdown.discountAmount) : "—"}</span>
              </div>
              <div className="result-foot-item">
                <span className="rf-label">Highest total</span>
                <span className="rf-value">{evaluated.length ? formatCurrency(maxTotal) : "—"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="records card">
          <div className="card-header row-between">
            <div>
              <h3>Saved comparison records</h3>
              <p>Your records stay in this browser. Search, open, update, or delete them anytime.</p>
            </div>
            <span className="count-pill">{filteredRecords.length} of {records.length} saved</span>
          </div>
          {records.length > 0 && (
            <div className="pcs-toolbar ctx-records-toolbar">
              <input
                type="search"
                className="pcs-search"
                placeholder="Search saved records by product, brand, or store..."
                value={recordQuery}
                onChange={(e) => setRecordQuery(e.target.value)}
                aria-label="Search saved comparison records"
              />
              <select
                className="pcs-select"
                value={recordCategory}
                onChange={(e) => setRecordCategory(e.target.value)}
                aria-label="Filter saved records by category"
              >
                {recordCategories.map((c) => <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>)}
              </select>
            </div>
          )}
          {filteredRecords.length === 0 ? (
            <div className="empty">
              <div className="empty-icon" aria-hidden="true">▤</div>
              <p className="empty-title">{records.length === 0 ? "No records yet" : "No records match your search"}</p>
              <p className="empty-text">
                {records.length === 0
                  ? "Save a comparison to build your consumer purchase record."
                  : "Try clearing the search box or switching categories."}
              </p>
              {(recordQuery || recordCategory !== "All") && (
                <button type="button" className="btn btn-secondary btn-small" onClick={() => { setRecordQuery(""); setRecordCategory("All"); }}>
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="records-list">
              {filteredRecords.map((r) => {
                const ev = evaluateOptions(r.options || [], r.budget);
                const win = bestOption(ev);
                return (
                  <div className="record-item" key={r.id}>
                    <div className="record-main">
                      <div className="record-name">{r.product}</div>
                      <div className="record-meta">
                        <span>{r.category || "Other"}</span>
                        <span className="meta-dot" />
                        <span>{(r.options || []).length} options</span>
                        <span className="meta-dot" />
                        <span>Best: {win ? `${win.seller || "Option"} (${formatCurrency(win.total)})` : "—"}</span>
                        <span className="meta-dot" />
                        <span>{formatDate(r.updatedAt || r.createdAt)}</span>
                      </div>
                    </div>
                    <div className="record-actions">
                      <button className="btn btn-ghost btn-small" onClick={() => loadRecord(r)}>Open</button>
                      <button className="btn btn-ghost btn-small danger" onClick={() => onDelete(r.id)}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
