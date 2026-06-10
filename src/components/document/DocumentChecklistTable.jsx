import React from "react";
import "@/style/adminDocument.css";

const formatDate = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return "—";
  }
};

export default function DocumentChecklistTable({
  items,
  isAdmin,
  page = 0,
  size = 0,
  onEdit,
  onDelete,
}) {
  return (
    <div className="admin-product-table-wrapper">
      <table className="admin-product-table admin-doc-table">
        <thead>
          <tr>
            <th className="admin-product-table-th admin-product-table-th-num">No.</th>
            <th className="admin-product-table-th">Document Type</th>
            <th className="admin-product-table-th">Product Name</th>
            <th className="admin-product-table-th">Status</th>
            <th className="admin-product-table-th">Updated</th>
            {isAdmin && (
              <th className="admin-product-table-th admin-doc-th-actions">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.id} className="admin-product-table-row">
              <td className="admin-product-table-cell admin-product-table-cell-num">
                {page * size + index + 1}
              </td>
              <td className="admin-product-table-cell admin-doc-cell-name">
                <span className="admin-doc-doctype">{item.documentType}</span>
              </td>
              <td className="admin-product-table-cell">
                <div className="admin-doc-product-cell">
                  <span className="admin-doc-product-name">
                    {item.productName || "—"}
                  </span>
                  {item.productType && (
                    <span className="admin-doc-product-type">
                      {item.productType}
                    </span>
                  )}
                </div>
              </td>
              <td className="admin-product-table-cell">
                <span
                  className={`admin-doc-badge ${
                    item.isActive ? "badge-active" : "badge-inactive"
                  }`}
                >
                  <span className="admin-doc-badge-dot" />
                  {item.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="admin-product-table-cell admin-doc-cell-date">
                {formatDate(item.updatedAt)}
              </td>
              {isAdmin && (
                <td className="admin-product-table-cell">
                  <div className="admin-product-table-actions">
                    <button
                      type="button"
                      className="admin-product-table-edit-btn"
                      onClick={() => onEdit(item)}
                      title="Edit document"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="admin-product-table-delete-btn"
                      onClick={() => onDelete(item)}
                      title="Delete document"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}