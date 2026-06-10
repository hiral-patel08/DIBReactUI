// src/components/Sidebar.jsx
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home, KanbanSquare, FilePlus2, PlusCircle, Files,
  Briefcase, Building2, ShieldCheck, TrendingUp, Scale, Gavel,
  CheckSquare, Coins, Send, CircleDollarSign, Users,
  ClipboardCheck, BarChart3, Lock, Package, FileText,
  ChevronRight, MessageSquare,
} from "lucide-react";

import { getInitials } from "../utils/auth";

export default function Sidebar({ user }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Read both UI shape (firstname / username) and raw API shape (firstName /
  // userId) so the sidebar works whether `user` came from localStorage or
  // from the live /flowable-service/users/current-user-profile call.
  const firstname = user?.firstname ?? user?.firstName ?? "";
  const lastname = user?.lastname ?? user?.lastName ?? "";
  const username = user?.username ?? user?.userId ?? "";

  const initials =
    user?.initials ||
    getInitials({ firstname, lastname, username }) ||
    "??";

  const groupId = user?.groups?.[0]?.id;
  const groupName = user?.groups?.[0]?.name || "Member";

  const isActive = (path) => location.pathname === path;

  const item = (path, icon, label, meta, badge, badgeClass) => (
    <div
      key={path}
      className={`sb-i${isActive(path) ? " on" : ""}`}
      onClick={() => navigate(path)}
      style={{ cursor: "pointer" }}
    >
      <span className="sb-ic">{icon}</span>
      <div className="sb-label">
        <div>{label}</div>
        {meta && <div className="sb-meta">{meta}</div>}
      </div>
      {badge && <span className={`sb-bd ${badgeClass}`}>{badge}</span>}
    </div>
  );

  const menuConfig = {
    BUSINESS_DEVELOPMENT_OFFICER: [
      { path: "/usertask_business_development_officer", icon: <Briefcase size={18} />, label: "Business Development Officer Tasks", meta: "Business Development Officer", badgeClass: "r" }
    ],
    BRANCH_MANAGER: [
      { path: "/usertask_branch_manager", icon: <Building2 size={18} />, label: "Branch Manager Tasks", meta: "Branch manager", badgeClass: "r" }
    ],
    BRANCH_MANAGER_DEPUTY: [
      { path: "/usertask_branch_manager", icon: <Building2 size={18} />, label: "Branch Manager Tasks", meta: "Branch manager", badgeClass: "r" }
    ],
    BMS: [
      { path: "/usertask_branch_manager_supervision", icon: <ShieldCheck size={18} />, label: "Branch Manager Supervision Tasks", meta: "Branch manager", badgeClass: "r" }
    ],
    RISK_CREDIT_ANALYST: [
      { path: "/usertask_risk_credit_analyst", icon: <TrendingUp size={18} />, label: "Credit Analysis Tasks", meta: "Credit Analysis", badgeClass: "r" }
    ],
    SHARIAH_OFFICER: [
      { path: "/usertask_shariah_officer", icon: <Scale size={18} />, label: "Shariah Gate Tasks", meta: "Shariah Gate", badgeClass: "a" }
    ],
    SHARIAH_SUPERVISOR: [
      { path: "/usertask_shariah_officer_supervision", icon: <Scale size={18} />, label: "Shariah Gate Supervision Tasks", meta: "Shariah Gate", badgeClass: "a" }
    ],
    BCC_MEMBER: [
      { path: "/usertask_branch_credit_committe", icon: <CheckSquare size={18} />, label: "Branch Credit Committee Tasks", meta: "Branch Credit Committee", badgeClass: "r" }
    ],
    LEGAL_OFFICER: [
      { path: "/usertask_legal_verification", icon: <Gavel size={18} />, label: "Legal Verification Tasks", meta: "Legal Verification" }
    ],
    FINANCE_OFFICER: [
      { path: "/usertask_financial_processing", icon: <Coins size={18} />, label: "Financial Processing Tasks", meta: "Financial Processing" }
    ],
    CREDIT_ADMINISTRATOR: [
      { path: "/usertask_disbursement", icon: <Send size={18} />, label: "Disbursement Tasks", meta: "Disbursement" }
    ],
    CREDIT_OFFICER: [
      { path: "/usertask_credit_officer", icon: <CircleDollarSign size={18} />, label: "Credit Officer Tasks", meta: "Credit Officer" }
    ],
    SENIOR_CREDIT_MANAGER: [
      { path: "/usertask_senior_credit_manager", icon: <CircleDollarSign size={18} />, label: "Senior Credit Manager Tasks", meta: "Senior Credit Manager" }
    ],
    CREDIT_COMMITTEE: [
      { path: "/usertask_credit_committe", icon: <Users size={18} />, label: "Credit Committee Tasks", meta: "Credit Committee" }
    ],
    FCAM: [
      { path: "/usertask_conventional_finance_credit_assessment_memo", icon: <CircleDollarSign size={18} />, label: "Finance Credit Assessment Memo Tasks", meta: "Finance Credit Assessment Memo" }
    ],
    HOCA: [
      { path: "/usertask_conventional_head_office_credit_approval", icon: <CircleDollarSign size={18} />, label: "Head Office Credit Approval Tasks", meta: "Head Office Credit Approval" }
    ],
    HOCRM: [
      { path: "/usertask_conventional_head_office_credit_risk_management", icon: <CircleDollarSign size={18} />, label: "Head Office Credit Risk Management Tasks", meta: "Head Office Credit Risk Management" }
    ],
    HCR: [
      { path: "/usertask_conventional_high_credit_review", icon: <CircleDollarSign size={18} />, label: "High Credit Review Tasks", meta: "High Credit Review" }
    ],
  };
  const roleMenus = menuConfig[groupId] || [];

  const profileActive =
    location.pathname === "/profile" ||
    location.pathname.startsWith("/profile/");

  return (
    <nav className="sb">

      {/* Overview (common for all) */}
      <div className="sb-s">Overview</div>
      {
        groupId === "CUSTOMER"
          ? item(
            "/customer-dashboard",
            <Home size={18} />,
            "Customer Dashboard",
            "Portfolio overview"
          )
          : item(
            "/dashboard",
            <Home size={18} />,
            "Dashboard",
            "Portfolio overview"
          )
      }
      {groupId !== "CUSTOMER" &&
        item(
          "/pipeline",
          <KanbanSquare size={18} />,
          "Applications Pipeline",
          "Board view · all stages"
        )
      }
      {/* {item("/products", <Package size={18} />, "Products", "Product catalog")}
      {item("/documents", <FileText size={18} />, "Documents", "Document checklist")}
      {item("/customers", <Users size={18} />, "Customers", "Customer management")} */}
      {groupId !== "CUSTOMER" &&
        item("/obligations", < Scale size={18} />, "Obligations", "Covenants & deadlines")
      }

      {groupId === "CUSTOMER" &&
        <>
          {item("/messages", <MessageSquare size={18} />, "Messages", "Secure communications")}
        </>
      }

      {/* Origination */}
      <div className="sb-s">Origination</div>
      {(groupId === "BUSINESS_DEVELOPMENT_OFFICER" || groupId === "CUSTOMER") &&
        item("/draft", <Files size={18} />, "Application Drafts", "Show user drafts")
      }

      {(groupId === "BUSINESS_DEVELOPMENT_OFFICER" || groupId === "CUSTOMER") &&
        item("/new", <PlusCircle size={18} />, "New Application", "Start origination")
      }

      {(groupId === "BUSINESS_DEVELOPMENT_OFFICER" || groupId === "CUSTOMER") &&
        item("/applications", <FilePlus2 size={18} />, "My Applications", "Active workload"
        )
      }

      {/* Dynamic Role-based Items */}
      {roleMenus.map((m) =>
        <div key={m.path}>
          {item(m.path, m.icon, m.label, m.meta, m.badge, m.badgeClass)}
        </div>
      )}

      {/* Governance (common) */}
      <div className="sb-div" />
      <div className="sb-s">Governance</div>
      {item("/audit", <ClipboardCheck size={18} />, "Audit Trail", "Immutable log")}
      {item("/reports", <BarChart3 size={18} />, "Reports & Analytics")}

      {/* Account */}
      <div className="sb-s">Account</div>
      {item("/profile", <Lock size={18} />, "Profile & Security", "Personal info · password")}

      {/* Footer (clickable -> profile) */}
      <div
        className={`sb-foot click${profileActive ? " on" : ""}`}
        onClick={() => navigate("/profile")}
        title="Open my profile"
        role="button"
      >
        <div className="sb-user">
          <div className="sb-uav">{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="sb-uname">
              {firstname || username || "Guest"}
            </div>
            <div className="sb-urole">{groupName}</div>
          </div>
          <ChevronRight
            size={14}
            color="rgba(255,255,255,0.35)"
            style={{ flexShrink: 0 }}
          />
        </div>
      </div>

    </nav>
  );
}
