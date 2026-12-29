import { useEffect, useMemo, useRef, useState } from "react";
import { evaluateOptions, bestOption, calcPriceBreakdown, formatCurrency, toMoney } from "../utils/compare";

const CHART_COLORS = ["#1f8a7a", "#1b3a54", "#de7a3a", "#c89a3d", "#3a889e", "#64748b"];

function shortDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function recordTimestamp(record) {
  const raw = record?.purchaseDate || record?.updatedAt || record?.createdAt;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

function formatCompactINR(value) {
  const num = toMoney(value);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(num >= 100000000 ? 0 : 1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(num >= 1000000 ? 0 : 1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(num >= 10000 ? 0 : 1)}k`;
  return `₹${Math.round(num)}`;
}

function getRecordMetrics(record) {
  const opts = Array.isArray(record.options) ? record.options : [];
  const ev = opts.length ? evaluateOptions(opts, record.budget) : [];
  const winner = bestOption(ev);
  const fallbackSpend = toMoney(record.totalPaid);
  const bestSpend = winner ? winner.total : fallbackSpend;
  const maxSpend = ev.length ? Math.max(...ev.map((o) => o.total)) : bestSpend;
  const saving = Math.max(0, maxSpend - bestSpend);
  const budgetNum = toMoney(record.budget);
  const avgScore = ev.length
    ? Math.round(ev.reduce((s, o) => s + o.valueScore, 0) / ev.length)
    : 0;
  const warrantyMonths = winner ? toMoney(winner.warrantyMonths) : toMoney(record.warrantyMonths);
  const returnDays = winner ? toMoney(winner.returnDays) : toMoney(record.returnDays);

  return {
    raw: record,
    options: ev,
    optionsCount: ev.length,
    isComparison: ev.length >= 2,
    winner,
    bestSeller: winner?.seller || record.shop || "—",
    bestSpend,
    maxSpend,
    saving,
    budgetNum,
    avgScore,
    category: record.category || "Other",
    warrantyMonths,
    returnDays,
    date: recordTimestamp(record),
    updatedKey: String(record.updatedAt || record.createdAt || record.purchaseDate || ""),
  };
}

function SpendingTrendChart({ data, activeIdx, onSelect }) {
  const width = 560;
  const height = 230;
  const pad = { top: 22, right: 16, bottom: 38, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.spend, d.spend + d.savings))
  );
  const niceMax = Math.ceil(maxVal / Math.pow(10, Math.floor(Math.log10(maxVal || 1)))) * Math.pow(10, Math.floor(Math.log10(maxVal || 1)));
  const yMax = niceMax > 0 ? niceMax : 1;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const groupW = plotW / Math.max(data.length, 1);
  const barW = Math.min(34, Math.max(14, groupW * 0.34));
  const gap = data.some((d) => d.savings > 0) ? 5 : 0;

  return (
    <div className="dbx-trend-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="dbx-trend-svg"
        role="img"
        aria-label="Monthly spending and comparison savings bar chart"
      >
        <defs>
          <linearGradient id="dbx-bar-spend" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#26a996" />
            <stop offset="100%" stopColor="#16675c" />
          </linearGradient>
          <linearGradient id="dbx-bar-save" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0ad5e" />
            <stop offset="100%" stopColor="#d46b2f" />
          </linearGradient>
        </defs>

        {ticks.map((t) => {
          const y = pad.top + plotH - t * plotH;
          return (
            <g key={t}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                className={t === 0 ? "dbx-axis-base" : "dbx-grid-line"}
              />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="dbx-axis-label">
                {formatCompactINR(yMax * t)}
              </text>
            </g>
          );
        })}

        {data.map((item, idx) => {
          const centerX = pad.left + groupW * idx + groupW / 2;
          const spendH = Math.max(item.spend > 0 ? 4 : 0, (item.spend / yMax) * plotH);
          const saveH = Math.max(item.savings > 0 ? 4 : 0, (item.savings / yMax) * plotH);
          const showSaveBar = item.savings > 0;
          const spendX = showSaveBar ? centerX - barW - gap / 2 : centerX - barW / 2;
          const saveX = centerX + gap / 2;
          const isActive = activeIdx === idx;

          return (
            <g
              key={item.key}
              className={`dbx-bar-group${isActive ? " is-active" : ""}`}
              tabIndex={0}
              role="button"
              aria-label={`${item.label}: spend ${formatCurrency(item.spend)}, savings ${formatCurrency(item.savings)}, ${item.count} records`}
              onMouseEnter={() => onSelect(idx)}
              onFocus={() => onSelect(idx)}
              onClick={() => onSelect(idx)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(idx);
                }
              }}
            >
              <rect
                x={pad.left + groupW * idx + 4}
                y={pad.top}
                width={Math.max(12, groupW - 8)}
                height={plotH}
                rx="10"
                className="dbx-bar-hitbox"
              />
              <rect
                x={spendX}
                y={pad.top + plotH - spendH}
                width={barW}
                height={spendH}
                rx="6"
                fill="url(#dbx-bar-spend)"
                className="dbx-svg-bar"
              />
              {showSaveBar && (
                <rect
                  x={saveX}
                  y={pad.top + plotH - saveH}
                  width={barW}
                  height={saveH}
                  rx="6"
                  fill="url(#dbx-bar-save)"
                  className="dbx-svg-bar"
                />
              )}
              <text x={centerX} y={height - 14} textAnchor="middle" className="dbx-x-label">
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function CategoryDonutChart({ categories, totalSpend, activeIdx, onSelect }) {
  const size = 196;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 72;
  const stroke = 24;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    const safeTotal = totalSpend > 0 ? totalSpend : 1;
    let offset = 0;
    return categories.map((cat, idx) => {
      const fraction = cat.amount / safeTotal;
      const len = Math.max(0, fraction * circumference);
      const seg = {
        ...cat,
        color: CHART_COLORS[idx % CHART_COLORS.length],
        dashArray: `${len} ${circumference}`,
        dashOffset: -offset,
      };
      offset += len;
      return seg;
    });
  }, [categories, totalSpend, circumference]);

  const active = activeIdx !== null && segments[activeIdx] ? segments[activeIdx] : null;

  return (
    <div className="dbx-donut-wrap">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="dbx-donut-svg"
        role="img"
        aria-label="Spending distribution by category donut chart"
      >
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#e8eff3"
          strokeWidth={stroke}
        />
        <g transform={`rotate(-90 ${cx} ${cy})`}>
          {segments.map((seg, idx) => {
            const isActive = activeIdx === idx;
            return (
              <circle
                key={seg.name}
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? stroke + 5 : stroke}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                className={`dbx-donut-seg${activeIdx !== null && !isActive ? " is-dimmed" : ""}`}
                onMouseEnter={() => onSelect(idx)}
                onClick={() => onSelect(isActive ? null : idx)}
              />
            );
          })}
        </g>
      </svg>
      <div className="dbx-donut-center" aria-live="polite">
        <span>{active ? active.name : "Total spend"}</span>
        <strong>{formatCompactINR(active ? active.amount : totalSpend)}</strong>
        <small>{active ? `${active.share}% · ${active.count} rec` : `${categories.length} categor${categories.length === 1 ? "y" : "ies"}`}</small>
      </div>
    </div>
  );
}

export default function Dashboard({ records = [], onOpenCompare, onOpenHistory, onOpenRecord, onAddPurchase, onEdit, onDelete }) {
  const [range, setRange] = useState("all");
  const [recentFilter, setRecentFilter] = useState("all");
  const [activeTrendIdx, setActiveTrendIdx] = useState(null);
  const [activeCatIdx, setActiveCatIdx] = useState(null);
  const [revealed, setRevealed] = useState(() => typeof IntersectionObserver === "undefined");
  const [nowMs] = useState(() => Date.now());
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const fallback = setTimeout(() => setRevealed(true), 1200);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          clearTimeout(fallback);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => {
      clearTimeout(fallback);
      observer.disconnect();
    };
  }, []);

  const filteredRecords = useMemo(() => {
    if (range === "all") return records;
    const days = range === "30d" ? 30 : 90;
    const cutoff = nowMs - days * 24 * 60 * 60 * 1000;
    return records.filter((r) => {
      const dt = recordTimestamp(r);
      return dt ? dt.getTime() >= cutoff : false;
    });
  }, [records, range, nowMs]);

  const stats = useMemo(() => {
    let totalSpend = 0;
    let totalBudget = 0;
    let potentialSavings = 0;
    let optionsCount = 0;
    let comparisonCount = 0;
    let scoreSum = 0;
    let scoredCount = 0;
    let withinBudget = 0;
    let overBudget = 0;
    let noBudget = 0;
    let bestDealSaving = 0;
    let warrantySum = 0;
    let warrantyCount = 0;
    let freeShipCount = 0;
    let taxSum = 0;
    let totalOfferCountForTax = 0;

    const categorySpend = {};
    const categoryCount = {};
    const sellerWins = {};
    const sellerOffers = {};
    const monthBuckets = new Map();

    const enriched = filteredRecords.map((r) => {
      const m = getRecordMetrics(r);
      totalSpend += m.bestSpend;
      totalBudget += m.budgetNum;
      potentialSavings += m.saving;
      optionsCount += m.optionsCount;
      if (m.isComparison) comparisonCount += 1;
      if (m.optionsCount > 0) {
        scoreSum += m.avgScore;
        scoredCount += 1;
      }
      bestDealSaving = Math.max(bestDealSaving, m.saving);

      if (m.warrantyMonths > 0) {
        warrantySum += m.warrantyMonths;
        warrantyCount += 1;
      }

      m.options.forEach((opt) => {
        const b = calcPriceBreakdown(opt);
        if (b.shippingAmount === 0) freeShipCount += 1;
        taxSum += toMoney(opt.taxRate);
        totalOfferCountForTax += 1;
        const sName = opt.seller || "Unnamed seller";
        sellerOffers[sName] = (sellerOffers[sName] || 0) + 1;
      });

      categorySpend[m.category] = (categorySpend[m.category] || 0) + m.bestSpend;
      categoryCount[m.category] = (categoryCount[m.category] || 0) + 1;

      if (m.budgetNum > 0) {
        if (m.bestSpend <= m.budgetNum) withinBudget += 1;
        else overBudget += 1;
      } else {
        noBudget += 1;
      }

      if (m.winner && m.winner.seller) {
        sellerWins[m.winner.seller] = (sellerWins[m.winner.seller] || 0) + 1;
      }

      if (m.date) {
        const key = monthKey(m.date);
        const existing = monthBuckets.get(key) || { key, label: monthLabel(key), spend: 0, savings: 0, count: 0 };
        existing.spend += m.bestSpend;
        existing.savings += m.saving;
        existing.count += 1;
        monthBuckets.set(key, existing);
      }

      return m;
    });

    const count = enriched.length;
    const avgSpend = count ? totalSpend / count : 0;
    const avgSavings = comparisonCount ? potentialSavings / comparisonCount : count ? potentialSavings / count : 0;
    const avgScore = scoredCount ? Math.round(scoreSum / scoredCount) : 0;
    const savingsRate = totalSpend + potentialSavings > 0
      ? Math.round((potentialSavings / (totalSpend + potentialSavings)) * 100)
      : 0;
    const avgWarranty = warrantyCount ? Math.round(warrantySum / warrantyCount) : 0;
    const freeShipPct = totalOfferCountForTax ? Math.round((freeShipCount / totalOfferCountForTax) * 100) : 0;
    const avgGst = totalOfferCountForTax ? (taxSum / totalOfferCountForTax).toFixed(1) : "0.0";
    const budgetUsedPct = totalBudget > 0 ? Math.min(100, Math.round((totalSpend / totalBudget) * 100)) : 0;

    const categories = Object.entries(categorySpend)
      .map(([name, amount]) => ({
        name,
        amount,
        share: totalSpend > 0 ? Math.round((amount / totalSpend) * 100) : 0,
        count: categoryCount[name] || 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6);

    const trendData = Array.from(monthBuckets.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-6);

    const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0];
    const topSeller = Object.entries(sellerWins).sort((a, b) => b[1] - a[1])[0];

    const comparisons = [...enriched]
      .sort((a, b) => {
        if (a.isComparison !== b.isComparison) return a.isComparison ? -1 : 1;
        if (b.saving !== a.saving) return b.saving - a.saving;
        return b.updatedKey.localeCompare(a.updatedKey);
      })
      .slice(0, 4);
    const maxComparisonVal = comparisons.reduce((max, c) => Math.max(max, c.maxSpend), 1);

    const sortedRecent = [...enriched].sort((a, b) => b.updatedKey.localeCompare(a.updatedKey));

    const budgetPct = (n) => (count > 0 ? (n / count) * 100 : 0);

    return {
      count,
      totalSpend,
      totalBudget,
      budgetUsedPct,
      avgSpend,
      potentialSavings,
      avgSavings,
      savingsRate,
      optionsCount,
      comparisonCount,
      avgScore,
      avgWarranty,
      freeShipPct,
      avgGst,
      withinBudget,
      overBudget,
      noBudget,
      bestDealSaving,
      categories,
      trendData,
      comparisons,
      maxComparisonVal,
      topCategory: topCategory ? topCategory[0] : "—",
      topSeller: topSeller ? topSeller[0] : "—",
      sortedRecent,
      budgetPct,
    };
  }, [filteredRecords]);

  const visibleRecent = useMemo(() => {
    const list = stats.sortedRecent.filter((item) => {
      if (recentFilter === "compared") return item.isComparison;
      if (recentFilter === "single") return !item.isComparison;
      return true;
    });
    return list.slice(0, 6);
  }, [stats.sortedRecent, recentFilter]);

  const selectedTrend = stats.trendData.length
    ? stats.trendData[activeTrendIdx !== null && stats.trendData[activeTrendIdx] ? activeTrendIdx : stats.trendData.length - 1]
    : null;

  return (
    <section
      ref={sectionRef}
      className={`section page-block dash-section dbx-section${revealed ? " is-revealed" : ""}`}
      id="dashboard"
      aria-labelledby="dbx-heading"
    >
      <div className="container">
        <div className="dash-hero-head dbx-hero card">
          <div className="dbx-hero-copy">
            <div className="dbx-live-pill">
              <span className="dbx-live-dot" aria-hidden="true" />
              <span>{records.length > 0 ? `Live data · ${records.length} saved record${records.length === 1 ? "" : "s"}` : "LocalStorage ready"}</span>
            </div>
            <h2 id="dbx-heading">Your purchase command center</h2>
            <p className="section-lead">
              Real-time purchase statistics, total spending in ₹, interactive category &amp; trend charts, recent purchases, and side-by-side comparison summaries.
            </p>
          </div>
          <div className="dbx-hero-right">
            <div className="dbx-range-pills" role="group" aria-label="Filter dashboard timeframe">
              {[
                { id: "all", label: "All time" },
                { id: "90d", label: "90 days" },
                { id: "30d", label: "30 days" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`dbx-range-btn${range === opt.id ? " is-active" : ""}`}
                  aria-pressed={range === opt.id}
                  onClick={() => {
                    setRange(opt.id);
                    setActiveTrendIdx(null);
                    setActiveCatIdx(null);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="dash-hero-actions">
              <button type="button" className="btn btn-outline-teal" onClick={onAddPurchase}>+ Add Purchase</button>
              <button type="button" className="btn btn-primary" onClick={onOpenCompare}>New comparison</button>
            </div>
          </div>
        </div>

        <div className="dash-kpi-grid dbx-kpi-grid">
          <article className="card dbx-kpi kpi-theme-teal" style={{ "--dbx-delay": "0ms" }}>
            <div className="kpi-top">
              <span className="dbx-kpi-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
                  <path d="M6 8h12l1 12H5L6 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </span>
              <span className="kpi-tag kpi-tag-teal">{stats.comparisonCount} compared</span>
            </div>
            <span className="dash-label">Total Purchases</span>
            <strong className="dash-value dbx-tabular">{stats.count}</strong>
            <div className="dbx-kpi-bar">
              <span style={{ "--dbx-w": stats.count > 0 ? `${Math.min(100, Math.round((stats.comparisonCount / stats.count) * 100))}%` : "0%" }} />
            </div>
            <p className="dash-note">{stats.optionsCount} seller offers saved &amp; evaluated</p>
          </article>

          <article className="card dbx-kpi kpi-theme-orange" style={{ "--dbx-delay": "80ms" }}>
            <div className="kpi-top">
              <span className="dbx-kpi-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
                  <path d="M7 5h10M7 9.5h10M13 5a4 4 0 0 1-4 4.5H7l7.5 9.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="kpi-tag">
                {stats.totalBudget > 0 ? `${stats.budgetUsedPct}% of budget` : "Best prices"}
              </span>
            </div>
            <span className="dash-label">Total Spending</span>
            <strong className="dash-value dbx-tabular">{formatCurrency(stats.totalSpend)}</strong>
            <div className="dbx-kpi-bar">
              <span style={{ "--dbx-w": stats.totalBudget > 0 ? `${stats.budgetUsedPct}%` : stats.totalSpend > 0 ? "100%" : "0%" }} />
            </div>
            <p className="dash-note">Avg {formatCurrency(stats.avgSpend)} per saved record</p>
          </article>

          <article className="card dbx-kpi kpi-theme-navy" style={{ "--dbx-delay": "160ms" }}>
            <div className="kpi-top">
              <span className="dbx-kpi-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
                  <path d="m3 17 6-6 4 4 8-8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M15 7h6v6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="kpi-tag kpi-tag-teal">{stats.savingsRate > 0 ? `-${stats.savingsRate}% saved` : "0% saved"}</span>
            </div>
            <span className="dash-label">Potential Savings</span>
            <strong className="dash-value dbx-tabular">{formatCurrency(stats.potentialSavings)}</strong>
            <div className="dbx-kpi-bar">
              <span style={{ "--dbx-w": `${Math.min(100, Math.max(stats.savingsRate, stats.potentialSavings > 0 ? 8 : 0))}%` }} />
            </div>
            <p className="dash-note">
              {stats.bestDealSaving > 0 ? `Top saving: ${formatCurrency(stats.bestDealSaving)} on one item` : "Compare 2+ stores to spot savings"}
            </p>
          </article>

          <article className="card dbx-kpi kpi-theme-gold" style={{ "--dbx-delay": "240ms" }}>
            <div className="kpi-top">
              <span className="dbx-kpi-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
                  <path d="M12 3 20 7v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  <path d="m8.8 12 2.2 2.2 4.2-4.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="kpi-tag">Warranty {stats.avgWarranty} mo</span>
            </div>
            <span className="dash-label">Avg. Value Score</span>
            <strong className="dash-value dbx-tabular">
              {stats.avgScore}<span className="kpi-unit">/100</span>
            </strong>
            <div className="dbx-kpi-bar">
              <span style={{ "--dbx-w": `${Math.min(100, stats.avgScore)}%` }} />
            </div>
            <p className="dash-note">Weighs price, warranty &amp; return window</p>
          </article>
        </div>

        <div className="dbx-charts-grid">
          <article className="card dash-panel dbx-chart-card">
            <div className="dash-panel-head dbx-panel-head">
              <div>
                <h3>Monthly spending &amp; savings</h3>
                <p>Built from the purchase date of each saved record in your browser.</p>
              </div>
              <div className="dbx-chart-legend">
                <span><i className="dbx-sw spend" />Spend</span>
                <span><i className="dbx-sw save" />Saved</span>
              </div>
            </div>

            {stats.trendData.length === 0 ? (
              <div className="dbx-chart-empty">
                <svg viewBox="0 0 180 86" width="180" height="86" fill="none" aria-hidden="true">
                  <rect x="18" y="48" width="24" height="28" rx="6" fill="#dce9ee" />
                  <rect x="56" y="30" width="24" height="46" rx="6" fill="#bfe0da" />
                  <rect x="94" y="40" width="24" height="36" rx="6" fill="#dce9ee" />
                  <rect x="132" y="18" width="24" height="58" rx="6" fill="#9fd0c7" />
                  <line x1="10" y1="76" x2="170" y2="76" stroke="#c7d6df" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p>No spending timeline yet{range !== "all" ? " in this timeframe" : ""}.</p>
                <span>Add a purchase or save a comparison to see monthly trends.</span>
              </div>
            ) : (
              <>
                <SpendingTrendChart
                  data={stats.trendData}
                  activeIdx={activeTrendIdx !== null && stats.trendData[activeTrendIdx] ? activeTrendIdx : stats.trendData.length - 1}
                  onSelect={setActiveTrendIdx}
                />
                {selectedTrend && (
                  <div className="dbx-trend-readout" aria-live="polite">
                    <span className="dbx-readout-month">{selectedTrend.label}</span>
                    <span><strong>{formatCurrency(selectedTrend.spend)}</strong> spent</span>
                    <span className="dbx-readout-save"><strong>{formatCurrency(selectedTrend.savings)}</strong> saved</span>
                    <span>{selectedTrend.count} record{selectedTrend.count === 1 ? "" : "s"}</span>
                  </div>
                )}
              </>
            )}
          </article>

          <article className="card dash-panel dbx-chart-card">
            <div className="dash-panel-head dbx-panel-head">
              <div>
                <h3>Spending by category</h3>
                <p>Hover or tap a segment to inspect category share and spend.</p>
              </div>
              <span className="dbx-soft-pill">{stats.categories.length} active</span>
            </div>

            {stats.categories.length === 0 ? (
              <div className="dbx-chart-empty">
                <svg viewBox="0 0 110 110" width="96" height="96" fill="none" aria-hidden="true">
                  <circle cx="55" cy="55" r="38" stroke="#e2ebef" strokeWidth="16" />
                  <path d="M55 17 A38 38 0 0 1 92 48" stroke="#a7d7cf" strokeWidth="16" strokeLinecap="round" />
                  <path d="M92 48 A38 38 0 0 1 68 90" stroke="#c3d4e1" strokeWidth="16" />
                </svg>
                <p>No category breakdown yet.</p>
                <span>Your saved purchases will automatically group into categories here.</span>
              </div>
            ) : (
              <div className="dbx-donut-layout">
                <CategoryDonutChart
                  categories={stats.categories}
                  totalSpend={stats.totalSpend}
                  activeIdx={activeCatIdx}
                  onSelect={setActiveCatIdx}
                />
                <ul className="dbx-cat-legend">
                  {stats.categories.map((cat, idx) => {
                    const isActive = activeCatIdx === idx;
                    return (
                      <li key={cat.name}>
                        <button
                          type="button"
                          className={`dbx-cat-item${isActive ? " is-active" : ""}`}
                          onMouseEnter={() => setActiveCatIdx(idx)}
                          onMouseLeave={() => setActiveCatIdx(null)}
                          onClick={() => setActiveCatIdx(isActive ? null : idx)}
                        >
                          <span className="dbx-cat-swatch" style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }} />
                          <span className="dbx-cat-name">
                            {cat.name}
                            <small>{cat.count} item{cat.count === 1 ? "" : "s"}</small>
                          </span>
                          <span className="dbx-cat-val">
                            <strong>{formatCompactINR(cat.amount)}</strong>
                            <small>{cat.share}%</small>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </article>
        </div>

        <div className="dash-panels-grid dbx-mid-grid">
          <article className="card dash-panel">
            <div className="dash-panel-head">
              <div>
                <h3>Comparison summaries</h3>
                <p>Best winning offer vs costliest option across your saved records.</p>
              </div>
              <button type="button" className="btn btn-ghost btn-small" onClick={onOpenCompare}>
                Compare →
              </button>
            </div>

            {stats.comparisons.length === 0 ? (
              <p className="dash-empty-inline">
                No comparisons yet. Compare offers from stores like Amazon.in, Flipkart, or Croma to see savings bars right here.
              </p>
            ) : (
              <div className="dbx-comp-list">
                {stats.comparisons.map((item) => {
                  const maxPct = Math.max(8, (item.maxSpend / stats.maxComparisonVal) * 100);
                  const bestPct = item.maxSpend > 0 ? Math.max(6, (item.bestSpend / stats.maxComparisonVal) * 100) : 0;
                  return (
                    <button
                      type="button"
                      key={item.raw.id}
                      className="dbx-comp-row"
                      onClick={() => onOpenRecord(item.raw)}
                    >
                      <div className="dbx-comp-head">
                        <span className="dbx-comp-title">
                          <strong>{item.raw.product}</strong>
                          <small>
                            {item.bestSeller} · {item.optionsCount || 1} offer{item.optionsCount === 1 ? "" : "s"}
                          </small>
                        </span>
                        <span className={`dbx-save-pill${item.saving > 0 ? " is-pos" : ""}`}>
                          {item.saving > 0 ? `Save ${formatCurrency(item.saving)}` : formatCurrency(item.bestSpend)}
                        </span>
                      </div>
                      <div className="dbx-comp-track" aria-hidden="true">
                        {item.saving > 0 && (
                          <span className="dbx-comp-bar-max" style={{ "--dbx-w": `${maxPct}%` }} />
                        )}
                        <span className="dbx-comp-bar-best" style={{ "--dbx-w": `${bestPct}%` }} />
                      </div>
                      <div className="dbx-comp-foot">
                        <span>Best: <strong>{formatCurrency(item.bestSpend)}</strong></span>
                        {item.saving > 0 ? (
                          <span>Highest: {formatCurrency(item.maxSpend)}</span>
                        ) : (
                          <span>Score: {item.avgScore}/100</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </article>

          <article className="card dash-panel">
            <div className="dash-panel-head">
              <div>
                <h3>Budget &amp; store insights</h3>
                <p>Budget fit, GST averages, shipping, and top-performing sellers.</p>
              </div>
            </div>

            <div className="spend-summary-row">
              <div className="spend-stat-box">
                <span>Estimated total</span>
                <strong className="dbx-tabular">{formatCurrency(stats.totalSpend)}</strong>
              </div>
              <div className="spend-stat-box">
                <span>Combined budget</span>
                <strong className="dbx-tabular">{stats.totalBudget > 0 ? formatCurrency(stats.totalBudget) : "Not set"}</strong>
              </div>
            </div>

            {stats.totalBudget > 0 && (
              <div className={`budget-status-banner ${stats.totalSpend <= stats.totalBudget ? "ok" : "warn"}`}>
                {stats.totalSpend <= stats.totalBudget
                  ? `Estimated ${formatCurrency(stats.totalBudget - stats.totalSpend)} under your combined budget`
                  : `Estimated ${formatCurrency(stats.totalSpend - stats.totalBudget)} over your combined budget`}
              </div>
            )}

            <div className="budget-dist">
              <div className="budget-dist-bar" role="img" aria-label={`Budget fit: ${stats.withinBudget} within budget, ${stats.overBudget} over budget, ${stats.noBudget} without budget`}>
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
              <li><span>Most frequent winning store</span><strong>{stats.topSeller}</strong></li>
              <li><span>Most compared category</span><strong>{stats.topCategory}</strong></li>
              <li><span>Avg. offers per comparison</span><strong>{stats.count ? (stats.optionsCount / stats.count).toFixed(1) : "0.0"}</strong></li>
              <li><span>Average GST across offers</span><strong>{stats.avgGst}%</strong></li>
              <li><span>Offers with free shipping</span><strong>{stats.freeShipPct}%</strong></li>
              <li><span>Average savings per deal</span><strong>{formatCurrency(stats.avgSavings)}</strong></li>
            </ul>
          </article>
        </div>

        <article className="card dash-recent-card">
          <div className="dash-panel-head recent-head dbx-recent-head">
            <div>
              <h3>Recent purchases</h3>
              <p>Latest saved records from your browser — click any record to reopen it in Compare.</p>
            </div>
            <div className="dbx-recent-controls">
              <div className="dbx-filter-pills" role="group" aria-label="Filter recent purchases">
                {[
                  { id: "all", label: "All" },
                  { id: "compared", label: "Compared (2+)" },
                  { id: "single", label: "Single" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`dbx-filter-btn${recentFilter === tab.id ? " is-active" : ""}`}
                    aria-pressed={recentFilter === tab.id}
                    onClick={() => setRecentFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button type="button" className="btn btn-secondary btn-small" onClick={onOpenHistory}>
                View all {records.length > 0 ? `(${records.length})` : ""}
              </button>
            </div>
          </div>

          {visibleRecent.length === 0 ? (
            <div className="dash-empty-state">
              <p className="empty-title">
                {stats.count === 0 ? "No purchase records yet" : "No records match this filter"}
              </p>
              <p className="empty-text">
                {stats.count === 0
                  ? "Start by comparing store offers or adding a purchase manually — every number on this dashboard updates automatically from your real saved data."
                  : "Switch filter pills or timeframe above to see your other saved records."}
              </p>
              <div className="dash-empty-actions">
                {stats.count === 0 ? (
                  <>
                    <button type="button" className="btn btn-primary" onClick={onOpenCompare}>Compare prices</button>
                    <button type="button" className="btn btn-outline-teal" onClick={onAddPurchase}>Add purchase</button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline-teal"
                    onClick={() => {
                      setRange("all");
                      setRecentFilter("all");
                    }}
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="recent-table-wrap">
              <table className="recent-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Best offer</th>
                    <th>Type</th>
                    <th>Value score</th>
                    <th>Saving</th>
                    <th>Date</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRecent.map((item) => (
                    <tr key={item.raw.id}>
                      <td>
                        <div className="recent-prod-name">{item.raw.product}</div>
                        <span className="recent-cat">{item.category}</span>
                      </td>
                      <td>
                        <strong className="dbx-tabular">{formatCurrency(item.bestSpend)}</strong>
                        <div className="recent-seller">{item.bestSeller}</div>
                      </td>
                      <td>
                        <span className={`dbx-type-chip${item.isComparison ? " is-comp" : ""}`}>
                          {item.isComparison ? `${item.optionsCount} offers` : "Purchase"}
                        </span>
                      </td>
                      <td>
                        <span className={`score-badge ${item.avgScore >= 65 ? "good" : item.avgScore >= 40 ? "mid" : "low"}`}>
                          {item.avgScore}
                        </span>
                      </td>
                      <td className={item.saving > 0 ? "saving-pos dbx-tabular" : "saving-muted"}>
                        {item.saving > 0 ? `+${formatCurrency(item.saving)}` : "Best price"}
                      </td>
                      <td className="recent-date">{shortDate(item.raw.purchaseDate || item.raw.updatedAt || item.raw.createdAt)}</td>
                      <td>
                        <div className="dbx-row-actions">
                          <button type="button" className="btn btn-ghost btn-small" onClick={() => onOpenRecord(item.raw)}>
                            Open
                          </button>
                          {onEdit && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-small"
                              onClick={() => onEdit(item.raw)}
                              aria-label={`Edit ${item.raw.product}`}
                            >
                              Edit
                            </button>
                          )}
                          {onDelete && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-small danger"
                              onClick={() => onDelete(item.raw.id)}
                              aria-label={`Delete ${item.raw.product}`}
                            >
                              Delete
                            </button>
                          )}
                        </div>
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
