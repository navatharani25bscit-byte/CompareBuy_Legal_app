import { useMemo, useState } from "react";
import {
  bestOption,
  calcPriceBreakdown,
  calcPriceDifference,
  evaluateOptions,
  formatCurrency,
  roundMoney,
  toMoney,
} from "../utils/compare";

const CHART_COLORS = [
  "#176d61",
  "#1f4f73",
  "#de7a3a",
  "#26a391",
  "#e0a83e",
  "#5a7c96",
  "#b85c38",
  "#3d8b7d",
];

const DAY_MS = 24 * 60 * 60 * 1000;

function recordDateObj(record) {
  const raw = record?.purchaseDate || record?.updatedAt || record?.createdAt;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function cleanSellerName(value) {
  const raw = String(value || "").trim();
  if (!raw) return "Unnamed store";
  const stripped = raw.replace(/\s*\([^)]*\)\s*$/, "").trim();
  return stripped || raw;
}

function formatCompactINR(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  if (abs >= 10000000) return `₹${(n / 10000000).toFixed(abs >= 100000000 ? 0 : 1)}Cr`;
  if (abs >= 100000) return `₹${(n / 100000).toFixed(abs >= 1000000 ? 0 : 1)}L`;
  if (abs >= 1000) return `₹${(n / 1000).toFixed(abs >= 10000 ? 0 : 1)}k`;
  return `₹${Math.round(n)}`;
}

function monthKeyFromDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function monthLabelFromKey(key) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

function normalizeRecord(record) {
  const rawOpts = Array.isArray(record?.options) ? record.options : [];
  const ev = rawOpts.length ? evaluateOptions(rawOpts, record.budget) : [];
  const winner = ev.length ? bestOption(ev) : null;
  const fallbackBreakdown = calcPriceBreakdown(record || {});
  const winBreakdown = winner ? calcPriceBreakdown(winner) : fallbackBreakdown;
  const minTotal = winner ? roundMoney(winner.total) : roundMoney(fallbackBreakdown.total);
  const maxTotal = ev.length ? roundMoney(Math.max(...ev.map((o) => o.total))) : minTotal;
  const savings = ev.length >= 2 ? calcPriceDifference(maxTotal, minTotal).amountDiff : 0;
  const d = recordDateObj(record);
  const rawSeller = winner?.seller || record?.shop || "Unnamed store";
  return {
    raw: record,
    id: record?.id || `${record?.product || "rec"}-${minTotal}`,
    label: record?.product || "Untitled record",
    category: record?.category || "General",
    seller: cleanSellerName(rawSeller),
    rawSeller,
    date: d,
    offersCount: ev.length,
    evaluated: ev,
    winner,
    breakdown: winBreakdown,
    minTotal,
    maxTotal,
    savings,
    isCompared: ev.length >= 2,
    warrantyMonths: winner ? toMoney(winner.warrantyMonths) : toMoney(record?.warrantyMonths),
  };
}

function MonthlyComparisonChart({ data }) {
  const [activeIdx, setActiveIdx] = useState(null);

  if (!data.length) {
    return (
      <p className="an-placeholder">
        Save dated purchase or comparison records to view monthly spending vs savings trends.
      </p>
    );
  }

  const W = 640;
  const H = 250;
  const padL = 58;
  const padR = 18;
  const padT = 18;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.spend, d.savings])
  );
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const groupW = plotW / data.length;
  const barW = Math.min(24, Math.max(8, (groupW * 0.68) / 2));
  const gap = Math.max(3, Math.min(6, barW * 0.25));
  const active = activeIdx !== null ? data[activeIdx] : data[data.length - 1];

  return (
    <div className="anx-chart-wrap">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="anx-svg-chart"
        role="img"
        aria-label="Monthly spending and savings comparison bar chart"
      >
        <defs>
          <linearGradient id="anxSpendGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f4f73" />
            <stop offset="100%" stopColor="#176d61" />
          </linearGradient>
          <linearGradient id="anxSaveGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f09b4e" />
            <stop offset="100%" stopColor="#de7a3a" />
          </linearGradient>
        </defs>

        {ticks.map((t) => {
          const y = padT + plotH * (1 - t);
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={t === 0 ? "#c3d1dc" : "#e9eff4"}
                strokeWidth={t === 0 ? 1.2 : 1}
                strokeDasharray={t === 0 ? undefined : "4 4"}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10.5"
                fill="#5a6e7f"
              >
                {formatCompactINR(maxVal * t)}
              </text>
            </g>
          );
        })}

        {data.map((m, idx) => {
          const cx = padL + groupW * idx + groupW / 2;
          const spendH = m.spend > 0 ? Math.max(4, (m.spend / maxVal) * plotH) : 0;
          const saveH = m.savings > 0 ? Math.max(4, (m.savings / maxVal) * plotH) : 0;
          const isActive = activeIdx === idx;

          return (
            <g
              key={m.key}
              className="anx-bar-group"
              tabIndex={0}
              role="button"
              aria-label={`${m.label}: spent ${formatCurrency(m.spend)}, saved ${formatCurrency(m.savings)}`}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              onFocus={() => setActiveIdx(idx)}
              onBlur={() => setActiveIdx(null)}
            >
              {isActive && (
                <rect
                  x={padL + groupW * idx + 4}
                  y={padT - 4}
                  width={Math.max(0, groupW - 8)}
                  height={plotH + 8}
                  rx="8"
                  fill="#eef7f5"
                />
              )}
              <rect
                x={cx - barW - gap / 2}
                y={padT + plotH - spendH}
                width={barW}
                height={spendH}
                rx="4"
                fill="url(#anxSpendGrad)"
                opacity={activeIdx === null || isActive ? 1 : 0.65}
              />
              <rect
                x={cx + gap / 2}
                y={padT + plotH - saveH}
                width={barW}
                height={saveH}
                rx="4"
                fill="url(#anxSaveGrad)"
                opacity={activeIdx === null || isActive ? 1 : 0.65}
              />
              <text
                x={cx}
                y={H - 18}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isActive ? "700" : "500"}
                fill={isActive ? "#102334" : "#5a6e7f"}
              >
                {m.label}
              </text>
            </g>
          );
        })}
      </svg>

      {active && (
        <div className="anx-chart-readout" aria-live="polite">
          <span className="anx-readout-month">{active.label}</span>
          <span>Spending: <strong>{formatCurrency(active.spend)}</strong></span>
          <span>Savings found: <strong className="teal">{formatCurrency(active.savings)}</strong></span>
          <span>Records: <strong>{active.count}</strong></span>
        </div>
      )}
    </div>
  );
}

function CategoryDonutChart({ categories, totalSpend }) {
  const [activeCat, setActiveCat] = useState(null);

  if (!categories.length || totalSpend <= 0) {
    return (
      <p className="an-placeholder">
        Category distribution chart appears once you save purchase or comparison records.
      </p>
    );
  }

  const size = 210;
  const stroke = 28;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const active = categories.find((c) => c.category === activeCat) || null;

  const slices = categories.reduce(
    (acc, cat, idx) => {
      const fraction = totalSpend > 0 ? cat.spend / totalSpend : 0;
      const dash = fraction * circumference;
      acc.list.push({
        ...cat,
        fraction,
        color: CHART_COLORS[idx % CHART_COLORS.length],
        dash,
        offset: -acc.cursor,
      });
      acc.cursor += dash;
      return acc;
    },
    { list: [], cursor: 0 }
  ).list;

  return (
    <div className="anx-donut-layout">
      <div className="anx-donut-box">
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label="Spending by category donut chart">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#edf2f6"
            strokeWidth={stroke}
          />
          {slices.map((s) => {
            const isDim = activeCat !== null && activeCat !== s.category;
            return (
              <circle
                key={s.category}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={activeCat === s.category ? stroke + 4 : stroke}
                strokeDasharray={`${Math.max(1, s.dash)} ${circumference}`}
                strokeDashoffset={s.offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                opacity={isDim ? 0.35 : 1}
                className="anx-donut-slice"
                tabIndex={0}
                role="button"
                aria-label={`${s.category}: ${formatCurrency(s.spend)} (${(s.fraction * 100).toFixed(1)}%)`}
                onMouseEnter={() => setActiveCat(s.category)}
                onMouseLeave={() => setActiveCat(null)}
                onFocus={() => setActiveCat(s.category)}
                onBlur={() => setActiveCat(null)}
              />
            );
          })}
        </svg>
        <div className="anx-donut-center">
          <span>{active ? active.category : "Total Spend"}</span>
          <strong>{formatCompactINR(active ? active.spend : totalSpend)}</strong>
          <small>
            {active
              ? `${((active.spend / totalSpend) * 100).toFixed(1)}% · ${active.count} rec`
              : `${categories.length} categories`}
          </small>
        </div>
      </div>

      <div className="anx-donut-legend">
        {slices.map((s) => (
          <button
            type="button"
            key={s.category}
            className={`anx-legend-row${activeCat === s.category ? " is-active" : ""}`}
            onMouseEnter={() => setActiveCat(s.category)}
            onMouseLeave={() => setActiveCat(null)}
            onFocus={() => setActiveCat(s.category)}
            onBlur={() => setActiveCat(null)}
          >
            <span className="anx-legend-dot" style={{ background: s.color }} aria-hidden="true" />
            <span className="anx-legend-name">
              <strong>{s.category}</strong>
              <small>{s.count} record{s.count === 1 ? "" : "s"} · Avg {formatCurrency(s.avgSpend)}</small>
            </span>
            <span className="anx-legend-val">
              <strong>{formatCurrency(s.spend)}</strong>
              <small>{(s.fraction * 100).toFixed(1)}%</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsPage({ records = [], wishlist = [], onBack, onNavigate, onAddPurchase, onOpenRecord }) {
  const [timeframe, setTimeframe] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [scope, setScope] = useState("all");
  const [shopSort, setShopSort] = useState("spend");
  const [nowMs] = useState(() => Date.now());

  const allNormalized = useMemo(() => records.map(normalizeRecord), [records]);

  const categoryOptions = useMemo(() => {
    const set = new Set(allNormalized.map((r) => r.category));
    return ["All", ...Array.from(set).sort()];
  }, [allNormalized]);

  const filtered = useMemo(() => {
    const cutoff =
      timeframe === "30" ? nowMs - 30 * DAY_MS : timeframe === "90" ? nowMs - 90 * DAY_MS : null;
    return allNormalized.filter((item) => {
      if (categoryFilter !== "All" && item.category !== categoryFilter) return false;
      if (scope === "compared" && !item.isCompared) return false;
      if (scope === "single" && item.isCompared) return false;
      if (cutoff !== null && (!item.date || item.date.getTime() < cutoff)) return false;
      return true;
    });
  }, [allNormalized, categoryFilter, scope, timeframe, nowMs]);

  const stats = useMemo(() => {
    let totalSpend = 0;
    let totalMaxSpend = 0;
    let savingsPotential = 0;
    let totalSubtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;
    let totalShipping = 0;
    let warrantySum = 0;
    let warrantyCount = 0;
    let comparedCount = 0;
    let singleCount = 0;
    let optionCount = 0;
    let freeShippingCount = 0;
    let discountPctSum = 0;
    let taxPctSum = 0;
    let highestRecord = null;
    let lowestRecord = null;

    const categoryMap = new Map();
    const shopMap = new Map();
    const monthMap = new Map();

    filtered.forEach((rec) => {
      totalSpend += rec.minTotal;
      totalMaxSpend += rec.maxTotal;
      savingsPotential += rec.savings;
      totalSubtotal += rec.breakdown.subtotal;
      totalDiscount += rec.breakdown.discountAmount;
      totalTax += rec.breakdown.taxAmount;
      totalShipping += rec.breakdown.shippingAmount;
      if (rec.isCompared) comparedCount += 1;
      else singleCount += 1;

      if (rec.warrantyMonths > 0) {
        warrantySum += rec.warrantyMonths;
        warrantyCount += 1;
      }

      if (!highestRecord || rec.minTotal > highestRecord.minTotal) highestRecord = rec;
      if (!lowestRecord || rec.minTotal < lowestRecord.minTotal) lowestRecord = rec;

      const catEntry = categoryMap.get(rec.category) || {
        category: rec.category,
        count: 0,
        spend: 0,
        savings: 0,
        discount: 0,
        tax: 0,
      };
      catEntry.count += 1;
      catEntry.spend += rec.minTotal;
      catEntry.savings += rec.savings;
      catEntry.discount += rec.breakdown.discountAmount;
      catEntry.tax += rec.breakdown.taxAmount;
      categoryMap.set(rec.category, catEntry);

      // Shop-wise winning spend
      const winShop = shopMap.get(rec.seller) || {
        seller: rec.seller,
        spend: 0,
        wins: 0,
        offers: 0,
        savings: 0,
      };
      winShop.spend += rec.minTotal;
      winShop.wins += 1;
      winShop.savings += rec.savings;
      shopMap.set(rec.seller, winShop);

      // Count offers across all evaluated options
      if (rec.evaluated.length > 0) {
        rec.evaluated.forEach((opt) => {
          optionCount += 1;
          const b = calcPriceBreakdown(opt);
          if (b.shippingAmount === 0) freeShippingCount += 1;
          discountPctSum += b.subtotal > 0 ? (b.discountAmount / b.subtotal) * 100 : 0;
          taxPctSum += toMoney(opt.taxRate);

          const optSeller = cleanSellerName(opt.seller);
          const sEntry = shopMap.get(optSeller) || {
            seller: optSeller,
            spend: 0,
            wins: 0,
            offers: 0,
            savings: 0,
          };
          sEntry.offers += 1;
          shopMap.set(optSeller, sEntry);
        });
      } else {
        optionCount += 1;
        winShop.offers += 1;
        if (rec.breakdown.shippingAmount === 0) freeShippingCount += 1;
        discountPctSum += rec.breakdown.subtotal > 0 ? (rec.breakdown.discountAmount / rec.breakdown.subtotal) * 100 : 0;
        taxPctSum += toMoney(rec.breakdown.taxRate);
      }

      if (rec.date) {
        const mKey = monthKeyFromDate(rec.date);
        const mEntry = monthMap.get(mKey) || { key: mKey, label: monthLabelFromKey(mKey), spend: 0, savings: 0, count: 0 };
        mEntry.spend = roundMoney(mEntry.spend + rec.minTotal);
        mEntry.savings = roundMoney(mEntry.savings + rec.savings);
        mEntry.count += 1;
        monthMap.set(mKey, mEntry);
      }
    });

    const categories = Array.from(categoryMap.values())
      .map((c) => ({
        ...c,
        spend: roundMoney(c.spend),
        savings: roundMoney(c.savings),
        avgSpend: c.count ? roundMoney(c.spend / c.count) : 0,
        sharePct: totalSpend > 0 ? (c.spend / totalSpend) * 100 : 0,
      }))
      .sort((a, b) => b.spend - a.spend);

    const shops = Array.from(shopMap.values())
      .map((s) => ({
        ...s,
        spend: roundMoney(s.spend),
        savings: roundMoney(s.savings),
        avgWinSpend: s.wins ? roundMoney(s.spend / s.wins) : 0,
        sharePct: totalSpend > 0 ? (s.spend / totalSpend) * 100 : 0,
        winRate: s.offers ? Math.round((s.wins / s.offers) * 100) : 0,
      }));

    const sortedShops = [...shops].sort((a, b) => {
      if (shopSort === "offers") return b.offers - a.offers || b.wins - a.wins || b.spend - a.spend;
      if (shopSort === "wins") return b.wins - a.wins || b.spend - a.spend;
      return b.spend - a.spend || b.wins - a.wins || b.offers - a.offers;
    });

    const monthly = Array.from(monthMap.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-8);

    const maxBarTotal = filtered.reduce((m, r) => Math.max(m, r.maxTotal), 1);
    const maxShopSpend = sortedShops.reduce((m, s) => Math.max(m, s.spend), 1);
    const maxShopOffers = sortedShops.reduce((m, s) => Math.max(m, s.offers), 1);
    const savingsRatePct = totalMaxSpend > 0 ? (savingsPotential / totalMaxSpend) * 100 : 0;

    const wlValue = wishlist.reduce(
      (sum, item) => sum + calcPriceBreakdown({ ...item, taxRate: item.taxRate ?? 18 }).total,
      0
    );

    const costBase = Math.max(1, totalSubtotal - totalDiscount + totalTax + totalShipping);
    const netTaxable = roundMoney(Math.max(0, totalSubtotal - totalDiscount));

    return {
      recordRows: filtered.slice(0, 8),
      totalRecords: filtered.length,
      comparedCount,
      singleCount,
      optionCount,
      totalSpend: roundMoney(totalSpend),
      totalMaxSpend: roundMoney(totalMaxSpend),
      savingsPotential: roundMoney(savingsPotential),
      savingsRatePct,
      totalSubtotal: roundMoney(totalSubtotal),
      totalDiscount: roundMoney(totalDiscount),
      netTaxable,
      totalTax: roundMoney(totalTax),
      totalShipping: roundMoney(totalShipping),
      costComposition: {
        taxablePct: (netTaxable / costBase) * 100,
        taxPct: (totalTax / costBase) * 100,
        shipPct: (totalShipping / costBase) * 100,
      },
      avgBest: filtered.length ? roundMoney(totalSpend / filtered.length) : 0,
      avgWarranty: warrantyCount ? Math.round(warrantySum / warrantyCount) : 0,
      avgDiscountPct: optionCount ? discountPctSum / optionCount : 0,
      avgTaxPct: optionCount ? taxPctSum / optionCount : 0,
      freeShipPct: optionCount ? Math.round((freeShippingCount / optionCount) * 100) : 0,
      highestRecord,
      lowestRecord,
      topCategory: categories[0] || null,
      topShop: [...shops].sort((a, b) => b.spend - a.spend)[0] || null,
      categories,
      shops: sortedShops,
      monthly,
      maxBarTotal,
      maxShopSpend,
      maxShopOffers,
      wlValue: roundMoney(wlValue),
    };
  }, [filtered, shopSort, wishlist]);

  const hasFilters = timeframe !== "all" || categoryFilter !== "All" || scope !== "all";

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
              Spending summaries, category statistics, shop-wise spending, and interactive comparison charts computed live from your actual saved records in ₹.
            </p>
          </div>
          <div className="anx-top-actions">
            <button type="button" className="btn btn-outline-teal" onClick={onAddPurchase}>
              + Add Purchase
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate("compare")}>
              + New Comparison
            </button>
          </div>
        </div>

        <div className="card anx-filter-bar" role="region" aria-label="Analytics filters">
          <div className="anx-filter-group">
            <span className="anx-filter-label">Timeframe</span>
            <div className="anx-pill-row" role="group" aria-label="Filter by timeframe">
              {[
                { id: "all", label: "All time" },
                { id: "90", label: "90 days" },
                { id: "30", label: "30 days" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`anx-pill${timeframe === opt.id ? " is-active" : ""}`}
                  aria-pressed={timeframe === opt.id}
                  onClick={() => setTimeframe(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="anx-filter-group">
            <span className="anx-filter-label">Category</span>
            <select
              className="anx-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter analytics by category"
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>
              ))}
            </select>
          </div>

          <div className="anx-filter-group">
            <span className="anx-filter-label">Record type</span>
            <select
              className="anx-select"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              aria-label="Filter analytics by record type"
            >
              <option value="all">All records</option>
              <option value="compared">Compared (2+ offers)</option>
              <option value="single">Single purchases</option>
            </select>
          </div>

          <div className="anx-filter-meta">
            <span className="count-pill">{stats.totalRecords} of {records.length} records</span>
            {hasFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-small"
                onClick={() => { setTimeframe("all"); setCategoryFilter("All"); setScope("all"); }}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="an-kpi-grid anx-kpi-grid">
          <div className="an-kpi-card">
            <span className="an-kpi-label">Total spending (incl. GST)</span>
            <strong>{formatCurrency(stats.totalSpend)}</strong>
            <small>{stats.totalRecords} record{stats.totalRecords === 1 ? "" : "s"} · Avg {formatCurrency(stats.avgBest)}/record</small>
          </div>
          <div className="an-kpi-card accent-teal">
            <span className="an-kpi-label">Savings found vs highest offer</span>
            <strong>{formatCurrency(stats.savingsPotential)}</strong>
            <small>{stats.savingsRatePct.toFixed(1)}% saved across {stats.comparedCount} comparison{stats.comparedCount === 1 ? "" : "s"}</small>
          </div>
          <div className="an-kpi-card">
            <span className="an-kpi-label">Discounts &amp; GST summary</span>
            <strong>{formatCurrency(stats.totalTax)}</strong>
            <small>GST paid · Discounts −{formatCurrency(stats.totalDiscount)} ({stats.avgDiscountPct.toFixed(1)}% avg)</small>
          </div>
          <div className="an-kpi-card accent-gold">
            <span className="an-kpi-label">Offers evaluated</span>
            <strong>{stats.optionCount}</strong>
            <small>Free shipping {stats.freeShipPct}% · Avg warranty {stats.avgWarranty} mo</small>
          </div>
        </div>

        {stats.totalRecords > 0 && (
          <div className="anx-highlights-row">
            <div className="anx-highlight-chip">
              <span>Top Category</span>
              <strong>{stats.topCategory?.category || "—"}</strong>
              <small>{stats.topCategory ? `${formatCurrency(stats.topCategory.spend)} (${stats.topCategory.sharePct.toFixed(0)}%)` : "—"}</small>
            </div>
            <div className="anx-highlight-chip">
              <span>Top Shop by Spend</span>
              <strong>{stats.topShop?.seller || "—"}</strong>
              <small>{stats.topShop ? `${formatCurrency(stats.topShop.spend)} · ${stats.topShop.wins} win${stats.topShop.wins === 1 ? "" : "s"}` : "—"}</small>
            </div>
            <div className="anx-highlight-chip">
              <span>Highest Purchase</span>
              <strong>{stats.highestRecord ? formatCurrency(stats.highestRecord.minTotal) : "—"}</strong>
              <small>{stats.highestRecord?.label || "—"}</small>
            </div>
            <div className="anx-highlight-chip">
              <span>Lowest Purchase</span>
              <strong>{stats.lowestRecord ? formatCurrency(stats.lowestRecord.minTotal) : "—"}</strong>
              <small>{stats.lowestRecord?.label || "—"}</small>
            </div>
          </div>
        )}

        {records.length === 0 && (
          <div className="card an-empty-banner">
            <div>
              <h2>No saved purchase or comparison records yet</h2>
              <p>Compare prices or add a purchase record to unlock spending trends, category charts, and shop-wise spending reports. Your wishlist summary is shown below.</p>
            </div>
            <div className="an-empty-actions">
              <button type="button" className="btn btn-primary" onClick={() => onNavigate("compare")}>Compare Prices</button>
              <button type="button" className="btn btn-secondary" onClick={onAddPurchase}>Add Purchase</button>
            </div>
          </div>
        )}

        <div className="anx-stack-card card an-chart-card">
          <div className="an-card-head">
            <div>
              <h2>Monthly spending &amp; savings comparison</h2>
              <p className="anx-card-sub">Interactive chart comparing total winning spend against savings found each month.</p>
            </div>
            <span className="an-legend">
              <i className="dot-navy" /> Spending <i className="dot-orange" /> Savings found
            </span>
          </div>
          <MonthlyComparisonChart data={stats.monthly} />
        </div>

        <div className="an-grid-2">
          <div className="card an-chart-card">
            <div className="an-card-head">
              <div>
                <h2>Category statistics</h2>
                <p className="anx-card-sub">Share of spending, record count, and average deal per category.</p>
              </div>
              <span className="an-pill-soft">{stats.categories.length} categories</span>
            </div>
            <CategoryDonutChart categories={stats.categories} totalSpend={stats.totalSpend} />
          </div>

          <div className="card an-chart-card">
            <div className="an-card-head">
              <div>
                <h2>Where your money goes</h2>
                <p className="anx-card-sub">Aggregate cost composition across filtered winning deals.</p>
              </div>
              <span className="an-pill-soft">Incl. GST</span>
            </div>
            {stats.totalRecords === 0 ? (
              <p className="an-placeholder">Cost breakdown appears once you save a purchase record.</p>
            ) : (
              <div className="anx-composition">
                <div className="anx-stacked-bar" aria-label="Cost composition stacked bar">
                  <span
                    className="anx-seg-base"
                    style={{ width: `${Math.max(0, stats.costComposition.taxablePct)}%` }}
                    title={`Taxable subtotal: ${formatCurrency(stats.netTaxable)}`}
                  />
                  <span
                    className="anx-seg-tax"
                    style={{ width: `${Math.max(0, stats.costComposition.taxPct)}%` }}
                    title={`GST / Tax: ${formatCurrency(stats.totalTax)}`}
                  />
                  <span
                    className="anx-seg-ship"
                    style={{ width: `${Math.max(0, stats.costComposition.shipPct)}%` }}
                    title={`Shipping: ${formatCurrency(stats.totalShipping)}`}
                  />
                </div>
                <div className="anx-comp-grid">
                  <div className="anx-comp-item">
                    <span><i className="anx-dot base" />Net taxable spend</span>
                    <strong>{formatCurrency(stats.netTaxable)}</strong>
                    <small>{stats.costComposition.taxablePct.toFixed(1)}% of total</small>
                  </div>
                  <div className="anx-comp-item">
                    <span><i className="anx-dot tax" />Total GST / tax</span>
                    <strong>{formatCurrency(stats.totalTax)}</strong>
                    <small>{stats.avgTaxPct.toFixed(1)}% avg rate</small>
                  </div>
                  <div className="anx-comp-item">
                    <span><i className="anx-dot ship" />Shipping fees</span>
                    <strong>{formatCurrency(stats.totalShipping)}</strong>
                    <small>{stats.freeShipPct}% free shipping offers</small>
                  </div>
                  <div className="anx-comp-item">
                    <span><i className="anx-dot disc" />Discounts saved</span>
                    <strong className="teal">−{formatCurrency(stats.totalDiscount)}</strong>
                    <small>From {formatCurrency(stats.totalSubtotal)} list subtotal</small>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card an-chart-card anx-shop-card">
          <div className="an-card-head">
            <div>
              <h2>Shop-wise spending breakdown</h2>
              <p className="anx-card-sub">Total ₹ spent across winning records plus offer counts and best-price win rate per store.</p>
            </div>
            <div className="anx-pill-row" role="group" aria-label="Sort shops">
              {[
                { id: "spend", label: "By spend" },
                { id: "wins", label: "By wins" },
                { id: "offers", label: "By offers" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`anx-pill${shopSort === opt.id ? " is-active" : ""}`}
                  aria-pressed={shopSort === opt.id}
                  onClick={() => setShopSort(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {stats.shops.length === 0 ? (
            <p className="an-placeholder">Shop-wise spending appears after you save purchases or seller comparisons.</p>
          ) : (
            <>
              <div className="anx-shop-bars">
                {stats.shops.slice(0, 8).map((s, idx) => {
                  const widthPct = shopSort === "offers"
                    ? (s.offers / stats.maxShopOffers) * 100
                    : (s.spend / stats.maxShopSpend) * 100;
                  return (
                    <div key={s.seller} className="anx-shop-bar-row">
                      <div className="anx-shop-name">
                        <span className="anx-rank">#{idx + 1}</span>
                        <div>
                          <strong>{s.seller}</strong>
                          <small>{s.offers} offer{s.offers === 1 ? "" : "s"} · {s.wins} win{s.wins === 1 ? "" : "s"} ({s.winRate}% win rate)</small>
                        </div>
                      </div>
                      <div className="an-bar-track-wrap">
                        <span className="an-bar-track">
                          <span
                            className="anx-shop-fill"
                            style={{ width: `${Math.max(s.spend > 0 || s.offers > 0 ? 5 : 0, widthPct)}%` }}
                          />
                        </span>
                      </div>
                      <div className="anx-shop-val">
                        <strong>{formatCurrency(s.spend)}</strong>
                        <small>{s.sharePct.toFixed(1)}% share</small>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="anx-table-scroll">
                <table className="anx-table">
                  <thead>
                    <tr>
                      <th>Shop / Seller</th>
                      <th>Winning Spend</th>
                      <th>Spend Share</th>
                      <th>Wins / Offers</th>
                      <th>Avg Deal</th>
                      <th>Savings Found</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.shops.map((s) => (
                      <tr key={s.seller}>
                        <td><strong>{s.seller}</strong></td>
                        <td>{formatCurrency(s.spend)}</td>
                        <td>{s.sharePct.toFixed(1)}%</td>
                        <td>{s.wins} / {s.offers} <small>({s.winRate}%)</small></td>
                        <td>{s.wins > 0 ? formatCurrency(s.avgWinSpend) : "—"}</td>
                        <td className={s.savings > 0 ? "teal-cell" : ""}>{s.savings > 0 ? formatCurrency(s.savings) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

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
                    key={row.id}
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
                      <span className="an-bar-sub">
                        Best {formatCurrency(row.minTotal)} ({row.seller}) · Highest {formatCurrency(row.maxTotal)}
                      </span>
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
                ? "Shortlist value includes estimated GST and shipping. Move items directly to Compare to test offers side by side."
                : "Your wishlist is empty. Save products you plan to buy and compare them here anytime."}
            </p>
            <div className="an-empty-actions">
              <button type="button" className="btn btn-primary btn-small" onClick={() => onNavigate("wishlist")}>Open Wishlist</button>
              <button type="button" className="btn btn-outline-teal btn-small" onClick={() => onNavigate("compare")}>Compare Products</button>
              <button type="button" className="btn btn-ghost btn-small" onClick={() => onNavigate("history")}>View Purchases →</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
