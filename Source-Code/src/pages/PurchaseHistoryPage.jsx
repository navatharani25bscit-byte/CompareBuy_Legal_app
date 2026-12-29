import { useEffect, useMemo, useState } from "react";
import { evaluateOptions, bestOption, formatCurrency, calcPriceBreakdown } from "../utils/compare";
import { exportRecordsPdf } from "../utils/exportData";

function formatShortDate(value) {
  if (!value) return "—";
  const s = String(value);
  const isoPart = s.includes("T") ? s.slice(0, 10) : s;
  const d = new Date(`${isoPart}T00:00:00`);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function summarizeRecord(r) {
  const opts = Array.isArray(r.options) ? r.options : [];
  const ev = evaluateOptions(opts, r.budget);
  const winner = bestOption(ev);
  const opt = opts[0] || {};
  const qty = Number(winner?.quantity ?? r.quantity ?? opt.quantity) || 1;
  const unitPrice = Number(winner?.price ?? r.price ?? opt.price) || 0;
  const shop = winner?.seller || r.shop || opt.seller || "—";
  const breakdown = winner
    ? calcPriceBreakdown({
        price: winner.price,
        quantity: winner.quantity || qty,
        discount: winner.discount,
        discountType: winner.discountType,
        shipping: winner.shipping,
        taxRate: winner.taxRate,
      })
    : calcPriceBreakdown({
        price: unitPrice,
        quantity: qty,
        discount: r.discount ?? opt.discount,
        discountType: r.discountType ?? opt.discountType,
        shipping: r.shipping ?? opt.shipping,
        taxRate: r.taxRate ?? opt.taxRate,
      });

  const total = winner ? winner.total : breakdown.total;
  const maxTotal = ev.length ? Math.max(...ev.map((o) => o.total)) : total;
  const saving = Math.max(0, maxTotal - total);
  const taxRate = Number(winner?.taxRate ?? r.taxRate ?? opt.taxRate) || 0;
  const discountVal = Number(winner?.discount ?? r.discount ?? opt.discount) || 0;
  const discountType = winner?.discountType || r.discountType || opt.discountType || "percent";
  const warrantyMonths = Number(winner?.warrantyMonths ?? r.warrantyMonths ?? opt.warrantyMonths) || 0;
  const returnDays = Number(winner?.returnDays ?? r.returnDays ?? opt.returnDays) || 0;
  const paymentMethod = r.paymentMethod || winner?.paymentMethod || opt.paymentMethod || "";

  return {
    qty,
    unitPrice,
    shop,
    total,
    maxTotal,
    saving,
    winner,
    evaluated: ev,
    breakdown,
    offersCount: opts.length,
    isComparison: opts.length >= 2,
    taxRate,
    discountVal,
    discountType,
    warrantyMonths,
    returnDays,
    paymentMethod,
  };
}

function matchesPriceRange(total, range) {
  if (range === "all") return true;
  if (range === "under-1k") return total < 1000;
  if (range === "1k-10k") return total >= 1000 && total < 10000;
  if (range === "10k-50k") return total >= 10000 && total < 50000;
  if (range === "above-50k") return total >= 50000;
  return true;
}

function csvCell(val) {
  const s = String(val ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

export default function PurchaseHistoryPage({ records, onDelete, onEdit, onOpenRecord, onBack, onAddPurchase }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [shopFilter, setShopFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc");
  const [viewMode, setViewMode] = useState("table");
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    if (!detail) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setDetail(null); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [detail]);

  const rows = useMemo(
    () => (records || []).map((r) => ({ raw: r, ...summarizeRecord(r) })),
    [records]
  );

  const categories = useMemo(() => {
    const set = new Set(rows.map((row) => row.raw.category || "Other"));
    return ["All", ...Array.from(set).sort()];
  }, [rows]);

  const shops = useMemo(() => {
    const set = new Set(rows.map((row) => row.shop).filter((s) => s && s !== "—"));
    return ["All", ...Array.from(set).sort()];
  }, [rows]);

  const paymentMethods = useMemo(() => {
    const set = new Set(rows.map((row) => row.paymentMethod).filter(Boolean));
    return ["All", ...Array.from(set).sort()];
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((row) => {
      const { raw, shop, total, isComparison, paymentMethod } = row;
      const matchesQuery = !q || [raw.product, raw.brand, shop, raw.category, raw.notes, paymentMethod]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
      const matchesCat = category === "All" || (raw.category || "Other") === category;
      const matchesShop = shopFilter === "All" || shop === shopFilter;
      const matchesPay = paymentFilter === "All" || paymentMethod === paymentFilter;
      const matchesType =
        typeFilter === "all" ||
        (typeFilter === "compared" ? isComparison : !isComparison);
      const matchesPrice = matchesPriceRange(total, priceRange);
      return matchesQuery && matchesCat && matchesShop && matchesPay && matchesType && matchesPrice;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === "price-desc") return b.total - a.total;
      if (sortBy === "price-asc") return a.total - b.total;
      if (sortBy === "saving-desc") return b.saving - a.saving;
      if (sortBy === "name-asc") return String(a.raw.product || "").localeCompare(String(b.raw.product || ""));
      if (sortBy === "name-desc") return String(b.raw.product || "").localeCompare(String(a.raw.product || ""));
      const da = String(a.raw.purchaseDate || a.raw.createdAt || "");
      const db = String(b.raw.purchaseDate || b.raw.createdAt || "");
      return sortBy === "date-asc" ? da.localeCompare(db) : db.localeCompare(da);
    });
    return sorted;
  }, [rows, query, category, shopFilter, paymentFilter, typeFilter, priceRange, sortBy]);

  const totals = useMemo(() => {
    const totalItems = rows.reduce((s, row) => s + row.qty, 0);
    const totalSpent = rows.reduce((s, row) => s + row.total, 0);
    const totalSavings = rows.reduce((s, row) => s + row.saving, 0);
    const filteredSpent = filtered.reduce((s, row) => s + row.total, 0);
    return {
      count: rows.length,
      totalItems,
      totalSpent,
      totalSavings,
      filteredSpent,
      avgOrder: rows.length ? totalSpent / rows.length : 0,
    };
  }, [rows, filtered]);

  const hasActiveFilters = Boolean(
    query.trim() ||
    category !== "All" ||
    shopFilter !== "All" ||
    paymentFilter !== "All" ||
    typeFilter !== "all" ||
    priceRange !== "all"
  );

  function resetFilters() {
    setQuery("");
    setCategory("All");
    setShopFilter("All");
    setPaymentFilter("All");
    setTypeFilter("all");
    setPriceRange("all");
    setSortBy("date-desc");
  }

  function handleExportCsv() {
    if (!filtered.length) return;
    const headers = [
      "Product",
      "Brand",
      "Category",
      "Shop / Seller",
      "Type",
      "Quantity",
      "Unit Price (INR)",
      "Discount (INR)",
      "GST / Tax (%)",
      "GST / Tax (INR)",
      "Shipping (INR)",
      "Final Total (INR)",
      "Savings vs Highest (INR)",
      "Warranty (Months)",
      "Return Window (Days)",
      "Payment Method",
      "Purchase Date",
      "Notes",
    ];
    const lines = filtered.map((row) => [
      row.raw.product,
      row.raw.brand || "",
      row.raw.category || "Other",
      row.shop,
      row.isComparison ? `${row.offersCount} offers compared` : "Single purchase",
      row.qty,
      row.unitPrice.toFixed(2),
      row.breakdown.discountAmount.toFixed(2),
      row.taxRate,
      row.breakdown.taxAmount.toFixed(2),
      row.breakdown.shippingAmount.toFixed(2),
      row.total.toFixed(2),
      row.saving.toFixed(2),
      row.warrantyMonths,
      row.returnDays,
      row.paymentMethod,
      row.raw.purchaseDate || String(row.raw.createdAt || "").slice(0, 10),
      row.raw.notes || "",
    ].map(csvCell).join(","));

    const csv = [headers.map(csvCell).join(","), ...lines].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "comparebuy-purchase-history.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleExportPdf() {
    if (!filtered.length) return;
    exportRecordsPdf(filtered.map((row) => row.raw), "Purchase & Comparison History");
  }

  const detailSummary = detail ? summarizeRecord(detail) : null;

  return (
    <section className="history-page phx-page">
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
            <p className="section-lead">
              Browse every saved purchase and comparison record with product details, instant search, smart filters, sorting, and full ₹ breakdowns.
            </p>
          </div>
          <div className="history-page-actions">
            <button type="button" className="btn btn-outline-teal" onClick={onBack}>← Back to home</button>
            {rows.length > 0 && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleExportCsv}
                  disabled={filtered.length === 0}
                  title="Download filtered records as CSV for your reference"
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  className="btn btn-outline-teal"
                  onClick={handleExportPdf}
                  disabled={filtered.length === 0}
                  title="Open print-ready PDF report of filtered records"
                >
                  Export PDF
                </button>
              </>
            )}
            <button type="button" className="btn btn-primary" onClick={onAddPurchase}>+ Add Purchase</button>
          </div>
        </div>

        <div className="history-kpi-row phx-kpi-row">
          <div className="card hkpi-card">
            <span>Total Records</span>
            <strong>{totals.count}</strong>
            <small>{totals.totalItems} item{totals.totalItems === 1 ? "" : "s"} total</small>
          </div>
          <div className="card hkpi-card">
            <span>Total Spent</span>
            <strong>{formatCurrency(totals.totalSpent)}</strong>
            <small>Avg {formatCurrency(totals.avgOrder)} / record</small>
          </div>
          <div className="card hkpi-card phx-kpi-teal">
            <span>Comparison Savings</span>
            <strong>{formatCurrency(totals.totalSavings)}</strong>
            <small>Best offer vs costliest</small>
          </div>
          <div className="card hkpi-card">
            <span>Showing Now</span>
            <strong>{filtered.length}</strong>
            <small>{formatCurrency(totals.filteredSpent)} matching</small>
          </div>
        </div>

        <div className="card phx-toolbar">
          <div className="phx-search-row">
            <div className="ht-search phx-search-box">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true" className="phx-search-icon">
                <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
                <path d="m13.5 13.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                placeholder="Search by product, brand, shop, category, payment method, or notes..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search purchase history"
              />
            </div>

            <div className="phx-type-toggle" role="group" aria-label="Filter by record type">
              {[
                { id: "all", label: "All" },
                { id: "single", label: "Single" },
                { id: "compared", label: "Compared (2+)" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`phx-type-btn${typeFilter === t.id ? " is-active" : ""}`}
                  aria-pressed={typeFilter === t.id}
                  onClick={() => setTypeFilter(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="phx-view-toggle" role="group" aria-label="Switch layout view">
              <button
                type="button"
                className={`phx-view-btn${viewMode === "table" ? " is-active" : ""}`}
                aria-pressed={viewMode === "table"}
                onClick={() => setViewMode("table")}
                title="Table view"
              >
                Table
              </button>
              <button
                type="button"
                className={`phx-view-btn${viewMode === "cards" ? " is-active" : ""}`}
                aria-pressed={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                title="Card view"
              >
                Cards
              </button>
            </div>
          </div>

          <div className="phx-filter-row">
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
              {categories.map((c) => <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>)}
            </select>

            <select value={shopFilter} onChange={(e) => setShopFilter(e.target.value)} aria-label="Filter by shop">
              {shops.map((s) => <option key={s} value={s}>{s === "All" ? "All shops" : s}</option>)}
            </select>

            {paymentMethods.length > 1 && (
              <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} aria-label="Filter by payment method">
                {paymentMethods.map((m) => <option key={m} value={m}>{m === "All" ? "All payments" : m}</option>)}
              </select>
            )}

            <select value={priceRange} onChange={(e) => setPriceRange(e.target.value)} aria-label="Filter by price range">
              <option value="all">Any price</option>
              <option value="under-1k">Under ₹1,000</option>
              <option value="1k-10k">₹1,000 – ₹10,000</option>
              <option value="10k-50k">₹10,000 – ₹50,000</option>
              <option value="above-50k">Above ₹50,000</option>
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort purchases">
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="price-desc">Highest price first</option>
              <option value="price-asc">Lowest price first</option>
              <option value="saving-desc">Highest savings first</option>
              <option value="name-asc">Product name (A–Z)</option>
              <option value="name-desc">Product name (Z–A)</option>
            </select>

            <span className="ht-count phx-count">Showing {filtered.length} of {rows.length}</span>
          </div>

          {hasActiveFilters && (
            <div className="phx-active-chips">
              {query.trim() && (
                <button type="button" className="phx-active-chip" onClick={() => setQuery("")}>
                  Search: &ldquo;{query.trim()}&rdquo; ×
                </button>
              )}
              {category !== "All" && (
                <button type="button" className="phx-active-chip" onClick={() => setCategory("All")}>
                  {category} ×
                </button>
              )}
              {shopFilter !== "All" && (
                <button type="button" className="phx-active-chip" onClick={() => setShopFilter("All")}>
                  Shop: {shopFilter} ×
                </button>
              )}
              {paymentFilter !== "All" && (
                <button type="button" className="phx-active-chip" onClick={() => setPaymentFilter("All")}>
                  {paymentFilter} ×
                </button>
              )}
              {typeFilter !== "all" && (
                <button type="button" className="phx-active-chip" onClick={() => setTypeFilter("all")}>
                  {typeFilter === "compared" ? "Compared (2+)" : "Single"} ×
                </button>
              )}
              {priceRange !== "all" && (
                <button type="button" className="phx-active-chip" onClick={() => setPriceRange("all")}>
                  Price filter ×
                </button>
              )}
              <button type="button" className="phx-clear-btn" onClick={resetFilters}>
                Clear all
              </button>
            </div>
          )}
        </div>

        <div className="card history-table-card">
          {filtered.length === 0 ? (
            <div className="dash-empty-state history-page-empty">
              <p className="empty-title">{rows.length === 0 ? "No purchases recorded yet" : "No purchases match your filters"}</p>
              <p className="empty-text">
                {rows.length === 0
                  ? "Add a purchase from the button above or save a comparison — it will be stored in localStorage and shown here."
                  : "Try clearing the search box or adjusting your category, shop, or price filters."}
              </p>
              <div className="dash-empty-actions">
                {rows.length === 0 ? (
                  <button type="button" className="btn btn-primary" onClick={onAddPurchase}>Add your first purchase</button>
                ) : (
                  <button type="button" className="btn btn-secondary" onClick={resetFilters}>Reset filters</button>
                )}
              </div>
            </div>
          ) : viewMode === "cards" ? (
            <div className="phx-card-grid">
              {filtered.map((row) => {
                const { raw, qty, shop, total, saving, offersCount, isComparison, taxRate, discountVal, discountType, warrantyMonths, paymentMethod, breakdown } = row;
                return (
                  <article key={raw.id} className="phx-record-card">
                    <div className="phx-rc-top">
                      <span className="hpt-badge" aria-hidden="true">{raw.product?.charAt(0)?.toUpperCase() || "P"}</span>
                      <div className="phx-rc-title">
                        <h3>{raw.product}</h3>
                        <div className="hpt-meta">
                          {raw.brand && <span>{raw.brand}</span>}
                          <span className="hpt-cat">{raw.category || "Other"}</span>
                        </div>
                      </div>
                      <span className={`phx-rc-type${isComparison ? " is-comp" : ""}`}>
                        {isComparison ? `${offersCount} offers` : "Single"}
                      </span>
                    </div>

                    <div className="phx-rc-details">
                      <div><span>Shop</span><strong>{shop}</strong></div>
                      <div><span>Quantity</span><strong>{qty}</strong></div>
                      <div><span>Date</span><strong>{formatShortDate(raw.purchaseDate || raw.createdAt)}</strong></div>
                      <div><span>Warranty</span><strong>{warrantyMonths > 0 ? `${warrantyMonths} mo` : "—"}</strong></div>
                    </div>

                    {(discountVal > 0 || taxRate > 0 || saving > 0 || paymentMethod) && (
                      <div className="hpt-tags">
                        {breakdown.discountAmount > 0 && (
                          <span className="hpt-discount">
                            {discountType === "percent" ? `-${discountVal}%` : `-${formatCurrency(breakdown.discountAmount)}`} off
                          </span>
                        )}
                        {taxRate > 0 && <span className="phx-gst-tag">GST {taxRate}%</span>}
                        {saving > 0 && <span className="phx-save-tag">Saved {formatCurrency(saving)}</span>}
                        {paymentMethod && <span className="phx-pay-tag">{paymentMethod}</span>}
                      </div>
                    )}

                    <div className="phx-rc-foot">
                      <div>
                        <small>Final Total</small>
                        <strong className="phx-rc-total">{formatCurrency(total)}</strong>
                      </div>
                      <div className="hpt-actions">
                        <button type="button" className="btn btn-ghost btn-small" onClick={() => setDetail(raw)}>Details</button>
                        <button type="button" className="btn btn-secondary btn-small" onClick={() => onEdit(raw)}>Edit</button>
                        <button type="button" className="btn btn-ghost btn-small" onClick={() => onOpenRecord(raw)}>Compare</button>
                        <button type="button" className="btn btn-ghost btn-small danger" onClick={() => onDelete(raw.id)}>Delete</button>
                      </div>
                    </div>
                  </article>
                );
              })}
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
                  {filtered.map((row) => {
                    const { raw, qty, unitPrice, shop, total, saving, offersCount, taxRate, discountVal, discountType, breakdown, paymentMethod } = row;
                    return (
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
                            {paymentMethod && <span>· {paymentMethod}</span>}
                          </div>
                          {(breakdown.discountAmount > 0 || offersCount > 1 || taxRate > 0) && (
                            <div className="hpt-tags">
                              {breakdown.discountAmount > 0 && (
                                <span className="hpt-discount">
                                  {discountType === "percent" ? `-${discountVal}%` : `-${formatCurrency(breakdown.discountAmount)}`} off
                                </span>
                              )}
                              {taxRate > 0 && <span className="phx-gst-tag">GST {taxRate}%</span>}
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
                            {qty > 1 ? `${qty} × ${formatCurrency(unitPrice)}` : "Unit price"}
                            {taxRate > 0 ? " · incl. GST" : ""}
                          </div>
                          {saving > 0 && <div className="phx-table-save">Saved {formatCurrency(saving)}</div>}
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
                    );
                  })}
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
              <h4>Product &amp; Purchase Details</h4>
              <div className="detail-grid">
                <div><span>Brand</span><strong>{detail.brand || "—"}</strong></div>
                <div><span>Shop / Seller</span><strong>{detailSummary.shop}</strong></div>
                <div><span>Quantity</span><strong>{detailSummary.qty}</strong></div>
                <div><span>Payment Method</span><strong>{detailSummary.paymentMethod || "—"}</strong></div>
                <div><span>Warranty</span><strong>{detailSummary.warrantyMonths > 0 ? `${detailSummary.warrantyMonths} months` : "—"}</strong></div>
                <div><span>Return Window</span><strong>{detailSummary.returnDays > 0 ? `${detailSummary.returnDays} days` : "—"}</strong></div>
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
                <div className="dpl"><span>Taxable amount</span><span>{formatCurrency(detailSummary.breakdown.taxable)}</span></div>
                <div className="dpl"><span>GST / Tax ({detailSummary.taxRate}%)</span><span>+{formatCurrency(detailSummary.breakdown.taxAmount)}</span></div>
                <div className="dpl"><span>Shipping / fees</span><span>+{formatCurrency(detailSummary.breakdown.shippingAmount)}</span></div>
                <div className="dpl grand"><span>Total Price</span><strong>{formatCurrency(detailSummary.total)}</strong></div>
              </div>
            </div>

            {detailSummary.evaluated.length > 1 && (
              <div className="detail-section">
                <h4>All Compared Offers ({detailSummary.evaluated.length})</h4>
                <div className="phx-offer-list">
                  {detailSummary.evaluated.map((o, idx) => (
                    <div key={o.id || idx} className={`phx-offer-item${o.isBestPrice ? " is-best" : ""}`}>
                      <div>
                        <strong>{o.seller || `Option ${idx + 1}`}</strong>
                        <small>{o.warrantyMonths ? `${o.warrantyMonths} mo warranty` : "No warranty info"} · {o.returnDays ? `${o.returnDays}d return` : "No return info"}</small>
                      </div>
                      <div className="phx-offer-price">
                        <strong>{formatCurrency(o.total)}</strong>
                        {o.isBestPrice && <span className="phx-save-tag">Best</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
