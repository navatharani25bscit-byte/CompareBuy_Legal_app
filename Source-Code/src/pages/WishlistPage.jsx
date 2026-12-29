import { useMemo, useState } from "react";
import { PRODUCT_CATALOG } from "../utils/productCatalog";
import { calcPriceBreakdown, formatCurrency } from "../utils/compare";

function breakdownFor(item) {
  return calcPriceBreakdown({
    price: item.price,
    quantity: item.quantity || 1,
    shipping: item.shipping || 0,
    discount: item.discount || 0,
    discountType: item.discountType || "percent",
    taxRate: item.taxRate ?? 18,
  });
}

export default function WishlistPage({ items = [], onAdd, onRemove, onCompareItem, onBack }) {
  const [selection, setSelection] = useState("0");
  const [customName, setCustomName] = useState("");
  const [seller, setSeller] = useState(PRODUCT_CATALOG[0].seller);
  const [price, setPrice] = useState(PRODUCT_CATALOG[0].price);
  const [formError, setFormError] = useState("");

  const isCustom = selection === "custom";
  const selectedProduct = isCustom ? null : PRODUCT_CATALOG[Number(selection)] || PRODUCT_CATALOG[0];

  const totals = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        const b = breakdownFor(item);
        return {
          finalTotal: acc.finalTotal + b.total,
          discountSaved: acc.discountSaved + b.discountAmount,
        };
      },
      { finalTotal: 0, discountSaved: 0 }
    );
  }, [items]);

  function handleSelectChange(e) {
    const val = e.target.value;
    setSelection(val);
    setFormError("");
    if (val !== "custom") {
      const p = PRODUCT_CATALOG[Number(val)];
      if (p) {
        setSeller(p.seller);
        setPrice(p.price);
      }
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const name = isCustom ? customName.trim() : selectedProduct.name;
    const cleanSeller = seller.trim();
    if (!name) {
      setFormError("Please enter a product name.");
      return;
    }
    if (!cleanSeller || Number(price) <= 0) {
      setFormError("Please enter a valid seller and a price greater than zero (₹).");
      return;
    }
    const base = selectedProduct || { brand: "Custom", category: "General", taxRate: "18", warrantyMonths: "12", returnDays: "7", discount: "0", discountType: "percent", shipping: "0" };
    const added = onAdd({
      ...base,
      name,
      seller: cleanSeller,
      price: String(Number(price)),
    });
    if (added) {
      setFormError("");
      if (isCustom) {
        setCustomName("");
        setSeller("");
        setPrice("");
      }
    } else {
      setFormError(`"${name}" from ${cleanSeller} is already in your wishlist.`);
    }
  }

  return (
    <section className="subpage wishlist-page">
      <div className="container">
        <div className="subpage-top">
          <div>
            <button type="button" className="subpage-back" onClick={onBack}>
              <span aria-hidden="true">←</span> Back to Home
            </button>
            <p className="eyebrow">Wishlist</p>
            <h1>Your Wishlist</h1>
            <p className="section-lead">
              Shortlist products and store offers you are considering, track their ₹ price with GST, and compare them side by side when you are ready to buy.
            </p>
          </div>
          <div className="subpage-stat-pill">
            <span className="wishlist-heart-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                <path d="M12 20.5s-7.5-4.6-9.3-9.1C1.4 8 3.5 4.8 7 4.8c2 0 3.6 1.2 5 2.9 1.4-1.7 3-2.9 5-2.9 3.5 0 5.6 3.2 4.3 6.6-1.8 4.5-9.3 9.1-9.3 9.1Z" fill="#DE7A3A"/>
              </svg>
            </span>
            <div>
              <strong>{items.length}</strong>
              <small>saved item{items.length === 1 ? "" : "s"}</small>
            </div>
          </div>
        </div>

        <div className="wl-summary-grid">
          <div className="wl-summary-card">
            <span className="wl-kicker">Wishlist items</span>
            <strong>{items.length}</strong>
            <small>Offers saved for later</small>
          </div>
          <div className="wl-summary-card">
            <span className="wl-kicker">Estimated total value</span>
            <strong>{formatCurrency(totals.finalTotal)}</strong>
            <small>Including GST &amp; shipping</small>
          </div>
          <div className="wl-summary-card">
            <span className="wl-kicker">Listed discounts</span>
            <strong>{formatCurrency(totals.discountSaved)}</strong>
            <small>Before GST calculation</small>
          </div>
        </div>

        <div className="wl-layout">
          <form className="card wl-add-card" onSubmit={handleSubmit}>
            <h2>Add to Wishlist</h2>
            <p className="wl-card-sub">Pick a catalog item or add a custom product offer.</p>

            <label className="wl-field">
              <span>Product</span>
              <select value={selection} onChange={handleSelectChange}>
                {PRODUCT_CATALOG.map((p, idx) => (
                  <option key={p.name} value={String(idx)}>
                    {p.name} — ₹{Number(p.price).toLocaleString("en-IN")}
                  </option>
                ))}
                <option value="custom">Custom product (enter manually)</option>
              </select>
            </label>

            {isCustom && (
              <label className="wl-field">
                <span>Product name</span>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => { setCustomName(e.target.value); setFormError(""); }}
                  placeholder="e.g. Noise ColorFit Smartwatch"
                  maxLength={80}
                />
              </label>
            )}

            <label className="wl-field">
              <span>Seller / Store</span>
              <input
                type="text"
                value={seller}
                onChange={(e) => setSeller(e.target.value)}
                placeholder="e.g. Amazon.in or Flipkart"
                maxLength={50}
              />
            </label>

            <label className="wl-field">
              <span>Listed price (₹)</span>
              <input
                type="number"
                min="1"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 4990"
              />
            </label>

            {formError && <p className="wl-error" role="alert">{formError}</p>}

            <button type="submit" className="btn btn-primary btn-block">
              + Add to Wishlist
            </button>
            <p className="wl-note">Saved privately in your browser. Add the same product from another seller to compare prices.</p>
          </form>

          <div className="wl-list-area">
            {items.length === 0 ? (
              <div className="card wl-empty">
                <div className="wl-empty-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="34" height="34" fill="none">
                    <path d="M12 20.5s-7.5-4.6-9.3-9.1C1.4 8 3.5 4.8 7 4.8c2 0 3.6 1.2 5 2.9 1.4-1.7 3-2.9 5-2.9 3.5 0 5.6 3.2 4.3 6.6-1.8 4.5-9.3 9.1-9.3 9.1Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3>Your wishlist is empty</h3>
                <p>Add a product from the form to keep track of prices, warranty, and return windows before making a decision.</p>
              </div>
            ) : (
              <div className="wl-grid">
                {items.map((item) => {
                  const b = breakdownFor(item);
                  return (
                    <article key={item.id} className="card wl-item-card">
                      <div className="wl-item-head">
                        <span className="wl-category-tag">{item.category || "General"}</span>
                        <button
                          type="button"
                          className="wl-remove-btn"
                          aria-label={`Remove ${item.name} from wishlist`}
                          title="Remove from wishlist"
                          onClick={() => onRemove(item.id)}
                        >
                          ✕
                        </button>
                      </div>
                      <h3>{item.name}</h3>
                      <p className="wl-seller-line">
                        Sold by <strong>{item.seller}</strong>
                      </p>
                      <div className="wl-price-row">
                        <span className="wl-final-price">{formatCurrency(b.total)}</span>
                        <span className="wl-unit-price">Listed {formatCurrency(Number(item.price))}</span>
                      </div>
                      <ul className="wl-meta-list">
                        <li>Discount: {Number(item.discount || 0)}{item.discountType === "amount" ? " ₹" : "%"}</li>
                        <li>GST: {item.taxRate ?? 18}% • Shipping: {Number(item.shipping || 0) === 0 ? "Free" : formatCurrency(Number(item.shipping))}</li>
                        <li>Warranty: {item.warrantyMonths || 0} mo • Returns: {item.returnDays || 0} days</li>
                      </ul>
                      <div className="wl-item-actions">
                        <button type="button" className="btn btn-primary btn-small" onClick={() => onCompareItem(item)}>
                          Compare Price
                        </button>
                        <button type="button" className="btn btn-ghost btn-small danger" onClick={() => onRemove(item.id)}>
                          Remove
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
