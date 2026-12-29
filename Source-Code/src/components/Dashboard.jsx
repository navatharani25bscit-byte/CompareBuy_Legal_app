import { useMemo } from "react";
import { evaluateOptions, bestOption, formatCurrency } from "../utils/compare";

function shortDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function Dashboard({ records, onOpenCompare, onOpenHistory, onOpenRecord, onAddPurchase }) {
  const stats = useMemo(() => {
    const safeRecords = records || [];
    let totalSpend = 0;
    let totalBudget = 0;
    let potentialSavings = 0;
    let optionsCount = 0;
    let scoreSum = 0;
    let withinBudget = 0;
    let overBudget = 0;
    let noBudget = 0;
    let bestDealSaving = 0;
    const categorySpend = {};
    const categoryCount = {};
    const sellerWins = {};

    const enriched = safeRecords.map((r) => {
      const opts = r.options || [];
      const ev = evaluateOptions(opts, r.budget);
      const winner = bestOption(ev);
      const bestSpend = winner ? winner.total : 0;
      const maxSpend = ev.length ? Math.max(...ev.map((o) => o.total)) : 0;
      const saving = Math.max(0, maxSpend - bestSpend);
      const budgetNum = Number(r.budget) || 0;
      const category = r.category || "Other";
      const avgScore = ev.length ? Math.round(ev.reduce((s, o) => s + o.valueScore, 0) / ev.length) : 0;

      totalSpend += bestSpend;
      totalBudget += budgetNum;
      potentialSavings += saving;
      optionsCount += opts.length;
      scoreSum += avgScore;
      bestDealSaving = Math.max(bestDealSaving, saving);

      categorySpend[category] = (categorySpend[category] || 0) + bestSpend;
      categoryCount[category] = (categoryCount[category] || 0) + 1;

      if (budgetNum > 0) {
        if (bestSpend <= budgetNum) withinBudget += 1;
        else overBudget += 1;
      } else {
        noBudget += 1;
      }

      if (winner && winner.seller) {
        sellerWins[winner.seller] = (sellerWins[winner.seller] || 0) + 1;
      }

      return { raw: r, winner, saving, avgScore };
    });

    const count = safeRecords.length;
    const avgSpend = count ? totalSpend / count : 0;
    const avgSavings = count ? potentialSavings / count : 0;
    const avgScore = count ? Math.round(scoreSum / count) : 0;
    const savingsRate = totalSpend + potentialSavings > 0 ? Math.round((potentialSavings / (totalSpend + potentialSavings)) * 100) : 0;

    const categories = Object.entries(categorySpend)
      .map(([name, amount]) => ({
        name,
        amount,
        share: totalSpend > 0 ? Math.round((amount / totalSpend) * 100) : 0,
        count: categoryCount[name] || 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0];
    const topSeller = Object.entries(sellerWins).sort((a, b) => b[1] - a[1])[0];

    const recent = [...enriched]
      .sort((a, b) => String(b.raw.updatedAt || b.raw.createdAt || "").localeCompare(String(a.raw.updatedAt || a.raw.createdAt || "")))
      .slice(0, 5);

    const budgetPct = (n) => (count > 0 ? (n / count) * 100 : 0);

    return {
      count,
      totalSpend,
      totalBudget,
      avgSpend,
      potentialSavings,
      avgSavings,
      savingsRate,
      optionsCount,
      avgScore,
      withinBudget,
      overBudget,
      noBudget,
      bestDealSaving,
      categories,
      topCategory: topCategory ? topCategory[0] : "—",
      topSeller: topSeller ? topSeller[0] : "—",
      recent,
      budgetPct,
    };
  }, [records]);

  return (
    <section className="section page-block dash-section" id="dashboard">
      <div className="container">
        <div className="dash-hero-head card">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h2>Your purchase command center</h2>
            <p className="section-lead">
              Track total purchases, planned spending, savings from comparisons, and jump back into recent records.
            </p>
          </div>
          <div className="dash-hero-actions">
            <button className="btn btn-outline-teal" onClick={onAddPurchase}>+ Add Purchase</button>
            <button className="btn btn-primary" onClick={onOpenCompare}>New comparison</button>
          </div>
        </div>

        <div className="dash-kpi-grid">
          <article className="card kpi-card">
            <div className="kpi-top">
              <span className="kpi-icon kpi-teal" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                  <path d="M6 8h12l1 12H5L6 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
                  <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
                </svg>
              </span>
              <span className="kpi-tag">Records</span>
            </div>
            <span className="dash-label">Total Purchases</span>
            <strong className="dash-value">{stats.count}</strong>
            <p className="dash-note">{stats.optionsCount} seller offers compared</p>
          </article>

          <article className="card kpi-card">
            <div className="kpi-top">
              <span className="kpi-icon kpi-orange" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                  <path d="M12 3v18M16.5 7H10a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
                </svg>
              </span>
              <span className="kpi-tag">Best prices</span>
            </div>
            <span className="dash-label">Estimated Spend</span>
            <strong className="dash-value">{formatCurrency(stats.totalSpend)}</strong>
            <p className="dash-note">Avg {formatCurrency(stats.avgSpend)} per purchase</p>
          </article>

          <article className="card kpi-card">
            <div className="kpi-top">
              <span className="kpi-icon kpi-navy" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                  <path d="m3 17 6-6 4 4 8-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M15 7h6v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="kpi-tag kpi-tag-teal">-{stats.savingsRate}%</span>
            </div>
            <span className="dash-label">Potential Savings</span>
            <strong className="dash-value">{formatCurrency(stats.potentialSavings)}</strong>
            <p className="dash-note">Choosing best price vs priciest offer</p>
          </article>

          <article className="card kpi-card">
            <div className="kpi-top">
              <span className="kpi-icon kpi-teal" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                  <path d="M12 3 20 7v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
                  <path d="m8.8 12 2.2 2.2 4.2-4.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="kpi-tag">Value</span>
            </div>
            <span className="dash-label">Avg. Value Score</span>
            <strong className="dash-value">{stats.avgScore}<span className="kpi-unit">/100</span></strong>
            <p className="dash-note">Price + warranty + return terms</p>
          </article>
        </div>

        <div className="dash-panels-grid">
          <article className="card dash-panel">
            <div className="dash-panel-head">
              <div>
                <h3>Spending summary</h3>
                <p>Estimated spend based on the best-priced option in each record.</p>
              </div>
            </div>

            <div className="spend-summary-row">
              <div className="spend-stat-box">
                <span>Estimated total</span>
                <strong>{formatCurrency(stats.totalSpend)}</strong>
              </div>
              <div className="spend-stat-box">
                <span>Combined budget</span>
                <strong>{stats.totalBudget > 0 ? formatCurrency(stats.totalBudget) : "Not set"}</strong>
              </div>
            </div>

            {stats.totalBudget > 0 && (
              <div className={`budget-status-banner ${stats.totalSpend <= stats.totalBudget ? "ok" : "warn"}`}>
                {stats.totalSpend <= stats.totalBudget
                  ? `Estimated ${formatCurrency(stats.totalBudget - stats.totalSpend)} under your combined budget`
                  : `Estimated ${formatCurrency(stats.totalSpend - stats.totalBudget)} over your combined budget`}
              </div>
            )}

            <h4 className="dash-subhead">Spending by category</h4>
            {stats.categories.length === 0 ? (
              <p className="dash-empty-inline">No category spending yet. Add a purchase or save a comparison to see breakdowns.</p>
            ) : (
              <div className="cat-bars">
                {stats.categories.map((cat, idx) => (
                  <div className="cat-bar-row" key={cat.name}>
                    <div className="cat-bar-meta">
                      <span className="cat-bar-name">{cat.name} <em>({cat.count})</em></span>
                      <span className="cat-bar-val">{formatCurrency(cat.amount)} · {cat.share}%</span>
                    </div>
                    <div className="cat-bar-track">
                      <div className={`cat-bar-fill c${idx % 4}`} style={{ width: `${Math.max(cat.share, 3)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>

          <article className="card dash-panel">
            <div className="dash-panel-head">
              <div>
                <h3>Comparison statistics</h3>
                <p>Budget discipline, offer volume, and deal quality across records.</p>
              </div>
            </div>

            <div className="budget-dist">
              <div className="budget-dist-bar" role="img" aria-label="Budget fit distribution">
                {stats.withinBudget > 0 && <span className="bd-seg ok" style={{ width: `${stats.budgetPct(stats.withinBudget)}%` }} />}
                {stats.overBudget > 0 && <span className="bd-seg warn" style={{ width: `${stats.budgetPct(stats.overBudget)}%` }} />}
                {stats.noBudget > 0 && <span className="bd-seg neutral" style={{ width: `${stats.budgetPct(stats.noBudget)}%` }} />}
                {stats.count === 0 && <span className="bd-seg empty" style={{ width: "100%" }} />}
              </div>
              <div className="budget-dist-legend">
                <span><i className="dot ok" />Within budget ({stats.withinBudget})</span>
                <span><i className="dot warn" />Over budget ({stats.overBudget})</span>
                <span><i className="dot neutral" />No budget ({stats.noBudget})</span>
              </div>
            </div>

            <ul className="dash-stat-list">
              <li><span>Offers evaluated</span><strong>{stats.optionsCount} across {stats.count} records</strong></li>
              <li><span>Average offers per comparison</span><strong>{stats.count ? (stats.optionsCount / stats.count).toFixed(1) : "0"}</strong></li>
              <li><span>Average savings per record</span><strong>{formatCurrency(stats.avgSavings)}</strong></li>
              <li><span>Biggest single saving found</span><strong>{formatCurrency(stats.bestDealSaving)}</strong></li>
              <li><span>Most compared category</span><strong>{stats.topCategory}</strong></li>
              <li><span>Most frequent winning store</span><strong>{stats.topSeller}</strong></li>
            </ul>
          </article>
        </div>

        <article className="card dash-recent-card">
          <div className="dash-panel-head recent-head">
            <div>
              <h3>Recent records</h3>
              <p>Your latest purchase comparisons, ready to reopen.</p>
            </div>
            <button className="btn btn-secondary btn-small" onClick={onOpenHistory}>
              View all {stats.count > 0 ? `(${stats.count})` : ""}
            </button>
          </div>

          {stats.recent.length === 0 ? (
            <div className="dash-empty-state">
              <p className="empty-title">No purchase records yet</p>
              <p className="empty-text">Start by comparing store offers or adding a purchase manually.</p>
              <div className="dash-empty-actions">
                <button className="btn btn-primary" onClick={onOpenCompare}>Compare prices</button>
                <button className="btn btn-outline-teal" onClick={onAddPurchase}>Add purchase</button>
              </div>
            </div>
          ) : (
            <div className="recent-table-wrap">
              <table className="recent-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Best offer</th>
                    <th>Value score</th>
                    <th>Saving</th>
                    <th>Updated</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent.map(({ raw, winner, saving, avgScore }) => (
                    <tr key={raw.id}>
                      <td>
                        <div className="recent-prod-name">{raw.product}</div>
                        <span className="recent-cat">{raw.category || "Other"}</span>
                      </td>
                      <td>
                        {winner ? (
                          <>
                            <strong>{formatCurrency(winner.total)}</strong>
                            <div className="recent-seller">{winner.seller || "Best option"}</div>
                          </>
                        ) : "—"}
                      </td>
                      <td><span className={`score-badge ${avgScore >= 65 ? "good" : avgScore >= 40 ? "mid" : "low"}`}>{avgScore}</span></td>
                      <td className={saving > 0 ? "saving-pos" : "saving-muted"}>{saving > 0 ? `+${formatCurrency(saving)}` : "Best price"}</td>
                      <td className="recent-date">{shortDate(raw.updatedAt || raw.createdAt)}</td>
                      <td>
                        <button className="btn btn-ghost btn-small" onClick={() => onOpenRecord(raw)}>Open →</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
