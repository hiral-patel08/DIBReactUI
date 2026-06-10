import React from "react";
import "@/style/TaskDetails.css";
import { useTaskDetails } from "@/hooks/useTaskDetails";
import TaskDetailsShell from "@/components/workflow/CommonComponent/TaskDetailsShell";
import CustomerDetailsTab from "@/components/workflow/CommonComponent/CustomerDetailsTab";

export default function BusinessDevelopmentOfficerTaskDetails() {
  const ctx = useTaskDetails("/usertask_business_development_officer");

  const extraTabs = (
    <>
      {ctx.activeTab === "customer_details" && (
        <CustomerDetailsTab variables={ctx.variables} task={ctx.task} />
      )}
    </>
  );

  return (
    <TaskDetailsShell
      {...ctx}
      stepBackVariableName="usertask_business_development_officer_step_back_action_reason"
      extraTabs={extraTabs}
    />
  );
}
