import React, { useState } from "react";
import "@/style/TaskDetails.css";
import "@/style/LoanDisbursement.css";
import { useTaskDetails } from "@/hooks/useTaskDetails";
import TaskDetailsShell from "@/components/workflow/CommonComponent/TaskDetailsShell";
import DisbursementChecklistTab from "@/components/workflow/CommonComponent/DisbursementChecklistTab";
import RCAChecklist from "@/components/workflow/CommonComponent/RCAChecklist";
import AIRiskScoreTab from "@/components/workflow/CommonComponent/AIRiskScoreTab";
import ShariahComplianceTab from "../../workflow/CommonComponent/ShariahComplianceTab";
import LegalComplianceTab from "../../workflow/CommonComponent/LegalComplianceTab";
import DecisionPanel from "@/components/workflow/CommonComponent/DecisionPanel";

export default function DisbursementTaskDetails() {
  const ctx = useTaskDetails("/usertask_disbursement");

  const [checklistPayload, setChecklistPayload] = useState({});
  const [approveWithConditions, setApproveWithConditions] = useState(false);
  const [conditionsComment, setConditionsComment] = useState("");

  const isAllDone =
    checklistPayload &&
    Object.keys(checklistPayload).length > 0 &&
    Object.values(checklistPayload).every((item) => item.done === true);

  const handleApproveTask = () => {
    const finalChecklistPayload = Object.fromEntries(
      Object.entries(checklistPayload).map(([key, value]) => [
        key,
        { ...value, done: value.done ? "true" : "false" },
      ])
    );
    ctx.handleApproveTask({
      DisbursementChecklist: finalChecklistPayload,
      disbursement_approve_with_conditions: approveWithConditions,
      disbursement_approve_with_conditions_comment: conditionsComment,
    });
  };

  const approveDisabled =
    (!approveWithConditions && !isAllDone) ||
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
        <ShariahComplianceTab
          task={ctx.task}
          productName={ctx.variables?.product_name}
          productType={ctx.variables?.product_type}
          stage={ctx.task.taskDefinitionKey}
          showMessage={ctx.showMessage}
        />
      )}
      {ctx.activeTab === "legal" && (
          <LegalComplianceTab
            task={ctx.task}
            productName={ctx.variables?.product_name}
            productType={ctx.variables?.product_type}
            stage={ctx.task.taskDefinitionKey}   
         />
       )}
      {ctx.activeTab === "instruction" && (
        <>
          <DisbursementChecklistTab
            productName={ctx.variables?.product_name}
            productType={ctx.variables?.product_type}
            stage={ctx.task?.taskDefinitionKey}
            task={ctx.task}
            variables={ctx.variables}
            onChange={setChecklistPayload}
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
            stepBackVariableName="usertask_disbursement_step_back_action_reason"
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
      stepBackVariableName="usertask_disbursement_step_back_action_reason"
      approveDisabled={approveDisabled}
      decisionPanelExtra={conditionsUI}
      extraTabs={extraTabs}
    />
  );
}
