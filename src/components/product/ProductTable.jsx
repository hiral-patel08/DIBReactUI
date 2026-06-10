import React from "react";
import "@/style/adminProduct.css";

export default function ProductTable({
  products,
  isAdmin,
  onEdit,
  onDelete,
  sortBy,
  sortDir,
  onSort,
}) {
  const adminTitle = !isAdmin ? "Admin access required" : undefined;

  const show = (v) =>
    v === null || v === undefined || v === "" ? "—" : String(v);

  const sortIndicator = (col) => {
    if (sortBy !== col) return " ⇅";
    return sortDir === "asc" ? " ▲" : " ▼";
  };

  if (!products || products.length === 0) {
    return (
      <div className="admin-product-table-empty">No products found.</div>
    );
  }

  return (
    <div className="admin-product-table-wrapper">
      <table className="admin-product-table">
        <thead>
          <tr>

            <th
              className="admin-product-table-head admin-product-table-head-sortable"
              onClick={() => onSort && onSort("productName")}
              title="Sort by name"
            >
              Name{sortIndicator("productName")}
            </th>

            <th className="admin-product-table-head">Code</th>
            <th className="admin-product-table-head">Category</th>

            <th
              className="admin-product-table-head admin-product-table-head-sortable"
              onClick={() => onSort && onSort("productType")}
              title="Sort by type"
            >
              Type{sortIndicator("productType")}
            </th>

            <th className="admin-product-table-head">Rate</th>
            <th className="admin-product-table-head">Description</th>
            <th className="admin-product-table-head admin-product-table-actions-head">
              Actions
            </th>
          </tr>
        </thead>

        <tbody>
          {products.map((p) => (
            <tr key={p.id || p.productCode}>
              <td className="admin-product-table-cell admin-product-table-name">
                {show(p.productName)}
              </td>
              <td className="admin-product-table-cell">
                {show(p.productCode)}
              </td>
              <td className="admin-product-table-cell">
                {show(p.category)}
              </td>
              <td className="admin-product-table-cell">
                {show(p.productType)}
              </td>
              <td className="admin-product-table-cell">
                {show(p.rateType)}
              </td>
              <td className="admin-product-table-cell admin-product-table-description">
                {show(p.description)}
              </td>
              <td className="admin-product-table-cell admin-product-table-actions">
                <button
                  type="button"
                  onClick={() => onEdit(p)}
                  disabled={!isAdmin}
                  title={adminTitle || "Edit product"}
                  className={`admin-product-table-btn edit ${!isAdmin ? "disabled" : ""}`}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(p)}
                  disabled={!isAdmin}
                  title={adminTitle || "Delete product"}
                  className={`admin-product-table-btn delete ${!isAdmin ? "disabled" : ""}`}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}