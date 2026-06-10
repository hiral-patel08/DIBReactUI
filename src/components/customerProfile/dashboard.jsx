import React, { useEffect, useState } from "react";
import "../../style/customerDashboard.css";
import { getDashboardStatsApi } from "../../api/dashboardApi";
import { getActiveProcesses } from "../../api/activeProcessInstances";

const iconPaths = {
  bell: ["M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9", "M13.73 21a2 2 0 0 1-3.46 0"],
  check: ["M22 11.08V12a10 10 0 1 1-5.93-9.14", "M22 4 12 14.01l-3-3"],
  chevron: ["M9 18l6-6-6-6"],
  fileCheck: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z", "M14 2v6h6", "M9 15l2 2 4-4"],
  file: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z", "M14 2v6h6", "M8 13h8", "M8 17h5"],
  message: ["M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z", "M8 9h8", "M8 13h5"],
  upload: ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M17 8l-5-5-5 5", "M12 3v12"],
};

function Icon({ name, className }) {
  const paths = iconPaths[name] || iconPaths.file;
  return (
    <svg
      className={className || "customer-icon"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

function Pill({ children, tone }) {
  return (
    <span className={`customer-pill customer-pill--${tone || "neutral"}`}>{children}</span>
  );
}

function Card({ children, className }) {
  return (
    <div className={`customer-card ${className || ""}`}>{children}</div>
  );
}

const applications = [
  {
    id: "DIB-MUR-2026-00128",
    product: "Murabaha Asset Financing",
    amount: "KES 4,850,000",
    stage: "Shariah Review",
    status: "In Progress",
    progress: 48,
    nextAction: "Awaiting Shariah compliance confirmation",
    updated: "Today, 10:42 AM",
    sla: "On track",
    statusClass: "customer-status--success",
  },
  {
    id: "DIB-IJR-2026-00094",
    product: "Ijara Equipment Financing",
    amount: "KES 11,200,000",
    stage: "Legal Documentation",
    status: "Action Required",
    progress: 72,
    nextAction: "Upload renewed Takaful certificate",
    updated: "Yesterday, 4:17 PM",
    sla: "Customer action pending",
    statusClass: "customer-status--warning",
  },
];

const documents = [
  { name: "National ID / Passport", status: "Verified" },
  { name: "KRA PIN Certificate", status: "Verified" },
  { name: "3 Months Bank Statements", status: "Under Review" },
  { name: "Asset Proforma Invoice", status: "Verified" },
  { name: "Takaful Certificate", status: "Required" },
];

const messages = [
  { id: "MSG-001", unread: true },
  { id: "MSG-002", unread: false },
];

export default function customerDashboard({ onNavigate }) {
  const [selectedId, setSelectedId] = useState(applications[0].id);

  const verifiedDocs = documents.filter((d) => d.status === "Verified").length;
  const actionRequired = applications.filter((a) => a.status === "Action Required").length;
  const unreadCount = messages.filter((m) => m.unread).length;
  const [stats, setStats] = useState({
    activeTasksCount: 0,
    activeProcessInstancesCount: 0,
    completedTasksCount: 0,
    completedProcessInstancesCount: 0,
    averageTasksCompletionTime: "00:00:00:00",
  });
  const [username, setUsername] = useState("");
  const [processes, setProcesses] = useState([]);
  console.log("processes is ", processes)

  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));
    console.log("authUser is ", authUser.username)
    const firstname = authUser.firstname
    const lastname = authUser.lastname
    const fullname = firstname + " " + lastname
    console.log("full name is ", fullname)


    if (authUser) {
      setUsername(authUser.username);
    }
  }, []);

  const getAssigneeFromToken = () => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.sub;
    } catch {
      return null;
    }
  };
  const assignee = getAssigneeFromToken();

  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [loading, setLoading] = useState(true);

  const userGroups =
    JSON.parse(localStorage.getItem("userGroups")) || [];

  const isCustomer = userGroups.some(
    (group) => group.id === "CUSTOMER"
  );

  const mapVariables = (variables = []) => {
    const obj = {};
    variables.forEach((v) => {
      obj[v.name] = v.value;
    });
    return obj;
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoadingDashboard(true);

        const data = await getDashboardStatsApi(assignee);

        setStats({
          activeTasksCount:
            data?.myPendingForApprovalTasksCount ?? 0,

          activeProcessInstancesCount:
            data?.myActiveProcessInstancesCount ?? 0,

          completedTasksCount:
            data?.myCompletedTasksCount ?? 0,

          completedProcessInstancesCount:
            data?.myCompletedProcessInstancesCount ?? 0,

          averageTasksCompletionTime:
            data?.myAverageTasksCompletionTime ??
            "00:00:00:00",
        });

      } catch (err) {
        console.error(err);
      } finally {
        setLoadingDashboard(false);
      }
    };

    fetchDashboard();
  }, [isCustomer, assignee]);

  const fetchProcesses = async (status = "active") => {
    try {
      setLoading(true);

      const res = await getActiveProcesses(0, 100, username, status);
      console.log("res1 is ", res)

      let data = [];

      if (status === "completed") {
        data = res.data.data || res.data.processInstances || [];
      } else {
        data = res.data.processInstances || [];
      }

      const formatted = data.map((item) => {
        console.log("item is ", item)
        const vars = mapVariables(item?.processVariables || []);
        console.log("vars is ", vars)
        const credit =
          typeof vars.creditScoreAssessment === "string"
            ? JSON.parse(vars.creditScoreAssessment)
            : vars.creditScoreAssessment || {};
        const riskValue = credit?.riskRating?.value || "-";
        return {
          ref: item?.businessKey || "-",
          customer: vars.full_name || "-",
          product: vars.product_name || "-",
          amount: vars.cost_price
            ? `KES ${Number(vars.cost_price).toLocaleString()}`
            : "-",
          rm: vars.requester || "-",
          stage: vars.currentStage || "Initiated",
          status: item?.status,
          processId: item?.processInstanceId || item?.id,
          riskValue,
          riskRating: riskValue,
          category: vars.product_type || "Conventional Financing Products",
          nextAction:
            !vars.currentStage || vars.currentStage === "Initiated"
              ? "Application submitted"
              : `Awaiting ${vars.currentStage} confirmation`
        };
      });
      console.log("formatted is ", formatted)

      console.log("data is ", data)
      setProcesses(formatted);
    } catch (error) {
      console.error("Error fetching processes:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (!username) return;

    fetchProcesses("active");
  }, [username]);

  const STAGE_CONFIG = {
    "Islamic Financing Products": {
      order: ["BDO", "BM", "RCA", "Shariah", "BCC", "Legal", "Finance", "Disburse"],
      mapping: {
        BDO: ["Business Development Officer"],
        BM: ["Branch Manager", "Branch Manager Supervision"],
        RCA: ["Risk Credit Analyst"],
        Shariah: ["Shariah Officer", "Shariah Officer Supervision"],
        BCC: ["Credit Officer", "Senior Credit Manager", "Credit Committee", "Branch Credit Committee", "Credit Approval"],
        Legal: ["Legal"],
        Finance: ["Financial"],
        Disburse: ["Disbursement"]
      }
    },

    "Conventional Financing Products": {
      order: ["BDO", "BM", "RCA", "BCC", "Legal", "Finance", "Disburse"],
      mapping: {
        BDO: ["Business Development Officer"],
        BM: ["Branch Manager", "Branch Manager Supervision"],
        RCA: ["Risk Credit Analyst"],
        BCC: ["Credit Officer", "Senior Credit Manager", "Credit Committee", "Branch Credit Committee", "Credit Approval"],
        Legal: ["Legal"],
        Finance: ["Finance"],
        Disburse: ["Disbursement"]
      }
    }
  };

  const getProgress = (stageName, category) => {
    console.log("stageName, category ", stageName, category)
    if (stageName?.toLowerCase() === "initiated") {
      return 100;
    }

    const config = STAGE_CONFIG[category];
    if (!config) return 0;

    const { mapping, order } = config;

    let stageKey = null;

    for (const key in mapping) {
      if (
        mapping[key].some(
          (s) => s.toLowerCase() === stageName?.toLowerCase()
        )
      ) {
        stageKey = key;
        break;
      }
    }

    if (!stageKey) {
      console.warn("Unknown stage:", stageName);
      return 0;
    }

    const index = order.indexOf(stageKey);

    return index !== -1
      ? ((index + 1) / order.length) * 100
      : 0;
  };

  // const stats = [
  //   { label: "Active Applications", value: String(applications.length), icon: "file", tone: "info" },
  //   { label: "Action Required", value: String(actionRequired), icon: "bell", tone: actionRequired > 0 ? "warning" : "success" },
  //   { label: "Documents Verified", value: `${verifiedDocs}/${documents.length}`, icon: "fileCheck", tone: "success" },
  //   { label: "Unread Messages", value: String(unreadCount), icon: "message", tone: unreadCount > 0 ? "warning" : "neutral" },
  // ];
  const statsCards = [
    {
      label: "Active Applications",
      value: String(stats.activeProcessInstancesCount),
      icon: "file",
      tone: "info",
    },
    {
      label: "Active Tasks",
      value: String(stats.activeTasksCount),
      icon: "bell",
      tone: "warning",
    },
    {
      label: "Completed Tasks",
      value: String(stats.completedTasksCount),
      icon: "check",
      tone: "success",
    },
    {
      label: "Completed Applications",
      value: String(stats.completedProcessInstancesCount),
      icon: "fileCheck",
      tone: "success",
    },
  ];

  const goTo = onNavigate || (() => { });

  return (
    <div className="customer-dashboard">
      <section className="customer-stats-grid">
        {statsCards.map(({ label, value, icon, tone }) => (
          <Card key={label} className="customer-stat-card">
            <div className="customer-stat-card__top">
              <div>
                <p className="customer-stat-card__label">{label}</p>
                <p className="customer-stat-card__value">{value}</p>
              </div>
              <div className="customer-stat-card__icon-wrap">
                <Icon name={icon} className="customer-icon" />
              </div>
            </div>
            <div className="customer-stat-card__bottom">
              <Pill tone={tone}>Live status</Pill>
            </div>
          </Card>
        ))}
      </section>

      <section className="customer-main-grid">
        <Card className="customer-snapshot-card">
          <div className="customer-snapshot-card__header">
            <div>
              <h2 className="customer-section-title">Application Snapshot</h2>
              <p className="customer-section-subtitle">
                Track your financing requests from submission to disbursement.
              </p>
            </div>
            <button className="customer-btn customer-btn--dark" onClick={() => goTo("apply")}>
              New application
            </button>
          </div>

          <div className="customer-app-list">
            {processes.map((app) => {

              const progress = Math.floor(
                getProgress(app.stage, app.category)
              );

              return (
                <div
                  key={app.processId}
                  className={`customer-app-item ${selectedId === app.processId
                    ? "customer-app-item--selected"
                    : ""
                    }`}
                >
                  <div className="customer-app-item__header">
                    <div>
                      <div className="customer-app-item__title-row">
                        <h3 className="customer-app-item__name">
                          {app.product}
                        </h3>

                        <span className="customer-status-badge customer-status--success">
                          {app.status || app.stage}
                        </span>
                      </div>

                      <p className="customer-app-item__meta">
                        {app.ref} &bull; {app.amount}
                      </p>
                    </div>

                    <button
                      className="customer-btn customer-btn--outline"
                      onClick={() => {
                        setSelectedId(app.processId);
                        goTo("applications");
                      }}
                    >
                      View details

                      <Icon
                        name="chevron"
                        className="customer-icon customer-icon--sm"
                      />
                    </button>
                  </div>

                  <div className="customer-progress-section">
                    <div className="customer-progress-labels">
                      <span>{app.stage}</span>
                      <span>{progress}%</span>
                    </div>

                    <div className="customer-progress-track">
                      <div
                        className="customer-progress-fill"
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="customer-app-meta-grid">
                    <div>
                      <p className="customer-meta-label">
                        Next action
                      </p>

                      <p className="customer-meta-value">
                        {app.nextAction}
                      </p>
                    </div>

                    <div>
                      <p className="customer-meta-label">
                        SLA
                      </p>

                      <p className="customer-meta-value">
                        On track
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="customer-tasks-card">
          <h2 className="customer-section-title">Priority Tasks</h2>
          <div className="customer-task-list">
            <div className="customer-task-alert">
              <Pill tone="warning">Action required</Pill>
              <h3 className="customer-task-alert__title">Upload Takaful Certificate</h3>
              <p className="customer-task-alert__body">
                Required before legal documentation can be completed.
              </p>
              <button
                className="customer-btn customer-btn--dark customer-btn--full"
                onClick={() => goTo("documents")}
              >
                Upload document
              </button>
            </div>

            <button
              className="customer-task-message-btn"
              onClick={() => goTo("messages")}
            >
              <div className="customer-task-message-btn__icon">
                <Icon name="message" className="customer-icon" />
              </div>
              <div>
                <p className="customer-task-message-btn__title">
                  {unreadCount} unread message{unreadCount === 1 ? "" : "s"}
                </p>
                <p className="customer-task-message-btn__sub">From Credit Administration</p>
              </div>
            </button>
          </div>
        </Card>
      </section>
    </div>
  );
}