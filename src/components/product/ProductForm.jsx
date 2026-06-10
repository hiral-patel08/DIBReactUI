// ProductForm.jsx
import { useEffect, useState } from "react";
import "@/style/adminProduct.css";

const EMPTY = {
  productName: "",
  productCode: "",
  description: "",
  category: "",
  productType: "",
  rateType: 0,
};

export default function ProductForm({
  initialValue,
  submitting,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});


  useEffect(() => {
    if (initialValue) {
      setValues({
        productName: initialValue.productName ?? "",
        productCode: initialValue.productCode ?? "",
        description: initialValue.description ?? "",
        category: initialValue.category ?? "",
        productType: initialValue.productType ?? "",
        rateType:
          initialValue.rateType === null || initialValue.rateType === undefined
            ? 0
            : Number(initialValue.rateType),
      });
    } else {
      setValues(EMPTY);
    }
  }, [initialValue]);

  const handleChange = (field) => (e) => {
    const val =
      field === "rateType"
        ? e.target.value === ""
          ? ""
          : Number(e.target.value)
        : e.target.value;

    setValues((v) => ({ ...v, [field]: val }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!values.productName.trim())
      newErrors.productName = "Product name is required";

    if (!values.productCode.trim())
      newErrors.productCode = "Product code is required";

    if (!values.category.trim())
      newErrors.category = "Category is required";

    if (!values.productType.trim())
      newErrors.productType = "Product type is required";

    if (!values.description.trim())
      newErrors.description = "Description is required";

    if (values.rateType === "" || values.rateType === 0)
      newErrors.rateType = "Rate must be greater than 0";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    onSubmit(values);
  };

  return (
    <div
      className="admin-product-form-overlay"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <form
        className="admin-product-form-container"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h3 className="admin-product-form-title">
          {initialValue ? "Edit Product" : "Add Product"}
        </h3>

        <div className="admin-product-form-group">
          <label className="admin-product-form-label">
            Product Name *
          </label>
          <input
            type="text"
            value={values.productName}
            placeholder="Enter product name"
            onChange={handleChange("productName")}
            className={`admin-product-form-input ${errors.productName ? "error" : ""}`}
            autoFocus
          />
          {errors.productName && (
            <div className="form-error">{errors.productName}</div>
          )}
        </div>

        <div className="admin-product-form-group">
          <label className="admin-product-form-label">
            Product Code *
          </label>
          <input
            type="text"
            value={values.productCode ?? ""}
            onChange={handleChange("productCode")}
            className={`admin-product-form-input ${errors.productCode ? "error" : ""}`}
          />
          {errors.productCode && (
            <div className="form-error">{errors.productCode}</div>
          )}
        </div>

        <div className="admin-product-form-grid">
          <div>
            <label className="admin-product-form-label">
              Category *
            </label>
            <input
              type="text"
              value={values.category}
              onChange={handleChange("category")}
              className={`admin-product-form-input ${errors.category ? "error" : ""}`}
              placeholder="e.g. Shariah Compliant"
            />
            {errors.category && (
              <div className="form-error">{errors.category}</div>
            )}
          </div>

          <div>
            <label className="admin-product-form-label">
              Product Type *
            </label>
            <input
              type="text"
              value={values.productType}
              onChange={handleChange("productType")}
              className={`admin-product-form-input ${errors.productType ? "error" : ""}`}
              placeholder="e.g. Islamic Financing Products"
            />
            {errors.productType && (
              <div className="form-error">{errors.productType}</div>
            )}
          </div>
        </div>

        <div className="admin-product-form-group">
          <label className="admin-product-form-label">
            Rate per annum (%) *
          </label>
          <input
            type="number"
            min="0"
            value={values.rateType}
            onChange={handleChange("rateType")}
            className={`admin-product-form-input ${errors.rateType ? "error" : ""}`}
          />
          {errors.rateType && (
            <div className="form-error">{errors.rateType}</div>
          )}
        </div>

        <div className="admin-product-form-group">
          <label className="admin-product-form-label">
            Description *
          </label>
          <textarea
            value={values.description}
            onChange={handleChange("description")}
            rows={3}
            className={`admin-product-form-textarea ${errors.description ? "error" : ""}`}
          />
          {errors.description && (
            <div className="form-error">{errors.description}</div>
          )}
        </div>

        <div className="admin-product-form-actions">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="admin-product-form-btn cancel"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="admin-product-form-btn primary"
          >
            {submitting
              ? "Saving…"
              : initialValue
                ? "Save Changes"
                : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}