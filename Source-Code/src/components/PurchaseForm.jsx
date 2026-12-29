import { useState } from "react";
import { formatCurrency, calcPriceBreakdown } from "../utils/compare";
import { uid } from "../utils/storage";

const TODAY = new Date().toISOString().slice(0, 10);

const CATEGORIES = [
  "Electronics",
  "Home & Kitchen",
  "Fashion & Apparel",
  "Groceries",
  "Appliances",
  "Beauty & Personal Care",
  "Sports & Outdoors",
  "Books & Media",
  "Other",
];

const PAYMENT_METHODS = [
  "Credit Card",
  "Debit Card",
  "Cash",
  "UPI / Bank Transfer",
  "Digital Wallet",
  "Buy Now Pay Later",
];

const POPULAR_BRANDS = ["Sony", "Apple", "Samsung", "Bosch", "Nike", "Philips", "LG", "Dell", "Lenovo", "Anker"];
const POPULAR_SHOPS = ["Amazon.in", "Flipkart", "Croma", "Reliance Digital", "Vijay Sales", "Tata Neu", "JioMart", "Myntra", "IKEA"];

function initialForm() {
  return {
    product: "",
    brand: "",
    category: "Electronics",
    shop: "",
    quantity: "1",
    price: "",
    discountType: "percent",
    discount: "",
    shipping: "",
    taxRate: "",
    purchaseDate: TODAY,
    warrantyMonths: "12",
    returnDays: "30",
    paymentMethod: "Credit Card",
    notes: "",
  };
}

function isNonNegativeNumber(val) {
  return val === "" || (val !== null && Number.isFinite(Number(val)) && Number(val) >= 0);
}

function validateForm(values) {
  const errors = {};
  if (!values.product.trim()) {
    errors.product = "Product name is required.";
  } else if (values.product.trim().length < 2) {
    errors.product = "Product name must be at least 2 characters.";
  }

  if (!values.brand.trim()) {
    errors.brand = "Brand is required.";
  }

  if (!values.category.trim()) {
    errors.category = "Please select a category.";
  }

  if (!values.shop.trim()) {
    errors.shop = "Shop or store name is required.";
  }

  if (values.quantity === "" || values.quantity === null) {
    errors.quantity = "Quantity is required.";
  } else {
    const q = Number(values.quantity);
    if (!Number.isInteger(q) || q < 1) {
      errors.quantity = "Quantity must be a whole number of at least 1.";
    } else if (q > 100000) {
      errors.quantity = "Quantity must be 100,000 or less.";
    }
  }

  if (values.price === "" || values.price === null) {
    errors.price = "Price is required.";
  } else {
    const p = Number(values.price);
    if (!Number.isFinite(p) || p <= 0) {
      errors.price = "Enter a price greater than 0.";
    } else if (p > 10000000) {
      errors.price = "Price must be 10,000,000 or less.";
    }
  }

  if (!isNonNegativeNumber(values.discount)) {
    errors.discount = "Discount must be 0 or more.";
  } else if (values.discount !== "" && values.discountType === "percent" && Number(values.discount) > 100) {
    errors.discount = "Percentage discount cannot exceed 100%.";
  } else if (values.discount !== "" && values.discountType === "amount") {
    const sub = Number(values.price) * Number(values.quantity);
    if (Number(values.price) > 0 && Number(values.quantity) >= 1 && Number(values.discount) > sub) {
      errors.discount = `Discount cannot exceed subtotal (${formatCurrency(sub)}).`;
    }
  }

  if (!isNonNegativeNumber(values.shipping)) {
    errors.shipping = "Shipping must be 0 or more.";
  }

  if (!isNonNegativeNumber(values.taxRate) || (values.taxRate !== "" && Number(values.taxRate) > 100)) {
    errors.taxRate = "Tax rate must be between 0% and 100%.";
  }

  if (!isNonNegativeNumber(values.warrantyMonths) || !Number.isInteger(Number(values.warrantyMonths)) || Number(values.warrantyMonths) > 240) {
    errors.warrantyMonths = "Warranty must be a whole number of months (0–240).";
  }

  if (!isNonNegativeNumber(values.returnDays) || !Number.isInteger(Number(values.returnDays)) || Number(values.returnDays) > 365) {
    errors.returnDays = "Return window must be whole days (0–365).";
  }

  if (!values.purchaseDate) {
    errors.purchaseDate = "Purchase date is required.";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.purchaseDate) || Number.isNaN(new Date(values.purchaseDate + "T00:00:00").getTime())) {
    errors.purchaseDate = "Enter a valid purchase date.";
  }

  return errors;
}

function formFromRecord(record) {
  if (!record) return initialForm();
  const opt = (record.options && record.options[0]) || {};
  const val = (top, nested) => {
    const v = top !== undefined ? top : nested;
    return v !== undefined && v !== null && v !== "" ? String(v) : "";
  };
  return {
    product: record.product || "",
    brand: record.brand || opt.brand || "",
    category: record.category || "Electronics",
    shop: record.shop || opt.seller || "",
    quantity: val(record.quantity, opt.quantity || 1) || "1",
    price: val(record.price, opt.price),
    discountType: record.discountType || opt.discountType || "percent",
    discount: val(record.discount, opt.discount),
    shipping: val(record.shipping, opt.shipping),
    taxRate: val(record.taxRate, opt.taxRate),
    purchaseDate: record.purchaseDate || (record.createdAt ? String(record.createdAt).slice(0, 10) : TODAY),
    warrantyMonths: val(opt.warrantyMonths, 12) || "0",
    returnDays: val(opt.returnDays, 30) || "0",
    paymentMethod: record.paymentMethod || opt.paymentMethod || "Credit Card",
    notes: record.notes || opt.notes || "",
  };
}

export default function PurchaseForm({ onSave, onCancel, submitLabel = "Save Purchase", idPrefix = "pf", record }) {
  const isEditing = Boolean(record);
  const [form, setForm] = useState(() => formFromRecord(record));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function update(field, value) {
    const next = { ...form, [field]: value };
    setForm(next);
    if (touched[field] || submitted) {
      setErrors(validateForm(next));
    }
  }

  function blur(field) {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validateForm(form));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    setTouched({
      product: true, brand: true, category: true, shop: true, quantity: true, price: true,
      discount: true, shipping: true, taxRate: true, warrantyMonths: true, returnDays: true, purchaseDate: true,
    });
    if (Object.keys(nextErrors).length > 0) return;

    const qty = Number(form.quantity);
    const unitPrice = Number(form.price);
    const discountVal = form.discount === "" ? 0 : Number(form.discount);
    const shippingVal = form.shipping === "" ? 0 : Number(form.shipping);
    const taxVal = form.taxRate === "" ? 0 : Number(form.taxRate);
    const breakdown = calcPriceBreakdown({
      price: unitPrice,
      quantity: qty,
      discount: discountVal,
      discountType: form.discountType,
      shipping: shippingVal,
      taxRate: taxVal,
    });
    const now = new Date().toISOString();

    const prevOpt = (record && record.options && record.options[0]) || {};
    const updatedOption = {
      ...prevOpt,
      id: prevOpt.id || uid(),
      seller: form.shop.trim(),
      brand: form.brand.trim(),
      price: unitPrice,
      shipping: shippingVal,
      quantity: qty,
      discount: discountVal,
      discountType: form.discountType,
      taxRate: taxVal,
      warrantyMonths: Number(form.warrantyMonths) || 0,
      returnDays: Number(form.returnDays) || 0,
      paymentMethod: form.paymentMethod,
      notes: form.notes.trim() || `Purchased on ${form.purchaseDate}`,
    };
    const options = isEditing && record.options && record.options.length > 1
      ? [updatedOption, ...record.options.slice(1)]
      : [updatedOption];

    const savedRecord = {
      id: isEditing ? record.id : uid(),
      product: form.product.trim(),
      brand: form.brand.trim(),
      category: form.category,
      shop: form.shop.trim(),
      quantity: qty,
      purchaseDate: form.purchaseDate,
      discount: discountVal,
      discountType: form.discountType,
      shipping: shippingVal,
      taxRate: taxVal,
      paymentMethod: form.paymentMethod,
      notes: form.notes.trim(),
      totalPaid: breakdown.total,
      budget: isEditing ? record.budget || "" : "",
      createdAt: isEditing && record.createdAt ? record.createdAt : now,
      updatedAt: now,
      options,
    };

    onSave(savedRecord, isEditing);
    if (!isEditing) {
      setForm(initialForm());
      setErrors({});
      setTouched({});
      setSubmitted(false);
    }
  }

  const breakdown = calcPriceBreakdown({
    price: form.price,
    quantity: form.quantity,
    discount: form.discount,
    discountType: form.discountType,
    shipping: form.shipping,
    taxRate: form.taxRate,
  });

  const showErr = (field) => (touched[field] || submitted) && errors[field];
  const taxPctLabel = form.taxRate !== "" && Number(form.taxRate) >= 0 ? `${Number(form.taxRate)}%` : "0%";
  const discLabel = form.discountType === "percent" ? `Discount (${form.discount || 0}%)` : "Discount";

  return (
    <form className="purchase-entry-form" onSubmit={handleSubmit} noValidate>
      <div className="purchase-calc-layout">
        <div className="purchase-form-grid">
          <div className={`pf-field pf-col-2 ${showErr("product") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-product`}>Product Name <span className="req">*</span></label>
            <input
              id={`${idPrefix}-product`}
              type="text"
              placeholder="e.g., Noise-Cancelling Headphones XM5"
              value={form.product}
              onChange={(e) => update("product", e.target.value)}
              onBlur={() => blur("product")}
              aria-invalid={Boolean(showErr("product"))}
              aria-describedby={showErr("product") ? `${idPrefix}-product-err` : undefined}
            />
            {showErr("product") && <p className="field-error" id={`${idPrefix}-product-err`} role="alert">{errors.product}</p>}
          </div>

          <div className={`pf-field ${showErr("brand") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-brand`}>Brand <span className="req">*</span></label>
            <input
              id={`${idPrefix}-brand`}
              type="text"
              list={`${idPrefix}-brand-list`}
              placeholder="e.g., Sony"
              value={form.brand}
              onChange={(e) => update("brand", e.target.value)}
              onBlur={() => blur("brand")}
              aria-invalid={Boolean(showErr("brand"))}
              aria-describedby={showErr("brand") ? `${idPrefix}-brand-err` : undefined}
            />
            <datalist id={`${idPrefix}-brand-list`}>
              {POPULAR_BRANDS.map((b) => <option key={b} value={b} />)}
            </datalist>
            {showErr("brand") && <p className="field-error" id={`${idPrefix}-brand-err`} role="alert">{errors.brand}</p>}
          </div>

          <div className={`pf-field ${showErr("category") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-category`}>Category <span className="req">*</span></label>
            <select
              id={`${idPrefix}-category`}
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              onBlur={() => blur("category")}
              aria-invalid={Boolean(showErr("category"))}
            >
              {(CATEGORIES.includes(form.category) ? CATEGORIES : [form.category, ...CATEGORIES]).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {showErr("category") && <p className="field-error" role="alert">{errors.category}</p>}
          </div>

          <div className={`pf-field pf-col-2 ${showErr("shop") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-shop`}>Shop <span className="req">*</span></label>
            <input
              id={`${idPrefix}-shop`}
              type="text"
              list={`${idPrefix}-shop-list`}
              placeholder="e.g., Amazon.in, Flipkart, or a local store"
              value={form.shop}
              onChange={(e) => update("shop", e.target.value)}
              onBlur={() => blur("shop")}
              aria-invalid={Boolean(showErr("shop"))}
              aria-describedby={showErr("shop") ? `${idPrefix}-shop-err` : undefined}
            />
            <datalist id={`${idPrefix}-shop-list`}>
              {POPULAR_SHOPS.map((s) => <option key={s} value={s} />)}
            </datalist>
            {showErr("shop") && <p className="field-error" id={`${idPrefix}-shop-err`} role="alert">{errors.shop}</p>}
          </div>

          <div className={`pf-field ${showErr("quantity") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-quantity`}>Quantity <span className="req">*</span></label>
            <input
              id={`${idPrefix}-quantity`}
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              placeholder="1"
              value={form.quantity}
              onChange={(e) => update("quantity", e.target.value)}
              onBlur={() => blur("quantity")}
              aria-invalid={Boolean(showErr("quantity"))}
              aria-describedby={showErr("quantity") ? `${idPrefix}-qty-err` : undefined}
            />
            {showErr("quantity") && <p className="field-error" id={`${idPrefix}-qty-err`} role="alert">{errors.quantity}</p>}
          </div>

          <div className={`pf-field ${showErr("price") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-price`}>Price (per unit) <span className="req">*</span></label>
            <div className="price-input-affix">
              <span aria-hidden="true">₹</span>
              <input
                id={`${idPrefix}-price`}
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                placeholder="0.00"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                onBlur={() => blur("price")}
                aria-invalid={Boolean(showErr("price"))}
                aria-describedby={showErr("price") ? `${idPrefix}-price-err` : undefined}
              />
            </div>
            {showErr("price") && <p className="field-error" id={`${idPrefix}-price-err`} role="alert">{errors.price}</p>}
          </div>

          <div className={`pf-field pf-col-2 ${showErr("discount") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-discount`}>Discount (optional)</label>
            <div className="discount-input-group">
              <select
                id={`${idPrefix}-discount-type`}
                className="discount-type-select"
                aria-label="Discount type"
                value={form.discountType}
                onChange={(e) => update("discountType", e.target.value)}
              >
                <option value="percent">% Percent</option>
                <option value="amount">₹ Amount</option>
              </select>
              <input
                id={`${idPrefix}-discount`}
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder={form.discountType === "percent" ? "e.g., 10" : "e.g., 25.00"}
                value={form.discount}
                onChange={(e) => update("discount", e.target.value)}
                onBlur={() => blur("discount")}
                aria-invalid={Boolean(showErr("discount"))}
                aria-describedby={showErr("discount") ? `${idPrefix}-discount-err` : undefined}
              />
            </div>
            {showErr("discount") && <p className="field-error" id={`${idPrefix}-discount-err`} role="alert">{errors.discount}</p>}
          </div>

          <div className={`pf-field ${showErr("taxRate") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-tax`}>GST / Tax (%)</label>
            <div className="price-input-affix affix-right">
              <input
                id={`${idPrefix}-tax`}
                type="number"
                min="0"
                max="100"
                step="0.01"
                inputMode="decimal"
                placeholder="0"
                value={form.taxRate}
                onChange={(e) => update("taxRate", e.target.value)}
                onBlur={() => blur("taxRate")}
                aria-invalid={Boolean(showErr("taxRate"))}
                aria-describedby={showErr("taxRate") ? `${idPrefix}-tax-err` : undefined}
              />
              <span aria-hidden="true">%</span>
            </div>
            {showErr("taxRate") && <p className="field-error" id={`${idPrefix}-tax-err`} role="alert">{errors.taxRate}</p>}
          </div>

          <div className={`pf-field ${showErr("shipping") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-shipping`}>Shipping / Delivery</label>
            <div className="price-input-affix">
              <span aria-hidden="true">₹</span>
              <input
                id={`${idPrefix}-shipping`}
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="0.00"
                value={form.shipping}
                onChange={(e) => update("shipping", e.target.value)}
                onBlur={() => blur("shipping")}
                aria-invalid={Boolean(showErr("shipping"))}
                aria-describedby={showErr("shipping") ? `${idPrefix}-ship-err` : undefined}
              />
            </div>
            {showErr("shipping") && <p className="field-error" id={`${idPrefix}-ship-err`} role="alert">{errors.shipping}</p>}
          </div>

          <div className={`pf-field ${showErr("warrantyMonths") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-warranty`}>Warranty (months)</label>
            <input
              id={`${idPrefix}-warranty`}
              type="number"
              min="0"
              max="240"
              step="1"
              inputMode="numeric"
              placeholder="12"
              value={form.warrantyMonths}
              onChange={(e) => update("warrantyMonths", e.target.value)}
              onBlur={() => blur("warrantyMonths")}
              aria-invalid={Boolean(showErr("warrantyMonths"))}
              aria-describedby={showErr("warrantyMonths") ? `${idPrefix}-war-err` : undefined}
            />
            {showErr("warrantyMonths") && <p className="field-error" id={`${idPrefix}-war-err`} role="alert">{errors.warrantyMonths}</p>}
          </div>

          <div className={`pf-field ${showErr("returnDays") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-returns`}>Return Window (days)</label>
            <input
              id={`${idPrefix}-returns`}
              type="number"
              min="0"
              max="365"
              step="1"
              inputMode="numeric"
              placeholder="30"
              value={form.returnDays}
              onChange={(e) => update("returnDays", e.target.value)}
              onBlur={() => blur("returnDays")}
              aria-invalid={Boolean(showErr("returnDays"))}
              aria-describedby={showErr("returnDays") ? `${idPrefix}-ret-err` : undefined}
            />
            {showErr("returnDays") && <p className="field-error" id={`${idPrefix}-ret-err`} role="alert">{errors.returnDays}</p>}
          </div>

          <div className={`pf-field ${showErr("purchaseDate") ? "has-error" : ""}`}>
            <label htmlFor={`${idPrefix}-date`}>Purchase Date <span className="req">*</span></label>
            <input
              id={`${idPrefix}-date`}
              type="date"
              value={form.purchaseDate}
              onChange={(e) => update("purchaseDate", e.target.value)}
              onBlur={() => blur("purchaseDate")}
              aria-invalid={Boolean(showErr("purchaseDate"))}
              aria-describedby={showErr("purchaseDate") ? `${idPrefix}-date-err` : undefined}
            />
            {showErr("purchaseDate") && <p className="field-error" id={`${idPrefix}-date-err`} role="alert">{errors.purchaseDate}</p>}
          </div>

          <div className="pf-field">
            <label htmlFor={`${idPrefix}-payment`}>Payment Method</label>
            <select
              id={`${idPrefix}-payment`}
              value={form.paymentMethod}
              onChange={(e) => update("paymentMethod", e.target.value)}
            >
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div className="pf-field pf-col-full">
            <label htmlFor={`${idPrefix}-notes`}>Other Details / Notes (optional)</label>
            <textarea
              id={`${idPrefix}-notes`}
              rows={2}
              placeholder="Invoice number, color/size, extended warranty info, seller notes..."
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
            />
          </div>
        </div>

        <aside className="cost-breakdown-card" aria-label="Automatic total price calculation">
          <div className="cbc-head">
            <span className="cbc-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                <rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" strokeWidth="1.7"/>
                <path d="M8 7h8M8 11h3M13 11h3M8 15h3M13 15h3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
              </svg>
            </span>
            <div>
              <h4>Automatic Total</h4>
              <span>Updates as you type</span>
            </div>
          </div>

          <dl className="cbc-lines">
            <div className="cbc-line">
              <dt>Subtotal <small>({Number(form.quantity) > 0 ? form.quantity : 0} × price)</small></dt>
              <dd>{formatCurrency(breakdown.subtotal)}</dd>
            </div>
            <div className="cbc-line cbc-discount">
              <dt>{discLabel}</dt>
              <dd>{breakdown.discountAmount > 0 ? `-${formatCurrency(breakdown.discountAmount)}` : formatCurrency(0)}</dd>
            </div>
            <div className="cbc-line">
              <dt>Shipping</dt>
              <dd>+{formatCurrency(breakdown.shippingAmount)}</dd>
            </div>
            <div className="cbc-line">
              <dt>Tax ({taxPctLabel})</dt>
              <dd>+{formatCurrency(breakdown.taxAmount)}</dd>
            </div>
          </dl>

          <div className="cbc-grand">
            <span>Total Price</span>
            <strong>{formatCurrency(breakdown.total)}</strong>
          </div>

          {breakdown.discountAmount > 0 && (
            <div className="cbc-savings-pill">You save {formatCurrency(breakdown.discountAmount)} with this discount</div>
          )}

          <div className="cbc-actions">
            {onCancel && (
              <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
            )}
            <button type="submit" className="btn btn-primary">{submitLabel}</button>
          </div>
        </aside>
      </div>
    </form>
  );
}
