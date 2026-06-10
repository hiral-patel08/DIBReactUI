import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  getDashboardStatsApi,
  getRecentApplicationsApi,
  getPipelineByUserApi,
} from "../api/dashboardApi";
import { searchRecentProcesses } from "../api/searchApi";
import "../style/dashboard.css";
import { getHeaderFlowAPI } from "../api/headerFlowApi";

// import "../style/applicationSnapshot.css";
export default function Dashboard() {
  const navigate = useNavigate();
  const [recentApps, setRecentApps] = useState([]);
  console.log("recentApps is ", recentApps)
  const [groupID, setGroupID] = useState([]);
  const isCustomer = groupID?.includes("CUSTOMER");
  console.log("groupID is ", groupID)
  const [statsLoading, setStatsLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(true);
  const [searchValue, setSearchValue] = useState("");
  const [headerFlows, setHeaderFlows] = useState({});
  const mapVariables = (variables = []) => {
    const obj = {};
    variables.forEach((v) => {
      obj[v.name] = v.value;
    });
    return obj;
  };
  const [stats, setStats] = useState({
    activeTasksCount: 0,
    activeProcessInstancesCount: 0,
    completedTasksCount: 0,
    completedProcessInstancesCount: 0,
    averageTasksCompletionTime: "00:00:00:00",
  });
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
  const [prevStats, setPrevStats] = useState(null);
  const getPercentageChange = (current, previous) => {
    if (!previous || previous === 0) return "0%";
    const change = ((current - previous) / previous) * 100;
    return `${change > 0 ? "+" : ""}${change.toFixed(1)}%`;
  };
  const getTimeChange = (current, previous) => {
    if (!previous || current === previous) return "0%";
    const parseTime = (t) => {
      const [dd, hh, mm, ss] = t.split(":").map(Number);
      return ((dd * 24 + hh) * 60 + mm) * 60 + ss;
    };
    const curr = parseTime(current);
    const prev = parseTime(previous);
    if (prev === 0) return "0%";
    const change = ((curr - prev) / prev) * 100;
    return {
      value: `${Math.abs(change).toFixed(0)}%`,
      type: change > 0 ? "down" : "up",
    };
  };
  const timeChange = getTimeChange(
    stats.averageTasksCompletionTime,
    prevStats?.averageTasksCompletionTime
  );
  const pipelineProgress = stats.activeProcessInstancesCount
    ? (stats.completedProcessInstancesCount / stats.activeProcessInstancesCount) * 100
    : 0;
  const pendingProgress = stats.activeTasksCount
    ? (stats.completedTasksCount / stats.activeTasksCount) * 100
    : 0;
  const completedProgress = stats.completedTasksCount
    ? Math.min((stats.completedTasksCount / 50) * 100, 100)
    : 0;
  const avgTimeProgress =
    stats.averageTasksCompletionTime !== "00:00:00:00" ? 70 : 0;


  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setStatsLoading(true);
        const data = await getDashboardStatsApi(assignee);
        setPrevStats(stats);

        if (isCustomer) {
          // ✅ CUSTOMER → use "my" fields
          setStats({
            activeTasksCount: data?.myPendingForApprovalTasksCount ?? 0,
            activeProcessInstancesCount: data?.myActiveProcessInstancesCount ?? 0,
            completedTasksCount: data?.myCompletedTasksCount ?? 0,
            completedProcessInstancesCount:
              data?.myCompletedProcessInstancesCount ?? 0,
            averageTasksCompletionTime:
              data?.myAverageTasksCompletionTime ?? "00:00:00:00",
          });
        } else {
          // ✅ OTHER USERS → use normal fields
          setStats({
            activeTasksCount: data?.activeTasksCount ?? 0,
            activeProcessInstancesCount: data?.activeProcessInstancesCount ?? 0,
            completedTasksCount: data?.completedTasksCount ?? 0,
            completedProcessInstancesCount:
              data?.completedProcessInstancesCount ?? 0,
            averageTasksCompletionTime:
              data?.averageTasksCompletionTime ?? "00:00:00:00",
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setStatsLoading(false);
      }
    };
    if (groupID.length === 0) return;

    fetchDashboard();
  }, [assignee, groupID]);

  useEffect(() => {
    const fetchHeaderFlows = async () => {
      try {
        const results = {};

        await Promise.all(
          recentApps.map(async (app) => {
            if (!app.processId) return;

            try {
              const data = await getHeaderFlowAPI(app.processId);
              results[app.processId] = data;
            } catch (err) {
              console.error("Header flow error:", err);
            }
          })
        );

        setHeaderFlows(results);

      } catch (err) {
        console.error("Error fetching header flows:", err);
      }
    };

    if (recentApps.length > 0) {
      fetchHeaderFlows();
    }
  }, [recentApps]);

  useEffect(() => {
    const userGroups = JSON.parse(localStorage.getItem("userGroups"));
    if (userGroups) {
      const groupIds = userGroups.map((group) => group.id);
      setGroupID(groupIds);
    }
  }, []);
  const [selectedFlow, setSelectedFlow] = useState("islamic");
  const [pipelineData, setPipelineData] = useState({});
  const [pipelineLoading, setPipelineLoading] = useState(false);
  const processMap = {
    islamic: "process_islamic_financial_org",
    conventional: "process_sme_individual_conventional",
  };
  useEffect(() => {
    const fetchPipeline = async () => {
      try {
        setPipelineLoading(true);
        const data = await getPipelineByUserApi(processMap[selectedFlow]);
        setPipelineData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setPipelineLoading(false);
      }
    };
    fetchPipeline();
  }, [selectedFlow]);
  useEffect(() => {
    const fetchRecentApps = async () => {
      try {
        setAppsLoading(true);
        const recentData = await getRecentApplicationsApi();
        console.log("recentData is ", recentData)
        const processes =
          recentData?.processInstances ||
          recentData?.data?.processInstances ||
          [];
        const sorted = [...processes].sort(
          (a, b) => new Date(b?.startTime || 0) - new Date(a?.startTime || 0)
        );
        const formatted = sorted.map((item) => {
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
        setRecentApps(formatted);
      } catch (err) {
        console.error("Recent apps error:", err);
      } finally {
        setAppsLoading(false);
      }
    };
    fetchRecentApps();
  }, []);

  const STAGE_CONFIG = {
    "Islamic Financing Products": {
      order: ["BDO", "BM", "RCA", "Shariah", "BCC", "Legal", "Finance", "Disburse"],
      mapping: {
        BDO: ["Business Development Officer"],
        BM: ["Branch Manager", "Branch Manager Supervision"],
        RCA: ["Risk Credit Analyst"],
        Shariah: ["Shariah Officer", "Shariah Officer Supervision"],
        BCC: ["Credit Officer", "Senior Credit Manager", "Credit Committee", "Branch Credit Committee"],
        Legal: ["Legal Verification"],
        Finance: ["Financial Processing"],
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

  const overallProgress =
    recentApps.length > 0
      ? recentApps.reduce((sum, app) => {
        return sum + getProgress(app.stage, app.category);
      }, 0) / recentApps.length
      : 0;

  const handleSearch = async () => {
    try {
      setAppsLoading(true);
      let segment = "";
      let referenceId = "";
      if (searchValue.startsWith("DIB")) {
        referenceId = searchValue;
      } else {
        segment = searchValue;
      }
      const data = await searchRecentProcesses(segment, referenceId);
      const processes =
        data?.processInstances || data?.data?.processInstances || data || [];
      const formatted = processes.map((item) => {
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
        };
      });
      setRecentApps(formatted);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setAppsLoading(false);
    }
  };

  return (
    <div className="scr">
      <div className="ph">
        <div>
          <div className="ph-t">Operations Dashboard</div>
          <div className="ph-s">
            Thursday 19 Mar 2026 · DIB Bank Kenya · All Products
          </div>
        </div>
        <div className="ph-a">
          {(groupID?.includes("BUSINESS_DEVELOPMENT_OFFICER") ||
            groupID?.includes("CUSTOMER")) && (
              <button className="btn bp bsm" onClick={() => navigate("/new")}>
                + New Application
              </button>
            )}
        </div>
      </div>
      {/* ====== STATS ROW ====== */}
      <div className="sr">
        <div className="sc2">
          <div className="sc2-top">
            <div
              className="sc2-ico"
              style={{ background: "#EBF3FF", fontSize: 20 }}
            >
              📋
            </div>
            <span className="sc2-delta du">
              {getPercentageChange(
                stats.activeProcessInstancesCount,
                prevStats?.activeProcessInstancesCount
              )}
            </span>
          </div>
          <div className="sc2-v">{stats.activeProcessInstancesCount}</div>
          <div className="sc2-l">Active Task</div>
          <div className="sc2-bw">
            <div
              className="sc2-b"
              style={{
                width: `${pipelineProgress}%`,
                background: "var(--blue)",
              }}
            />
          </div>
          <div className="sc2-bl">
            <span>Processed: {pipelineProgress.toFixed(0)}%</span>
            <span>Target: {stats.activeProcessInstancesCount}</span>
          </div>
        </div>
        <div className="sc2">
          <div className="sc2-top">
            <div
              className="sc2-ico"
              style={{ background: "var(--amberl)", fontSize: 20 }}
            >
              ⏱
            </div>
            <span className="sc2-delta dw">
              {getPercentageChange(
                stats.activeTasksCount,
                prevStats?.activeTasksCount
              )}
            </span>
          </div>
          <div className="sc2-v">{stats.activeTasksCount}</div>
          <div className="sc2-l">Pending Approval</div>
          <div className="sc2-bw">
            <div
              className="sc2-b"
              style={{
                width: `${pendingProgress}%`,
                background: "var(--amberv)",
              }}
            />
          </div>
          <div className="sc2-bl">
            <span>{stats.activeTasksCount} pending</span>
            <span>{pendingProgress.toFixed(0)}%</span>
          </div>
        </div>
        <div className="sc2">
          <div className="sc2-top">
            <div
              className="sc2-ico"
              style={{ background: "var(--greenl)", fontSize: 20 }}
            >
              ☑️
            </div>
            <span className="sc2-delta du">
              {getPercentageChange(
                stats.completedTasksCount,
                prevStats?.completedTasksCount
              )}
            </span>
          </div>
          <div className="sc2-v">{stats.completedTasksCount}</div>
          <div className="sc2-l">Completed Tasks</div>
          <div className="sc2-bw">
            <div
              className="sc2-b"
              style={{
                width: `${completedProgress}%`,
                background: "var(--greenv)",
              }}
            />
          </div>
          <div className="sc2-bl">
            <span>Completed</span>
            <span>{completedProgress.toFixed(0)}%</span>
          </div>
        </div>
        <div className="sc2">
          <div className="sc2-top">
            <div
              className="sc2-ico"
              style={{ background: "var(--purplel)", fontSize: 20 }}
            >
              📈
            </div>
            <span
              className={`sc2-delta ${timeChange.type === "down" ? "ddn" : "du"
                }`}
            >
              {timeChange.type === "down" ? "↓" : "↑"} {timeChange.value}
            </span>
          </div>
          <div className="sc2-v">{stats.averageTasksCompletionTime}</div>
          <div className="sc2-l">Avg Completion Time</div>
          <div className="sc2-bw">
            <div
              className="sc2-b"
              style={{
                width: `${avgTimeProgress}%`,
                background: "var(--purple)",
              }}
            />
          </div>
          <div className="sc2-bl">
            <span>This week</span>
            <span>{stats.averageTasksCompletionTime}</span>
          </div>
        </div>
      </div>
      {/* ====== PIPELINE + SLA ALERTS ====== */}
      <div className="g2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div
            className="ch"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span
              className="ct"
              style={{ fontSize: "14px", fontWeight: "500", color: "#64748b" }}
            >
              Pipeline by Stage
            </span>
            <select
              className="minimal-select"
              value={selectedFlow}
              onChange={(e) => setSelectedFlow(e.target.value)}
            >
              <option value="islamic">Islamic Product</option>
              <option value="conventional">Conventional Product</option>
            </select>
          </div>
          <div className="cb">
            {pipelineLoading ? (
              <div>Loading...</div>
            ) : (
              Object.entries(pipelineData).map(([label, count], index) => {
                const total = Object.values(pipelineData).reduce(
                  (a, b) => a + b,
                  0
                );
                const pct = total ? (count / total) * 100 : 0;
                const colors = [
                  "var(--blue)",
                  "var(--greenv)",
                  "var(--purple)",
                  "var(--amberv)",
                  "var(--teal)",
                ];
                return (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{ fontSize: 11, color: "var(--ts)", width: 180 }}
                    >
                      {label}
                    </span>
                    <div
                      style={{
                        flex: 1,
                        height: 18,
                        background: "var(--page)",
                        borderRadius: 4,
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: 18,
                          background: colors[index % colors.length],
                          borderRadius: 4,
                          display: "flex",
                          alignItems: "center",
                          paddingLeft: 8,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: "#fff",
                          }}
                        >
                          {count}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
        <div className="card">
          <div className="ch">
            <span className="ct">SLA Alerts</span>
            <span className="b bR">3 breaching</span>
          </div>
          <div className="cb0">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Stage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="lnk" onClick={() => navigate("/approvals")}>
                  <td>
                    <b
                      style={{
                        fontFamily: '"DM Mono",monospace',
                        color: "var(--blue)",
                        fontSize: 11,
                      }}
                    >
                      DIB-MUR-00138
                    </b>
                  </td>
                  <td>
                    <span className="tag tR">Approval L2</span>
                  </td>
                  <td>S. Odhiambo</td>
                  <td
                    style={{
                      color: "var(--red)",
                      fontWeight: 700,
                      fontFamily: '"DM Mono",monospace',
                    }}
                  >
                    +18h !
                  </td>
                </tr>
                <tr className="lnk">
                  <td>
                    <b
                      style={{
                        fontFamily: '"DM Mono",monospace',
                        color: "var(--blue)",
                        fontSize: 11,
                      }}
                    >
                      DIB-IJA-00129
                    </b>
                  </td>
                  <td>
                    <span className="tag tA">Credit Analysis</span>
                  </td>
                  <td>P. Wanjiku</td>
                  <td
                    style={{
                      color: "var(--amber)",
                      fontWeight: 700,
                      fontFamily: '"DM Mono",monospace',
                    }}
                  >
                    +6h
                  </td>
                </tr>
                <tr className="lnk">
                  <td>
                    <b
                      style={{
                        fontFamily: '"DM Mono",monospace',
                        color: "var(--blue)",
                        fontSize: 11,
                      }}
                    >
                      DIB-TL-00121
                    </b>
                  </td>
                  <td>
                    <span className="tag tA">Legal</span>
                  </td>
                  <td>Legal Team</td>
                  <td
                    style={{
                      color: "var(--amber)",
                      fontWeight: 700,
                      fontFamily: '"DM Mono",monospace',
                    }}
                  >
                    +2h
                  </td>
                </tr>
                <tr className="lnk" onClick={() => navigate("/credit")}>
                  <td>
                    <b
                      style={{
                        fontFamily: '"DM Mono",monospace',
                        color: "var(--blue)",
                        fontSize: 11,
                      }}
                    >
                      DIB-MUR-00142
                    </b>
                  </td>
                  <td>
                    <span className="tag tB">Credit Analysis</span>
                  </td>
                  <td>J. Mwangi</td>
                  <td
                    style={{
                      color: "var(--green)",
                      fontWeight: 700,
                      fontFamily: '"DM Mono",monospace',
                    }}
                  >
                    14h left ✓
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ====== APPLICATION SNAPSHOT (NEW) ====== */}
      <div className="db-snapshot-card" style={{ marginBottom: 16 }}>
        <div className="db-snapshot-header">
          <div>
            <div className="db-snapshot-title">Application Snapshot</div>
            <div className="db-snapshot-subtitle">
              Track your financing requests from submission to disbursement.
            </div>
          </div>
        </div>
        <div className="db-snapshot-list">
          {recentApps.map((app) => {
            console.log("app is ", app);

            const progress = getProgress(app.stage, app.category);

            return (   // ✅ THIS WAS MISSING
              <div key={app.ref} className="db-app-card">
                <div className="db-app-row">
                  <div className="db-app-titleblock">
                    <div className="db-app-name">
                      {app.product}
                      <span
                        className={
                          app.status === "Declined"
                            ? "db-badge db-badge-declined"
                            : app.status === "completed"
                              ? "db-badge db-badge-completed"
                              : "db-badge db-badge-action"
                        }
                      >
                        {app.status}
                      </span>
                    </div>

                    <div className="db-app-meta">
                      {app.ref} &middot; {app.amount}
                    </div>
                  </div>

                  {groupID?.includes("BUSINESS_DEVELOPMENT_OFFICER") && (
                    <button
                      className="db-app-viewbtn"
                      type="button"
                      onClick={() => navigate(`/applications/${app.processId}`)}
                    >
                      View details
                      <span className="db-app-viewbtn-arrow">›</span>
                    </button>
                  )}
                </div>

                <div className="db-progress-row">
                  <span className="db-progress-stage">{app.stage}</span>
                  <span className="db-progress-pct">
                    {Math.round(progress)}%
                  </span>
                </div>

                <div className="db-progress-track">
                  <div
                    className="db-progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="db-detail-grid">
                  <div className="db-detail-cell">
                    <div className="db-detail-label">Next action</div>
                    <div className="db-detail-value">{app.nextAction}</div>
                  </div>
                  {/* <div className="db-detail-cell">
                    <div className="db-detail-label">Last update</div>
                    <div className="db-detail-value">{app.lastUpdate}</div>
                  </div> */}
                  <div className="db-detail-cell">
                    <div className="db-detail-label">SLA</div>
                    <div className="db-detail-value">On track</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
{/* ====== RECENT APPLICATIONS ====== */ }
{/* <div className="card">
  <div
    className="search-group"
    style={{ display: "flex", gap: "10px", marginBottom: "10px" }}
  >
    <input
      type="text"
      placeholder="Search by Segment or Reference ID"
      value={searchValue}
      onChange={(e) => setSearchValue(e.target.value)}
      className="styled-input"
      onKeyDown={(e) => {
        if (e.key === "Enter") handleSearch();
      }}
    />
    <button className="btn-primary" onClick={handleSearch}>
      Search
    </button>
    <button
      className="btn-outline"
      onClick={() => {
        setSearchValue("");
        window.location.reload();
      }}
    >
      Reset
    </button>
  </div>
  <div className="ch">
    <span className="ct">Recent Applications</span>
    <div style={{ display: "flex", gap: 6 }}>
      <button
        className="btn bp bxs"
        onClick={() => navigate("/applications")}
      >
        View All →
      </button>
    </div>
  </div>
  <div style={{ overflowX: "auto" }}>
    <table className="tbl">
      <thead>
        <tr>
          <th>Reference</th>
          <th>Customer</th>
          <th>Product</th>
          <th>Amount (KES)</th>
          <th>Stage</th>
          <th>Status</th>
          <th>Risk</th>
          <th>RM</th>
        </tr>
      </thead>
      <tbody>
        {appsLoading ? (
          <tr>
            <td colSpan="8" style={{ textAlign: "center" }}>
              Loading...
            </td>
          </tr>
        ) : recentApps.length === 0 ? (
          <tr>
            <td colSpan="8" style={{ textAlign: "center" }}>
              No results found
            </td>
          </tr>
        ) : (
          recentApps.map((app) => (
            <tr key={app.ref}>
              <td>{app.ref}</td>
              <td>
                <div>{app.customer}</div>
              </td>
              <td>{app.product}</td>
              <td>{app.amount}</td>
              <td>
                <span className="stage-badge">{app.stage}</span>
              </td>
              <td>
                <span
                  className={`status-badge ${app.status === "In Progress"
                    ? "status-in-progress"
                    : app.status === "Completed"
                      ? "status-completed"
                      : app.status === "Declined"
                        ? "status-declined"
                        : ""
                    }`}
                >
                  {app.status}
                </span>
              </td>
              <td>
                <span
                  className={`risk-value ${app.riskValue === "High"
                    ? "risk-high"
                    : app.riskValue === "Medium"
                      ? "risk-medium"
                      : app.riskValue === "Low"
                        ? "risk-low"
                        : ""
                    }`}
                >
                  {app.riskRating}
                </span>
              </td>
              <td>{app.rm}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
</div> */}