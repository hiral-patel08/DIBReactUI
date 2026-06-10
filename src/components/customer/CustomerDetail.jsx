import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCustomerByIdApi } from "../../api/searchCustomer";
import CustomerProfileTab from "./CustomerProfileTab";
import CustomerObligationsTab from "./CustomerObligationsTab";
import "@/style/adminCustomer.css";

const TABS = [
  { key: "profile", label: "Profile" },
  { key: "banking", label: "Banking" },
  { key: "credit", label: "Credit" },
  { key: "obligations", label: "Obligations" },
];

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("profile");

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getCustomerByIdApi(id);
        if (active) setCustomer(data);
      } catch (e) {
        if (active) setError(e?.message || "Failed to load customer");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="admin-customer-page">
        <div className="admin-customer-loading">Loading customer…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-customer-page">
        <div className="admin-customer-error">{error}</div>
        <button
          className="admin-customer-btn cancel"
          onClick={() => navigate("/customers")}
        >
          ← Back to Customers
        </button>
      </div>
    );
  }

  if (!customer) return null;

  return (
    <div className="admin-customer-page">
      {/* Header / breadcrumbs */}
      <div className="admin-customer-detail-header">
        <button
          type="button"
          className="admin-customer-back-btn"
          onClick={() => navigate("/customers")}
        >
          ← Back to Customers
        </button>

        <div className="admin-customer-detail-hero">
          <div className="admin-customer-detail-avatar">
            {(customer.fullName || "?").charAt(0).toUpperCase()}
          </div>
          <div className="admin-customer-detail-meta">
            <h2 className="admin-customer-detail-name">
              {customer.fullName || "—"}
            </h2>
            <div className="admin-customer-detail-sub">
              <span className="admin-customer-cif-pill">
                {customer.cifNumber || "No CIF"}
              </span>
              <span className="admin-customer-detail-dot">•</span>
              <span>{customer.customerType || "—"}</span>
              <span className="admin-customer-detail-dot">•</span>
              <span
                className={`admin-customer-badge ${
                  String(customer.status).toLowerCase() === "active"
                    ? "badge-active"
                    : "badge-inactive"
                }`}
              >
                <span className="admin-customer-badge-dot" />
                {customer.status || "—"}
              </span>
              {customer.kycVerified && (
                <span className="admin-customer-badge badge-yes">
                  <span className="admin-customer-badge-dot" />
                  KYC Verified
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-customer-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`admin-customer-tab ${tab === t.key ? "active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab body */}
      <div className="admin-customer-tab-body">
        {tab === "profile" && (
          <CustomerProfileTab customer={customer} group="profile" />
        )}
        {tab === "banking" && (
          <CustomerProfileTab customer={customer} group="banking" />
        )}
        {tab === "credit" && (
          <CustomerProfileTab customer={customer} group="credit" />
        )}
        {tab === "obligations" && (
          <CustomerObligationsTab cifNumber={customer.cifNumber} />
        )}
      </div>
    </div>
  );
}
