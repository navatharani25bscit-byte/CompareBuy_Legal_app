import { useEffect, useMemo, useState } from "react";
import { PRODUCT_CATALOG } from "../utils/productCatalog";
import { evaluateOptions, bestOption, calcPriceBreakdown, calcPriceDifference, formatCurrency, roundMoney } from "../utils/compare";
import { uid } from "../utils/storage";
import {
  exportComparisonPdf,
  exportComparisonsCsv,
  exportLiveComparisonCsv,
  exportRecordsPdf,
  loadActiveComparison,
  saveActiveComparison,
} from "../utils/exportData";

const MAX_PRODUCTS = 4;
const GST_SLABS = ["0", "5", "12", "18", "28"];

function blankItem() {
  return {
    slotId: uid(),
    name: "",
    brand: "",
    category: "Electronics",
    seller: "",
    price: "",
    quantity: "1",
    shipping: "0",
    discount: "0",
    discountType: "percent",
    taxRate: "0",
    warrantyMonths: "12",
    returnDays: "30",
  };
}

function sanitizeCompareItem(raw, seenIds) {
  const base = blankItem();
  if (!raw || typeof raw !== "object") return base;
  const strFields = [
    "name", "brand", "category", "seller", "price", "quantity",
    "shipping", "discount", "taxRate", "warrantyMonths", "returnDays",
  ];
  let slotId = typeof raw.slotId === "string" && raw.slotId ? raw.slotId : base.slotId;
  if (seenIds) {
    while (seenIds.has(slotId)) slotId = uid();
    seenIds.add(slotId);
  }
  const out = { ...base, slotId };
  for (const k of strFields) {
    const val = raw[k];
    if (val !== undefined && val !== null && typeof val !== "object" && typeof val !== "function") {
      out[k] = String(val);
    }
  }
  out.discountType = raw.discountType === "amount" ? "amount" : "percent";
  if (raw.wishlistId !== undefined) out.wishlistId = raw.wishlistId;
  return out;
}

function fromCatalogEntry(entry) {
  return { ...entry, slotId: uid(), quantity: entry.quantity !== undefined ? String(entry.quantity) : "1", discountType: entry.discountType || "percent" };
}

function fromRecord(record) {
  const opt = (record.options && record.options[0]) || {};
  return {
    slotId: uid(),
    name: record.product || "",
    brand: record.brand || opt.brand || "",
    category: record.category || "Electronics",
    seller: record.shop || opt.seller || "",
    price: opt.price !== undefined ? String(opt.price) : "",
    quantity: opt.quantity !== undefined ? String(opt.quantity) : String(record.quantity || "1"),
    shipping: opt.shipping !== undefined ? String(opt.shipping) : "0",
    discount: opt.discount !== undefined ? String(opt.discount) : "0",
    discountType: opt.discountType || record.discountType || "percent",
    taxRate: opt.taxRate !== undefined ? String(opt.taxRate) : "0",
    warrantyMonths: opt.warrantyMonths !== undefined && opt.warrantyMonths !== "" ? String(opt.warrantyMonths) : "12",
    returnDays: opt.returnDays !== undefined && opt.returnDays !== "" ? String(opt.returnDays) : "30",
  };
}

function fromWishlistItem(entry) {
  return {
    slotId: uid(),
    wishlistId: entry.id || null,
    name: entry.name || "",
    brand: entry.brand || "",
    category: entry.category || "General",
    seller: entry.seller || "",
    price: entry.price !== undefined && entry.price !== null ? String(entry.price) : "",
    quantity: entry.quantity !== undefined && entry.quantity !== null ? String(entry.quantity) : "1",
    shipping: entry.shipping !== undefined && entry.shipping !== null ? String(entry.shipping) : "0",
    discount: entry.discount !== undefined && entry.discount !== null ? String(entry.discount) : "0",
    discountType: entry.discountType === "amount" ? "amount" : "percent",
    taxRate: entry.taxRate !== undefined && entry.taxRate !== null ? String(entry.taxRate) : "18",
    warrantyMonths: entry.warrantyMonths !== undefined && entry.warrantyMonths !== null && entry.warrantyMonths !== "" ? String(entry.warrantyMonths) : "12",
    returnDays: entry.returnDays !== undefined && entry.returnDays !== null && entry.returnDays !== "" ? String(entry.returnDays) : "7",
  };
}

function initialSelection(seed) {
  if (seed?.type === "wishlistBatch" && Array.isArray(seed.items) && seed.items.length > 0) {
    const mapped = seed.items.slice(0, MAX_PRODUCTS).map(fromWishlistItem);
    if (mapped.length >= 2) return mapped;
    const base = mapped[0];
    const altSellers = ["Flipkart", "Amazon.in", "Croma", "Reliance Digital"];
    const currentSeller = String(base.seller || "").toLowerCase();
    const nextSeller = altSellers.find((s) => s.toLowerCase() !== currentSeller) || "Flipkart";
    return [
      base,
      {
        ...base,
        slotId: uid(),
        wishlistId: null,
        seller: nextSeller,
        price: String(Math.max(1, Math.round(Number(base.price || 100) * 1.04))),
      },
    ];
  }
  if (seed?.item) {
    if (seed.type === "wishlist") {
      const base = fromWishlistItem(seed.item);
      const altSellers = ["Flipkart", "Amazon.in", "Croma", "Reliance Digital"];
      const currentSeller = String(base.seller || "").toLowerCase();
      const nextSeller = altSellers.find((s) => s.toLowerCase() !== currentSeller) || "Flipkart";
      const altOffer = {
        ...fromWishlistItem(seed.item),
        wishlistId: null,
        seller: nextSeller,
        price: String(Math.max(1, Math.round(Number(seed.item.price || 100) * 1.04))),
      };
      return [base, altOffer];
    }
    if (seed.type === "record") return [fromRecord(seed.item), blankItem()];
    if (seed.type === "product") {
      const match = PRODUCT_CATALOG.find((p) => p.name.toLowerCase().includes(seed.item.label.toLowerCase()));
      return [
        match ? fromCatalogEntry(match) : { ...blankItem(), name: seed.item.label, category: seed.item.category || "Electronics", price: "100" },
        fromCatalogEntry(PRODUCT_CATALOG[1]),
      ];
    }
    if (seed.type === "brand") {
      return [
        { ...fromCatalogEntry(PRODUCT_CATALOG[0]), brand: seed.item.label },
        fromCatalogEntry(PRODUCT_CATALOG[1]),
      ];
    }
    if (seed.type === "shop") {
      return [
        { ...fromCatalogEntry(PRODUCT_CATALOG[0]), seller: seed.item.label },
        fromCatalogEntry(PRODUCT_CATALOG[1]),
      ];
    }
  }
  return [fromCatalogEntry(PRODUCT_CATALOG[0]), { ...fromCatalogEntry(PRODUCT_CATALOG[1]), seller: "Flipkart" }];
}

function recordToItems(record) {
  const opts = Array.isArray(record?.options) ? record.options : [];
  if (!opts.length) return [fromRecord(record || {})];
  return opts.slice(0, MAX_PRODUCTS).map((rawOpt) => {
    const opt = rawOpt && typeof rawOpt === "object" ? rawOpt : {};
    const rawSeller = String(opt.seller || "");
    const cleanSeller = typeof opt.shopName === "string" && opt.shopName.trim()
      ? opt.shopName
      : (typeof opt.notes === "string" && opt.notes.includes("Best overall:") && rawSeller.endsWith(")")
          ? rawSeller.replace(/\s*\([^()]*\)\s*$/, "")
          : (rawSeller || record.shop || ""));
    return {
      slotId: uid(),
      name: opt.productName || (opt.notes ? String(opt.notes).split(" · ")[0] : record.product || "Product"),
      brand: opt.brand || record.brand || "",
      category: record.category || "Electronics",
      seller: cleanSeller,
      price: opt.price !== undefined && opt.price !== null ? String(opt.price) : "",
      quantity: opt.quantity !== undefined && opt.quantity !== null ? String(opt.quantity) : "1",
      shipping: opt.shipping !== undefined && opt.shipping !== null ? String(opt.shipping) : "0",
      discount: opt.discount !== undefined && opt.discount !== null ? String(opt.discount) : "0",
      discountType: opt.discountType === "amount" ? "amount" : "percent",
      taxRate: opt.taxRate !== undefined && opt.taxRate !== null ? String(opt.taxRate) : "0",
      warrantyMonths: opt.warrantyMonths !== undefined && opt.warrantyMonths !== null && opt.warrantyMonths !== "" ? String(opt.warrantyMonths) : "12",
      returnDays: opt.returnDays !== undefined && opt.returnDays !== null && opt.returnDays !== "" ? String(opt.returnDays) : "30",
    };
  });
}

function formatSavedDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function ProductComparePage({ records, wishlist = [], seed, onBack, onSave, onDelete, onOpenStoreWorkspace, onViewHistory, onOpenWishlist }) {
  const [items, setItems] = useState(() => {
    if (seed) return initialSelection(seed);
    const saved = loadActiveComparison();
    if (saved?.items?.length) {
      const seenIds = new Set();
      return saved.items.slice(0, MAX_PRODUCTS).map((it) => sanitizeCompareItem(it, seenIds));
    }
    return initialSelection(null);
  });
  const [pickerValue, setPickerValue] = useState("");
  const [budget, setBudget] = useState(() => {
    if (seed) return "";
    return loadActiveComparison()?.budget || "";
  });
  const [notice, setNotice] = useState("");
  const [attemptedCompare, setAttemptedCompare] = useState(false);
  const [showDiffOnly, setShowDiffOnly] = useState(false);
  const [resultView, setResultView] = useState("both");
  const [savedQuery, setSavedQuery] = useState("");
  const [savedCategory, setSavedCategory] = useState("All");
  const [savedScope, setSavedScope] = useState("comparisons");
  const [viewRecord, setViewRecord] = useState(null);

  useEffect(() => {
    saveActiveComparison(items, budget);
  }, [items, budget]);

  useEffect(() => {
    if (!viewRecord) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setViewRecord(null); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [viewRecord]);

  const selectionValid = items.length >= 2;
  const itemIssues = useMemo(() => items.map((it) => {
    const qtyNum = Number(it.quantity);
    return {
      nameMissing: !it.name.trim(),
      priceInvalid: it.price === "" || Number(it.price) <= 0 || !Number.isFinite(Number(it.price)),
      qtyInvalid: !Number.isInteger(qtyNum) || qtyNum < 1,
    };
  }), [items]);

  const fieldsValid = itemIssues.every((iss) => !iss.nameMissing && !iss.priceInvalid && !iss.qtyInvalid);
  const canCompare = selectionValid && fieldsValid;

  const comparison = useMemo(() => {
    const normalized = items.map((it) => {
      const qtyNum = Number(it.quantity);
      const qty = Number.isInteger(qtyNum) && qtyNum >= 1 ? qtyNum : 1;
      return {
        id: it.slotId,
        seller: it.seller || "Store",
        price: Number(it.price) || 0,
        shipping: Number(it.shipping) || 0,
        quantity: qty,
        discount: Number(it.discount) || 0,
        discountType: it.discountType || "percent",
        taxRate: Number(it.taxRate) || 0,
        warrantyMonths: Number(it.warrantyMonths) || 0,
        returnDays: Number(it.returnDays) || 0,
        notes: `${it.name} (${it.brand || "—"})`,
      };
    });
    const evaluated = evaluateOptions(normalized, budget);
    const winner = bestOption(evaluated);
    const breakdowns = normalized.map((n) => calcPriceBreakdown(n));
    const unitPrices = breakdowns.map((b) => ({
      listUnit: b.unitPrice,
      afterDiscountUnit: b.afterDiscountUnit,
      effectiveUnit: b.effectiveUnit,
    }));
    const totals = breakdowns.map((b) => b.total);
    const minTotal = totals.length ? Math.min(...totals) : 0;
    const maxTotal = totals.length ? Math.max(...totals) : 0;
    const minEffectiveUnit = unitPrices.length ? Math.min(...unitPrices.map((u) => u.effectiveUnit)) : 0;
    const maxValueScore = evaluated.length ? Math.max(...evaluated.map((e) => e.valueScore)) : 0;
    const maxWarranty = Math.max(...items.map((it) => Number(it.warrantyMonths) || 0), 0);
    const maxReturn = Math.max(...items.map((it) => Number(it.returnDays) || 0), 0);
    const bestUnitIdx = unitPrices.findIndex((u) => Math.abs(u.effectiveUnit - minEffectiveUnit) < 0.005);
    const bestValueIdx = evaluated.findIndex((e) => e.valueScore === maxValueScore);

    const pairwise = [];
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        const nameI = items[i].name.trim() || `Product ${i + 1}`;
        const nameJ = items[j].name.trim() || `Product ${j + 1}`;
        const totalDiff = calcPriceDifference(breakdowns[i].total, breakdowns[j].total);
        const unitDiff = calcPriceDifference(unitPrices[i].effectiveUnit, unitPrices[j].effectiveUnit);
        let totalText = "Same total price";
        let cheaperTotalIdx = null;
        if (!totalDiff.isEqual) {
          cheaperTotalIdx = totalDiff.cheaper === "a" ? i : j;
          totalText = `${cheaperTotalIdx === i ? nameI : nameJ} is ${formatCurrency(totalDiff.amountDiff)} (${totalDiff.percentDiff.toFixed(1)}%) cheaper in total`;
        }
        let unitText = "Same effective unit price";
        if (!unitDiff.isEqual) {
          const cheaperUnitIdx = unitDiff.cheaper === "a" ? i : j;
          unitText = `${cheaperUnitIdx === i ? nameI : nameJ} is ${formatCurrency(unitDiff.amountDiff)} (${unitDiff.percentDiff.toFixed(1)}%) cheaper per unit`;
        }
        pairwise.push({ key: `${items[i].slotId}-${items[j].slotId}`, label: `${nameI} vs ${nameJ}`, totalText, unitText, cheaperTotalIdx });
      }
    }

    return { evaluated, winner, breakdowns, unitPrices, minTotal, maxTotal, minEffectiveUnit, maxValueScore, bestUnitIdx, bestValueIdx, maxWarranty, maxReturn, pairwise };
  }, [items, budget]);

  function updateItem(slotId, field, value) {
    setItems((prev) => prev.map((it) => {
      if (it.slotId !== slotId) return it;
      if (field === "discountType" && value === "percent" && Number(it.discount) > 100) {
        return { ...it, discountType: value, discount: "100" };
      }
      return { ...it, [field]: value };
    }));
    setNotice("");
  }

  function removeItem(slotId) {
    setItems((prev) => prev.filter((it) => it.slotId !== slotId));
    setNotice("");
  }

  function handlePickSelect(value) {
    setPickerValue("");
    setNotice("");
    if (!value) return;
    if (items.length >= MAX_PRODUCTS) {
      setNotice(`You can compare up to ${MAX_PRODUCTS} products at a time. Remove one to add another.`);
      return;
    }
    if (value.startsWith("wishlist:")) {
      const id = value.slice(9);
      const w = (wishlist || []).find((entry) => entry.id === id);
      if (w) {
        setItems((prev) => [...prev, fromWishlistItem(w)]);
        setNotice(`Added "${w.name}" (${w.seller || "Store"}) from your wishlist.`);
      }
    } else if (value.startsWith("record:")) {
      const id = value.slice(7);
      const rec = (records || []).find((r) => r.id === id);
      if (rec) setItems((prev) => [...prev, fromRecord(rec)]);
    } else if (value.startsWith("catalog:")) {
      const idx = Number(value.slice(8));
      const entry = PRODUCT_CATALOG[idx];
      if (entry) setItems((prev) => [...prev, fromCatalogEntry(entry)]);
    }
  }

  function isWishlistItemInCompare(w) {
    const wName = String(w.name || "").trim().toLowerCase();
    const wSeller = String(w.seller || "").trim().toLowerCase();
    return items.some((it) => (
      (it.wishlistId && it.wishlistId === w.id)
      || (String(it.name || "").trim().toLowerCase() === wName && String(it.seller || "").trim().toLowerCase() === wSeller)
    ));
  }

  function addWishlistItem(w) {
    setNotice("");
    if (isWishlistItemInCompare(w)) {
      setNotice(`"${w.name}" (${w.seller || "Store"}) is already in this comparison.`);
      return;
    }
    if (items.length >= MAX_PRODUCTS) {
      setNotice(`You can compare up to ${MAX_PRODUCTS} products at a time. Remove one to add another.`);
      return;
    }
    setItems((prev) => [...prev, fromWishlistItem(w)]);
    setNotice(`Added "${w.name}" (${w.seller || "Store"}) from your wishlist.`);
  }

  function loadAllWishlist() {
    if (!wishlist.length) return;
    const batch = wishlist.slice(0, MAX_PRODUCTS).map(fromWishlistItem);
    setItems(batch);
    setAttemptedCompare(true);
    setNotice(
      batch.length >= 2
        ? `Loaded ${batch.length} saved product${batch.length === 1 ? "" : "s"} from your wishlist.`
        : `Loaded "${batch[0].name}" from your wishlist. Add one more product to compare.`
    );
    if (batch.length >= 2) {
      setTimeout(() => {
        document.getElementById("pc-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }

  function duplicateItem(item) {
    if (items.length >= MAX_PRODUCTS) {
      setNotice(`Maximum ${MAX_PRODUCTS} products per comparison.`);
      return;
    }
    const altSellers = ["Flipkart", "Amazon.in", "Croma", "Reliance Digital", "Vijay Sales"];
    const currentSeller = String(item.seller || "").trim().toLowerCase();
    const nextSeller = altSellers.find((s) => s.toLowerCase() !== currentSeller) || item.seller;
    setItems((prev) => [
      ...prev,
      { ...item, slotId: uid(), seller: nextSeller },
    ]);
    setNotice(`Duplicated "${item.name || "product"}" — adjust shop or price to compare.`);
  }

  function addCustomItem() {
    if (items.length >= MAX_PRODUCTS) {
      setNotice(`Maximum ${MAX_PRODUCTS} products per comparison.`);
      return;
    }
    setItems((prev) => [...prev, blankItem()]);
    setNotice("");
  }

  function loadExample() {
    setItems([
      fromCatalogEntry(PRODUCT_CATALOG[0]),
      { ...fromCatalogEntry(PRODUCT_CATALOG[0]), seller: "Flipkart", price: "9499", discount: "5", shipping: "49", warrantyMonths: "12", returnDays: "10" },
      { ...fromCatalogEntry(PRODUCT_CATALOG[2]), seller: "Croma", price: "19990", discount: "10" },
    ]);
    setBudget("12000");
    setNotice("Loaded a 3-product example — adjust prices or terms below.");
  }

  function runCompare() {
    setAttemptedCompare(true);
    if (!canCompare) {
      document.getElementById("pc-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setNotice("");
    document.getElementById("pc-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleSaveComparison() {
    if (!canCompare) {
      setNotice(selectionValid ? "Enter a product name, price greater than 0, and quantity of at least 1 for every product." : "Select at least 2 products before saving a comparison.");
      return;
    }
    const now = new Date().toISOString();
    const name = items.map((it) => it.name.trim()).join(" vs ");
    const record = {
      id: uid(),
      product: name,
      brand: items[0]?.brand?.trim() || "",
      shop: comparison.winner?.seller || items[0]?.seller?.trim() || "",
      budget: budget || "",
      category: items[0]?.category || "Electronics",
      options: comparison.evaluated.map((ev, idx) => ({
        id: uid(),
        seller: `${ev.seller} (${items[idx].name.trim().slice(0, 28)})`,
        shopName: String(items[idx].seller || "Store").trim() || "Store",
        productName: items[idx].name.trim(),
        brand: items[idx].brand?.trim() || "",
        price: ev.price,
        quantity: ev.quantity,
        shipping: Number(items[idx].shipping) || 0,
        discount: ev.discount,
        discountType: ev.discountType,
        taxRate: ev.taxRate,
        warrantyMonths: ev.warrantyMonths,
        returnDays: ev.returnDays,
        notes: `${items[idx].name.trim()}${items[idx].brand ? ` · ${items[idx].brand}` : ""} · Best overall: ${ev.total === comparison.winner?.total ? "Yes" : "No"}`,
      })),
      createdAt: now,
      updatedAt: now,
    };
    onSave(record, false);
    setNotice("Comparison saved to your local records.");
  }

  const savedCategories = useMemo(() => {
    const set = new Set((records || []).map((r) => r.category || "Other"));
    return ["All", ...Array.from(set).sort()];
  }, [records]);

  const savedComparisons = useMemo(() => {
    const q = savedQuery.trim().toLowerCase();
    return (records || [])
      .filter((r) => {
        const opts = Array.isArray(r.options) ? r.options : [];
        if (savedScope === "comparisons" && opts.length < 2) return false;
        if (savedCategory !== "All" && (r.category || "Other") !== savedCategory) return false;
        if (!q) return true;
        const sellers = opts.map((o) => `${o.seller || ""} ${o.brand || ""} ${o.notes || ""}`).join(" ");
        return [r.product, r.brand, r.shop, r.category, r.notes, sellers]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q));
      })
      .map((r) => {
        const opts = Array.isArray(r.options) ? r.options : [];
        const ev = evaluateOptions(opts, r.budget);
        const win = bestOption(ev);
        const maxT = ev.length ? Math.max(...ev.map((o) => o.total)) : 0;
        const saving = win ? calcPriceDifference(maxT, win.total).amountDiff : 0;
        return { raw: r, evaluated: ev, winner: win, offersCount: opts.length, saving };
      });
  }, [records, savedQuery, savedCategory, savedScope]);

  function loadSavedComparison(record) {
    setItems(recordToItems(record));
    setBudget(record.budget || "");
    setNotice(`Loaded saved comparison "${record.product}".`);
    setAttemptedCompare(true);
    setViewRecord(null);
    setTimeout(() => {
      document.getElementById("pc-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  return (
    <section className="pc-page">
      <div className="container">
        <div className="pc-top">
          <div>
            <div className="breadcrumb">
              <button type="button" onClick={onBack}>Home</button>
              <span>/</span>
              <span>Product Comparison</span>
            </div>
            <p className="eyebrow">Product comparison</p>
            <h1>Compare Products Side by Side</h1>
            <p className="section-lead">
              Select at least two products — unit prices, discounts, taxes, totals, and price differences are calculated automatically and displayed side by side.
            </p>
          </div>
          <div className="pc-top-actions">
            <button type="button" className="btn btn-outline-teal" onClick={onBack}>← Back to home</button>
            <button type="button" className="btn btn-secondary" onClick={onOpenStoreWorkspace}>Compare seller offers</button>
          </div>
        </div>

        <div className="card pc-picker-card">
          <div className="pc-picker-head">
            <div>
              <h2>1. Select products to compare</h2>
              <p>Choose 2 to {MAX_PRODUCTS} products. Pick from our catalog, your localStorage records, or create a custom entry.</p>
            </div>
            <span className={`pc-count-pill ${selectionValid ? "ok" : "warn"}`}>
              {items.length} selected {selectionValid ? "✓" : "(need 2+)"}
            </span>
          </div>

          <div className="pc-picker-controls">
            <select value={pickerValue} onChange={(e) => handlePickSelect(e.target.value)} aria-label="Select a product to add">
              <option value="">+ Add from wishlist, catalog, or saved records...</option>
              {wishlist && wishlist.length > 0 && (
                <optgroup label="Your saved wishlist">
                  {wishlist.map((w) => (
                    <option key={w.id} value={`wishlist:${w.id}`}>
                      {w.name} — {w.seller || "Store"} ({formatCurrency(Number(w.price) || 0)})
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Product catalog">
                {PRODUCT_CATALOG.map((p, idx) => (
                  <option key={p.name} value={`catalog:${idx}`}>{p.name} — {p.brand}</option>
                ))}
              </optgroup>
              {records && records.length > 0 && (
                <optgroup label="Your saved purchase records">
                  {records.map((r) => (
                    <option key={r.id} value={`record:${r.id}`}>{r.product} ({r.shop || r.options?.[0]?.seller || "Saved"})</option>
                  ))}
                </optgroup>
              )}
            </select>
            <button type="button" className="btn btn-outline-teal" onClick={addCustomItem} disabled={items.length >= MAX_PRODUCTS}>+ Custom product</button>
            <button type="button" className="btn btn-secondary" onClick={loadExample}>Load example</button>
            {items.length > 0 && (
              <button type="button" className="btn btn-ghost danger" onClick={() => { setItems([]); setNotice(""); }}>Clear all</button>
            )}
          </div>

          {(!selectionValid || notice) && (
            <div className={`pc-notice ${selectionValid ? "info" : "warn"}`} role="status">
              {!selectionValid ? "Select at least 2 products to run a comparison." : notice}
            </div>
          )}

          <div className="pcw-strip" role="region" aria-label="Saved wishlist quick compare">
            <div className="pcw-strip-head">
              <div>
                <span className="pcw-badge">Wishlist ({wishlist.length})</span>
                <strong>Compare directly from your wishlist</strong>
              </div>
              <div className="pcw-strip-actions">
                {wishlist.length >= 2 && (
                  <button type="button" className="btn btn-primary btn-small" onClick={loadAllWishlist}>
                    Load wishlist ({Math.min(MAX_PRODUCTS, wishlist.length)})
                  </button>
                )}
                {onOpenWishlist && (
                  <button type="button" className="btn btn-ghost btn-small" onClick={onOpenWishlist}>
                    Open Wishlist →
                  </button>
                )}
              </div>
            </div>
            {wishlist.length === 0 ? (
              <p className="pcw-empty">No wishlist items saved yet. Add products to your wishlist to compare them here in one click.</p>
            ) : (
              <div className="pcw-chips">
                {wishlist.map((w) => {
                  const inCompare = isWishlistItemInCompare(w);
                  const wTotal = calcPriceBreakdown({
                    price: w.price,
                    quantity: w.quantity || 1,
                    shipping: w.shipping || 0,
                    discount: w.discount || 0,
                    discountType: w.discountType || "percent",
                    taxRate: w.taxRate ?? 18,
                  }).total;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      className={`pcw-chip${inCompare ? " is-added" : ""}`}
                      onClick={() => addWishlistItem(w)}
                      title={inCompare ? "Already in comparison" : `Add ${w.name} from ${w.seller} to comparison`}
                    >
                      <span className="pcw-chip-name">{inCompare ? "✓ " : "+ "}{w.name}</span>
                      <small>{w.seller || "Store"} · {formatCurrency(wTotal)}</small>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {items.length > 0 && (
          <div className="pc-selected-grid">
            {items.map((it, idx) => {
              const issues = itemIssues[idx] || {};
              const bd = comparison.breakdowns[idx];
              const up = comparison.unitPrices[idx];
              return (
                <div className={`card pc-item-card ${attemptedCompare && (issues.nameMissing || issues.priceInvalid || issues.qtyInvalid) ? "invalid" : ""}`} key={it.slotId}>
                  <div className="pc-item-head">
                    <span className={`pc-slot-badge s${idx}`}>Product {idx + 1}</span>
                    <div className="pcx-item-head-actions">
                      {items.length < MAX_PRODUCTS && (
                        <button
                          type="button"
                          className="pcx-clone-btn"
                          onClick={() => duplicateItem(it)}
                          title="Duplicate to compare at another shop or price"
                        >
                          Duplicate
                        </button>
                      )}
                      <button type="button" className="link-danger" onClick={() => removeItem(it.slotId)} aria-label={`Remove ${it.name || `Product ${idx + 1}`}`}>Remove</button>
                    </div>
                  </div>

                  <div className="pc-item-fields">
                    <label className="pc-mini-field span-2">
                      <span>Product name *</span>
                      <input
                        value={it.name}
                        onChange={(e) => updateItem(it.slotId, "name", e.target.value)}
                        placeholder="Product name"
                      />
                      {attemptedCompare && issues.nameMissing && <small className="field-error">Enter a product name.</small>}
                    </label>
                    <label className="pc-mini-field">
                      <span>Brand</span>
                      <input value={it.brand} onChange={(e) => updateItem(it.slotId, "brand", e.target.value)} placeholder="Brand" />
                    </label>
                    <label className="pc-mini-field">
                      <span>Shop</span>
                      <input value={it.seller} onChange={(e) => updateItem(it.slotId, "seller", e.target.value)} placeholder="Shop" />
                    </label>
                    <label className="pc-mini-field">
                      <span>Unit Price (₹) *</span>
                      <input type="number" min="0.01" step="0.01" value={it.price} onChange={(e) => updateItem(it.slotId, "price", e.target.value)} placeholder="0.00" />
                      {attemptedCompare && issues.priceInvalid && <small className="field-error">Price must be &gt; 0.</small>}
                    </label>
                    <label className="pc-mini-field">
                      <span>Quantity *</span>
                      <input type="number" min="1" step="1" value={it.quantity} onChange={(e) => updateItem(it.slotId, "quantity", e.target.value)} placeholder="1" />
                      {attemptedCompare && issues.qtyInvalid && <small className="field-error">Whole number &ge; 1.</small>}
                    </label>
                    <label className="pc-mini-field span-2">
                      <span>{it.discountType === "amount" ? "Discount (₹ off total)" : "Discount (% off)"}</span>
                      <div className="pc-discount-input">
                        <input
                          type="number"
                          min="0"
                          max={it.discountType === "amount" ? undefined : 100}
                          step={it.discountType === "amount" ? "0.01" : "0.5"}
                          value={it.discount}
                          onChange={(e) => updateItem(it.slotId, "discount", e.target.value)}
                        />
                        <div className="pc-disc-type" role="group" aria-label="Discount type">
                          <button type="button" className={it.discountType !== "amount" ? "active" : ""} onClick={() => updateItem(it.slotId, "discountType", "percent")}>%</button>
                          <button type="button" className={it.discountType === "amount" ? "active" : ""} onClick={() => updateItem(it.slotId, "discountType", "amount")}>₹</button>
                        </div>
                      </div>
                    </label>
                    <label className="pc-mini-field">
                      <span>Shipping (₹)</span>
                      <input type="number" min="0" step="0.01" value={it.shipping} onChange={(e) => updateItem(it.slotId, "shipping", e.target.value)} />
                    </label>
                    <label className="pc-mini-field">
                      <span>GST / Tax (%)</span>
                      <input type="number" min="0" max="100" step="0.1" value={it.taxRate} onChange={(e) => updateItem(it.slotId, "taxRate", e.target.value)} />
                      <div className="pcx-gst-chips" aria-label={`Quick GST slabs for product ${idx + 1}`}>
                        {GST_SLABS.map((slab) => (
                          <button
                            key={slab}
                            type="button"
                            className={`pcx-gst-chip${String(it.taxRate) === slab ? " is-active" : ""}`}
                            onClick={() => updateItem(it.slotId, "taxRate", slab)}
                          >
                            {slab}%
                          </button>
                        ))}
                      </div>
                    </label>
                    <label className="pc-mini-field">
                      <span>Warranty (mo)</span>
                      <input type="number" min="0" step="1" value={it.warrantyMonths} onChange={(e) => updateItem(it.slotId, "warrantyMonths", e.target.value)} />
                    </label>
                    <label className="pc-mini-field">
                      <span>Return (days)</span>
                      <input type="number" min="0" step="1" value={it.returnDays} onChange={(e) => updateItem(it.slotId, "returnDays", e.target.value)} />
                    </label>
                  </div>

                  <div className="pcx-live-preview" aria-live="polite">
                    <div>
                      <span>Final total</span>
                      <strong>{formatCurrency(bd?.total || 0)}</strong>
                    </div>
                    <div>
                      <span>Per unit</span>
                      <strong>{formatCurrency(up?.effectiveUnit || 0)}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="card pc-run-bar">
          <div className="pc-budget-field">
            <label htmlFor="pc-budget">Budget (optional, ₹)</label>
            <input id="pc-budget" type="number" min="0" step="0.01" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="e.g., 15000" />
          </div>
          <div className="pc-run-actions">
            <button type="button" className="btn btn-primary" onClick={runCompare}>Compare Products</button>
            <button type="button" className="btn btn-outline-teal" onClick={handleSaveComparison} disabled={!canCompare}>Save Comparison</button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={!canCompare}
              onClick={() => {
                exportLiveComparisonCsv(items, comparison.breakdowns, comparison.evaluated, comparison.unitPrices);
                setNotice("Downloaded live comparison as CSV.");
              }}
            >
              Export CSV
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={!canCompare}
              onClick={() => {
                const title = items.map((it) => it.name.trim()).filter(Boolean).join(" vs ");
                const res = exportComparisonPdf(title || "Product Comparison", items, budget);
                setNotice(res.message);
              }}
            >
              Export PDF
            </button>
            {notice && items.length >= 2 && <span className="pc-save-note">{notice}</span>}
          </div>
        </div>

        <div className="pc-results-wrap" id="pc-results">
          {!canCompare ? (
            <div className="card pc-results-empty">
              <p className="empty-title">Comparison results appear here</p>
              <p className="empty-text">
                {!selectionValid
                  ? "You need at least 2 selected products to compare. Add another product using the selector above."
                  : "Enter a valid name, price greater than ₹0, and whole quantity of at least 1 for each product."}
              </p>
            </div>
          ) : (
            <>
              <div className="pc-winner-banner pcr-spotlight-banner">
                <div>
                  <div className="pcr-spotlight-tags">
                    <span className="pcr-badge-value">★ Better Value Pick</span>
                    {comparison.bestUnitIdx >= 0 && (
                      <span className="pcr-badge-unit">✓ Lowest Unit: {items[comparison.bestUnitIdx]?.name || `Product ${comparison.bestUnitIdx + 1}`}</span>
                    )}
                  </div>
                  <h3>
                    {items[comparison.bestValueIdx >= 0 ? comparison.bestValueIdx : comparison.evaluated.indexOf(comparison.winner)]?.name || comparison.winner.seller}
                  </h3>
                  <p>
                    {comparison.bestValueIdx >= 0 ? `Value Score ${comparison.evaluated[comparison.bestValueIdx].valueScore}/100` : ""}
                    {comparison.bestUnitIdx >= 0 ? ` · Lowest comparable unit price: ${formatCurrency(comparison.minEffectiveUnit)}/unit` : ""}
                    {comparison.maxTotal > comparison.minTotal && ` · Saves ${formatCurrency(comparison.maxTotal - comparison.minTotal)} vs costliest total`}
                  </p>
                </div>
                <button type="button" className="btn btn-primary" onClick={handleSaveComparison}>Save this comparison</button>
              </div>

              <div className="pcr-view-bar">
                <div className="pcr-view-legend">
                  <span><i className="pcr-dot unit" />Lower Comparable Unit Price</span>
                  <span><i className="pcr-dot value" />Better Value Score</span>
                </div>
                <div className="pcr-view-pills" role="group" aria-label="Choose comparison results display">
                  {[
                    { id: "both", label: "Cards & Table" },
                    { id: "cards", label: "Cards Only" },
                    { id: "table", label: "Table Only" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`pcr-view-pill${resultView === opt.id ? " is-active" : ""}`}
                      aria-pressed={resultView === opt.id}
                      onClick={() => setResultView(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {(resultView === "both" || resultView === "cards") && (
                <div className="pcr-cards-grid">
                  {items.map((it, idx) => {
                    const bd = comparison.breakdowns[idx];
                    const up = comparison.unitPrices[idx];
                    const ev = comparison.evaluated[idx];
                    const isBestUnit = Math.abs(up.effectiveUnit - comparison.minEffectiveUnit) < 0.005;
                    const isBestValue = ev.valueScore === comparison.maxValueScore;
                    const isBestTotal = Math.abs(bd.total - comparison.minTotal) < 0.005;
                    const unitDiff = calcPriceDifference(up.effectiveUnit, comparison.minEffectiveUnit);
                    const totalDiff = calcPriceDifference(bd.total, comparison.minTotal);
                    const qty = Math.max(1, parseInt(it.quantity, 10) || 1);

                    return (
                      <article
                        key={it.slotId}
                        className={`card pcr-card${isBestValue ? " is-best-value" : ""}${isBestUnit ? " is-best-unit" : ""}`}
                      >
                        <div className="pcr-card-top">
                          <span className={`pc-slot-badge s${idx}`}>#{idx + 1}</span>
                          <span className="hpt-cat">{it.category}</span>
                        </div>

                        <div className="pcr-card-badges">
                          {isBestUnit && <span className="pcr-chip-unit">✓ Lower Unit Price</span>}
                          {isBestValue && <span className="pcr-chip-value">★ Better Value</span>}
                          {isBestTotal && !isBestUnit && <span className="pcr-chip-total">Lowest Total</span>}
                        </div>

                        <div className="pcr-card-heading">
                          <h3>{it.name}</h3>
                          <p>{[it.brand || "Unbranded", it.seller || "Store"].join(" · ")} · {qty} unit{qty === 1 ? "" : "s"}</p>
                        </div>

                        <div className={`pcr-unit-hero${isBestUnit ? " is-best" : ""}`}>
                          <span>Comparable Unit Price</span>
                          <strong>
                            {formatCurrency(up.effectiveUnit)}
                            <small>/unit</small>
                          </strong>
                          <em>
                            {unitDiff.isEqual
                              ? "Lowest cost per unit"
                              : `+${formatCurrency(unitDiff.amountDiff)}/unit (+${unitDiff.percentDiff.toFixed(1)}%)`}
                          </em>
                        </div>

                        <dl className="pcr-breakdown">
                          <div>
                            <dt>List subtotal ({qty}×)</dt>
                            <dd>{formatCurrency(bd.subtotal)}</dd>
                          </div>
                          <div className={bd.discountAmount > 0 ? "is-disc" : ""}>
                            <dt>Discount</dt>
                            <dd>{bd.discountAmount > 0 ? `−${formatCurrency(bd.discountAmount)}` : formatCurrency(0)}</dd>
                          </div>
                          <div>
                            <dt>GST / Tax ({it.taxRate || 0}%)</dt>
                            <dd>+{formatCurrency(bd.taxAmount)}</dd>
                          </div>
                          <div>
                            <dt>Shipping</dt>
                            <dd>{bd.shippingAmount === 0 ? "Free" : `+${formatCurrency(bd.shippingAmount)}`}</dd>
                          </div>
                          <div className="pcr-total-line">
                            <dt>Final Total</dt>
                            <dd>
                              <strong>{formatCurrency(bd.total)}</strong>
                              {!totalDiff.isEqual && <small>+{formatCurrency(totalDiff.amountDiff)}</small>}
                            </dd>
                          </div>
                        </dl>

                        <div className="pcr-value-block">
                          <div className="pcr-value-head">
                            <span>Value Score</span>
                            <strong>{ev.valueScore}/100</strong>
                          </div>
                          <div className="pcr-value-track" aria-hidden="true">
                            <span
                              className={isBestValue ? "is-best" : ""}
                              style={{ width: `${Math.min(100, Math.max(4, ev.valueScore))}%` }}
                            />
                          </div>
                          <div className="pcr-terms-row">
                            <span>{it.warrantyMonths || 0} mo warranty</span>
                            <span>{it.returnDays || 0}d return</span>
                          </div>
                        </div>

                        {Number(budget) > 0 && (
                          <div className={`pcr-budget-tag ${bd.total <= Number(budget) ? "ok" : "warn"}`}>
                            {bd.total <= Number(budget) ? "Within budget" : `Over budget by ${formatCurrency(calcPriceDifference(bd.total, Number(budget)).amountDiff)}`}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              <div className="card pcx-visual-card">
                <div className="pcx-visual-head">
                  <div>
                    <h3>Visual price comparison</h3>
                    <p>Side-by-side total cost bars in ₹ across brand, shop, and quantity.</p>
                  </div>
                  <label className="pcx-diff-toggle">
                    <input
                      type="checkbox"
                      checked={showDiffOnly}
                      onChange={(e) => setShowDiffOnly(e.target.checked)}
                    />
                    <span>Highlight differences only</span>
                  </label>
                </div>
                <div className="pcx-bars">
                  {items.map((it, idx) => {
                    const total = comparison.breakdowns[idx].total;
                    const pct = comparison.maxTotal > 0 ? Math.max(8, (total / comparison.maxTotal) * 100) : 0;
                    const isLowest = Math.abs(total - comparison.minTotal) < 0.005;
                    const diff = calcPriceDifference(total, comparison.minTotal);
                    return (
                      <div key={it.slotId} className={`pcx-bar-item${isLowest ? " is-best" : ""}`}>
                        <div className="pcx-bar-meta">
                          <span className="pcx-bar-name">
                            <span className={`pc-slot-badge s${idx}`}>#{idx + 1}</span>
                            <strong>{it.name}</strong>
                            <small>{[it.brand, it.seller, `${Math.max(1, parseInt(it.quantity, 10) || 1)} unit${(parseInt(it.quantity, 10) || 1) === 1 ? "" : "s"}`].filter(Boolean).join(" · ")}</small>
                          </span>
                          <span className="pcx-bar-val">
                            <strong>{formatCurrency(total)}</strong>
                            <small>{isLowest ? "Best price" : `+${formatCurrency(roundMoney(diff.amountDiff))}`}</small>
                          </span>
                        </div>
                        <div className="pcx-bar-track" aria-hidden="true">
                          <span className="pcx-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {(resultView === "both" || resultView === "table") && (
              <div className="card pc-table-card">
                <div className="pc-table-scroll">
                  <table className={`pc-compare-table${showDiffOnly ? " pcx-diff-only" : ""}`}>
                    <thead>
                      <tr>
                        <th className="pc-attr-col">Attribute</th>
                        {items.map((it, idx) => {
                          const isColBestValue = comparison.evaluated[idx]?.valueScore === comparison.maxValueScore;
                          return (
                          <th key={it.slotId} className={isColBestValue ? "col-winner pcr-col-value" : comparison.winner?.id === it.slotId ? "col-winner" : ""}>
                            <div className="pc-th-product">
                              <span className={`pc-slot-badge s${idx}`}>#{idx + 1}</span>
                              <strong>{it.name}</strong>
                              {it.brand && <small>{it.brand}</small>}
                              {isColBestValue && <span className="pcr-th-badge">★ Better Value</span>}
                            </div>
                          </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={new Set(items.map((it) => (it.brand || "").trim().toLowerCase())).size <= 1 ? "pcx-row-same" : "pcx-row-diff"}>
                        <td className="pc-attr-col">Brand</td>
                        {items.map((it) => <td key={it.slotId}>{it.brand || "—"}</td>)}
                      </tr>
                      <tr className={new Set(items.map((it) => (it.seller || "").trim().toLowerCase())).size <= 1 ? "pcx-row-same" : "pcx-row-diff"}>
                        <td className="pc-attr-col">Shop / Seller</td>
                        {items.map((it) => <td key={it.slotId}>{it.seller || "—"}</td>)}
                      </tr>
                      <tr className={new Set(items.map((it) => it.category)).size <= 1 ? "pcx-row-same" : "pcx-row-diff"}>
                        <td className="pc-attr-col">Category</td>
                        {items.map((it) => <td key={it.slotId}><span className="hpt-cat">{it.category}</span></td>)}
                      </tr>
                      <tr className={new Set(items.map((it) => Math.max(1, parseInt(it.quantity, 10) || 1))).size <= 1 ? "pcx-row-same" : "pcx-row-diff"}>
                        <td className="pc-attr-col">Quantity</td>
                        {items.map((it) => {
                          const qty = Math.max(1, parseInt(it.quantity, 10) || 1);
                          return <td key={it.slotId}>{qty} {qty === 1 ? "unit" : "units"}</td>;
                        })}
                      </tr>
                      <tr>
                        <td className="pc-attr-col">Unit Price (before discount)</td>
                        {comparison.unitPrices.map((u, idx) => <td key={items[idx].slotId}>{formatCurrency(u.listUnit)}</td>)}
                      </tr>
                      <tr>
                        <td className="pc-attr-col">Discount</td>
                        {items.map((it, idx) => {
                          const b = comparison.breakdowns[idx];
                          const offPct = b.subtotal > 0 ? (b.discountAmount / b.subtotal) * 100 : 0;
                          return (
                            <td key={it.slotId} className={b.discountAmount > 0 ? "cell-good" : ""}>
                              {b.discountAmount > 0 ? `-${formatCurrency(b.discountAmount)}` : "None"}
                              {b.discountAmount > 0 && <small className="cell-sub">{offPct.toFixed(1)}% off</small>}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="pc-attr-col">Subtotal after discount</td>
                        {comparison.breakdowns.map((b, idx) => (
                          <td key={items[idx].slotId}>
                            {formatCurrency(b.taxable)}
                            <small className="cell-sub">{items[idx].quantity || 1} × {formatCurrency(comparison.unitPrices[idx].afterDiscountUnit)}</small>
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="pc-attr-col">Shipping</td>
                        {items.map((it, idx) => (
                          <td key={it.slotId}>{comparison.breakdowns[idx].shippingAmount === 0 ? "Free" : formatCurrency(comparison.breakdowns[idx].shippingAmount)}</td>
                        ))}
                      </tr>
                      <tr>
                        <td className="pc-attr-col">GST / Tax</td>
                        {items.map((it, idx) => (
                          <td key={it.slotId}>
                            {formatCurrency(comparison.breakdowns[idx].taxAmount)}
                            <small className="cell-sub">{it.taxRate || 0}% GST</small>
                          </td>
                        ))}
                      </tr>
                      <tr className="pc-total-row">
                        <td className="pc-attr-col">Total Price</td>
                        {items.map((it, idx) => (
                          <td key={it.slotId} className={comparison.breakdowns[idx].total === comparison.minTotal ? "cell-best-price" : ""}>
                            <strong>{formatCurrency(comparison.breakdowns[idx].total)}</strong>
                            {comparison.breakdowns[idx].total === comparison.minTotal && <span className="best-tag">Lowest total</span>}
                            {Number(budget) > 0 && (
                              <small className={comparison.breakdowns[idx].total <= Number(budget) ? "within-b" : "over-b"}>
                                {comparison.breakdowns[idx].total <= Number(budget) ? "Within budget" : "Over budget"}
                              </small>
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr className="pc-unit-row">
                        <td className="pc-attr-col">Unit Price (effective, total ÷ qty)</td>
                        {comparison.unitPrices.map((u, idx) => {
                          const isLowestUnit = Math.abs(u.effectiveUnit - comparison.minEffectiveUnit) < 0.000001;
                          return (
                            <td key={items[idx].slotId} className={isLowestUnit ? "cell-best-unit" : ""}>
                              <strong>{formatCurrency(u.effectiveUnit)}</strong>
                              <small className="cell-sub">per single unit</small>
                              {isLowestUnit && <span className="best-tag">Best unit price</span>}
                            </td>
                          );
                        })}
                      </tr>
                      <tr className="pc-diff-row">
                        <td className="pc-attr-col">Price Difference (vs lowest total)</td>
                        {comparison.breakdowns.map((b, idx) => {
                          const d = calcPriceDifference(b.total, comparison.minTotal);
                          return (
                            <td key={items[idx].slotId} className={d.isEqual ? "cell-diff-low" : "cell-diff-higher"}>
                              {d.isEqual ? (
                                <span className="diff-zero">— (Cheapest total)</span>
                              ) : (
                                <>
                                  <strong>+{formatCurrency(d.amountDiff)}</strong>
                                  <small className="cell-sub">+{d.percentDiff.toFixed(1)}% more</small>
                                </>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                      <tr className="pc-diff-row">
                        <td className="pc-attr-col">Unit Price Difference (vs best unit)</td>
                        {comparison.unitPrices.map((u, idx) => {
                          const dU = calcPriceDifference(u.effectiveUnit, comparison.minEffectiveUnit);
                          return (
                            <td key={items[idx].slotId} className={dU.isEqual ? "cell-diff-low" : "cell-diff-higher"}>
                              {dU.isEqual ? (
                                <span className="diff-zero">— (Best per unit)</span>
                              ) : (
                                <>
                                  <strong>+{formatCurrency(dU.amountDiff)}</strong>
                                  <small className="cell-sub">/unit (+{dU.percentDiff.toFixed(1)}%)</small>
                                </>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="pc-attr-col">Warranty</td>
                        {items.map((it) => (
                          <td key={it.slotId} className={(Number(it.warrantyMonths) || 0) === comparison.maxWarranty && comparison.maxWarranty > 0 ? "cell-good" : ""}>
                            {it.warrantyMonths || 0} months
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="pc-attr-col">Return Window</td>
                        {items.map((it) => (
                          <td key={it.slotId} className={(Number(it.returnDays) || 0) === comparison.maxReturn && comparison.maxReturn > 0 ? "cell-good" : ""}>
                            {it.returnDays || 0} days
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="pc-attr-col">Value Score</td>
                        {comparison.evaluated.map((ev) => {
                          const isTopValue = ev.valueScore === comparison.maxValueScore;
                          return (
                          <td key={ev.id} className={isTopValue ? "pcr-cell-value" : ""}>
                            <span className={`score-badge ${ev.valueScore >= 60 ? "good" : ev.valueScore >= 35 ? "mid" : "low"}`}>{ev.valueScore}/100</span>
                            {isTopValue && <span className="pcr-value-tag">★ Better value</span>}
                          </td>
                          );
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              )}

              <div className="pc-formula-note">
                Formulas: <strong>Discount</strong> = list subtotal × discount % (or ₹ amount, capped at subtotal) · <strong>GST / Tax</strong> = (subtotal − discount) × tax % · <strong>Total</strong> = subtotal − discount + tax + shipping · <strong>Effective unit price</strong> = total ÷ quantity.
              </div>

              <div className="pc-diff-section">
                <h3>Automatic Price Differences</h3>
                <div className="pc-diff-grid">
                  {comparison.pairwise.map((p) => (
                    <div className="card pc-diff-card" key={p.key}>
                      <div className="pc-diff-card-head">
                        <span className="pc-diff-pair">{p.label}</span>
                        {p.cheaperTotalIdx !== null && (
                          <span className={`pc-slot-badge s${p.cheaperTotalIdx}`}>#{p.cheaperTotalIdx + 1} lower total</span>
                        )}
                      </div>
                      <p className="pc-diff-main">{p.totalText}</p>
                      <p className="pc-diff-sub">{p.unitText}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pc-bottom-note">
                <span>Want to compare multiple offers of one product instead? Use “Compare seller offers” at the top. To view all saved comparisons, open Purchase History.</span>
                <button type="button" className="auth-switch-link" onClick={onViewHistory}>Open Purchase History →</button>
              </div>
            </>
          )}
        </div>

        <section className="card pcs-section" aria-labelledby="pcs-heading">
          <div className="pcs-head">
            <div>
              <p className="eyebrow">Saved Comparisons</p>
              <h2 id="pcs-heading">Previous product comparison records</h2>
              <p>Search, view side-by-side details, reload into the comparator above, or delete saved comparisons.</p>
            </div>
            <div className="pcs-scope-toggle" role="group" aria-label="Filter saved record type">
              <button
                type="button"
                className={`pcs-scope-btn${savedScope === "comparisons" ? " is-active" : ""}`}
                aria-pressed={savedScope === "comparisons"}
                onClick={() => setSavedScope("comparisons")}
              >
                Comparisons (2+)
              </button>
              <button
                type="button"
                className={`pcs-scope-btn${savedScope === "all" ? " is-active" : ""}`}
                aria-pressed={savedScope === "all"}
                onClick={() => setSavedScope("all")}
              >
                All saved ({(records || []).length})
              </button>
            </div>
          </div>

          <div className="pcs-toolbar">
            <input
              type="search"
              className="pcs-search"
              placeholder="Search saved comparisons by product, brand, shop, category, or notes..."
              value={savedQuery}
              onChange={(e) => setSavedQuery(e.target.value)}
              aria-label="Search saved comparison records"
            />
            <select
              className="pcs-select"
              value={savedCategory}
              onChange={(e) => setSavedCategory(e.target.value)}
              aria-label="Filter saved comparisons by category"
            >
              {savedCategories.map((c) => <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>)}
            </select>
            <span className="count-pill">{savedComparisons.length} shown</span>
            {savedComparisons.length > 0 && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-small"
                  onClick={() => {
                    exportComparisonsCsv(savedComparisons.map((s) => s.raw));
                    setNotice(`Exported ${savedComparisons.length} saved record${savedComparisons.length === 1 ? "" : "s"} to CSV.`);
                  }}
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  className="btn btn-outline-teal btn-small"
                  onClick={() => {
                    const res = exportRecordsPdf(savedComparisons.map((s) => s.raw), "Saved Product Comparisons");
                    setNotice(res.message);
                  }}
                >
                  Export PDF
                </button>
              </>
            )}
          </div>

          {savedComparisons.length === 0 ? (
            <div className="pcs-empty">
              <p className="empty-title">
                {(records || []).length === 0
                  ? "No saved comparison records yet"
                  : savedQuery || savedCategory !== "All"
                    ? "No comparisons match your search"
                    : "No multi-offer comparisons saved yet"}
              </p>
              <p className="empty-text">
                {(records || []).length === 0
                  ? "Use “Save Comparison” above after comparing 2 or more products to keep records here."
                  : savedQuery || savedCategory !== "All"
                    ? "Try clearing the search box or switching to All categories."
                    : "Switch to All saved to see single purchase records, or save a 2+ product comparison above."}
              </p>
              {(savedQuery || savedCategory !== "All") && (
                <button type="button" className="btn btn-secondary btn-small" onClick={() => { setSavedQuery(""); setSavedCategory("All"); }}>
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="pcs-grid">
              {savedComparisons.map(({ raw, winner, offersCount, saving }) => (
                <article key={raw.id} className="pcs-card">
                  <div className="pcs-card-top">
                    <span className="hpt-cat">{raw.category || "Other"}</span>
                    <span className={`pcs-offers-pill${offersCount >= 2 ? " is-comp" : ""}`}>
                      {offersCount >= 2 ? `${offersCount} offers` : "Single"}
                    </span>
                  </div>
                  <h3>{raw.product}</h3>
                  <div className="pcs-meta">
                    <span>Best: <strong>{winner ? formatCurrency(winner.total) : "—"}</strong>{winner?.seller ? ` · ${winner.seller}` : ""}</span>
                    {saving > 0 && <span className="pcs-saving">Saved {formatCurrency(saving)}</span>}
                    <small>Saved {formatSavedDate(raw.updatedAt || raw.createdAt)}</small>
                  </div>
                  <div className="pcs-actions">
                    <button type="button" className="btn btn-primary btn-small" onClick={() => loadSavedComparison(raw)}>Load</button>
                    <button type="button" className="btn btn-secondary btn-small" onClick={() => setViewRecord(raw)}>View</button>
                    {onDelete && (
                      <button type="button" className="btn btn-ghost btn-small danger" onClick={() => onDelete(raw.id)}>Delete</button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {viewRecord && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setViewRecord(null); }}>
          <div className="modal-card pcs-modal" role="dialog" aria-modal="true" aria-labelledby="pcs-modal-title">
            <div className="modal-head">
              <div>
                <span className="hpt-cat">{viewRecord.category || "Other"}</span>
                <h3 id="pcs-modal-title">{viewRecord.product}</h3>
                <p>Saved {formatSavedDate(viewRecord.updatedAt || viewRecord.createdAt)}</p>
              </div>
              <button type="button" className="modal-close" onClick={() => setViewRecord(null)} aria-label="Close comparison details">×</button>
            </div>

            <div className="pcs-modal-list">
              {evaluateOptions(viewRecord.options || [], viewRecord.budget).map((opt, idx) => {
                const bd = calcPriceBreakdown(opt);
                return (
                  <div key={opt.id || idx} className={`pcs-modal-row${opt.isBestPrice ? " is-best" : ""}`}>
                    <div className="pcs-modal-row-head">
                      <div>
                        <strong>{opt.seller || `Option ${idx + 1}`}</strong>
                        {opt.brand && <small> · {opt.brand}</small>}
                      </div>
                      <div className="pcs-modal-badges">
                        {opt.isBestPrice && <span className="pcr-chip-unit">✓ Lowest</span>}
                        <span className="score-badge good">{opt.valueScore}/100</span>
                      </div>
                    </div>
                    <div className="pcs-modal-stats">
                      <span>Qty: <strong>{bd.quantity}</strong></span>
                      <span>Unit: <strong>{formatCurrency(bd.unitPrice)}</strong></span>
                      <span>Discount: <strong>−{formatCurrency(bd.discountAmount)}</strong></span>
                      <span>GST ({bd.taxRate}%): <strong>+{formatCurrency(bd.taxAmount)}</strong></span>
                      <span>Shipping: <strong>{formatCurrency(bd.shippingAmount)}</strong></span>
                      <span>Total: <strong>{formatCurrency(bd.total)}</strong></span>
                    </div>
                    <div className="pcs-modal-terms">
                      <span>Effective unit: <strong>{formatCurrency(bd.effectiveUnit)}/unit</strong></span>
                      <span>Warranty: {opt.warrantyMonths || 0} mo</span>
                      <span>Return: {opt.returnDays || 0} days</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pf-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setViewRecord(null)}>Close</button>
              <button
                type="button"
                className="btn btn-outline-teal"
                onClick={() => {
                  const res = exportComparisonPdf(viewRecord.product, recordToItems(viewRecord), viewRecord.budget || "");
                  setNotice(res.message);
                }}
              >
                Export PDF
              </button>
              <button type="button" className="btn btn-primary" onClick={() => loadSavedComparison(viewRecord)}>Load into Comparator</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
