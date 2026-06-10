import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getActiveProcesses } from "../../api/activeProcessInstances";
import "../../style/MyApplications.css";
import { searchRecentProcesses } from "../../api/searchApi";


export default function MyApplications() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [filter, setFilter] = useState("active");
  const [processes, setProcesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fullname, setFullname] = useState("");

  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));
    console.log("authUser is ", authUser.username)
    const firstname = authUser.firstname
    const lastname = authUser.lastname
    const fullname = firstname + " " + lastname
    console.log("full name is ", fullname)

    if (fullname) {
      setFullname(fullname);
    }
    if (authUser) {
      setUsername(authUser.username);
    }
  }, []);

  // 🔥 Call API only when username is ready
  useEffect(() => {
    if (username) {
      fetchProcesses(filter);
    }
  }, [filter, username]);

  // 🔥 Convert processVariables array → object
  const mapVariables = (variables = []) => {
    const obj = {};
    variables.forEach((v) => {
      obj[v.name] = v.value;
    });
    return obj;
  };

  // 🔥 Fetch API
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

      setProcesses(data);
    } catch (error) {
      console.error("Error fetching processes:", error);
    } finally {
      setLoading(false);
    }
  };

  const label = filter.charAt(0).toLowerCase() + filter.slice(1);

  return (
    <div className="scr">

      {/* Header */}
      <header className="page-header">
        <div className="header-left">
          <h1>My Applications</h1>
          <p className="subtitle">
            {loading ? "Refreshing data..." : `Viewing ${filter} applications • ${processes.length} total`}
          </p>
        </div>

        <div className="header-actions">

          <div className="filter-group">
            <select
              id="status-filter"
              className="styled-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Applications</option>
              <option value="active">Active Only</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <button className="btn-primary" onClick={() => navigate("/new")}>
            <span>+</span> New Application
          </button>
        </div>
      </header>

      <div className="table-card">
        <div className="table-wrap">

          {/* Loading / Empty */}
          {loading ? (
            <div className="loader-container">
              <div className="spinner"></div>
              <p>Fetching your records...</p>
            </div>
          ) : processes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📂</div>
              <h3>No applications found</h3>
              <p>Try changing your filter or start a new application.</p>
            </div>
          ) : (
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
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {processes.map((item) => {
                  const vars = mapVariables(item.processVariables);
                  console.log("vars is ", vars);

                  const credit =
                    typeof vars.creditScoreAssessment === "string"
                      ? JSON.parse(vars.creditScoreAssessment)
                      : vars.creditScoreAssessment || {};

                  const riskRating = credit?.riskRating?.value || "-";

                  return (
                    <tr key={item.processInstanceId}>
                      <td>
                        <span className="ref">
                          {item.businessKey}
                        </span>
                      </td>

                      {/* Customer */}
                      <td className="fw">
                        {vars.full_name || vars.fullname || "-"}
                      </td>

                      {/* Product */}
                      <td>
                        <span className="tag">
                          {vars.product_name || "-"}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="mono">
                        {vars.cost_price
                          ? `KES ${Number(vars.cost_price).toLocaleString()}`
                          : "-"}
                      </td>

                      {/* Stage */}
                      <td>
                        <span className="stage-badge">
                          {vars.currentStage || "Initiated"}
                        </span>
                      </td>

                      {/* Status */}
                      <td>
                        <span
                          className={`status-badge ${item.status === "In Progress"
                            ? "status-in-progress"
                            : item.status === "Completed"
                              ? "status-completed"
                              : item.status === "Declined"
                                ? "status-declined"
                                : ""
                            }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`risk-value ${riskRating === "High"
                            ? "risk-high"
                            : riskRating === "Medium"
                              ? "risk-medium"
                              : riskRating === "Low"
                                ? "risk-low"
                                : ""
                            }`}
                        >
                          {riskRating}
                        </span>
                      </td>
                      <td>{item.startUserId}</td>

                      {/* Action */}
                      <td>
                        <button
                          className="btn link"
                          onClick={() =>
                            navigate(`/applications/${item.processInstanceId}`)
                          }
                        >
                          View →
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}