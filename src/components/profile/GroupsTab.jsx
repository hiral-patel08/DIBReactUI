import { Users as UsersIcon, ShieldCheck } from "lucide-react";

const ROLE_DESCRIPTIONS = {
  BUSINESS_DEVELOPMENT_OFFICER:
    "Originates new financing applications and manages the customer relationship through the early stages.",
  BRANCH_MANAGER:
    "Reviews and approves applications at the branch level. Owns SLAs and team allocation.",
  BRANCH_MANAGER_DEPUTY:
    "Acts on behalf of the Branch Manager when delegated. Same approval scope.",
  BMS:
    "Branch Manager Supervision — second-line supervisory review for branch decisions.",
  RISK_CREDIT_ANALYST:
    "Performs credit analysis, risk scoring, and recommends limits or rejections.",
  SHARIAH_OFFICER:
    "Reviews Islamic financing applications for Shariah compliance.",
  SHARIAH_OFFICER_SUPERVISION:
    "Senior Shariah review and supervisory sign-off on compliance verdicts.",
  BRANCH_CREDIT_COMMITTEE:
    "Branch-level credit committee review and approval for in-scope facilities.",
  LEGAL_OFFICER:
    "Conducts legal verification of customer documentation and security.",
  FINANCE_OFFICER:
    "Owns financial processing and validation prior to disbursement.",
  CREDIT_ADMINISTRATOR:
    "Disburses approved facilities and manages post-approval administration.",
  CREDIT_OFFICER:
    "Frontline credit decisioning for assigned applications.",
  SENIOR_CREDIT_MANAGER:
    "Senior credit review and approval for higher-value facilities.",
  CREDIT_COMMITTEE:
    "Head office credit committee review and approval.",
  FCAM:
    "Finance Credit Assessment Memo authoring and review.",
  HOCA:
    "Head Office Credit Approval — top-level approval authority.",
  HOCRM:
    "Head Office Credit Risk Management oversight and policy enforcement.",
  HCR:
    "High Credit Review committee for large or sensitive exposures.",
};

export default function GroupsTab({ groups }) {
  const safeGroups = Array.isArray(groups) ? groups : [];

  return (
    <div className="up-panel">
      <div className="up-panel-head">
        <div>
          <div
            className="up-panel-title"
            style={{ display: "flex", alignItems: "center", gap: 8 }}
          >
            <UsersIcon size={16} color="var(--blue)" /> Groups & Roles
          </div>
          <div className="up-panel-sub">
            The groups you belong to determine which workflows and tasks you
            can access.
          </div>
        </div>
        <span className="up-chip">
          {safeGroups.length} {safeGroups.length === 1 ? "Group" : "Groups"}
        </span>
      </div>

      <div className="up-panel-body">
        {safeGroups.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "36px 0 8px",
              color: "var(--tm)",
            }}
          >
            <ShieldCheck
              size={32}
              color="#cbd5e1"
              style={{ marginBottom: 8 }}
            />
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ts)" }}>
              No groups assigned
            </div>
            <div style={{ fontSize: 12, marginTop: 4 }}>
              Contact an administrator to request the access you need.
            </div>
          </div>
        ) : (
          <div className="up-roles-grid">
            {safeGroups.map((g, i) => {
              const id = g?.id || g?.code || `GROUP_${i + 1}`;
              const name = g?.name || prettify(id);
              const desc =
                g?.description ||
                ROLE_DESCRIPTIONS[id] ||
                "Workflow access group.";
              return (
                <div className="up-role-card" key={id + i}>
                  <div className="up-role-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="up-role-name">{name}</div>
                    <div className="up-role-id">{id}</div>
                    <div className="up-role-desc">{desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function prettify(s) {
  return String(s || "")
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
