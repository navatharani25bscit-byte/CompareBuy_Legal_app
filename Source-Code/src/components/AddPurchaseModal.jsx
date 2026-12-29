import { useEffect } from "react";
import PurchaseForm from "./PurchaseForm";

export default function AddPurchaseModal({ open, onClose, onSave, editingRecord }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const isEdit = Boolean(editingRecord);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card modal-wide" role="dialog" aria-modal="true" aria-labelledby="add-purchase-title">
        <div className="modal-head">
          <div>
            <h3 id="add-purchase-title">{isEdit ? "Edit Purchase" : "Add a Purchase"}</h3>
            <p>
              {isEdit
                ? `Editing "${editingRecord.product}". Your changes will update this saved record in localStorage.`
                : "Record your purchase details. Saved records stay in this browser."}
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close dialog">×</button>
        </div>
        <PurchaseForm
          key={editingRecord?.id || "new"}
          record={editingRecord || undefined}
          idPrefix="modal-pf"
          submitLabel={isEdit ? "Save Changes" : "Save Purchase"}
          onCancel={onClose}
          onSave={(record, isSavingEdit) => {
            onSave(record, isSavingEdit);
            onClose();
          }}
        />
      </div>
    </div>
  );
}
