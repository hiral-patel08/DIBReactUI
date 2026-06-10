import React from "react";
import { useTaskList } from "@/hooks/useTaskList";

/**
 * Generic task list page used by every role-specific task list.
 *
 * Props:
 *   title    - Page heading (e.g. "Branch Management")
 *   subtitle - Sub-heading (e.g. "Review and approve loan applications")
 */
export default function TaskListPage({ title, subtitle }) {
  const {
    navigate,
    filter,
    setFilter,
    filteredTasks,
    tasks,
    loading,
    searchTerm,
    setSearchTerm,
  } = useTaskList();

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="title-section">
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
        </div>
        <div className="action-bar">
          <input
            type="text"
            placeholder="Search reference or name..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="unassigned-group-tasks">Queue: My Group</option>
            <option value="assigned-tasks">Queue: My Active</option>
            <option value="completed-tasks">Archive: Completed</option>
            <option value="all-tasks">All</option>
          </select>
        </div>
      </header>

      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Total in Queue</span>
          <span className="metric-value">{tasks.length}</span>
        </div>
        <div className="metric-card warning">
          <span className="metric-label">High Risk (Grade C)</span>
          <span className="metric-value">{tasks.filter((t) => t.grade === "C").length}</span>
        </div>
        <div className="metric-card success">
          <span className="metric-label">DSCR Compliance</span>
          <span className="metric-value">
            {tasks.length
              ? Math.round(
                  (tasks.filter((t) => parseFloat(t.dscr) >= 2).length / tasks.length) * 100
                ) + "%"
              : "0%"}
          </span>
        </div>
      </div>

      <div className="table-wrapper">
        {loading ? (
          <div className="loader-container">
            <div className="spinner" />
            <p className="loading-text">Fetching loan applications...</p>
          </div>
        ) : filteredTasks.length > 0 ? (
          <table className="tbl">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Amount</th>
                <th>Stage</th>
                <th>Time in queue</th>
                <th>Segment</th>
                <th>SLA Status</th>
                <th>Assignee</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id}>
                  <td className="bold">{task.ref}</td>
                  <td>{task.customer}</td>
                  <td>{task.product}</td>
                  <td>{task.amount}</td>
                  <td style={{ color: task.scoreColor }}>{task.stage}</td>
                  <td style={{ color: task.scoreColor }}>{task.timeInQueue}</td>
                  <td style={{ color: task.scoreColor }}>{task.segment}</td>
                  <td>Not Escalated</td>
                  <td>
                    <div className="stats-cell">
                      <span>{task.assignee || "Not assigned"}</span>
                    </div>
                  </td>
                  <td><span>{task.status}</span></td>
                  <td>
                    <button
                      className="btn-view"
                      onClick={() =>
                        navigate(`/${task.taskDefinitionKey}/task/${task.id}`)
                      }
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="dashboard-empty-state">
            <div className="empty-icon-container">
              <div className="empty-glow-circle" />
              <span className="empty-emoji">📂</span>
            </div>
            <h3 className="empty-title">No applications found</h3>
            <p className="empty-subtitle">
              Your queue is currently clear. New loan applications will appear here
              automatically as they are submitted.
            </p>
            <button className="empty-refresh-btn" onClick={() => window.location.reload()}>
              Refresh Queue
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
