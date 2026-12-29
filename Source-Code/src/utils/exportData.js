import {
  bestOption,
  calcPriceBreakdown,
  calcPriceDifference,
  evaluateOptions,
  formatCurrency,
  roundMoney,
} from "./compare";

export const ACTIVE_COMPARISON_KEY = "comparebuy_active_comparison_v1";

export function loadActiveComparison() {
  if (typeof window === "undefined" || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_COMPARISON_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return {
      items: parsed.items.filter((it) => it && typeof it === "object"),
      budget: typeof parsed.budget === "string" ? parsed.budget : "",
      updatedAt: parsed.updatedAt || "",
    };
  } catch {
    return null;
  }
}

export function saveActiveComparison(items, budget = "") {
  if (typeof window === "undefined" || !window.localStorage) return false;
  try {
    window.localStorage.setItem(
      ACTIVE_COMPARISON_KEY,
      JSON.stringify({
        items: Array.isArray(items) ? items : [],
        budget: String(budget ?? ""),
        updatedAt: new Date().toISOString(),
      })
    );
    return true;
  } catch {
    return false;
  }
}

export function clearActiveComparison() {
  if (typeof window === "undefined" || !window.localStorage) return false;
  try {
    window.localStorage.removeItem(ACTIVE_COMPARISON_KEY);
    return true;
  } catch {
    return false;
  }
}

function csvCell(val) {
  const s = String(val ?? "");
  return `"${s.replaceAll('"', '""')}"`;
}

function escHtml(val) {
  return String(val ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function triggerDownload(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeDateStr(record) {
  const raw = record?.purchaseDate || record?.updatedAt || record?.createdAt;
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw).slice(0, 10);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function summarizeRecord(record) {
  const opts = Array.isArray(record?.options) ? record.options : [];
  const ev = opts.length ? evaluateOptions(opts, record.budget) : [];
  const win = ev.length ? bestOption(ev) : null;
  const bd = win ? calcPriceBreakdown(win) : calcPriceBreakdown(record || {});
  const bestTotal = win ? roundMoney(win.total) : roundMoney(bd.total);
  const maxTotal = ev.length ? roundMoney(Math.max(...ev.map((o) => o.total))) : bestTotal;
  const savings = ev.length >= 2 ? calcPriceDifference(maxTotal, bestTotal).amountDiff : 0;
  return {
    raw: record,
    product: record?.product || "Untitled record",
    brand: record?.brand || win?.brand || "—",
    category: record?.category || "Other",
    shop: win?.seller || record?.shop || "—",
    offersCount: ev.length || 1,
    bd,
    bestTotal,
    maxTotal,
    savings,
    date: safeDateStr(record),
    isCompared: ev.length >= 2,
    evaluated: ev,
  };
}

export function exportRecordsCsv(records = [], filename) {
  if (!records.length) return false;
  const headers = [
    "Product",
    "Brand",
    "Category",
    "Shop / Seller",
    "Type",
    "Offers",
    "Subtotal (INR)",
    "Discount (INR)",
    "GST / Tax (INR)",
    "Shipping (INR)",
    "Best Total (INR)",
    "Highest Offer (INR)",
    "Savings (INR)",
    "Date",
  ];
  const lines = records.map((r) => {
    const s = summarizeRecord(r);
    return [
      s.product,
      s.brand === "—" ? "" : s.brand,
      s.category,
      s.shop === "—" ? "" : s.shop,
      s.isCompared ? "Comparison" : "Single Purchase",
      s.offersCount,
      roundMoney(s.bd.subtotal),
      roundMoney(s.bd.discountAmount),
      roundMoney(s.bd.taxAmount),
      roundMoney(s.bd.shippingAmount),
      s.bestTotal,
      s.maxTotal,
      s.savings,
      s.date,
    ].map(csvCell).join(",");
  });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload([headers.map(csvCell).join(","), ...lines].join("\r\n"), filename || `comparebuy-records-${stamp}.csv`, "text/csv;charset=utf-8;");
  return true;
}

export function exportComparisonsCsv(records = [], filename) {
  const rows = [];
  records.forEach((r) => {
    const s = summarizeRecord(r);
    const list = s.evaluated.length ? s.evaluated : [{ ...r, seller: r.shop || "Store" }];
    const win = s.evaluated.length ? bestOption(s.evaluated) : null;
    list.forEach((opt) => {
      const bd = calcPriceBreakdown(opt);
      rows.push([
        s.product,
        opt.brand || s.brand || "",
        s.category,
        opt.seller || s.shop || "",
        bd.quantity,
        roundMoney(bd.unitPrice),
        roundMoney(bd.subtotal),
        roundMoney(bd.discountAmount),
        bd.taxRate,
        roundMoney(bd.taxAmount),
        roundMoney(bd.shippingAmount),
        roundMoney(bd.total),
        roundMoney(bd.effectiveUnit),
        opt.warrantyMonths ?? "",
        opt.returnDays ?? "",
        opt.valueScore ?? "",
        win && opt.total === win.total ? "Yes" : "No",
        s.date,
      ].map(csvCell).join(","));
    });
  });
  if (!rows.length) return false;
  const headers = [
    "Record / Product",
    "Brand",
    "Category",
    "Shop / Seller",
    "Quantity",
    "Unit Price (INR)",
    "Subtotal (INR)",
    "Discount (INR)",
    "GST Rate (%)",
    "GST Amount (INR)",
    "Shipping (INR)",
    "Final Total (INR)",
    "Effective Unit Price (INR)",
    "Warranty (months)",
    "Return Window (days)",
    "Value Score",
    "Best Deal",
    "Date",
  ];
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload([headers.map(csvCell).join(","), ...rows].join("\r\n"), filename || `comparebuy-comparisons-${stamp}.csv`, "text/csv;charset=utf-8;");
  return true;
}

export function exportLiveComparisonCsv(items = [], breakdowns = [], evaluated = [], unitPrices = [], filename) {
  if (!items.length) return false;
  const headers = [
    "Product",
    "Brand",
    "Shop / Seller",
    "Category",
    "Quantity",
    "Unit Price (INR)",
    "Subtotal (INR)",
    "Discount (INR)",
    "GST Rate (%)",
    "GST Amount (INR)",
    "Shipping (INR)",
    "Final Total (INR)",
    "Effective Unit Price (INR)",
    "Warranty (months)",
    "Return Window (days)",
    "Value Score",
  ];
  const rows = items.map((it, idx) => {
    const bd = breakdowns[idx] || calcPriceBreakdown(it);
    const up = unitPrices[idx] || { effectiveUnit: bd.effectiveUnit };
    const ev = evaluated[idx] || {};
    return [
      it.name || `Product ${idx + 1}`,
      it.brand || "",
      it.seller || "",
      it.category || "",
      bd.quantity,
      roundMoney(bd.unitPrice),
      roundMoney(bd.subtotal),
      roundMoney(bd.discountAmount),
      it.taxRate || 0,
      roundMoney(bd.taxAmount),
      roundMoney(bd.shippingAmount),
      roundMoney(bd.total),
      roundMoney(up.effectiveUnit),
      it.warrantyMonths || 0,
      it.returnDays || 0,
      ev.valueScore ?? "",
    ].map(csvCell).join(",");
  });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload([headers.map(csvCell).join(","), ...rows].join("\r\n"), filename || `comparebuy-live-comparison-${stamp}.csv`, "text/csv;charset=utf-8;");
  return true;
}

function openPrintReport(title, bodyHtml) {
  if (typeof window === "undefined") {
    return { ok: false, message: "PDF export is only available in a browser." };
  }
  const win = window.open("", "_blank", "width=980,height=720");
  if (!win) {
    return { ok: false, message: "Popup blocked. Please allow popups for this site to save as PDF." };
  }
  const generatedAt = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escHtml(title)} — CompareBuy</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      color: #102334;
      margin: 0;
      padding: 28px 34px;
      background: #ffffff;
    }
    .report-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 3px solid #176d61;
      padding-bottom: 14px;
      margin-bottom: 20px;
    }
    .brand { font-size: 12px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #176d61; }
    h1 { font-size: 22px; margin: 4px 0 4px; color: #0f2234; }
    .meta { font-size: 11.5px; color: #526778; }
    .kpi-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 18px;
    }
    .kpi {
      border: 1px solid #d5e2ea;
      border-radius: 10px;
      padding: 10px 12px;
      background: #f6fafb;
    }
    .kpi span { display: block; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #5a6f80; }
    .kpi strong { display: block; font-size: 15px; color: #0f2234; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-top: 8px; }
    th {
      text-align: left;
      background: #0f2234;
      color: #ffffff;
      padding: 8px 9px;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    td { padding: 8px 9px; border-bottom: 1px solid #e2ebf0; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fbfc; }
    .best-badge {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 999px;
      background: #e1f6f0;
      color: #135b51;
      font-size: 9.5px;
      font-weight: 700;
    }
    .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .footer-note {
      margin-top: 22px;
      padding-top: 10px;
      border-top: 1px dashed #c7d6e0;
      font-size: 10.5px;
      color: #5b7081;
      display: flex;
      justify-content: space-between;
    }
    .print-tip {
      margin-bottom: 16px;
      padding: 8px 12px;
      background: #fff6e6;
      border: 1px solid #f0d095;
      border-radius: 8px;
      font-size: 11.5px;
      color: #7c4b11;
    }
    @media print {
      body { padding: 14px; }
      .print-tip { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-tip">Tip: In the print dialog, choose <strong>Save as PDF</strong> as the destination.</div>
  <div class="report-head">
    <div>
      <div class="brand">CompareBuy · Legal Awareness</div>
      <h1>${escHtml(title)}</h1>
      <div class="meta">Generated on ${escHtml(generatedAt)} · Amounts in Indian Rupees (INR ₹)</div>
    </div>
    <div class="meta" style="text-align:right">Saved locally in browser<br/>National Consumer Helpline: <strong>1915</strong></div>
  </div>
  ${bodyHtml}
  <div class="footer-note">
    <span>CompareBuy Purchase &amp; Comparison Report</span>
    <span>Keep invoices &amp; payment proofs for consumer protection under CPA 2019.</span>
  </div>
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.print(); }, 220);
    });
  </script>
</body>
</html>`;
  win.document.open();
  win.document.write(html);
  win.document.close();
  return { ok: true, message: "Opened print-ready PDF report." };
}

export function exportRecordsPdf(records = [], title = "Purchase & Comparison Records Report") {
  if (!records.length) return { ok: false, message: "No records available to export as PDF." };
  const summaries = records.map(summarizeRecord);
  const totalSpend = roundMoney(summaries.reduce((sum, s) => sum + s.bestTotal, 0));
  const totalSavings = roundMoney(summaries.reduce((sum, s) => sum + s.savings, 0));
  const totalGst = roundMoney(summaries.reduce((sum, s) => sum + s.bd.taxAmount, 0));
  const compCount = summaries.filter((s) => s.isCompared).length;

  const rowsHtml = summaries.map((s) => `
    <tr>
      <td><strong>${escHtml(s.product)}</strong><br/><span style="color:#5c7080">${escHtml(s.brand)}</span></td>
      <td>${escHtml(s.category)}</td>
      <td>${escHtml(s.shop)}</td>
      <td>${s.isCompared ? `${s.offersCount} offers` : "Single"}</td>
      <td class="num">${escHtml(formatCurrency(s.bd.discountAmount))}</td>
      <td class="num">${escHtml(formatCurrency(s.bd.taxAmount))}</td>
      <td class="num"><strong>${escHtml(formatCurrency(s.bestTotal))}</strong></td>
      <td class="num">${s.savings > 0 ? `<span class="best-badge">${escHtml(formatCurrency(s.savings))}</span>` : "—"}</td>
      <td>${escHtml(s.date)}</td>
    </tr>
  `).join("");

  const body = `
    <div class="kpi-row">
      <div class="kpi"><span>Total Records</span><strong>${summaries.length} (${compCount} compared)</strong></div>
      <div class="kpi"><span>Total Winning Spend</span><strong>${escHtml(formatCurrency(totalSpend))}</strong></div>
      <div class="kpi"><span>Savings Found</span><strong>${escHtml(formatCurrency(totalSavings))}</strong></div>
      <div class="kpi"><span>Total GST / Tax</span><strong>${escHtml(formatCurrency(totalGst))}</strong></div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Product / Brand</th>
          <th>Category</th>
          <th>Best Shop</th>
          <th>Type</th>
          <th class="num">Discount</th>
          <th class="num">GST</th>
          <th class="num">Final Total</th>
          <th class="num">Saved</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
  return openPrintReport(title, body);
}

export function exportComparisonPdf(title, items = [], budget = "") {
  if (!items.length) return { ok: false, message: "Add products before exporting a comparison PDF." };
  const normalized = items.map((it) => {
    const qtyNum = Number(it.quantity);
    const qty = Number.isInteger(qtyNum) && qtyNum >= 1 ? qtyNum : 1;
    return {
      ...it,
      seller: it.seller || "Store",
      price: Number(it.price) || 0,
      shipping: Number(it.shipping) || 0,
      quantity: qty,
      discount: Number(it.discount) || 0,
      discountType: it.discountType || "percent",
      taxRate: Number(it.taxRate) || 0,
      warrantyMonths: Number(it.warrantyMonths) || 0,
      returnDays: Number(it.returnDays) || 0,
    };
  });
  const ev = evaluateOptions(normalized, budget);
  const breakdowns = normalized.map((n) => calcPriceBreakdown(n));
  const minTotal = Math.min(...breakdowns.map((b) => b.total));
  const maxTotal = Math.max(...breakdowns.map((b) => b.total));
  const minUnit = Math.min(...breakdowns.map((b) => b.effectiveUnit));
  const maxScore = Math.max(...ev.map((e) => e.valueScore));

  const rowsHtml = normalized.map((it, idx) => {
    const bd = breakdowns[idx];
    const score = ev[idx]?.valueScore ?? 0;
    const isUnitBest = Math.abs(bd.effectiveUnit - minUnit) < 0.005;
    const isValBest = score === maxScore;
    return `
      <tr>
        <td><strong>${escHtml(it.name || it.productName || `Offer ${idx + 1}`)}</strong><br/><span style="color:#5c7080">${escHtml(it.brand || "—")}</span></td>
        <td>${escHtml(it.seller)}</td>
        <td class="num">${bd.quantity}</td>
        <td class="num">${escHtml(formatCurrency(bd.unitPrice))}</td>
        <td class="num">−${escHtml(formatCurrency(bd.discountAmount))}</td>
        <td class="num">+${escHtml(formatCurrency(bd.taxAmount))} (${bd.taxRate}%)</td>
        <td class="num">${escHtml(formatCurrency(bd.shippingAmount))}</td>
        <td class="num"><strong>${escHtml(formatCurrency(bd.total))}</strong></td>
        <td class="num">
          ${escHtml(formatCurrency(bd.effectiveUnit))}
          ${isUnitBest ? '<br/><span class="best-badge">Lowest Unit</span>' : ""}
        </td>
        <td class="num">
          ${score}/100
          ${isValBest ? '<br/><span class="best-badge">Better Value</span>' : ""}
        </td>
      </tr>
    `;
  }).join("");

  const body = `
    <div class="kpi-row">
      <div class="kpi"><span>Offers Compared</span><strong>${normalized.length}</strong></div>
      <div class="kpi"><span>Lowest Total</span><strong>${escHtml(formatCurrency(minTotal))}</strong></div>
      <div class="kpi"><span>Potential Savings</span><strong>${escHtml(formatCurrency(maxTotal - minTotal))}</strong></div>
      <div class="kpi"><span>Budget</span><strong>${Number(budget) > 0 ? escHtml(formatCurrency(Number(budget))) : "Not set"}</strong></div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Product / Brand</th>
          <th>Shop</th>
          <th class="num">Qty</th>
          <th class="num">Unit Price</th>
          <th class="num">Discount</th>
          <th class="num">GST</th>
          <th class="num">Shipping</th>
          <th class="num">Final Total</th>
          <th class="num">Per Unit</th>
          <th class="num">Value</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
  return openPrintReport(title || "Side-by-Side Product Comparison", body);
}
