import React from "react";

/**
 * Shared decision panel rendered inside the "details" tab of every task.
 * Handles: step-back comment banner, action comment textarea, step-back dropdown, and action buttons.
 *
 * Props:
 *  task, variables, localVariables, getVariableValue
 *  comment, setComment, MAX_LENGTH, isCommentValid
 *  decisionReason, setDecisionReason, sentBackList
 *  handleApproveTask, handleRejectTask, handleSendBackTask
 *  stepBackVariableName   - e.g. "usertask_branch_manager_step_back_action_reason"
 *  approveDisabled        - additional disable condition for the Approve button (optional)
 *  rejectDisabled         - additional disable condition for the Reject button (optional)
 *  extraContent           - JSX rendered before the action comment (e.g. conditions toggle, checklist)
 */
export default function DecisionPanel({
  task,
  variables,
  localVariables,
  getVariableValue,
  comment,
  setComment,
  MAX_LENGTH,
  isCommentValid,
  decisionReason,
  setDecisionReason,
  sentBackList,
  handleApproveTask,
  handleRejectTask,
  handleSendBackTask,
  stepBackVariableName,
  approveDisabled = false,
  rejectDisabled = false,
  extraContent = null,
}) {
  return (
    <div>
      {/* Optional extra content (e.g. approve-with-conditions toggle, checklist summary) */}
      {extraContent}

      {/* Step-back comment (read-only banner if task was previously sent back) */}
      {stepBackVariableName && variables[stepBackVariableName] && (
        <div className={`textarea-wrapper ${!task.assignee ? "disabled" : ""}`}>
          <label style={{ margin: "0px" }}>Step Back Comment</label>
          <textarea
            className="custom-textarea"
            value={variables[stepBackVariableName] || ""}
            rows={4}
            readOnly
          />
        </div>
      )}

      {/* Action comment */}
      <div className={`textarea-wrapper ${!task.assignee ? "disabled" : ""}`}>
        <label style={{ margin: "0px" }}>Action Comment</label>
        {task?.endTime ? (
          <textarea
            className="custom-textarea"
            value={getVariableValue(localVariables, "action_reason") || ""}
            rows={4}
            readOnly
          />
        ) : (
          <>
            <textarea
              placeholder={task.assignee ? "Explain the reason..." : "⚠️ Please claim..."}
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, MAX_LENGTH))}
              rows={4}
              disabled={!task.assignee}
              className="custom-textarea"
            />
            {task.assignee && comment.length > 0 && comment.trim().length < 20 && (
              <small style={{ color: "red" }}>
                Minimum 20 characters required ({comment.trim().length}/20)
              </small>
            )}
          </>
        )}
      </div>

      {/* Step-back dropdown + action read-only */}
      <div className="form-controls-row">
        <div className={`dropdown-wrapper ${!task.assignee ? "disabled" : ""}`}>
          <label htmlFor="decision-reason">Step Back</label>
          {task?.endTime ? (
            <input
              type="text"
              className="custom-input-readonly"
              value={getVariableValue(localVariables, "step_back_to") || "-"}
              readOnly
            />
          ) : (
            <select
              className="fis"
              style={{ marginTop: 4 }}
              value={decisionReason}
              onChange={(e) => setDecisionReason(e.target.value)}
              disabled={!task.assignee}
            >
              <option value="">-- Select a Step Back --</option>
              {sentBackList.map((opt) => (
                <option key={opt.taskDefinitionKey} value={opt.taskDefinitionKey}>
                  {opt.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {task?.endTime && (
          <div className={`dropdown-wrapper ${!task.assignee ? "disabled" : ""}`}>
            <label style={{ margin: "0px" }}>Action</label>
            <input
              type="text"
              className="custom-input-readonly"
              value={getVariableValue(localVariables, "action") || ""}
              readOnly
            />
          </div>
        )}

        <div className={`dropdown-wrapper ${!task.assignee ? "disabled" : ""}`} />
      </div>

      {/* Action buttons */}
      {task.assignee && !task.endTime && (
        <div className="decision-card">
          <h3>Task Description</h3>
          <p>{task.description}</p>
          <div className="button-group">
            <button
              disabled={!task.assignee || !isCommentValid || !!decisionReason || approveDisabled}
              onClick={() => handleApproveTask()}
              className="btn-action approve"
            >
              Approve
            </button>
            <button
              disabled={!task.assignee || !isCommentValid || !!decisionReason || rejectDisabled}
              onClick={() => handleRejectTask()}
              className="btn-action reject"
            >
              Reject
            </button>
            <button
              disabled={!task.assignee || !decisionReason || !isCommentValid}
              onClick={handleSendBackTask}
              className="btn-action defer"
            >
              Send Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
