import React from "react";
import "@/style/TaskDetails.css";
import { useTaskDetails } from "@/hooks/useTaskDetails";
import TaskDetailsShell from "@/components/workflow/CommonComponent/TaskDetailsShell";
import AIRiskScoreTab from "@/components/workflow/CommonComponent/AIRiskScoreTab";
import RCAChecklist from "@/components/workflow/CommonComponent/RCAChecklist";
import LegalComplianceTab from "@/components/workflow/CommonComponent/LegalComplianceTab";
import DisbursementChecklistTab from "@/components/workflow/CommonComponent/DisbursementChecklistTab";
import ShariahComplianceTab from "@/components/workflow/CommonComponent/ShariahComplianceTab";

export default function FinancialProcessingTaskDetails() {
  const ctx = useTaskDetails("/usertask_financial_processing");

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
        <DisbursementChecklistTab
          productName={ctx.variables?.product_name}
          productType={ctx.variables?.product_type}
          stage={ctx.task?.taskDefinitionKey}
          task={ctx.task}
          variables={ctx.variables}
        />
      )}
    </>
  );

  return (
    <TaskDetailsShell
      {...ctx}
      stepBackVariableName="usertask_financial_processing_step_back_action_reason"
      extraTabs={extraTabs}
    />
  );
}
