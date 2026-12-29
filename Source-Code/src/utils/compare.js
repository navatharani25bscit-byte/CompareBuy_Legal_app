export function toMoney(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function roundMoney(value) {
  return Math.round((toMoney(value) + Number.EPSILON) * 100) / 100;
}

export function calcPriceBreakdown(input = {}) {
  const qtyRaw = Number(input.quantity);
  const qty = Number.isFinite(qtyRaw) && qtyRaw > 0 ? qtyRaw : 1;
  const subtotal = roundMoney(toMoney(input.price) * qty);

  const discountType = input.discountType === "percent" ? "percent" : "amount";
  const rawDiscount = toMoney(input.discount);
  const discountAmount = discountType === "percent"
    ? roundMoney(subtotal * Math.min(Math.max(rawDiscount, 0), 100) / 100)
    : roundMoney(Math.min(Math.max(rawDiscount, 0), subtotal));

  const shippingAmount = roundMoney(Math.max(toMoney(input.shipping), 0));
  const taxRate = Math.min(Math.max(toMoney(input.taxRate), 0), 100);
  const taxable = roundMoney(Math.max(subtotal - discountAmount, 0));
  const taxAmount = roundMoney(taxable * taxRate / 100);
  const total = roundMoney(taxable + shippingAmount + taxAmount);

  return { subtotal, discountAmount, taxable, taxAmount, shippingAmount, total };
}

export function calcTotal(option) {
  return calcPriceBreakdown(option).total;
}

export function evaluateOptions(options, budget) {
  const totals = options.map(calcTotal);
  const minTotal = totals.length ? Math.min(...totals) : 0;
  const maxTotal = totals.length ? Math.max(...totals) : 0;
  const budgetValue = toMoney(budget);

  return options.map((option, index) => {
    const total = totals[index];
    const savingsVsMax = maxTotal - total;
    const withinBudget = budgetValue > 0 ? total <= budgetValue : null;
    const warranty = toMoney(option.warrantyMonths);
    const returns = toMoney(option.returnDays);
    const priceScore = maxTotal > 0 ? (1 - total / maxTotal) * 60 : 60;
    const warrantyScore = Math.min(warranty, 24) / 24 * 20;
    const returnScore = Math.min(returns, 30) / 30 * 20;
    const valueScore = Math.round(priceScore + warrantyScore + returnScore);
    return {
      ...option,
      total,
      savingsVsMax,
      withinBudget,
      valueScore,
      isBestPrice: totals.length > 0 && total === minTotal,
    };
  });
}

export function bestOption(options) {
  if (!options.length) return null;
  return options.reduce((best, current) => {
    if (!best) return current;
    if (current.total !== best.total) return current.total < best.total ? current : best;
    return current.valueScore > best.valueScore ? current : best;
  }, null);
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(toMoney(value));
}

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
