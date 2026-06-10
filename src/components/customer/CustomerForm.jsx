import { useEffect, useState } from "react";
import "@/style/adminCustomer.css";

const EMPTY = {
  fullName: "",
  gender: "",
  dateOfBirth: "",
  nationalId: "",
  kraPin: "",
  email: "",
  mobileNumber: "",
  physicalAddress: "",
  postalAddress: "",
  nationality: "",
  maritalStatus: "",
  cifNumber: "",
  customerType: "",
  accountSince: "",
  existingCustomer: false,
  kycVerified: false,
  status: "Active",
  intakeChannel: "",
  existingFacilities: 0,
  totalExposure: "",
  repaymentRecord: "",
  lastFacility: "",
  relationshipManager: "",
  bankName: "",
  branchName: "",
  accountNumber: "",
  accountType: "",
  swiftCode: "",
};

// Required field keys (all are mandatory per backend spec)
const REQUIRED_KEYS = Object.keys(EMPTY).filter(
  (k) => !["existingCustomer", "kycVerified"].includes(k)
);

const SECTIONS = [
  {
    title: "Personal",
    fields: [
      { key: "fullName", label: "Full Name", type: "text" },
      {
        key: "gender",
        label: "Gender",
        type: "select",
        options: ["Male", "Female", "Other"],
      },
      { key: "dateOfBirth", label: "Date of Birth", type: "date" },
      { key: "nationalId", label: "National ID", type: "text" },
      { key: "kraPin", label: "KRA PIN", type: "text" },
      { key: "nationality", label: "Nationality", type: "text" },
      {
        key: "maritalStatus",
        label: "Marital Status",
        type: "select",
        options: ["Single", "Married", "Divorced", "Widowed"],
      },
    ],
  },
  {
    title: "Contact",
    fields: [
      { key: "email", label: "Email", type: "email" },
      { key: "mobileNumber", label: "Mobile Number", type: "tel" },
      { key: "physicalAddress", label: "Physical Address", type: "text", full: true },
      { key: "postalAddress", label: "Postal Address", type: "text", full: true },
    ],
  },
  {
    title: "Customer Profile",
    fields: [
      { key: "cifNumber", label: "CIF Number", type: "text" },
      {
        key: "customerType",
        label: "Customer Type",
        type: "select",
        options: ["Individual", "Corporate", "SME", "Joint"],
      },
      { key: "accountSince", label: "Account Since", type: "date" },
      {
        key: "intakeChannel",
        label: "Intake Channel",
        type: "select",
        options: ["Branch", "Mobile", "Web", "Agent", "Partner"],
      },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["Active", "Inactive", "Dormant", "Closed"],
      },
      { key: "existingCustomer", label: "Existing Customer", type: "checkbox" },
      { key: "kycVerified", label: "KYC Verified", type: "checkbox" },
      { key: "relationshipManager", label: "Relationship Manager", type: "text" },
    ],
  },
  {
    title: "Credit",
    fields: [
      { key: "existingFacilities", label: "Existing Facilities (#)", type: "number" },
      { key: "totalExposure", label: "Total Exposure", type: "text" },
      { key: "repaymentRecord", label: "Repayment Record", type: "text" },
      { key: "lastFacility", label: "Last Facility", type: "text" },
    ],
  },
  {
    title: "Banking",
    fields: [
      { key: "bankName", label: "Bank Name", type: "text" },
      { key: "branchName", label: "Branch Name", type: "text" },
      { key: "accountNumber", label: "Account Number", type: "text" },
      { key: "accountType", label: "Account Type", type: "text" },
      { key: "swiftCode", label: "SWIFT Code", type: "text" },
    ],
  },
];

function toDateInput(v) {
  if (!v) return "";
  // Accept ISO yyyy-mm-dd or yyyy-mm-ddTHH:mm:ssZ
  const s = String(v);
  return s.length >= 10 ? s.substring(0, 10) : s;
}

export default function CustomerForm({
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
      const next = { ...EMPTY };
      for (const k of Object.keys(EMPTY)) {
        if (initialValue[k] !== undefined && initialValue[k] !== null) {
          if (k === "dateOfBirth" || k === "accountSince") {
            next[k] = toDateInput(initialValue[k]);
          } else {
            next[k] = initialValue[k];
          }
        }
      }
      setValues(next);
    } else {
      setValues(EMPTY);
    }
    setErrors({});
  }, [initialValue]);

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

  const setField = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validate = () => {
    const next = {};
    for (const k of REQUIRED_KEYS) {
      const v = values[k];
      if (k === "existingFacilities") {
        if (v === "" || v === null || v === undefined || isNaN(Number(v))) {
          next[k] = "Required (number)";
        }
        continue;
      }
      if (typeof v === "string" && !v.trim()) {
        next[k] = "Required";
      } else if (v === null || v === undefined || v === "") {
        next[k] = "Required";
      }
    }
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;
    const payload = {
      ...values,
      existingFacilities: Number(values.existingFacilities) || 0,
      existingCustomer: !!values.existingCustomer,
      kycVerified: !!values.kycVerified,
    };
    onSubmit(payload);
  };

  const renderField = (f) => {
    const err = errors[f.key];
    const common = {
      id: `cf-${f.key}`,
      name: f.key,
      className: `admin-customer-input ${err ? "error" : ""}`,
      disabled: submitting,
    };

    if (f.type === "checkbox") {
      return (
        <label className="admin-customer-checkbox-row" htmlFor={common.id}>
          <input
            id={common.id}
            type="checkbox"
            checked={!!values[f.key]}
            onChange={(e) => setField(f.key, e.target.checked)}
            disabled={submitting}
          />
          <span>{f.label}</span>
        </label>
      );
    }

    if (f.type === "select") {
      return (
        <>
          <label className="admin-customer-label" htmlFor={common.id}>
            {f.label} *
          </label>
          <select
            {...common}
            value={values[f.key] ?? ""}
            onChange={(e) => setField(f.key, e.target.value)}
          >
            <option value="">Select…</option>
            {f.options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          {err && <div className="admin-customer-form-error">{err}</div>}
        </>
      );
    }

    return (
      <>
        <label className="admin-customer-label" htmlFor={common.id}>
          {f.label} *
        </label>
        <input
          {...common}
          type={f.type}
          value={values[f.key] ?? ""}
          onChange={(e) =>
            setField(
              f.key,
              f.type === "number" ? e.target.value : e.target.value
            )
          }
        />
        {err && <div className="admin-customer-form-error">{err}</div>}
      </>
    );
  };

  return (
    <div
      className="admin-customer-modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <form
        className="admin-customer-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="admin-customer-modal-header">
          <h3 className="admin-customer-modal-title">
            {initialValue ? "Edit Customer" : "Add Customer"}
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

          {SECTIONS.map((sec) => (
            <section key={sec.title} className="admin-customer-section">
              <h4 className="admin-customer-section-title">{sec.title}</h4>
              <div className="admin-customer-grid">
                {sec.fields.map((f) => (
                  <div
                    key={f.key}
                    className={`admin-customer-field ${f.full ? "full" : ""}`}
                  >
                    {renderField(f)}
                  </div>
                ))}
              </div>
            </section>
          ))}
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
            {submitting
              ? "Saving…"
              : initialValue
              ? "Save Changes"
              : "Create Customer"}
          </button>
        </div>
      </form>
    </div>
  );
}
