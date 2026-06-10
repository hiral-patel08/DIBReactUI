import React, { useState } from "react";
import "@/style/TaskDetails.css";
import { useTaskDetails } from "@/hooks/useTaskDetails";
import TaskDetailsShell from "@/components/workflow/CommonComponent/TaskDetailsShell";
import ShariahComplianceTab from "@/components/workflow/CommonComponent/ShariahComplianceTab";
import RCAChecklist from "@/components/workflow/CommonComponent/RCAChecklist";
import AIRiskScoreTab from "@/components/workflow/CommonComponent/AIRiskScoreTab";
import DecisionPanel from "@/components/workflow/CommonComponent/DecisionPanel";

export default function ShariahGateTaskDetails() {
  const ctx = useTaskDetails("/usertask_shariah_officer");

  const [CHECKLIST_ITEMS, setChecklistItems] = useState([]);
  const [checklistAnswers, setChecklistAnswers] = useState([]);
  const [approveWithConditions, setApproveWithConditions] = useState(false);
  const [conditionsComment, setConditionsComment] = useState("");

  const isChecklistComplete =
    checklistAnswers.length === CHECKLIST_ITEMS.length &&
    CHECKLIST_ITEMS.length > 0 &&
    checklistAnswers.every((ans) => ans === "Y");

  const handleApproveTask = () => {
    const checklistPayload = CHECKLIST_ITEMS.reduce((acc, item, index) => {
      acc[item.label] = checklistAnswers[index] === "Y" ? "Yes" : "No";
      return acc;
    }, {});
  
    ctx.handleApproveTask({
      SGchecklist: checklistPayload,
      SG_approve_with_conditions: approveWithConditions,
      SG_approve_with_conditions_comment: conditionsComment,
    });
  };

  const approveDisabled =
    (!approveWithConditions && !isChecklistComplete) ||
    (approveWithConditions && conditionsComment.trim().length < 20);

  const conditionsUI = !ctx.task?.endTime && (
    <div className="conditions-section">
      <div className={`checkbox-card ${approveWithConditions ? "active" : ""}`}>
        <label className="checkbox-container">
          <input
            type="checkbox"
            checked={approveWithConditions}
            disabled={!ctx.task?.assignee}
            onChange={(e) => setApproveWithConditions(e.target.checked)}
          />
          <span className="checkbox-label">Approve with Conditions</span>
        </label>
      </div>
      {approveWithConditions && (
        <div className="textarea-container fade-in">
          <label className="input-label">Approve With Conditions Comment</label>
          <textarea
            className="modern-textarea"
            value={conditionsComment}
            onChange={(e) => setConditionsComment(e.target.value)}
            rows={4}
            placeholder="Explain the conditions required for approval..."
          />
        </div>
      )}
    </div>
  );

  const extraTabs = (
    <>
      {ctx.activeTab === "ai_analysis" && <AIRiskScoreTab task={ctx.task} />}
      {ctx.activeTab === "rca_checklist" && (
        <RCAChecklist
          productName={ctx.variables.product_name}
          productType={ctx.variables.product_type}
          stage={ctx.task.taskDefinitionKey}
          task={ctx.task}
        />
      )}
      {ctx.activeTab === "shariah_compliance" && (
      <>
        <ShariahComplianceTab
          task={ctx.task}
          productName={ctx.variables?.product_name}
          productType={ctx.variables?.product_type}
          stage={ctx.task.taskDefinitionKey}
          handleChecklistAnswer={(index, val) => {
            const next = [...checklistAnswers];
            next[index] = val;
            setChecklistAnswers(next);
          }}
          setChecklistAnswers={setChecklistAnswers}
          checklistAnswers={checklistAnswers}
          setChecklistItems={setChecklistItems}
          CHECKLIST_ITEMS={CHECKLIST_ITEMS}
          showMessage={ctx.showMessage}
        />

        <DecisionPanel
          task={ctx.task}
          variables={ctx.variables}
          localVariables={ctx.localVariables}
          getVariableValue={ctx.getVariableValue}
          comment={ctx.comment}
          setComment={ctx.setComment}
          MAX_LENGTH={ctx.MAX_LENGTH}
          isCommentValid={ctx.isCommentValid}
          decisionReason={ctx.decisionReason}
          setDecisionReason={ctx.setDecisionReason}
          sentBackList={ctx.sentBackList}
          handleApproveTask={handleApproveTask}
          handleRejectTask={ctx.handleRejectTask}
          handleSendBackTask={ctx.handleSendBackTask}
          stepBackVariableName="usertask_shariah_officer_step_back_action_reason"
          approveDisabled={approveDisabled}
          extraContent={conditionsUI}
        />
      </>
    )}
    </>
  );

  return (
    <TaskDetailsShell
      {...ctx}
      handleApproveTask={handleApproveTask}
      stepBackVariableName="usertask_shariah_officer_step_back_action_reason"
      approveDisabled={approveDisabled}
      decisionPanelExtra={conditionsUI}
      extraTabs={extraTabs}
    />
  );
}
