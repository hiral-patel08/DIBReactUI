import { useEffect, useMemo, useState } from "react";
import "@/style/adminDocument.css";

const empty = {
  productName: "",
  productType: "",
  documentType: "",
  documentTypeId: "",
  isMandatory: true,
  isActive: true,
};

export default function DocumentChecklistForm({
  initialValue,
  product,
  products = [],
  productsLoading = false,
  submitting,
  submitError,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Initialize the form
  useEffect(() => {
    if (initialValue) {
      setValues({
        productName: initialValue.productName || product?.productName || "",
        productType: initialValue.productType || product?.productType || "",
        documentType: initialValue.documentType || "",
        documentTypeId:
          initialValue.documentTypeId !== undefined &&
            initialValue.documentTypeId !== null
            ? String(initialValue.documentTypeId)
            : "",
        isMandatory: !!initialValue.isMandatory,
        isActive: !!initialValue.isActive,
      });
    } else {
      setValues({
        ...empty,
        productName: product?.productName || "",
        productType: product?.productType || "",
      });
    }
    setErrors({});
    setTouched({});
  }, [initialValue, product]);

  // Esc to close + body lock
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

  const productLookup = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      if (p?.productName) map.set(p.productName, p);
    }
    return map;
  }, [products]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({
      ...v,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleProductChange = (e) => {
    const productName = e.target.value;
    const matched = productLookup.get(productName);
    setValues((v) => ({
      ...v,
      productName,
      productType: matched?.productType || "",
    }));
  };

  const handleBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  };

  const validate = (current = values) => {
    const next = {};
    if (!current.productName?.trim()) next.productName = "Product is required";
    if (!current.productType?.trim())
      next.productType = "Product type is required";
    if (!current.documentType?.trim())
      next.documentType = "Document type is required";
    if (isEdit) {
      if (
        current.documentTypeId === "" ||
        current.documentTypeId === null ||
        current.documentTypeId === undefined ||
        isNaN(Number(current.documentTypeId))
      ) {
        next.documentTypeId = "Invalid document type ID";
      } else if (Number(current.documentTypeId) < 0) {
        next.documentTypeId = "Must be 0 or greater";
      }
    }
    return next;
  };

  // Live re-validation for already-touched fields
  useEffect(() => {
    if (Object.keys(touched).length === 0) return;
    const next = validate(values);
    const visible = Object.fromEntries(
      Object.entries(next).filter(([k]) => touched[k])
    );
    setErrors(visible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = validate(values);
    setTouched({
      productName: true,
      productType: true,
      documentType: true,
      documentTypeId: true,
    });
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      ...values,
      documentTypeId: Number(values.documentTypeId),
    });
  };

  const isEdit = !!initialValue;

  return (
    <div
      className="admin-product-form-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-doc-form-title"
      onClick={() => !submitting && onCancel()}
    >
      <form
        className="admin-product-form-container admin-doc-form"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="admin-doc-form-header">
          <div className="admin-doc-form-header-icon">📄</div>
          <div>
            <h3 id="admin-doc-form-title" className="admin-doc-form-title">
              {isEdit ? "Edit Document" : "Add Document"}
            </h3>
            <p className="admin-doc-form-subtitle">
              {isEdit
                ? "Update the document details below."
                : "Fill in the details below to add a new required document."}
            </p>
          </div>
        </div>

        <div className="admin-doc-form-body">
          {/* Product */}
          <div className="admin-doc-form-field">
            <label htmlFor="doc-form-product" className="admin-doc-form-label">
              Product <span className="admin-doc-required">*</span>
            </label>
            <select
              id="doc-form-product"
              name="productName"
              value={values.productName}
              onChange={handleProductChange}
              onBlur={handleBlur}
              disabled={productsLoading || submitting}
              className={`admin-doc-form-input ${errors.productName ? "has-error" : ""
                }`}
            >
              <option value="">
                {productsLoading
                  ? "Loading products…"
                  : "— Select a product —"}
              </option>
              {products.map((p) => (
                <option
                  key={p.id ?? p.productId ?? p.productName}
                  value={p.productName}
                >
                  {p.productName}
                  {p.productType ? ` (${p.productType})` : ""}
                </option>
              ))}
            </select>
            {errors.productName && (
              <span className="admin-doc-form-error">{errors.productName}</span>
            )}
          </div>

          {/* Product Type (auto-populated, but editable as fallback) */}
          <div className="admin-doc-form-field">
            <label htmlFor="doc-form-product-type" className="admin-doc-form-label">
              Product Type <span className="admin-doc-required">*</span>
            </label>
            <input
              id="doc-form-product-type"
              name="productType"
              value={values.productType}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={submitting}
              placeholder="Auto-filled from product"
              className={`admin-doc-form-input ${errors.productType ? "has-error" : ""
                }`}
            />
            {errors.productType && (
              <span className="admin-doc-form-error">{errors.productType}</span>
            )}
          </div>

          {/* Document Type */}
          <div className="admin-doc-form-field">
            <label htmlFor="doc-form-doctype" className="admin-doc-form-label">
              Document Type <span className="admin-doc-required">*</span>
            </label>
            <input
              id="doc-form-doctype"
              name="documentType"
              value={values.documentType}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={submitting}
              placeholder="e.g. PAN Card"
              className={`admin-doc-form-input ${errors.documentType ? "has-error" : ""
                }`}
            />
            {errors.documentType && (
              <span className="admin-doc-form-error">{errors.documentType}</span>
            )}
          </div>

          {/* Document Type ID (Edit only - Read-only) */}
          {isEdit && (
            <div className="admin-doc-form-field">
              <label htmlFor="doc-form-doctype-id" className="admin-doc-form-label">
                Document Type ID
              </label>
              <input
                id="doc-form-doctype-id"
                name="documentTypeId"
                type="number"
                value={values.documentTypeId}
                readOnly
                disabled
                className="admin-doc-form-input admin-doc-readonly"
              />
            </div>
          )}

          {/* Toggles */}
          <div className="admin-doc-form-toggles">
            <label className="admin-doc-toggle">
              <input
                type="checkbox"
                name="isMandatory"
                checked={values.isMandatory}
                onChange={handleChange}
                disabled={submitting}
              />
              <span className="admin-doc-toggle-label">
                <strong>Mandatory</strong>
                <span className="admin-doc-toggle-hint">
                  Required for this product
                </span>
              </span>
            </label>
            <label className="admin-doc-toggle">
              <input
                type="checkbox"
                name="isActive"
                checked={values.isActive}
                onChange={handleChange}
                disabled={submitting}
              />
              <span className="admin-doc-toggle-label">
                <strong>Active</strong>
                <span className="admin-doc-toggle-hint">
                  Available for use
                </span>
              </span>
            </label>
          </div>
        </div>

        {submitError && (
          <div className="admin-product-page-error admin-doc-form-submit-error">
            {submitError}
          </div>
        )}

        <div className="admin-doc-form-actions">
          <button
            type="button"
            className="admin-product-form-btn cancel"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="admin-product-form-btn save"
            disabled={submitting}
          >
            {submitting ? "Saving…" : isEdit ? "Update Document" : "Add Document"}
          </button>
        </div>
      </form>
    </div>
  );
}