export function toMoney(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function roundMoney(value) {
  const n = toMoney(value);
  if (n === 0) return 0;
  const scaled = Math.round(Number((n * 100).toPrecision(12))) / 100;
  return scaled === 0 ? 0 : scaled;
}

export function roundPercent(value) {
  const n = toMoney(value);
  if (n === 0) return 0;
  const scaled = Math.round(Number((n * 10).toPrecision(12))) / 10;
  return scaled === 0 ? 0 : scaled;
}

export function calcPriceBreakdown(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const qtyRaw = Number(src.quantity);
  const quantity = Number.isFinite(qtyRaw) && qtyRaw > 0 ? qtyRaw : 1;
  const unitPrice = roundMoney(Math.max(toMoney(src.price), 0));
  const subtotal = roundMoney(unitPrice * quantity);

  const discountType = src.discountType === "percent" ? "percent" : "amount";
  const rawDiscount = Math.max(toMoney(src.discount), 0);
  const discountAmount = discountType === "percent"
    ? roundMoney((subtotal * Math.min(rawDiscount, 100)) / 100)
    : roundMoney(Math.min(rawDiscount, subtotal));
  const discountRate = subtotal > 0 ? roundPercent((discountAmount / subtotal) * 100) : 0;

  const shippingAmount = roundMoney(Math.max(toMoney(src.shipping), 0));
  const taxRate = Math.min(Math.max(toMoney(src.taxRate), 0), 100);
  const taxable = roundMoney(Math.max(subtotal - discountAmount, 0));
  const taxAmount = roundMoney((taxable * taxRate) / 100);
  const total = roundMoney(taxable + shippingAmount + taxAmount);

  const afterDiscountUnit = roundMoney(taxable / quantity);
  const taxPerUnit = roundMoney(taxAmount / quantity);
  const effectiveUnit = roundMoney(total / quantity);

  return {
    quantity,
    unitPrice,
    subtotal,
    discountType,
    discountAmount,
    discountRate,
    taxable,
    taxRate,
    taxAmount,
    taxPerUnit,
    shippingAmount,
    total,
    afterDiscountUnit,
    effectiveUnit,
  };
}

export function calcPriceDifference(firstValue, secondValue) {
  const a = roundMoney(firstValue);
  const b = roundMoney(secondValue);
  const signedDiff = roundMoney(a - b);
  const amountDiff = roundMoney(Math.abs(signedDiff));
  const isEqual = amountDiff < 0.005;
  const cheaper = isEqual ? "tie" : a < b ? "a" : "b";
  const base = Math.min(a, b);
  const percentDiff = !isEqual && base > 0 ? roundPercent((amountDiff / base) * 100) : 0;

  return { a, b, signedDiff, amountDiff, percentDiff, isEqual, cheaper };
}

export function calcTotal(option) {
  return calcPriceBreakdown(option).total;
}

export function evaluateOptions(options = [], budget) {
  const safeOptions = Array.isArray(options) ? options : [];
  const breakdowns = safeOptions.map(calcPriceBreakdown);
  const totals = breakdowns.map((b) => b.total);
  const minTotal = totals.length ? Math.min(...totals) : 0;
  const maxTotal = totals.length ? Math.max(...totals) : 0;
  const budgetValue = roundMoney(Math.max(toMoney(budget), 0));

  return safeOptions.map((option, index) => {
    const opt = option && typeof option === "object" ? option : {};
    const bd = breakdowns[index];
    const total = bd.total;
    const diffFromMax = calcPriceDifference(maxTotal, total);
    const diffFromMin = calcPriceDifference(total, minTotal);
    const savingsVsMax = diffFromMax.amountDiff;
    const withinBudget = budgetValue > 0 ? total <= budgetValue : null;
    const warranty = Math.max(toMoney(opt.warrantyMonths), 0);
    const returns = Math.max(toMoney(opt.returnDays), 0);
    const priceScore = maxTotal > 0 && maxTotal !== minTotal ? (1 - total / maxTotal) * 60 : 60;
    const warrantyScore = (Math.min(warranty, 24) / 24) * 20;
    const returnScore = (Math.min(returns, 30) / 30) * 20;
    const valueScore = Math.round(priceScore + warrantyScore + returnScore);
    return {
      ...opt,
      total,
      unitPrice: bd.unitPrice,
      effectiveUnit: bd.effectiveUnit,
      afterDiscountUnit: bd.afterDiscountUnit,
      discountAmount: bd.discountAmount,
      taxAmount: bd.taxAmount,
      savingsVsMax,
      diffFromMin: diffFromMin.amountDiff,
      percentAboveMin: diffFromMin.percentDiff,
      withinBudget,
      valueScore,
      isBestPrice: totals.length > 0 && Math.abs(total - minTotal) < 0.005,
    };
  });
}

export function bestOption(options = []) {
  if (!Array.isArray(options) || !options.length) return null;
  const list = options.filter((o) => o && typeof o === "object" && Number.isFinite(Number(o.total)));
  if (!list.length) return null;
  return list.reduce((best, current) => {
    if (!best) return current;
    if (Math.abs(current.total - best.total) >= 0.005) {
      return current.total < best.total ? current : best;
    }
    return current.valueScore > best.valueScore ? current : best;
  }, null);
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(roundMoney(value));
}

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
