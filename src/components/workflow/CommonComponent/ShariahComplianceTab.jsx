import React, { useState, useEffect } from "react";
import "@/style/DetailsTab.css";
import { getChecklist } from "@/api/checklistApi";
import {
    getProductNamesByTypeApi,
    updateProcessVariablesApi
} from "@/api/productApi";

export default function ShariahComplianceTab({
  task,
  handleChecklistAnswer = () => {},
  setChecklistAnswers = () => {},
  checklistAnswers = [],
  setChecklistItems = () => {},
  CHECKLIST_ITEMS = [],
  showMessage,
}) {
  const [username, setUsername] = useState("");
  const [fullname, setFullname] = useState("");

  const today = new Date().toLocaleDateString("en-KE");

  // ✅ Convert process variables
  const variables = Object.fromEntries(
    task.processVariables?.map((v) => [v.name, v.value]) || [],
  );
  console.log("variables is ", variables);

  const localVariables = task.taskLocalVariables;

  // ✅ Convert SGchecklist object → array
  const sgChecklistList =
    typeof variables.SGchecklist === "object"
      ? Object.entries(variables.SGchecklist).map(([label, value]) => ({
          label,
          value,
        }))
      : [];
  console.log("sgChecklistList is ", sgChecklistList);

  const canUpdateProduct =
  task?.taskDefinitionKey === "usertask_shariah_officer" &&
  !!task?.assignee &&
  !task?.endTime;

  // ✅ Fetch logged-in user
  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));

    if (authUser) {
      const fullname = authUser.firstname + " " + authUser.lastname;
      setFullname(fullname);
      setUsername(authUser.username);
    }
  }, []);

  // ✅ Fetch checklist from API
  useEffect(() => {
    const fetchChecklist = async () => {
      try {
        const productName = variables.productName || variables.product_name;

        const productType = variables.productType || variables.product_type;

        const stage = "usertask_shariah_officer";

        if (!productName || !productType) return;

        const res = await getChecklist(productName, productType, stage);

        const items = (res.categories || []).flatMap((cat) =>
          cat.items.map((item) => ({
            label: item.question,
            variable: item.variable,
          })),
        );

        setChecklistItems(items);
      } catch (err) {
        console.error("Checklist API Error:", err);
      }
    };

    fetchChecklist();
  }, [task]);

  // ✅ Initialize answers
  useEffect(() => {
    if (!CHECKLIST_ITEMS.length) return;
  
    const savedChecklist = variables.SGchecklist || {};
  
    const restoredAnswers = CHECKLIST_ITEMS.map((item) => {
      const value = savedChecklist[item.label];
  
      if (value === "Yes") return "Y";
      if (value === "No") return "N";
  
      return null;
    });
  
    setChecklistAnswers(restoredAnswers);
  }, [CHECKLIST_ITEMS]);


  console.log("variables.SGchecklist is ", variables.SGchecklist);
  console.log("CHECKLIST_ITEMS is ", CHECKLIST_ITEMS);

  // const yesCount = checklistAnswers.filter((a) => a === "Y").length;
  // const pct = CHECKLIST_ITEMS.length
  //     ? Math.round((yesCount / CHECKLIST_ITEMS.length) * 100)
  //     : 0;

  // ✅ DETERMINE WHICH DATA SOURCE TO USE
  const isReadOnlyStage =
    task?.endTime || task?.taskDefinitionKey !== "usertask_shariah_officer";

  // ✅ ACTIVE TASK → LOCAL ANSWERS
  // ✅ NEXT/COMPLETED STAGE → SAVED PROCESS VARIABLES
  const totalItems = isReadOnlyStage
    ? sgChecklistList.length
    : CHECKLIST_ITEMS.length;

  const yesCount = isReadOnlyStage
    ? sgChecklistList.filter((item) => item.value === "Yes").length
    : checklistAnswers.filter((a) => a === "Y").length;

  const pct = totalItems ? Math.round((yesCount / totalItems) * 100) : 0;

  const [productNames, setProductNames] = useState([]);
  const [selectedProductName, setSelectedProductName] = useState("");
  const [isUpdatingProduct, setIsUpdatingProduct] = useState(false);
  useEffect(() => {
    const fetchProductNames = async () => {
      try {
        const productType = variables.productType || variables.product_type;

        if (!productType) return;

        const response = await getProductNamesByTypeApi(productType);

        console.log("product names response", response);

        setProductNames(response || []);

        setSelectedProductName(
          variables.productName || variables.product_name || "",
        );
      } catch (error) {
        console.error("Failed to fetch product names", error);
      }
    };

    fetchProductNames();
  }, [task]);

  const handleUpdateProductName = async () => {
    try {
      if (!selectedProductName) {
        showMessage?.("Please select product name ⚠️", "warning");
        return;
      }

      setIsUpdatingProduct(true);

      const payload = {
        product_name: selectedProductName,
        product_type: variables.productType || variables.product_type,
      };

      console.log("update payload", payload);

      await updateProcessVariablesApi(task.processInstanceId, payload);

      showMessage?.("Product name updated successfully ✅", "success");

      // reload to refresh checklist
      window.location.reload();
    } catch (error) {
      console.error("Update failed", error);

      showMessage?.("Failed to update product name ❌", "error");
    } finally {
      setIsUpdatingProduct(false);
    }
  };

  return (
    <div className="tab-body">
      {/* Product Update Section */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #E2E8F0",
            borderRadius: "12px",
            padding: "18px",
            marginBottom: "18px",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "18px",
            }}
          >
            <div>
              <h3
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#0F172A",
                }}
              >
                Product Configuration
              </h3>

              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "13px",
                  color: "#64748B",
                }}
              >
                Change the product name for this loan application
              </p>
            </div>
          </div>

          {/* Fields */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr auto",
              gap: "16px",
              alignItems: "end",
            }}
          >
            {/* Product Type */}
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "6px",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#334155",
                }}
              >
                Product Type
              </label>

              <input
                className="fis"
                value={variables.productType || variables.product_type || ""}
                readOnly
                style={{
                  background: "#F8FAFC",
                  color: "#475569",
                  cursor: "not-allowed",
                }}
              />
            </div>

            {/* Product Name */}
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "6px",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#334155",
                }}
              >
                Product Name
              </label>

              <select
                className="fis"
                value={selectedProductName}
                onChange={(e) => setSelectedProductName(e.target.value)}
                disabled={!canUpdateProduct}
              >
                <option value="">Select Product Name</option>

                {productNames.map((name, index) => (
                  <option key={index} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Update Button */}
            <button
              className="btn-action approve"
              onClick={handleUpdateProductName}
              disabled={ !canUpdateProduct ||!selectedProductName || isUpdatingProduct
              }
              style={{
                height: "42px",
                minWidth: "110px",
                marginBottom: "1px",
              }}
            >
              {isUpdatingProduct ? "Updating..." : "Update"}
            </button>
          </div>
        </div>

      {/* Progress Bar */}
      {!task.endTime && (
        <div className="gate-status">
          <div>
            <div className="gate-count">
              {yesCount} of {totalItems} items confirmed YES
            </div>
            <div className="gate-sub">
              All items must be YES — Approve unlocks automatically
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, color: "#64748B", marginBottom: 4 }}>
              {pct}%
            </div>
            <div className="prog-wrap">
              <div className="prog-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="sec-title">
        <span className="count-circle">
          {task?.endTime ? sgChecklistList.length : CHECKLIST_ITEMS.length}
        </span>
        Mandatory Shariah Compliance Checklist
      </div>

      {/* ✅ AFTER COMPLETION → SHOW SAVED VALUES */}
      {task?.endTime ||
      task?.taskDefinitionKey !== "usertask_shariah_officer" ? (
        <div className="checklist">
          {sgChecklistList.map((item, i) => (
            <div key={i} className="ck">
              <div className="ck-num">{i + 1}</div>

              <div className="ck-txt">{item.label}</div>

              <span className="mand">MANDATORY</span>

              <div className="yn">
                <span
                  className={`yn-label ${
                    item.value === "Yes"  ? "yes": item.value === "No" ? "no" : "notanswered"  }`}  >
                  {item.value || "N/A"}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ✅ BEFORE COMPLETION → SHOW BUTTONS */
        <div className="checklist">
          {CHECKLIST_ITEMS.map((item, i) => {
            const ans = checklistAnswers[i];

            let rowClass = "ck";
            if (ans === "Y") rowClass = "ck yes";
            if (ans === "N") rowClass = "ck no";

            return (
              <div key={i} className={rowClass}>
                <div className="ck-num">{i + 1}</div>

                <div className="ck-txt">{item.label}</div>

                <span className="mand">MANDATORY</span>

                <div className="yn">
                  <button
                    className={`yn-btn${ans === "Y" ? " sy" : ""}`}
                    onClick={() => handleChecklistAnswer(i, "Y")}
                    disabled={!task.assignee || task.endTime}
                  >
                    YES
                  </button>

                  <button
                    className={`yn-btn${ans === "N" ? " sn" : ""}`}
                    onClick={() => handleChecklistAnswer(i, "N")}
                    disabled={!task.assignee || task.endTime}
                  >
                    NO
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {variables.SG_approve_with_conditions_comment && (
        <div className="textarea-container fade-in">
          <label className="input-label">Approve With Conditions Comment</label>
          <textarea
            className="modern-textarea"
            value={variables.SG_approve_with_conditions_comment}
            readOnly
            rows={4}
            placeholder="Explain the conditions required for approval..."
          />
        </div>
      )}

      {/* Sign Off */}
      <div className="sec-title" style={{ marginTop: 22 }}>
        Shariah Officer Sign-off
      </div>

      <div className="off-grid">
        <div className="fgs">
          <label className="fl">Shariah Officer Name</label>
          <input className="fis" value={fullname} readOnly />
        </div>

        <div className="fgs">
          <label className="fl">Sign-Off Date</label>
          <input className="fis auto" value={today} readOnly />
        </div>
      </div>
    </div>
  );
}