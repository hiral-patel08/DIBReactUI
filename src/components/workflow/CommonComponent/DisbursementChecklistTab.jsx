import React, { useEffect, useState } from "react";
import { getChecklist } from "@/api/checklistApi";
import "@/style/DisbursementChecklistTab.css";

function generateAmortizationSchedule({
  loanAmount,
  annualRate,
  tenureMonths,
  emi,
}) {
  const monthlyRate = annualRate / 12 / 100;
  let balance = loanAmount;
  const schedule = [];

  for (let month = 1; month <= tenureMonths; month++) {
    const interest = +(balance * monthlyRate).toFixed(2);
    const principal = +(emi - interest).toFixed(2);
    const closingBalance = +(balance - principal).toFixed(2);

    schedule.push({
      month,
      openingBalance: balance,
      instalment: emi,
      interest,
      principal,
      closingBalance,
    });

    balance = closingBalance;
  }

  return schedule;
}

function calculateEMI(P, annualRate, n) {
  const r = annualRate / 12 / 100;

  return (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

export default function DisbursementChecklistTab({
  productName,
  productType,
  stage,
  task,
  variables,
  isLocked,
  isValid,
  onChange,
}) {
  const [conditions, setConditions] = useState([]);
  const [schedule, setSchedule] = useState([]);
  console.log("schedule is ", schedule);
  const [visibleCount, setVisibleCount] = useState(10);
  const loan = variables?.loanApplication || {};
  const customer = variables?.customer || {};
  const financial = loan?.financialDetails || {};


  const processVariables = task?.processVariables || [];
  console.log("processVariables is ", processVariables);

  const checklistVarName =
    productType === "Islamic Financing Products"
      ? "usertask_disbursement_DisbursementChecklist"
      : "usertask_conventional_disbursement_DisbursementChecklist";

  const checklistVar = processVariables.find(
    (item) => item.name === checklistVarName,
  );

  const checklistFromProcess = checklistVar?.value
    ? Object.values(checklistVar.value)
    : [];

  const checklistData = task?.endTime ? checklistFromProcess : conditions;
  console.log("checklistData is", checklistData);

  console.log("checklistFromProcess is ", checklistFromProcess);

  // ✅ Initialize data ONLY ONCE (prevents overwrite bug)
  useEffect(() => {
    if (conditions.length) return; // 🔥 prevent overwrite

    if (task?.endTime && checklistFromProcess.length) {
      // ✅ Completed task → use saved data
      const mapped = checklistFromProcess.map((item) => ({
        id: item.variable, // ✅ stable id
        label: item.label,
        variable: item.variable,
        type: item.type || "",
        done: item.done === true,
      }));

      setConditions(mapped);
    } else if (productName && productType && stage) {
      fetchChecklist();
    }
  }, [task]);

  useEffect(() => {
    if (!variables) return;

    const loanAmount = Number(variables?.cost_price || 0);
    const annualRate = Number(variables?.interest_rate || 14.5);
    const tenureMonths = Number(variables?.financing_tenor || 36);

    let emi = Number(variables?.emi || 0);

    // If EMI not provided → calculate
    if (!emi && loanAmount && annualRate && tenureMonths) {
      emi = calculateEMI(loanAmount, annualRate, tenureMonths);
    }

    if (!loanAmount || !tenureMonths || !emi) return;

    const result = generateAmortizationSchedule({
      loanAmount,
      annualRate,
      tenureMonths,
      emi,
    });

    setSchedule(result);
  }, [variables]);

  // ✅ Sync to parent (ONLY here)
  useEffect(() => {
    onChange && onChange(buildChecklistPayload(conditions));
  }, [conditions]);

  // ✅ Fetch checklist from API
  const fetchChecklist = async () => {
    try {
      const res = await getChecklist(productName, productType, stage);

      if (!res?.categories?.length) return;

      const flatItems = res.categories.flatMap((cat) =>
        cat.items.map((i) => ({
          id: i.variable, // ✅ FIXED (stable id)
          label: i.question,
          variable: i.variable,
          type: "",
          done: null,
        })),
      );

      setConditions(flatItems);
    } catch (err) {
      console.error("Checklist fetch error", err);
    }
  };

  // ✅ Handle TYPE change
  const handleTypeChange = (id, type) => {
    setConditions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, type } : c)),
    );
  };

  // ✅ Handle STATUS change
  const handleStatusChange = (id, value) => {
    setConditions((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, done: value === "Satisfied" } : c,
      ),
    );
  };

  // ✅ Build payload (array)
  const buildChecklistPayload = (data) => {
    return data.map((item) => ({
      variable: item.variable,
      label: item.label,
      done: item.done === true,
      type: item.type || null,
    }));
  };

  console.log("buildChecklistPayload is ", buildChecklistPayload(conditions));

  const satisfied = conditions.filter((c) => c.done).length;

  return (
    <div>
      <div className="g2">
        {/* LEFT CARD */}
        <div className="card">
          <div className="ch">
            <span className="ct">Conditions Precedent</span>
            <span className="b bA bnd">
              {satisfied} / {conditions.length} satisfied
            </span>
          </div>

          <div className="cb0">
            {/* HEADER */}
            <div className="cprow">
              <span>#</span>
              <span>Condition</span>
              <span>Type</span>
              <span>Status</span>
            </div>

            {checklistData.map((cp, index) => (
              <div key={cp.id} className="cprow">
                <span>{index + 1}</span>
                <span>{cp.label}</span>

                {/* TYPE */}
                {task?.endTime ? (
                  <span
                    className={`tag ${cp.type === "Critical" ? "tR" : "tA"}`}
                  >
                    {cp.type || "-"}
                  </span>
                ) : (
                  <select
                    className={`tag ${
                      cp.type === "Critical"
                        ? "tR"
                        : cp.type === "Standard"
                          ? "tA"
                          : ""
                    }`}
                    value={cp.type || ""}
                    onChange={(e) => handleTypeChange(cp.id, e.target.value)}
                    disabled={!!task.endTime || !task.assignee}
                  >
                    <option value="">Select Type</option>
                    <option value="Critical">Critical</option>
                    <option value="Standard">Standard</option>
                  </select>
                )}

                {/* STATUS */}
                {task?.endTime ? (
                  <span
                    className={`b ${
                      cp.done === true || cp.done === "true" || cp.done === "Y"
                        ? "bG"
                        : "bA"
                    } bnd`}
                  >
                    {cp.done === true || cp.done === "true" || cp.done === "Y"
                      ? "Satisfied"
                      : "Outstanding"}
                  </span>
                ) : (
                  <select
                  className={`b ${
                    cp.done === true
                      ? "bG"
                      : cp.done === false
                        ? "bA"
                        : ""
                  }`}
                    vvalue={
                      cp.done === true
                        ? "Satisfied"
                        : cp.done === false
                          ? "Outstanding"
                          : ""
                    }
                    onChange={(e) => handleStatusChange(cp.id, e.target.value)}
                    disabled={!!task.endTime || !task.assignee}
                  >
                    <option value="">Select Status</option>
                    <option value="Satisfied">Satisfied</option>
                    <option value="Outstanding">Outstanding</option>
                  </select>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT CARD */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="card">
            <div className="ch">
              <span className="ct">Disbursement Instruction</span>
            </div>

            <div className="cb">
              {isLocked && (
                <div className="alt alt-d" style={{ marginBottom: 12 }}>
                  🔒
                  <div>
                    <b>Blocked — Critical CPs outstanding.</b>
                    <br />
                    Satisfy all Critical conditions to enable.
                  </div>
                </div>
              )}

              <div className="fg f2" style={{ marginBottom: 12 }}>
                {[
                  { label: "Amount (KES)", value: loan?.costPrice },
                  {
                    label: "Value Date",
                    value: new Date().toLocaleDateString("en-KE", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    }),
                  },
                  { label: "Beneficiary", value: customer?.fullName },
                  { label: "CBS Integration", value: customer?.fullName },
                  { label: "Account Number", value: loan?.accountNumber },
                  { label: "Account Type", value: loan?.accountType },
                  { label: "Bank Name", value: loan?.bankName },
                  { label: "Branch Name", value: loan?.branchName },
                  { label: "Swift Code", value: loan?.swiftCode },
                ].map((field) => (
                  <div key={field.label} className="fgrp">
                    <label className="flbl">{field.label}</label>
                    <input
                      className="fi fpre"
                      value={field.value || ""}
                      disabled
                      readOnly
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="amortization-card">
        <div className="table-header-section">
          <div className="table-titles">
            <h3 className="table-title">Amortisation Schedule</h3>
            <p className="table-subtitle">Projected breakdown of payments</p>
          </div>
          <div className="table-badge-ref">
            Showing {Math.min(visibleCount, schedule.length)} of{" "}
            {schedule.length} Months
          </div>
        </div>

        <div className="table-wrapper-ref">
          <table className="amortization-table-ref">
            <thead>
              <tr>
                <th>MONTH</th>
                <th>OPENING BALANCE</th>
                <th>EMI</th>
                <th>INTEREST</th>
                <th>PRINCIPAL</th>
                <th>CLOSING BALANCE</th>
              </tr>
            </thead>
            <tbody>
              {schedule.slice(0, visibleCount).map((row) => (
                <tr key={row.month}>
                  <td className="month-cell">{row.month}</td>
                  <td className="monetary-cell">
                    KES {row.openingBalance.toLocaleString()}
                  </td>
                  <td className="emi-cell-ref monetary-cell">
                    KES {row.instalment.toLocaleString()}
                  </td>
                  <td className="monetary-cell">
                    KES {row.interest.toLocaleString()}
                  </td>
                  <td className="monetary-cell">
                    KES {row.principal.toLocaleString()}
                  </td>
                  <td className="monetary-cell font-weight-bold">
                    KES {row.closingBalance.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination-footer-ref">
            <button
              className="btn-secondary-ref"
              onClick={() => setVisibleCount((prev) => Math.max(10, prev - 10))}
              disabled={visibleCount <= 10}
            >
              Show Less
            </button>

            <button
              className="btn-primary-ref"
              onClick={() =>
                setVisibleCount((prev) => Math.min(schedule.length, prev + 10))
              }
              disabled={visibleCount >= schedule.length}
            >
              Load More
            </button>
          </div>
        </div>
      </div>
      {variables.disbursement_approve_with_conditions_comment && (
        <div className="textarea-container fade-in">
          <label className="input-label">Approve With Conditions Comment</label>
          <textarea
            className="modern-textarea"
            value={variables.disbursement_approve_with_conditions_comment}
            readOnly
            rows={4}
            placeholder="Explain the conditions required for approval..."
          />
        </div>
      )}
    </div>
  );
}
