import "@/style/adminCustomer.css";

const FIELD_GROUPS = {
  profile: [
    { title: "Personal", rows: [
      ["Full Name", "fullName"],
      ["Gender", "gender"],
      ["Date of Birth", "dateOfBirth", "date"],
      ["National ID", "nationalId"],
      ["KRA PIN", "kraPin"],
      ["Nationality", "nationality"],
      ["Marital Status", "maritalStatus"],
    ]},
    { title: "Contact", rows: [
      ["Email", "email"],
      ["Mobile", "mobileNumber"],
      ["Physical Address", "physicalAddress"],
      ["Postal Address", "postalAddress"],
    ]},
    { title: "Customer", rows: [
      ["CIF Number", "cifNumber"],
      ["Customer Type", "customerType"],
      ["Account Since", "accountSince", "date"],
      ["Intake Channel", "intakeChannel"],
      ["Status", "status"],
      ["Existing Customer", "existingCustomer", "bool"],
      ["KYC Verified", "kycVerified", "bool"],
      ["Relationship Manager", "relationshipManager"],
    ]},
  ],
  banking: [
    { title: "Banking Details", rows: [
      ["Bank Name", "bankName"],
      ["Branch Name", "branchName"],
      ["Account Number", "accountNumber"],
      ["Account Type", "accountType"],
      ["SWIFT Code", "swiftCode"],
    ]},
  ],
  credit: [
    { title: "Credit Profile", rows: [
      ["Existing Facilities", "existingFacilities"],
      ["Total Exposure", "totalExposure"],
      ["Repayment Record", "repaymentRecord"],
      ["Last Facility", "lastFacility"],
    ]},
  ],
};

function fmt(v, kind) {
  if (v === null || v === undefined || v === "") return "—";
  if (kind === "bool") return v ? "Yes" : "No";
  if (kind === "date") {
    try {
      return new Date(v).toLocaleDateString();
    } catch {
      return String(v);
    }
  }
  return String(v);
}

export default function CustomerProfileTab({ customer, group = "profile" }) {
  const sections = FIELD_GROUPS[group] || FIELD_GROUPS.profile;
  return (
    <div className="admin-customer-info-grid">
      {sections.map((sec) => (
        <section key={sec.title} className="admin-customer-info-card">
          <h4 className="admin-customer-info-title">{sec.title}</h4>
          <dl className="admin-customer-info-list">
            {sec.rows.map(([label, key, kind]) => (
              <div key={key} className="admin-customer-info-row">
                <dt>{label}</dt>
                <dd>{fmt(customer?.[key], kind)}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
