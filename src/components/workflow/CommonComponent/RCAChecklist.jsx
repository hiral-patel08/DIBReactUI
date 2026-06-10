import "@/style/RCAChecklist.css";
import { useEffect, useState } from "react";
import { getChecklist } from "@/api/checklistApi";

export default function RCAChecklist({
  task,
  productName,
  productType,
  stage,
  onChecklistChange,
  localVariables
}) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const isTaskCompleted = !!task?.endTime;

  console.log("task is ", task);
  const processVariables = task?.processVariables || [];
  const variables = Object.fromEntries(
    task.processVariables?.map(v => [v.name, v.value]) || []
  );
  
  const approveWithConditionsComment =
    variables.RCA_approve_with_conditions_comment ||
    variables.usertask_conventional_risk_credit_analyst_RCA_approve_with_conditions_comment;
  
  const approveWithConditions =
    variables.RCA_approve_with_conditions ??
    variables.usertask_conventional_risk_credit_analyst_RCA_approve_with_conditions;

  console.log("ALL VARIABLES =", variables);
  console.log("RCA COMMENT =", variables.RCA_approve_with_conditions_comment);
  console.log("RCA CONDITION =", variables.RCA_approve_with_conditions);

  const checklistVarName =
    productType === "Islamic Financing Products"
      ? "usertask_risk_credit_analyst_RCAchecklist"
      : "usertask_conventional_risk_credit_analyst_RCAchecklist";

  const checklistVar = processVariables.find(
    item => item.name === checklistVarName
  );

  const checklistData =
    Array.isArray(checklistVar?.value)
      ? checklistVar.value.flat()
      : [];

  const groupsFromChecklist = [
    {
      title: "RCA Checklist",
      items: (checklistData || []).map((entry, index) => ({
        id: entry?.item?.id || index,
        label: entry?.item?.label || "",
        checked: entry?.item?.checked || false,
        variable: entry?.item?.variable || "",
      }))
    }
  ];
  console.log("groupsFromChecklist is ", groupsFromChecklist);

  // ✅ FETCH + PREFILL CHECKLIST
  useEffect(() => {
    const fetchChecklist = async () => {
      try {
        if (!productName || !productType || !stage) return;

        const res = await getChecklist(productName, productType, stage);

        const formatted = (res.categories || []).map(cat => ({
          title: cat.categoryName,
          items: cat.items.map(item => ({
            id: item.id,
            label: item.question,
            mandatory: item.mandatory,
            variable: item.variable,
          }))
        }));

        setGroups(formatted);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchChecklist();
  }, [productName, productType, stage, task]);

  // ✅ SEND DATA ONLY IF TASK ACTIVE
  useEffect(() => {
    if (!onChecklistChange || isTaskCompleted) return;

    const checkedItems = groups
      .flatMap((group) => group.items)
      .map((item) => ({
        id: item.id,
        label: item.label,
        variable: item.variable,
        checked: item.checked || false,
        mandatory: item.mandatory || false,
      }));

    const isComplete = groups
      .flatMap(g => g.items)
      .filter(i => i.mandatory)
      .every(i => i.checked);

    onChecklistChange({
      checkedItems,
      isComplete
    });
  }, [groups, isTaskCompleted]);

  // ✅ TOGGLE (LOCK AFTER COMPLETION)
  const toggleCheck = (id) => {
    if (isTaskCompleted) return;

    setGroups(prev =>
      prev.map(group => ({
        ...group,
        items: group.items.map(item =>
          item.id === id ? { ...item, checked: !item.checked } : item
        )
      }))
    );
  };

  // ✅ USE CORRECT SOURCE BASED ON TASK STATUS
  const activeGroups =
    (task?.endTime ||
      (task?.taskDefinitionKey !== "usertask_conventional_risk_credit_analyst" &&
        task?.taskDefinitionKey !== "usertask_risk_credit_analyst"))
      ? groupsFromChecklist
      : groups;

  // ✅ PROGRESS CALC
  const allItems = activeGroups.flatMap((g) => g.items);

  const total = allItems.length;

  const completed = allItems.filter((i) => i.checked).length;

  const percent = total
    ? Math.round((completed / total) * 100)
    : 0;

  const isChecklistComplete =
    total > 0 && allItems.every((item) => item.checked);

  // ✅ ITEM COMPONENT
  function ChecklistItem({ item }) {
    return (
      <label className={`chk-item ${isTaskCompleted ? "disabled" : ""}`}>
        <input
          type="checkbox"
          checked={item.checked}
          onChange={() => toggleCheck(item.id)}
          disabled={isTaskCompleted || !task?.assignee}
        />
        <div className="chk-label">
          {item.label}
          {item.mandatory && (
            <span className="chk-req">Required</span>
          )}
        </div>
      </label>
    );
  }

  return (
    <div className="rca-container">
      <div className="rca-left">
        <div className="card">
          <div className="card-header">
            <span>RCA Stage Checklist</span>
            <span className="badge-red">{total - completed} items open</span>
          </div>

          <div className="card-body">
            {/* 🔒 READ ONLY BANNER */}
            {isTaskCompleted && (
              <div className="alert-box blue">
                🔒 This checklist is read-only (task completed)
              </div>
            )}

            {/* PROGRESS */}
            <div className="prog-row">
              <span>Completion progress</span>
              <div className="prog-bar-bg">
                <div className="prog-fill" style={{ width: `${percent}%` }} />
              </div>
              <span>
                {completed} of {total} complete
              </span>
            </div>

            {/* ALERT */}
            {isChecklistComplete ? (
              <div className="alert-box green">
                ✓ All required checklist items completed. You can proceed.
              </div>
            ) : (
              <div className="alert-box red">
                ✗ All REQUIRED items must be checked before forwarding
              </div>
            )}

            {/* GROUPS */}
            {activeGroups.map((group, index) => (
              <div key={index}>
                <div className="chk-group-hdr">{group.title}</div>

                {group.items.map((item) => (
                  <ChecklistItem key={item.id} item={item} />
                ))}
              </div>
            ))}
            {approveWithConditionsComment && (
              <div className="textarea-container fade-in">
                <label className="input-label">
                  Approve With Conditions Comment
                </label>
                <textarea
                  className="modern-textarea"
                  value={approveWithConditionsComment}
                  readOnly
                  rows={4}
                  placeholder="Explain the conditions required for approval..."
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}