import { evaluateOptions, bestOption, formatCurrency, formatDate } from "../utils/compare";

export default function PurchaseHistory({ records, onOpen, onEdit, onDelete, onNavigate }) {
  return (
    <section className="section section-alt page-block" id="history">
      <div className="container">
        <div className="section-head row-between">
          <div>
            <p className="eyebrow">Purchase history</p>
            <h2>Saved purchase records</h2>
            <p className="section-lead">Records are saved to localStorage and automatically restored when you reload. Edit or delete any entry below.</p>
          </div>
          <div className="history-badges">
            <span className="storage-sync-pill" title="All records persist in your browser localStorage and load automatically on refresh">
              <span className="storage-dot" aria-hidden="true" />
              Saved in localStorage
            </span>
            <span className="count-pill">{records.length} saved</span>
            {onNavigate && (
              <button type="button" className="btn btn-secondary btn-small" onClick={() => onNavigate("history")}>Open full page</button>
            )}
          </div>
        </div>

        <div className="card records">
          {records.length === 0 ? (
            <div className="empty">
              <div className="empty-icon" aria-hidden="true">▤</div>
              <p className="empty-title">No purchase history yet</p>
              <p className="empty-text">Save a comparison or add a purchase and it will appear here for future reference.</p>
            </div>
          ) : (
            <div className="records-list">
              {records.map((r) => {
                const ev = evaluateOptions(r.options || [], r.budget);
                const win = bestOption(ev);
                return (
                  <div className="record-item" key={r.id}>
                    <div className="record-main">
                      <div className="record-name">{r.product}</div>
                      <div className="record-meta">
                        <span>{r.category || "Other"}</span>
                        {r.brand && <><span className="meta-dot" /><span>{r.brand}</span></>}
                        {r.quantity > 1 && <><span className="meta-dot" /><span>Qty {r.quantity}</span></>}
                        {r.purchaseDate && <><span className="meta-dot" /><span>Bought {r.purchaseDate}</span></>}
                        {Number(r.discount) > 0 && <><span className="meta-dot" /><span>Discount {r.discountType === "percent" ? `${r.discount}%` : formatCurrency(r.discount)}</span></>}
                        {r.paymentMethod && <><span className="meta-dot" /><span>{r.paymentMethod}</span></>}
                        <span className="meta-dot" />
                        <span>{(r.options || []).length} options</span>
                        <span className="meta-dot" />
                        <span>Total: {win ? `${formatCurrency(win.total)} (${win.seller || "Option"})` : "—"}</span>
                        <span className="meta-dot" />
                        <span>{formatDate(r.updatedAt || r.createdAt)}</span>
                      </div>
                    </div>
                    <div className="record-actions">
                      <button className="btn btn-ghost btn-small" onClick={() => onOpen(r)}>Open</button>
                      {onEdit && (
                        <button className="btn btn-secondary btn-small" onClick={() => onEdit(r)}>Edit</button>
                      )}
                      <button className="btn btn-ghost btn-small danger" onClick={() => onDelete(r.id)}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
