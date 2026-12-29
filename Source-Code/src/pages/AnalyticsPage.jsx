import { useMemo } from "react";
import { evaluateOptions, bestOption, calcPriceBreakdown, formatCurrency, toMoney } from "../utils/compare";

export default function AnalyticsPage({ records = [], wishlist = [], onBack, onNavigate, onAddPurchase, onOpenRecord }) {
  const stats = useMemo(() => {
    let savingsPotential = 0;
    let bestTotalSum = 0;
    let warrantySum = 0;
    let warrantyCount = 0;

    const recordRows = records.map((record) => {
      const ev = evaluateOptions(record.options || [], record.budget);
      const winner = bestOption(ev);
      const maxTotal = ev.length ? Math.max(...ev.map((o) => o.total)) : 0;
      const minTotal = winner ? winner.total : 0;
      const savings = winner ? Math.max(0, maxTotal - minTotal) : 0;
      savingsPotential += savings;
      bestTotalSum += minTotal;
      if (winner) {
        warrantySum += toMoney(winner.warrantyMonths);
        warrantyCount += 1;
      }
      return {
        raw: record,
        label: record.product || "Untitled record",
        category: record.category || "General",
        seller: winner?.seller || record.shop || "—",
        minTotal,
        maxTotal,
        savings,
        offersCount: ev.length,
      };
    });

    const sellerMap = new Map();
    const categoryMap = new Map();
    let optionCount = 0;
    let freeShippingCount = 0;
    let discountPctSum = 0;
    let taxPctSum = 0;

    records.forEach((record) => {
      const ev = evaluateOptions(record.options || [], record.budget);
      const winner = bestOption(ev);
      const cat = record.category || "General";
      const catEntry = categoryMap.get(cat) || { category: cat, count: 0, spend: 0 };
      catEntry.count += 1;
      catEntry.spend += winner ? winner.total : 0;
      categoryMap.set(cat, catEntry);

      ev.forEach((opt) => {
        optionCount += 1;
        const b = calcPriceBreakdown(opt);
        if (b.shippingAmount === 0) freeShippingCount += 1;
        discountPctSum += b.subtotal > 0 ? (b.discountAmount / b.subtotal) * 100 : 0;
        taxPctSum += toMoney(opt.taxRate);

        const sellerName = opt.seller || "Unnamed seller";
        const entry = sellerMap.get(sellerName) || { seller: sellerName, offers: 0, wins: 0 };
        entry.offers += 1;
        if (winner && opt.seller === winner.seller && opt.total === winner.total) entry.wins += 1;
        sellerMap.set(sellerName, entry);
      });
    });

    const categories = Array.from(categoryMap.values()).sort((a, b) => b.spend - a.spend);
    const sellers = Array.from(sellerMap.values()).sort((a, b) => b.offers - a.offers || b.wins - a.wins).slice(0, 6);
    const maxBarTotal = recordRows.reduce((m, r) => Math.max(m, r.maxTotal), 1);
    const maxCatSpend = categories.reduce((m, c) => Math.max(m, c.spend), 1);
    const maxSellerOffers = sellers.reduce((m, s) => Math.max(m, s.offers), 1);

    const wlValue = wishlist.reduce((sum, item) => sum + calcPriceBreakdown({ ...item, taxRate: item.taxRate ?? 18 }).total, 0);

    return {
      recordRows: recordRows.slice(0, 8),
      totalRecords: records.length,
      savingsPotential,
      avgBest: recordRows.length ? bestTotalSum / recordRows.length : 0,
      avgWarranty: warrantyCount ? Math.round(warrantySum / warrantyCount) : 0,
      avgDiscountPct: optionCount ? discountPctSum / optionCount : 0,
      avgTaxPct: optionCount ? taxPctSum / optionCount : 0,
      freeShipPct: optionCount ? Math.round((freeShippingCount / optionCount) * 100) : 0,
      optionCount,
      categories,
      sellers,
      maxBarTotal,
      maxCatSpend,
      maxSellerOffers,
      wlValue,
    };
  }, [records, wishlist]);

  return (
    <section className="subpage analytics-page">
      <div className="container">
        <div className="subpage-top">
          <div>
            <button type="button" className="subpage-back" onClick={onBack}>
              <span aria-hidden="true">←</span> Back to Home
            </button>
            <p className="eyebrow">Analytics</p>
            <h1>Purchase &amp; Price Analytics</h1>
            <p className="section-lead">
              Insights computed live from your saved comparison records and wishlist in ₹ — showing where better deals, discounts, and seller patterns appear.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate("compare")}>
            + New Comparison
          </button>
        </div>

        <div className="an-kpi-grid">
          <div className="an-kpi-card">
            <span className="an-kpi-label">Comparison records</span>
            <strong>{stats.totalRecords}</strong>
            <small>{stats.optionCount} offers evaluated</small>
          </div>
          <div className="an-kpi-card accent-teal">
            <span className="an-kpi-label">Savings found vs highest price</span>
            <strong>{formatCurrency(stats.savingsPotential)}</strong>
            <small>Best deal vs costliest option</small>
          </div>
          <div className="an-kpi-card">
            <span className="an-kpi-label">Average winning deal</span>
            <strong>{formatCurrency(stats.avgBest)}</strong>
            <small>Avg warranty {stats.avgWarranty} months</small>
          </div>
          <div className="an-kpi-card accent-gold">
            <span className="an-kpi-label">Average discount</span>
            <strong>{stats.avgDiscountPct.toFixed(1)}%</strong>
            <small>Avg GST {stats.avgTaxPct.toFixed(1)}% • Free shipping {stats.freeShipPct}%</small>
          </div>
        </div>

        {records.length === 0 && (
          <div className="card an-empty-banner">
            <div>
              <h2>No saved comparison records yet</h2>
              <p>Compare prices or save a purchase record to unlock seller comparisons and category spend charts. Your wishlist summary is shown below.</p>
            </div>
            <div className="an-empty-actions">
              <button type="button" className="btn btn-primary" onClick={() => onNavigate("compare")}>Compare Prices</button>
              <button type="button" className="btn btn-secondary" onClick={onAddPurchase}>Add Purchase</button>
            </div>
          </div>
        )}

        <div className="an-grid-2">
          <div className="card an-chart-card">
            <div className="an-card-head">
              <h2>Best price vs highest offer</h2>
              <span className="an-legend"><i className="dot-teal" /> Best deal <i className="dot-muted" /> Highest offer</span>
            </div>
            {stats.recordRows.length === 0 ? (
              <p className="an-placeholder">Save a comparison to see side-by-side price bars here.</p>
            ) : (
              <div className="an-bars">
                {stats.recordRows.map((row) => (
                  <button
                    type="button"
                    key={row.raw.id}
                    className="an-bar-row an-bar-btn"
                    onClick={() => onOpenRecord(row.raw)}
                    title={`Open ${row.label} in Compare`}
                  >
                    <span className="an-bar-label">{row.label}</span>
                    <span className="an-bar-track-wrap">
                      <span className="an-bar-track">
                        <span className="an-bar-max" style={{ width: `${Math.max(4, (row.maxTotal / stats.maxBarTotal) * 100)}%` }} />
                        <span className="an-bar-best" style={{ width: `${row.maxTotal > 0 ? Math.max(3, (row.minTotal / stats.maxBarTotal) * 100) : 0}%` }} />
                      </span>
                      <span className="an-bar-sub">Best {formatCurrency(row.minTotal)} • Highest {formatCurrency(row.maxTotal)}</span>
                    </span>
                    <span className="an-bar-value">
                      {row.savings > 0 ? `-${formatCurrency(row.savings)}` : "Best"}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <p className="an-footnote">Tip: select any bar to reopen that record in the Compare workspace.</p>
          </div>

          <div className="card an-chart-card">
            <div className="an-card-head">
              <h2>Spend by category</h2>
              <span className="an-pill-soft">{stats.categories.length} categories</span>
            </div>
            {stats.categories.length === 0 ? (
              <p className="an-placeholder">Category breakdown appears once you save a comparison.</p>
            ) : (
              <div className="an-bars">
                {stats.categories.map((cat) => (
                  <div key={cat.category} className="an-bar-row">
                    <span className="an-bar-label">{cat.category} ({cat.count})</span>
                    <span className="an-bar-track-wrap">
                      <span className="an-bar-track">
                        <span className="an-bar-cat" style={{ width: `${Math.max(4, (cat.spend / stats.maxCatSpend) * 100)}%` }} />
                      </span>
                    </span>
                    <span className="an-bar-value neutral">{formatCurrency(cat.spend)}</span>
                  </div>
                ))}
              </div>
            )}
            <p className="an-footnote">Based on the best winning total (incl. GST) per saved record.</p>
          </div>
        </div>

        <div className="an-grid-2">
          <div className="card an-chart-card">
            <div className="an-card-head">
              <h2>Top sellers in your comparisons</h2>
              <span className="an-pill-soft">Offers vs best-price wins</span>
            </div>
            {stats.sellers.length === 0 ? (
              <p className="an-placeholder">Seller insights appear after you add offers in a comparison.</p>
            ) : (
              <div className="an-seller-list">
                {stats.sellers.map((s) => (
                  <div key={s.seller} className="an-seller-row">
                    <div className="an-seller-info">
                      <strong>{s.seller}</strong>
                      <span>{s.offers} offer{s.offers === 1 ? "" : "s"} • {s.wins} best-price win{s.wins === 1 ? "" : "s"}</span>
                    </div>
                    <div className="an-seller-meter">
                      <span style={{ width: `${Math.max(6, (s.offers / stats.maxSellerOffers) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card an-chart-card an-wishlist-card">
            <div className="an-card-head">
              <h2>Wishlist &amp; value overview</h2>
              <span className="an-pill-soft">Live</span>
            </div>
            <div className="an-wl-stats">
              <div>
                <span>Wishlist items</span>
                <strong>{wishlist.length}</strong>
              </div>
              <div>
                <span>Wishlist est. value</span>
                <strong>{formatCurrency(stats.wlValue)}</strong>
              </div>
            </div>
            <p className="an-footnote">
              {wishlist.length > 0
                ? "Shortlist value includes estimated GST and shipping. Move items to Compare to test another store's offer."
                : "Your wishlist is empty. Save products you plan to buy and compare them here anytime."}
            </p>
            <div className="an-empty-actions">
              <button type="button" className="btn btn-primary btn-small" onClick={() => onNavigate("wishlist")}>Open Wishlist</button>
              <button type="button" className="btn btn-ghost btn-small" onClick={() => onNavigate("history")}>View Purchases →</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
