import React from "react";
import { CheckCircle2, PlusCircle, Clock, Loader2, SearchX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import TaskDetailsHeader from "./TaskDetailsHeader";
import ActiveTabButton from "./ActiveTabButton";
import HeaderDiagram from "./headerDiagram";
import OrcViewer from "./ocrViewer";
import DocumentTab from "./DocumentTab";
import AuditTab from "./AuditTab";
import DiagramTab from "./DiagramTab";
import Comment from "./PreviousCommentsTab";
import DetailsTab from "./DetailsTab";
import DecisionPanel from "./DecisionPanel";

/**
 * Generic shell for every task details page.
 *
 * Required props (from useTaskDetails hook):
 *   task, variables, localVariables, getVariableValue,
 *   fetchloading, message, setMessage, id, navigate,
 *   activeTab, setActiveTab,
 *   comment, setComment, MAX_LENGTH, isCommentValid,
 *   decisionReason, setDecisionReason, sentBackList,
 *   auditLogs, isAuditLoading, diagramUrl,
 *   handleClaimTask, handleUnclaimTask,
 *   handleApproveTask, handleRejectTask, handleSendBackTask,
 *   handleOcr, handleView, handlePreview, handleDownload,
 *   handleUploadNewVersion, handleUploadVersion,
 *   isDocsLoading, setIsDocsLoading, showMessage,
 *   previewFileURL, previewOcrContent, previewType, closeOcrViewer
 *
 * Extra/optional props:
 *   stepBackVariableName   - process variable key for the step-back comment banner
 *   approveDisabled        - extra boolean to disable approve button
 *   rejectDisabled         - extra boolean to disable reject button
 *   decisionPanelExtra     - JSX to inject above the action comment in DecisionPanel
 *   extraTabs              - JSX for additional tab content panels (rendered after standard tabs)
 */
export default function TaskDetailsShell({
  task,
  variables,
  localVariables,
  getVariableValue,
  fetchloading,
  message,
  setMessage,
  id,
  navigate,
  activeTab,
  setActiveTab,
  comment,
  setComment,
  MAX_LENGTH,
  isCommentValid,
  decisionReason,
  setDecisionReason,
  sentBackList,
  auditLogs,
  isAuditLoading,
  diagramUrl,
  handleClaimTask,
  handleUnclaimTask,
  handleApproveTask,
  handleRejectTask,
  handleSendBackTask,
  handleOcr,
  handleView,
  handlePreview,
  handleDownload,
  handleUploadNewVersion,
  handleUploadVersion,
  isDocsLoading,
  setIsDocsLoading,
  showMessage,
  previewFileURL,
  previewOcrContent,
  previewType,
  closeOcrViewer,
  stepBackVariableName,
  approveDisabled = false,
  rejectDisabled = false,
  decisionPanelExtra = null,
  extraTabs = null,
}) {
  if (fetchloading) {
    return (
      <div className="task-loading-wrapper">
        <div className="task-loading-content">
          <div className="spinner-relative">
            <Loader2 size={48} className="spinner-main" />
            <div className="spinner-outer-ring" />
          </div>
          <div className="loading-text-group">
            <h3>Initializing Application</h3>
            <p>Securely retrieving your data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="task-empty-container">
        <div className="task-empty-card">
          <div className="task-empty-icon-wrapper">
            <SearchX size={48} className="task-empty-icon" />
            <div className="task-empty-pulse" />
          </div>
          <h2 className="task-empty-title">Application Not Found</h2>
          <p className="task-empty-message">
            We couldn't find any task data associated with{" "}
            <strong>Reference: {id}</strong>. It may have been completed,
            reassigned, or the link might be expired.
          </p>
          <div className="task-empty-actions">
            <button onClick={() => navigate(-1)} className="btn-secondary">Go Back</button>
            <button onClick={() => window.location.reload()} className="btn-primary-ghost">Retry Search</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", width: "100%", height: "105vh" }}>
      <div style={{ width: previewType ? "60%" : "100%", transition: "0.3s" }}>
        <div className="details-container">
          <input
            type="file"
            id="fileUploadInput"
            style={{ display: "none" }}
            accept=".pdf,.xlsx,.doc,.docx"
            onChange={handleUploadVersion}
          />

          {message.text && (
            <div className={`message-toast ${message.type}`}>
              <div className="message-content">
                {message.type === "success" && <CheckCircle2 size={18} />}
                {message.type === "error" && <PlusCircle style={{ transform: "rotate(45deg)" }} size={18} />}
                {message.type === "warning" && <Clock size={18} />}
                <span>{message.text}</span>
              </div>
              <button className="close-toast" onClick={() => setMessage({ text: "", type: "" })}>×</button>
            </div>
          )}

          <HeaderDiagram
            processInstanceId={task?.processInstanceId}
            productType={variables?.product_type}
          />

          <TaskDetailsHeader
            variables={variables}
            handleUnclaimTask={handleUnclaimTask}
            handleClaimTask={handleClaimTask}
            task={task}
          />

          <ActiveTabButton
            setActiveTab={setActiveTab}
            activeTab={activeTab}
            task={task}
            variables={variables}
          />

          {/* Details tab (always present) */}
          {activeTab === "details" && (
            <div>
              <DetailsTab variables={variables} task={task} />
              {task?.taskDefinitionKey !== "usertask_risk_credit_analyst" &&
                task?.taskDefinitionKey !== "usertask_shariah_officer" && 
                 task?.taskDefinitionKey !== "usertask_shariah_officer_supervision" &&
                  task?.taskDefinitionKey !== "usertask_legal_verification" && 
                    task?.taskDefinitionKey !== "usertask_disbursement" && 
                    task?.taskDefinitionKey !== "usertask_conventional_legal_verification" && 
                    task?.taskDefinitionKey !==  "usertask_conventional_risk_credit_analyst" && (
                  <DecisionPanel
                    task={task}
                    variables={variables}
                    localVariables={localVariables}
                    getVariableValue={getVariableValue}
                    comment={comment}
                    setComment={setComment}
                    MAX_LENGTH={MAX_LENGTH}
                    isCommentValid={isCommentValid}
                    decisionReason={decisionReason}
                    setDecisionReason={setDecisionReason}
                    sentBackList={sentBackList}
                    handleApproveTask={handleApproveTask}
                    handleRejectTask={handleRejectTask}
                    handleSendBackTask={handleSendBackTask}
                    stepBackVariableName={stepBackVariableName}
                    approveDisabled={approveDisabled}
                    rejectDisabled={rejectDisabled}
                    extraContent={decisionPanelExtra}
                  />
                  )}
            </div>
          )}        

          {/* Standard shared tabs */}
          {activeTab === "documents" && (
            <DocumentTab
              task={task}
              processInstanceId={task.processInstanceId}
              handleView={handleView}
              handleDownload={handleDownload}
              handleOcr={handleOcr}
              handleUploadNewVersion={handleUploadNewVersion}
              isDocsLoading={isDocsLoading}
              setIsDocsLoading={setIsDocsLoading}
              showMessage={showMessage}
              handlePreview={handlePreview}
            />
          )}
          {activeTab === "audit" && (
            <AuditTab auditLogs={auditLogs} isAuditLoading={isAuditLoading} />
          )}
          {activeTab === "comments" && (
            <Comment processInstanceId={task.processInstanceId} />
          )}
          {activeTab === "diagram" && <DiagramTab diagramUrl={diagramUrl} />}

          {/* Task-specific extra tabs injected by each component */}
          {extraTabs}
        </div>
      </div>

      <OrcViewer
        fileURL={previewFileURL}
        ocrContent={previewOcrContent}
        previewType={previewType}
        onClose={closeOcrViewer}
      />
    </div>
  );
}
