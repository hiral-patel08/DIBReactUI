import { useCallback, useEffect, useState } from "react";
import {
  getCustomerObligationsByCifApi,
  updateObligationApi,
  deleteObligationApi,
} from "../../api/searchCustomer";
import ObligationFormModal from "./ObligationFormModal";
import "@/style/adminCustomer.css";

const fmtMoney = (v) => {
  if (v === null || v === undefined || v === "") return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
};

export default function CustomerObligationsTab({ cifNumber }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const load = useCallback(async () => {
    if (!cifNumber) return;
    setLoading(true);
    setError("");
    try {
      const data = await getCustomerObligationsByCifApi(cifNumber);
      setItems(Array.isArray(data) ? data : data?.content || []);
    } catch (e) {
      setError(e?.message || "Failed to load obligations");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [cifNumber]);

  useEffect(() => {
    load();
  }, [load]);

  const totals = items.reduce(
    (acc, o) => {
      acc.outstanding += Number(o.outstanding) || 0;
      acc.monthly += Number(o.monthlyCommitment) || 0;
      return acc;
    },
    { outstanding: 0, monthly: 0 }
  );

  const handleEdit = (o) => {
    setEditing(o);
    setSubmitError("");
  };

  const handleSubmit = async (values) => {
    if (!editing?.id) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      await updateObligationApi(editing.id, values);
      setEditing(null);
      setToast("Obligation updated.");
      await load();
    } catch (e) {
      setSubmitError(e?.message || "Update failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteItem?.id) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteObligationApi(deleteItem.id);
      setDeleteItem(null);
      setToast("Obligation deleted.");
      await load();
    } catch (e) {
      setDeleteError(e?.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  if (!cifNumber) {
    return (
      <div className="admin-customer-empty">
        This customer has no CIF number, so obligations cannot be loaded.
      </div>
    );
  }

  return (
    <div>
      {/* Toast / errors */}
      {toast && <div className="admin-customer-toast success">{toast}</div>}
      {error && <div className="admin-customer-error">{error}</div>}

      {/* Summary */}
      <div className="admin-customer-stats">
        <div className="admin-customer-stat">
          <div className="admin-customer-stat-label">Total obligations</div>
          <div className="admin-customer-stat-value">{items.length}</div>
        </div>
        <div className="admin-customer-stat">
          <div className="admin-customer-stat-label">Total outstanding</div>
          <div className="admin-customer-stat-value">
            {fmtMoney(totals.outstanding)}
          </div>
        </div>
        <div className="admin-customer-stat">
          <div className="admin-customer-stat-label">Monthly commitment</div>
          <div className="admin-customer-stat-value">
            {fmtMoney(totals.monthly)}
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="admin-customer-filter-bar">
        <div className="admin-customer-cif-info">
          CIF: <strong>{cifNumber}</strong>
        </div>
        <button
          type="button"
          className="admin-customer-refresh-btn"
          onClick={load}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="admin-customer-loading">Loading obligations…</div>
      ) : items.length === 0 ? (
        <div className="admin-customer-empty">
          No obligations found for this customer.
        </div>
      ) : (
        <div className="admin-customer-table-wrapper">
          <table className="admin-customer-table">
            <thead>
              <tr>
                <th className="admin-customer-th">Lender</th>
                <th className="admin-customer-th">Facility Type</th>
                <th className="admin-customer-th">Outstanding</th>
                <th className="admin-customer-th">Monthly Commitment</th>
                <th className="admin-customer-th">Source</th>
                <th className="admin-customer-th">Status</th>
                <th className="admin-customer-th admin-customer-th-actions">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((o) => (
                <tr key={o.id} className="admin-customer-row">
                  <td className="admin-customer-td admin-customer-td-name">
                    {o.lender || "—"}
                  </td>
                  <td className="admin-customer-td">{o.facilityType || "—"}</td>
                  <td className="admin-customer-td">
                    {fmtMoney(o.outstanding)}
                  </td>
                  <td className="admin-customer-td">
                    {fmtMoney(o.monthlyCommitment)}
                  </td>
                  <td className="admin-customer-td">{o.source || "—"}</td>
                  <td className="admin-customer-td">
                    <span
                      className={`admin-customer-badge ${
                        String(o.status).toLowerCase() === "active"
                          ? "badge-active"
                          : "badge-inactive"
                      }`}
                    >
                      <span className="admin-customer-badge-dot" />
                      {o.status || "—"}
                    </span>
                  </td>
                  <td className="admin-customer-td">
                    <div className="admin-customer-actions">
                      <button
                        type="button"
                        className="admin-customer-edit-btn"
                        onClick={() => handleEdit(o)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-customer-delete-btn"
                        onClick={() => {
                          setDeleteError("");
                          setDeleteItem(o);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit modal */}
      {editing && (
        <ObligationFormModal
          initialValue={editing}
          submitting={submitting}
          submitError={submitError}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      )}

      {/* Delete confirmation */}
      {deleteItem && (
        <div
          className="admin-customer-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => !deleting && setDeleteItem(null)}
        >
          <div
            className="admin-customer-confirm"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="admin-customer-confirm-title">Delete obligation?</h3>
            <p className="admin-customer-confirm-text">
              This will permanently delete the{" "}
              <strong>{deleteItem.facilityType}</strong> obligation with{" "}
              <strong>{deleteItem.lender}</strong>. This cannot be undone.
            </p>
            {deleteError && (
              <div className="admin-customer-error">{deleteError}</div>
            )}
            <div className="admin-customer-confirm-actions">
              <button
                type="button"
                className="admin-customer-btn cancel"
                onClick={() => setDeleteItem(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-customer-btn danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
