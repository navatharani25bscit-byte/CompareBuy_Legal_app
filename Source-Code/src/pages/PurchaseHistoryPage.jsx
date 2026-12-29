import { useEffect, useMemo, useState } from "react";
import { evaluateOptions, bestOption, formatCurrency, calcPriceBreakdown } from "../utils/compare";

function formatShortDate(value) {
  if (!value) return "—";
  const s = String(value);
  const isoPart = s.includes("T") ? s.slice(0, 10) : s;
  const d = new Date(isoPart + "T00:00:00");
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function summarizeRecord(r) {
  const opts = r.options || [];
  const ev = evaluateOptions(opts, r.budget);
  const winner = bestOption(ev);
  const opt = opts[0] || {};
  const qty = Number(r.quantity ?? opt.quantity) || 1;
  const unitPrice = Number(r.price ?? opt.price) || 0;
  const shop = r.shop || opt.seller || winner?.seller || "—";
  const total = winner ? winner.total : calcPriceBreakdown({ ...opt, price: unitPrice, quantity: qty }).total;
  const breakdown = winner
    ? calcPriceBreakdown({
        price: winner.price,
        quantity: winner.quantity || qty,
        discount: winner.discount,
        discountType: winner.discountType,
        shipping: winner.shipping,
        taxRate: winner.taxRate,
      })
    : calcPriceBreakdown({ ...opt, price: unitPrice, quantity: qty });

  return { qty, unitPrice, shop, total, winner, breakdown, offersCount: opts.length };
}

export default function PurchaseHistoryPage({ records, onDelete, onEdit, onOpenRecord, onBack, onAddPurchase }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("date-desc");
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    if (!detail) return;
    const onKey = (e) => { if (e.key === "Escape") setDetail(null); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [detail]);

  const rows = useMemo(() => (records || []).map((r) => ({ raw: r, ...summarizeRecord(r) })), [records]);

  const categories = useMemo(() => {
    const set = new Set((records || []).map((r) => r.category || "Other"));
    return ["All", ...Array.from(set).sort()];
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter(({ raw, shop }) => {
      const matchesQuery = !q || [raw.product, raw.brand, shop, raw.category, raw.notes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
      const matchesCat = category === "All" || (raw.category || "Other") === category;
      return matchesQuery && matchesCat;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === "price-desc") return b.total - a.total;
      if (sortBy === "price-asc") return a.total - b.total;
      const da = String(a.raw.purchaseDate || a.raw.createdAt || "");
      const db = String(b.raw.purchaseDate || b.raw.createdAt || "");
      return sortBy === "date-asc" ? da.localeCompare(db) : db.localeCompare(da);
    });
    return sorted;
  }, [rows, query, category, sortBy]);

  const totals = useMemo(() => {
    const totalItems = rows.reduce((s, row) => s + row.qty, 0);
    const totalSpent = rows.reduce((s, row) => s + row.total, 0);
    return {
      count: rows.length,
      totalItems,
      totalSpent,
      avgOrder: rows.length ? totalSpent / rows.length : 0,
    };
  }, [rows]);

  const detailSummary = detail ? summarizeRecord(detail) : null;

  return (
    <section className="history-page">
      <div className="container">
        <div className="history-page-top">
          <div>
            <div className="breadcrumb">
              <button type="button" onClick={onBack}>Home</button>
              <span>/</span>
              <span>Purchase History</span>
            </div>
            <p className="eyebrow">Your records</p>
            <h1>Purchase History</h1>
            <p className="section-lead">Browse every saved purchase with full product details, shops, purchase dates, and complete price breakdowns.</p>
          </div>
          <div className="history-page-actions">
            <button type="button" className="btn btn-outline-teal" onClick={onBack}>← Back to home</button>
            <button type="button" className="btn btn-primary" onClick={onAddPurchase}>+ Add Purchase</button>
          </div>
        </div>

        <div className="history-kpi-row">
          <div className="card hkpi-card">
            <span>Total Purchases</span>
            <strong>{totals.count}</strong>
          </div>
          <div className="card hkpi-card">
            <span>Total Items</span>
            <strong>{totals.totalItems}</strong>
          </div>
          <div className="card hkpi-card">
            <span>Total Spent</span>
            <strong>{formatCurrency(totals.totalSpent)}</strong>
          </div>
          <div className="card hkpi-card">
            <span>Average Purchase</span>
            <strong>{formatCurrency(totals.avgOrder)}</strong>
          </div>
        </div>

        <div className="card history-toolbar">
          <div className="ht-search">
            <input
              type="search"
              placeholder="Search by product, brand, shop, or notes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search purchase history"
            />
          </div>
          <div className="ht-selects">
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
              {categories.map((c) => <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>)}
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort purchases">
              <option value="date-desc">Newest purchase first</option>
              <option value="date-asc">Oldest purchase first</option>
              <option value="price-desc">Highest price first</option>
              <option value="price-asc">Lowest price first</option>
            </select>
          </div>
          <span className="ht-count">Showing {filtered.length} of {rows.length}</span>
        </div>

        <div className="card history-table-card">
          {filtered.length === 0 ? (
            <div className="dash-empty-state history-page-empty">
              <p className="empty-title">{rows.length === 0 ? "No purchases recorded yet" : "No purchases match your filters"}</p>
              <p className="empty-text">
                {rows.length === 0
                  ? "Add a purchase from the button above or save a comparison — it will be stored in localStorage and shown here."
                  : "Try clearing the search box or choosing a different category."}
              </p>
              <div className="dash-empty-actions">
                {rows.length === 0 ? (
                  <button type="button" className="btn btn-primary" onClick={onAddPurchase}>Add your first purchase</button>
                ) : (
                  <button type="button" className="btn btn-secondary" onClick={() => { setQuery(""); setCategory("All"); setSortBy("date-desc"); }}>Reset filters</button>
                )}
              </div>
            </div>
          ) : (
            <div className="history-table-scroll">
              <table className="purchase-history-table">
                <thead>
                  <tr>
                    <th>Product Details</th>
                    <th>Purchase</th>
                    <th>Dates</th>
                    <th>Prices</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(({ raw, qty, unitPrice, shop, total, offersCount }) => (
                    <tr key={raw.id}>
                      <td>
                        <div className="hpt-product">
                          <span className="hpt-badge" aria-hidden="true">{raw.product?.charAt(0)?.toUpperCase() || "P"}</span>
                          <div>
                            <div className="hpt-name">{raw.product}</div>
                            <div className="hpt-meta">
                              {raw.brand && <span>{raw.brand}</span>}
                              <span className="hpt-cat">{raw.category || "Other"}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="hpt-shop">{shop}</div>
                        <div className="hpt-meta">
                          <span>Qty: {qty}</span>
                          {raw.paymentMethod && <span>· {raw.paymentMethod}</span>}
                        </div>
                        {(Number(raw.discount) > 0 || offersCount > 1) && (
                          <div className="hpt-tags">
                            {Number(raw.discount) > 0 && (
                              <span className="hpt-discount">
                                {raw.discountType === "percent" ? `-${raw.discount}%` : `-${formatCurrency(raw.discount)}`} off
                              </span>
                            )}
                            {offersCount > 1 && <span className="hpt-offers">{offersCount} offers compared</span>}
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="hpt-date-main">{formatShortDate(raw.purchaseDate || raw.createdAt)}</div>
                        <div className="hpt-date-sub">Updated {formatShortDate(raw.updatedAt)}</div>
                      </td>
                      <td>
                        <div className="hpt-total">{formatCurrency(total)}</div>
                        <div className="hpt-unit">
                          {qty > 1 ? `${qty} × ${formatCurrency(unitPrice)}` : "Unit price"} {Number(raw.taxRate) > 0 ? "· incl. tax" : ""}
                        </div>
                      </td>
                      <td>
                        <div className="hpt-actions">
                          <button type="button" className="btn btn-ghost btn-small" onClick={() => setDetail(raw)}>Details</button>
                          <button type="button" className="btn btn-secondary btn-small" onClick={() => onEdit(raw)}>Edit</button>
                          <button type="button" className="btn btn-ghost btn-small" onClick={() => onOpenRecord(raw)}>Compare</button>
                          <button type="button" className="btn btn-ghost btn-small danger" onClick={() => onDelete(raw.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {detail && detailSummary && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setDetail(null); }}>
          <div className="modal-card history-detail-modal" role="dialog" aria-modal="true" aria-labelledby="ph-detail-title">
            <div className="modal-head">
              <div>
                <span className="hpt-cat">{detail.category || "Other"}</span>
                <h3 id="ph-detail-title">{detail.product}</h3>
              </div>
              <button type="button" className="modal-close" onClick={() => setDetail(null)} aria-label="Close details">×</button>
            </div>

            <div className="detail-section">
              <h4>Product & Purchase Details</h4>
              <div className="detail-grid">
                <div><span>Brand</span><strong>{detail.brand || "—"}</strong></div>
                <div><span>Shop / Seller</span><strong>{detailSummary.shop}</strong></div>
                <div><span>Quantity</span><strong>{detailSummary.qty}</strong></div>
                <div><span>Payment Method</span><strong>{detail.paymentMethod || "—"}</strong></div>
                <div><span>Warranty</span><strong>{detailSummary.winner?.warrantyMonths !== undefined ? `${detailSummary.winner.warrantyMonths || 0} months` : "—"}</strong></div>
                <div><span>Return Window</span><strong>{detailSummary.winner?.returnDays !== undefined ? `${detailSummary.winner.returnDays || 0} days` : "—"}</strong></div>
                <div><span>Purchase Date</span><strong>{formatShortDate(detail.purchaseDate || detail.createdAt)}</strong></div>
                <div><span>Last Updated</span><strong>{formatShortDate(detail.updatedAt)}</strong></div>
              </div>
            </div>

            <div className="detail-section">
              <h4>Price Breakdown</h4>
              <div className="detail-price-box">
                <div className="dpl"><span>Unit price</span><span>{formatCurrency(detailSummary.unitPrice)}</span></div>
                <div className="dpl"><span>Subtotal ({detailSummary.qty} item{detailSummary.qty > 1 ? "s" : ""})</span><span>{formatCurrency(detailSummary.breakdown.subtotal)}</span></div>
                <div className="dpl teal"><span>Discount</span><span>-{formatCurrency(detailSummary.breakdown.discountAmount)}</span></div>
                <div className="dpl"><span>Shipping</span><span>+{formatCurrency(detailSummary.breakdown.shippingAmount)}</span></div>
                <div className="dpl"><span>Tax</span><span>+{formatCurrency(detailSummary.breakdown.taxAmount)}</span></div>
                <div className="dpl grand"><span>Total Price</span><strong>{formatCurrency(detailSummary.total)}</strong></div>
              </div>
            </div>

            {(detail.notes || detailSummary.winner?.notes) && (
              <div className="detail-notes">
                <h4>Notes</h4>
                <p>{detail.notes || detailSummary.winner?.notes}</p>
              </div>
            )}

            <div className="pf-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setDetail(null)}>Close</button>
              <button type="button" className="btn btn-primary" onClick={() => { const r = detail; setDetail(null); onEdit(r); }}>Edit Purchase</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
