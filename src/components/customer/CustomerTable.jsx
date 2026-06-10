import "@/style/adminCustomer.css";

const show = (v) =>
  v === null || v === undefined || v === "" ? "—" : String(v);

const fmtDate = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return "—";
  }
};

export default function CustomerTable({
  items,
  page = 0,
  size = 0,
  isAdmin,
  onView,
  onEdit,
  onDelete,
}) {
  return (
    <div className="admin-customer-table-wrapper">
      <table className="admin-customer-table">
        <thead>
          <tr>
            <th className="admin-customer-th admin-customer-th-num">No.</th>
            <th className="admin-customer-th">CIF</th>
            <th className="admin-customer-th">Full Name</th>
            <th className="admin-customer-th">Mobile</th>
            <th className="admin-customer-th">Email</th>
            <th className="admin-customer-th">Type</th>
            <th className="admin-customer-th">KYC</th>
            <th className="admin-customer-th">Status</th>
            <th className="admin-customer-th">Account Since</th>
            {isAdmin && (
              <th className="admin-customer-th admin-customer-th-actions">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {items.map((c, idx) => (
            <tr key={c.id ?? c.cifNumber ?? idx} className="admin-customer-row">
              <td className="admin-customer-td admin-customer-td-num">
                {page * size + idx + 1}
              </td>
              <td className="admin-customer-td">
                <span className="admin-customer-cif">{show(c.cifNumber)}</span>
              </td>
              <td className="admin-customer-td admin-customer-td-name">
                <button
                  type="button"
                  className="admin-customer-link-btn"
                  onClick={() => onView?.(c)}
                  title="View customer details"
                >
                  {show(c.fullName)}
                </button>
              </td>
              <td className="admin-customer-td">{show(c.mobileNumber)}</td>
              <td className="admin-customer-td">{show(c.email)}</td>
              <td className="admin-customer-td">{show(c.customerType)}</td>
              <td className="admin-customer-td">
                <span
                  className={`admin-customer-badge ${
                    c.kycVerified ? "badge-yes" : "badge-no"
                  }`}
                >
                  <span className="admin-customer-badge-dot" />
                  {c.kycVerified ? "Verified" : "Pending"}
                </span>
              </td>
              <td className="admin-customer-td">
                <span
                  className={`admin-customer-badge ${
                    String(c.status).toLowerCase() === "active"
                      ? "badge-active"
                      : "badge-inactive"
                  }`}
                >
                  <span className="admin-customer-badge-dot" />
                  {show(c.status)}
                </span>
              </td>
              <td className="admin-customer-td">{fmtDate(c.accountSince)}</td>
              {isAdmin && (
                <td className="admin-customer-td">
                  <div className="admin-customer-actions">
                    <button
                      type="button"
                      className="admin-customer-view-btn"
                      onClick={() => onView?.(c)}
                      title="View"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="admin-customer-edit-btn"
                      onClick={() => onEdit?.(c)}
                      title="Edit"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="admin-customer-delete-btn"
                      onClick={() => onDelete?.(c)}
                      title="Delete"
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
