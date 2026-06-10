import { useEffect } from "react";
import "@/style/adminCustomer.css";

export default function CustomerDeleteDialog({
  customer,
  deleting,
  error,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !deleting) onCancel();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onCancel, deleting]);

  return (
    <div
      className="admin-customer-modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="admin-customer-confirm"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="admin-customer-confirm-title">Delete customer?</h3>
        <p className="admin-customer-confirm-text">
          This will permanently delete{" "}
          <strong>{customer?.fullName || customer?.cifNumber}</strong>{" "}
          {customer?.cifNumber && (
            <span className="admin-customer-cif-pill">{customer.cifNumber}</span>
          )}
          . This action cannot be undone.
        </p>

        {error && <div className="admin-customer-error">{error}</div>}

        <div className="admin-customer-confirm-actions">
          <button
            type="button"
            className="admin-customer-btn cancel"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="admin-customer-btn danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
