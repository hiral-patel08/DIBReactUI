import React, { useEffect, useState } from "react";
import "@/style/Pipeline.css";
import { getPipelineApi } from "@/api/applicationApi";

// ✅ Process Keys
const PROCESS_TYPES = {
  CONVENTIONAL: "process_sme_individual_conventional",
  ISLAMIC: "process_islamic_financial_org",
};

// ✅ Workload (unchanged)
const WORKLOAD = [
  { id: "AM", name: "Alice Mwangi", role: "Credit Analyst", due: 8, analysis: 4, approvals: 2, overdue: 1, mtd: "KES 64M", load: 77, color: "#0066FF" },
  { id: "BK", name: "Brian Kariuki", role: "Credit Analyst", due: 6, analysis: 3, approvals: 3, overdue: 2, mtd: "KES 48M", load: 69, color: "#6F42C1" },
  { id: "CN", name: "Charity Naliaka", role: "Credit Analyst", due: 7, analysis: 3, approvals: 2, overdue: 1, mtd: "KES 39M", load: 74, color: "#20C997" },
];

// ✅ Badge
const getProductBadge = (prodType) => {
  if (prodType === PROCESS_TYPES.ISLAMIC) {
    return <span className="prod-tag tag-islamic">Islamic</span>;
  }
  if (prodType === PROCESS_TYPES.CONVENTIONAL) {
    return <span className="prod-tag tag-conv">Conv</span>;
  }
  return null;
};

// ✅ Component
export default function Pipeline() {
  const [stages, setStages] = useState([]);
  const [selectedFlow, setSelectedFlow] = useState(PROCESS_TYPES.CONVENTIONAL);

  useEffect(() => {
    fetchPipeline();
  }, [selectedFlow]);

  const fetchPipeline = async () => {
    try {
      const res = await getPipelineApi(selectedFlow);

      console.log("API RESPONSE:", res.data);

      // ✅ DIRECTLY use tasks
      const apiData = res.data?.tasks || [];

      const mappedStages = apiData.map((stage) => ({
        id: stage.taskDefinitionKey,
        label: stage.name,
        count: stage.count,
        color: "#0066FF",
        bg: "#E8F0FE",

        items: (stage.applications || []).map((item) => ({
          ref: item.referenceId,          // ✅ FIXED KEY
          nm: item.fullname,              // ✅ FIXED KEY
          am: item.loanAmount,            // ✅ FIXED KEY
          prodType: selectedFlow,
        })),
      }));

      setStages(mappedStages);

    } catch (err) {
      console.error("Pipeline API error:", err);
    }
  };

  return (
    <div className="pipeline-view">

      {/* HEADER */}
      <div className="view-header">
        <div>
          <h1 className="view-title">Applications Pipeline</h1>
          <p className="view-subtitle">
            All stages · Live board view
          </p>
        </div>

        <div className="view-actions">
          <button className="btn-sec">Filter ▾</button>

          {/* ✅ DROPDOWN */}
          <select
            className="btn bo bxs"
            value={selectedFlow}
            onChange={(e) => setSelectedFlow(e.target.value)}
          >
            <option value={PROCESS_TYPES.CONVENTIONAL}>
              Conventional Product
            </option>
            <option value={PROCESS_TYPES.ISLAMIC}>
              Islamic Product
            </option>
          </select>

          <button className="btn-pri">+ New</button>
        </div>
      </div>

      {/* ✅ KANBAN */}
      <div className="kanban-container">
        {stages.map((stage) => (
          <div key={stage.id} className="kanban-lane">
            <div
              className="lane-header"
              style={{
                borderTop: `2px solid ${stage.color}`,
                backgroundColor: stage.bg,
              }}
            >
              <span className="lane-label">{stage.label}</span>
              <span className="lane-count">{stage.count}</span>
            </div>

            <div className="lane-content">
              {stage.items.map((item) => (
                <div key={item.ref} className="app-card">
                  <div className="card-ref">{item.ref}</div>
                  <div className="card-name">{item.nm}</div>

                  <div className="card-footer">
                    <span className="card-price">
                      KES {item.am}
                    </span>
                    {getProductBadge(item.prodType)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ✅ WORKLOAD */}
      <div className="workload-card">
        <div className="workload-card-header">
          <h3>Officer Workload</h3>
          <div className="workload-actions">
            <button className="btn-table">Export</button>
            <button className="btn-table">Buckets</button>
          </div>
        </div>

        <table className="workload-table">
          <thead>
            <tr>
              <th>OFFICER</th>
              <th>APPS DUE</th>
              <th>IN ANALYSIS</th>
              <th>APPROVALS</th>
              <th className="text-danger">OVERDUE</th>
              <th>FUNDED MTD</th>
              <th>WORKLOAD</th>
            </tr>
          </thead>

          <tbody>
            {WORKLOAD.map((officer) => (
              <tr key={officer.id}>
                <td>
                  <div className="user-cell">
                    <div
                      className="user-avatar"
                      style={{ backgroundColor: officer.color }}
                    >
                      {officer.id}
                    </div>
                    <div>
                      <div className="user-name">
                        {officer.name}
                      </div>
                      <div className="user-role">
                        {officer.role}
                      </div>
                    </div>
                  </div>
                </td>

                <td>{officer.due}</td>
                <td>{officer.analysis}</td>
                <td>{officer.approvals}</td>
                <td className="text-danger font-bold">
                  {officer.overdue}
                </td>
                <td className="font-bold">{officer.mtd}</td>

                <td>
                  <div className="progress-group">
                    <span
                      className="progress-label"
                      style={{ color: officer.color }}
                    >
                      {officer.load}%
                    </span>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${officer.load}%`,
                          backgroundColor: officer.color,
                        }}
                      />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}