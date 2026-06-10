import React, { useState } from "react";
import { Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "@/style/NewHeader.css";
import { downloadLegalMemoApi, downloadRcaMemoApi } from "@/api/memoApi";

export default function TaskDetailsHeader({
  variables,
  task,
  handleClaimTask,
  handleUnclaimTask
}) {
  const navigate = useNavigate();
  const userGroups = JSON.parse(localStorage.getItem("userGroups") || "[]");
  const groupIds = userGroups.map(group => group.id);
  console.log("groupIds:", groupIds);
  const isBDO = groupIds.includes("BUSINESS_DEVELOPMENT_OFFICER");
  const isLegalOfficer = groupIds.includes("LEGAL_OFFICER");
  const isRcaUser = groupIds.includes("RISK_CREDIT_ANALYST");
  const [downloading, setDownloading] = useState(false);
  console.log("HEADER variables =", variables);
  console.log("HEADER task =", task);

  const handleDownloadLegalMemo = async () => {
    try {
      setDownloading(true);

      const processInstanceId = task?.processInstanceId;

      if (!processInstanceId) {
        alert("Process ID not found");
        return;
      }

      const response = await downloadLegalMemoApi(processInstanceId);

      const blob = response.data;

      let fileName = "legal_memo";
      const contentDisposition = response.headers["content-disposition"];

      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?(.+)"?/);
        if (match?.[1]) fileName = match[1];
      } else {
        fileName += ".pdf";
      }

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;

      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error(error);
      alert("Error downloading legal memo");
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadRcaMemo = async () => {
    try {
      setDownloading(true);

      const processInstanceId = task?.processInstanceId;

      if (!processInstanceId) {
        alert("Process ID not found");
        return;
      }

      const response = await downloadRcaMemoApi(processInstanceId);

      const blob = response.data;

      let fileName = "rca_memo";
      const contentDisposition = response.headers["content-disposition"];

      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?(.+)"?/);
        if (match?.[1]) fileName = match[1];
      } else {
        fileName += ".pdf";
      }

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;

      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error(error);
      alert("Error downloading RCA memo");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="header-container">

      {/* BREADCRUMB */}
      <div className="bc">
        <a onClick={() => navigate("/dashboard")}>Dashboard</a>
        <span className="bc-s">›</span>

        <a onClick={() => navigate(-1)}>Task List</a>
        <span className="bc-s">›</span>

        <span className="bc-c">
          {(task?.referenceId ||
            variables?.loanApplication?.referenceId ||
            "-")}
          {" · "}
          {(task?.name ||
            task?.groups?.[0]?.name ||
            task?.currentStage ||
            variables?.loanApplication?.currentStage ||
            "-")}
        </span>
      </div>

      {/* CLAIM BANNER */}
      <div className="claim-bar">

        {/* REF */}
        <span className="claim-ref">
          REF: {task?.referenceId || variables?.loanApplication?.referenceId ||"-"}
        </span>

        {/* NAME + META */}
        <div>
          <div className="claim-name">
            {variables.customer?.fullName || "-"}
          </div>

          <div className="claim-meta">
            Product: <b>{variables.loanApplication?.productName || "-"}</b> ·
            Group: {task.groups?.[0]?.name || task?.currentStage ||"-" } ·
            Assignee: <b>{task.assignee || "Unassigned"}</b> ·
            Requester: {task?.requesterFullName || task?.requester || variables?.loanApplication?.requesterFullName || "-"} ·
            Created: {
                task?.startTime
                  ? new Date(task.startTime).toLocaleString()
                  : task?.createTime
                    ? new Date(task?.createTime).toLocaleString()
                    : "-"
              }
          </div>
        </div>

        {/* RIGHT ACTIONS */}
        {!isBDO && (
          <div className="claim-actions">
            {/* SLA */}
            <span className="sla-badge">
              ⏱ SLA: {task?.timeSLARemaining} left
            </span>

            {/* BUTTON */}
            {!task.assignee ? (
              <button className="btn-primary" onClick={handleClaimTask}>
                Claim
              </button>
            ) : (
              !task.endTime && (
                <button className="btn-success" onClick={handleUnclaimTask}>
                  Unclaim
                </button>
              )
            )}
          </div>
        )}
        {isLegalOfficer && !task.endTime && (
          <button
            className="btn-memo"
            onClick={handleDownloadLegalMemo}
            disabled={downloading}
          >
            <Download size={18} style={{ marginRight: "6px" }} />
            {downloading ? "Downloading..." : "Legal Memo"}
          </button>
        )}
        {isRcaUser && !task.endTime && (
          <button
            className="btn-memo"
            onClick={handleDownloadRcaMemo}
            disabled={downloading}
          >
            <Download size={18} style={{ marginRight: "6px" }} />
            {downloading ? "Downloading..." : "RCA Memo"}
          </button>
        )}

      </div>
    </div>
  );
}