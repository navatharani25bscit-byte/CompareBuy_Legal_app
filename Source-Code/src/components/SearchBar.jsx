import { useEffect, useMemo, useRef, useState } from "react";
import { searchAll } from "../utils/searchData";
import { evaluateOptions, bestOption, formatCurrency } from "../utils/compare";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "products", label: "Products" },
  { id: "brands", label: "Brands" },
  { id: "shops", label: "Shops" },
  { id: "records", label: "Saved records" },
];

const QUICK_TERMS = ["Headphones", "Laptop", "Sony", "Amazon"];

export default function SearchBar({ records, onSelectResult, variant = "hero" }) {
  const isCompact = variant === "compact";
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const results = useMemo(() => searchAll(query, records), [query, records]);

  const groups = useMemo(() => {
    const g = [];
    if (filter === "all" || filter === "products") {
      results.products.forEach((item) => g.push({ group: "Products", type: "product", item }));
    }
    if (filter === "all" || filter === "brands") {
      results.brands.forEach((item) => g.push({ group: "Brands", type: "brand", item }));
    }
    if (filter === "all" || filter === "shops") {
      results.shops.forEach((item) => g.push({ group: "Shops", type: "shop", item }));
    }
    if (filter === "all" || filter === "records") {
      results.records.forEach((item) => g.push({ group: "Saved purchase records", type: "record", item }));
    }
    return g;
  }, [results, filter]);

  useEffect(() => {
    function onDocClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function choose(entry) {
    if (!entry) return;
    onSelectResult(entry);
    setOpen(false);
    if (entry.type !== "record") setQuery(entry.item.label);
  }

  function onKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => (groups.length ? (h + 1) % groups.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (groups.length ? (h - 1 + groups.length) % groups.length : 0));
    } else if (e.key === "Enter") {
      const target = open ? (groups[highlight] || groups[0]) : groups[0];
      e.preventDefault();
      if (target) {
        choose(target);
      } else {
        setOpen(true);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const totalCount = results.products.length + results.brands.length + results.shops.length + results.records.length;

  return (
    <div className={`search-wrap${isCompact ? " search-compact" : ""}`} ref={wrapRef}>
      <form
        className="search-box"
        onSubmit={(e) => {
          e.preventDefault();
          const target = groups[highlight] || groups[0];
          if (target) choose(target);
          else setOpen(true);
        }}
        role="search"
      >
        <svg className="search-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
          <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          value={query}
          placeholder={isCompact ? "Search products, brands, shops..." : "Search products, brands, shops, or saved records..."}
          aria-label="Search products, brands, shops, or saved purchase records"
          aria-expanded={open}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setHighlight(0); }}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button type="button" className="search-clear" aria-label="Clear search" onClick={() => { setQuery(""); inputRef.current?.focus(); }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        )}
        <button
          type="button"
          className="search-btn"
          aria-label="Search"
          onClick={() => {
            if (!open) {
              setOpen(true);
              setHighlight(0);
              inputRef.current?.focus();
              return;
            }
            if (groups.length) choose(groups[highlight] || groups[0]);
            else setOpen(true);
          }}
        >
          Search
        </button>
      </form>

      {!isCompact && (
        <div className="search-quick">
          <span className="quick-label">Popular:</span>
          {QUICK_TERMS.map((term) => (
            <button key={term} type="button" className="quick-chip" onClick={() => { setQuery(term); setOpen(true); inputRef.current?.focus(); }}>
              {term}
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="search-dropdown" role="listbox">
          <div className="search-filters">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-pill ${filter === f.id ? "active" : ""}`}
                onClick={() => { setFilter(f.id); setHighlight(0); }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {groups.length === 0 ? (
            <div className="search-empty">
              <p className="search-empty-title">No matches found</p>
              <p className="search-empty-text">Try a different product, brand, or shop name, or save a comparison first to find records here.</p>
            </div>
          ) : (
            <div className="search-results">
              {groups.map((entry, idx) => {
                const showGroup = idx === 0 || groups[idx - 1].group !== entry.group;
                const itemKey = `${entry.type}-${entry.item.label}-${entry.item.id || idx}`;
                return (
                  <div key={itemKey}>
                    {showGroup && <div className="search-group-title">{entry.group}</div>}
                    <button
                      type="button"
                      className={`search-result ${highlight === idx ? "is-highlighted" : ""}`}
                      onMouseEnter={() => setHighlight(idx)}
                      onClick={() => choose(entry)}
                    >
                      <ResultIcon type={entry.type} />
                      <span className="result-copy">
                        {entry.type === "record" ? (
                          <>
                            <span className="result-title">{entry.item.product}</span>
                            <span className="result-sub">
                              {entry.item.options?.length || 0} options • Best: {(() => { const w = bestOption(evaluateOptions(entry.item.options || [], entry.item.budget)); return w ? `${w.seller || "Option"} (${formatCurrency(w.total)})` : "—"; })()}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="result-title">{entry.item.label}</span>
                            <span className="result-sub">
                              {entry.type === "product" ? entry.item.category : entry.item.hint}
                            </span>
                          </>
                        )}
                      </span>
                      <span className="result-type-tag">{entry.type === "record" ? "Record" : entry.type}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          <div className="search-footer-note">
            {totalCount} result{totalCount === 1 ? "" : "s"} • Select a result to open it in Compare
          </div>
        </div>
      )}
    </div>
  );
}

function ResultIcon({ type }) {
  if (type === "product") {
    return (
      <span className="result-icon">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M20 7 12 3 4 7v10l8 4 8-4V7Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M4 7l8 4 8-4M12 11v10" stroke="currentColor" strokeWidth="1.6"/></svg>
      </span>
    );
  }
  if (type === "brand") {
    return (
      <span className="result-icon result-icon-orange">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M4 4h9l7 7-9 9-7-7V4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/></svg>
      </span>
    );
  }
  if (type === "shop") {
    return (
      <span className="result-icon result-icon-navy">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M4 9h16l-1-5H5L4 9Zm0 0v11h16V9M9 20v-6h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </span>
    );
  }
  return (
    <span className="result-icon">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M6 3h12v18l-6-4-6 4V3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>
    </span>
  );
}
