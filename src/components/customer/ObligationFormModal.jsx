import { useEffect, useState } from "react";
import "@/style/adminCustomer.css";

const EMPTY = {
  cifNumber: "",
  lender: "",
  facilityType: "",
  outstanding: 0,
  monthlyCommitment: 0,
  source: "",
  status: "Active",
};

const STATUS_OPTIONS = ["Active", "Closed", "Default", "Restructured"];

export default function ObligationFormModal({
  initialValue,
  submitting,
  submitError,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialValue) {
      setValues({
        cifNumber: initialValue.cifNumber ?? "",
        lender: initialValue.lender ?? "",
        facilityType: initialValue.facilityType ?? "",
        outstanding:
          initialValue.outstanding === null ||
          initialValue.outstanding === undefined
            ? 0
            : Number(initialValue.outstanding),
        monthlyCommitment:
          initialValue.monthlyCommitment === null ||
          initialValue.monthlyCommitment === undefined
            ? 0
            : Number(initialValue.monthlyCommitment),
        source: initialValue.source ?? "",
        status: initialValue.status ?? "Active",
      });
    } else {
      setValues(EMPTY);
    }
    setErrors({});
  }, [initialValue]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !submitting) onCancel();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onCancel, submitting]);

  const setField = (k, v) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    setErrors((prev) => ({ ...prev, [k]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!values.cifNumber?.trim()) next.cifNumber = "Required";
    if (!values.lender?.trim()) next.lender = "Required";
    if (!values.facilityType?.trim()) next.facilityType = "Required";
    if (!values.source?.trim()) next.source = "Required";
    if (!values.status?.trim()) next.status = "Required";
    if (values.outstanding === "" || isNaN(Number(values.outstanding)))
      next.outstanding = "Must be a number";
    if (
      values.monthlyCommitment === "" ||
      isNaN(Number(values.monthlyCommitment))
    )
      next.monthlyCommitment = "Must be a number";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit({
      ...values,
      outstanding: Number(values.outstanding),
      monthlyCommitment: Number(values.monthlyCommitment),
    });
  };

  return (
    <div
      className="admin-customer-modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <form
        className="admin-customer-modal admin-customer-modal-sm"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="admin-customer-modal-header">
          <h3 className="admin-customer-modal-title">
            {initialValue?.id ? "Edit Obligation" : "Add Obligation"}
          </h3>
          <button
            type="button"
            className="admin-customer-modal-close"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="admin-customer-modal-body">
          {submitError && (
            <div className="admin-customer-error">{submitError}</div>
          )}

          <div className="admin-customer-grid">
            <div className="admin-customer-field">
              <label className="admin-customer-label">CIF Number *</label>
              <input
                type="text"
                className={`admin-customer-input ${
                  errors.cifNumber ? "error" : ""
                }`}
                value={values.cifNumber}
                onChange={(e) => setField("cifNumber", e.target.value)}
                disabled={submitting}
              />
              {errors.cifNumber && (
                <div className="admin-customer-form-error">
                  {errors.cifNumber}
                </div>
              )}
            </div>

            <div className="admin-customer-field">
              <label className="admin-customer-label">Lender *</label>
              <input
                type="text"
                className={`admin-customer-input ${
                  errors.lender ? "error" : ""
                }`}
                value={values.lender}
                onChange={(e) => setField("lender", e.target.value)}
                disabled={submitting}
              />
              {errors.lender && (
                <div className="admin-customer-form-error">{errors.lender}</div>
              )}
            </div>

            <div className="admin-customer-field">
              <label className="admin-customer-label">Facility Type *</label>
              <input
                type="text"
                className={`admin-customer-input ${
                  errors.facilityType ? "error" : ""
                }`}
                value={values.facilityType}
                onChange={(e) => setField("facilityType", e.target.value)}
                disabled={submitting}
                placeholder="e.g. Term Loan, Overdraft"
              />
              {errors.facilityType && (
                <div className="admin-customer-form-error">
                  {errors.facilityType}
                </div>
              )}
            </div>

            <div className="admin-customer-field">
              <label className="admin-customer-label">Source *</label>
              <input
                type="text"
                className={`admin-customer-input ${
                  errors.source ? "error" : ""
                }`}
                value={values.source}
                onChange={(e) => setField("source", e.target.value)}
                disabled={submitting}
                placeholder="e.g. CRB, Internal"
              />
              {errors.source && (
                <div className="admin-customer-form-error">{errors.source}</div>
              )}
            </div>

            <div className="admin-customer-field">
              <label className="admin-customer-label">Outstanding *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className={`admin-customer-input ${
                  errors.outstanding ? "error" : ""
                }`}
                value={values.outstanding}
                onChange={(e) => setField("outstanding", e.target.value)}
                disabled={submitting}
              />
              {errors.outstanding && (
                <div className="admin-customer-form-error">
                  {errors.outstanding}
                </div>
              )}
            </div>

            <div className="admin-customer-field">
              <label className="admin-customer-label">
                Monthly Commitment *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className={`admin-customer-input ${
                  errors.monthlyCommitment ? "error" : ""
                }`}
                value={values.monthlyCommitment}
                onChange={(e) =>
                  setField("monthlyCommitment", e.target.value)
                }
                disabled={submitting}
              />
              {errors.monthlyCommitment && (
                <div className="admin-customer-form-error">
                  {errors.monthlyCommitment}
                </div>
              )}
            </div>

            <div className="admin-customer-field">
              <label className="admin-customer-label">Status *</label>
              <select
                className={`admin-customer-input ${
                  errors.status ? "error" : ""
                }`}
                value={values.status}
                onChange={(e) => setField("status", e.target.value)}
                disabled={submitting}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {errors.status && (
                <div className="admin-customer-form-error">{errors.status}</div>
              )}
            </div>
          </div>
        </div>

        <div className="admin-customer-modal-footer">
          <button
            type="button"
            className="admin-customer-btn cancel"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="admin-customer-btn primary"
            disabled={submitting}
          >
            {submitting ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
