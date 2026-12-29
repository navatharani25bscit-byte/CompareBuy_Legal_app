import { useMemo, useState } from "react";
import { evaluateOptions, bestOption, formatCurrency, formatDate } from "../utils/compare";
import { uid } from "../utils/storage";
import { navigateTo } from "../utils/navigation";

const emptyOption = () => ({
  id: uid(),
  seller: "",
  price: "",
  shipping: "",
  warrantyMonths: "",
  returnDays: "",
  notes: "",
});

const emptyForm = () => ({
  product: "",
  budget: "",
  category: "Electronics",
  options: [ { ...emptyOption(), seller: "Store A" }, { ...emptyOption(), seller: "Store B" } ],
});

function formFromRecord(record) {
  if (!record) return emptyForm();
  return {
    product: record.product || "",
    budget: record.budget || "",
    category: record.category || "Electronics",
    options: record.options && record.options.length ? record.options : emptyForm().options,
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
  const [notice, setNotice] = useState(
    selectedRecord ? "Record loaded." : prefill ? "Details prefilled from search. Add prices and terms to compare." : ""
  );

  const evaluated = useMemo(() => evaluateOptions(form.options, form.budget), [form.options, form.budget]);
  const winner = useMemo(() => bestOption(evaluated), [evaluated]);
  const budgetValue = Number(form.budget) || 0;

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }
  function updateOption(id, field, value) {
    setForm((f) => ({
      ...f,
      options: f.options.map((o) => (o.id === id ? { ...o, [field]: value } : o)),
    }));
  }
  function addOption() {
    setForm((f) => ({ ...f, options: [...f.options, { ...emptyOption(), seller: `Store ${String.fromCharCode(65 + f.options.length)}` }] }));
  }
  function removeOption(id) {
    setForm((f) => ({ ...f, options: f.options.length > 1 ? f.options.filter((o) => o.id !== id) : f.options }));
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
    const record = {
      id: editingId || uid(),
      product: form.product.trim(),
      budget: form.budget,
      category: form.category,
      options: form.options,
      createdAt: editingId ? (records.find((r) => r.id === editingId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSave(record, Boolean(editingId));
    setNotice(editingId ? "Comparison record updated." : "Comparison record saved locally.");
    reset();
    setTimeout(() => setNotice(""), 3000);
  }
  function loadRecord(record) {
    setForm({
      product: record.product,
      budget: record.budget || "",
      category: record.category || "Electronics",
      options: record.options && record.options.length ? record.options : emptyForm().options,
    });
    setEditingId(record.id);
    setNotice("Record loaded for editing.");
    navigateTo("compare");
  }

  return (
    <section className="section" id="compare">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Comparison workspace</p>
            <h2>Build a consumer purchase comparison record</h2>
            <p className="section-lead">Enter the details that matter. Compare total cost, warranty, and return terms side by side, then save the record for a better-informed choice.</p>
          </div>
        </div>

        <div className="workspace">
          <form className="card form-card" onSubmit={handleSave}>
            <div className="card-header">
              <h3>Purchase details</h3>
              <p>Keep it factual. Use the numbers from the listing, invoice, or quote.</p>
            </div>

            <div className="field-grid">
              <label className="field">
                <span>Product / service name</span>
                <input value={form.product} onChange={(e) => updateField("product", e.target.value)} placeholder="e.g., Laptop 14-inch, Model X" />
              </label>
              <label className="field">
                <span>Category</span>
                <select value={form.category} onChange={(e) => updateField("category", e.target.value)}>
                  {["Electronics","Appliances","Home","Personal care","Services","Other"].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Budget (optional)</span>
                <input type="number" min="0" step="0.01" value={form.budget} onChange={(e) => updateField("budget", e.target.value)} placeholder="0.00" />
              </label>
            </div>

            <div className="options-block">
              <div className="options-head">
                <div>
                  <h4>Options to compare</h4>
                  <p>Add each seller or offer. Total = price + shipping/fees.</p>
                </div>
                <button type="button" className="btn btn-ghost" onClick={addOption}>+ Add option</button>
              </div>

              <div className="option-list">
                {form.options.map((option, index) => (
                  <div className="option-card" key={option.id}>
                    <div className="option-card-head">
                      <span className="option-index">Option {index + 1}</span>
                      {form.options.length > 1 && (
                        <button type="button" className="link-danger" onClick={() => removeOption(option.id)}>Remove</button>
                      )}
                    </div>
                    <div className="option-grid">
                      <label className="field">
                        <span>Seller / store</span>
                        <input value={option.seller} onChange={(e) => updateOption(option.id, "seller", e.target.value)} placeholder="Store name" />
                      </label>
                      <label className="field">
                        <span>Price</span>
                        <input type="number" min="0" step="0.01" value={option.price} onChange={(e) => updateOption(option.id, "price", e.target.value)} placeholder="0.00" />
                      </label>
                      <label className="field">
                        <span>Shipping / fees</span>
                        <input type="number" min="0" step="0.01" value={option.shipping} onChange={(e) => updateOption(option.id, "shipping", e.target.value)} placeholder="0.00" />
                      </label>
                      <label className="field">
                        <span>Warranty (months)</span>
                        <input type="number" min="0" step="1" value={option.warrantyMonths} onChange={(e) => updateOption(option.id, "warrantyMonths", e.target.value)} placeholder="0" />
                      </label>
                      <label className="field">
                        <span>Return window (days)</span>
                        <input type="number" min="0" step="1" value={option.returnDays} onChange={(e) => updateOption(option.id, "returnDays", e.target.value)} placeholder="0" />
                      </label>
                      <label className="field field-wide">
                        <span>Notes (policy, condition, delivery)</span>
                        <input value={option.notes} onChange={(e) => updateOption(option.id, "notes", e.target.value)} placeholder="e.g., sealed box, official warranty, delivery in 3 days" />
                      </label>
                    </div>
                  </div>
                ))}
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
                <p>Calculated live from the details you entered.</p>
              </div>
              {budgetValue > 0 && <span className="budget-pill">Budget: {formatCurrency(budgetValue)}</span>}
            </div>

            {winner && (
              <div className="winner-banner">
                <div className="winner-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="m9 12 2 2 4-5M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <div>
                  <div className="winner-title">Best total: {winner.seller || "Unnamed option"}</div>
                  <div className="winner-sub">{formatCurrency(winner.total)} total{winner.savingsVsMax > 0 ? ` • saves ${formatCurrency(winner.savingsVsMax)} vs highest option` : ""}. Confirm warranty and return terms before purchase.</div>
                </div>
              </div>
            )}

            <div className="table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Seller</th>
                    <th>Price</th>
                    <th>Fees</th>
                    <th>Total</th>
                    <th>Warranty</th>
                    <th>Return</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluated.map((o) => (
                    <tr key={o.id} className={o.isBestPrice ? "row-best" : ""}>
                      <td className="cell-seller">
                        <div className="seller-name">{o.seller || "—"}</div>
                        {o.notes && <div className="seller-note">{o.notes}</div>}
                      </td>
                      <td>{formatCurrency(o.price)}</td>
                      <td>{formatCurrency(o.shipping)}</td>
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
                  ))}
                </tbody>
              </table>
            </div>

            <div className="result-foot">
              <div className="result-foot-item">
                <span className="rf-label">Options compared</span>
                <span className="rf-value">{evaluated.length}</span>
              </div>
              <div className="result-foot-item">
                <span className="rf-label">Lowest total</span>
                <span className="rf-value">{winner ? formatCurrency(winner.total) : "—"}</span>
              </div>
              <div className="result-foot-item">
                <span className="rf-label">Highest total</span>
                <span className="rf-value">{evaluated.length ? formatCurrency(Math.max(...evaluated.map(e=>e.total))) : "—"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="records card">
          <div className="card-header row-between">
            <div>
              <h3>Saved comparison records</h3>
              <p>Your records stay in this browser. You can review or update them anytime.</p>
            </div>
            <span className="count-pill">{records.length} saved</span>
          </div>
          {records.length === 0 ? (
            <div className="empty">
              <div className="empty-icon" aria-hidden="true">▤</div>
              <p className="empty-title">No records yet</p>
              <p className="empty-text">Save a comparison to build your consumer purchase record.</p>
            </div>
          ) : (
            <div className="records-list">
              {records.map((r) => {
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



