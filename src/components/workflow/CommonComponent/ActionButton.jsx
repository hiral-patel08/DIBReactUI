import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "@/style/DetailsTab.css";
import { completeTaskAPI } from "@/api/taskService.js";
import { terminateProcessAPI } from "@/api/terminateProcessAPI";
import { getSentBackList } from "../../../api/sentBackListApi";

export default function ActionButton({
    variables,
    task,
    handleApprove,
    handleReject,
    handleSendBack,
    setComment,
    comment,
    sentBackList,
    declineReasons,
    setDecisionReason,
    decisionReason
}) {

    const localVariables = task.taskLocalVariables;
    const getVariableValue = (variables, name) => {
        return variables?.find(v => v.name === name)?.value || "";
    };
    const [groupId, setGroupId] = useState();
    console.log("groupId is ", groupId)

    const allowedGroups = ["BDO", "BM", "BMS"];
    const isSpecialGroup = groupId?.some(g => allowedGroups.includes(g));
    console.log("isSpecialGroup is ", isSpecialGroup)

    const [selectedReason, setSelectedReason] = useState("");

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem("authenticatedUser");
            if (!storedUser) return;

            const authUser = JSON.parse(storedUser);
            console.log("authUser is ", authUser)

            const groupIds = authUser?.groups?.map(g => g.id) || [];

            setGroupId(groupIds);
        } catch (error) {
            console.error(error);
        }
    }, []);



    return (
        <div>
            {groupId?.includes("BDO") ? (
                <>
                    {variables.usertask_business_development_officer_rejected_action_reason && (
                        <div className={`textarea-wrapper ${!task.assignee ? "disabled" : ""}`}>
                            <label style={{ margin: "0px" }}>Rejection Comment</label>
                            <textarea
                                className="custom-textarea"
                                value={variables.usertask_business_development_officer_rejected_action_reason || ""}
                                rows={4}
                                readOnly
                            />
                        </div>
                    )}
                    {variables?.rejected_from_stage !== task?.name && (
                        <div className={`textarea-wrapper ${!task.assignee ? "disabled" : ""}`}>
                            <label style={{ margin: "0px" }}>Rejected From</label>
                            <input
                                type="text"
                                className="custom-input-readonly"
                                value={variables.rejected_from_stage || ""}
                                readOnly
                            />
                        </div>
                    )}
                </>
            ) : (
                <>
                    {variables.usertask_branch_manager_step_back_action_reason && (
                        <div className={`textarea-wrapper ${!task.assignee ? "disabled" : ""}`}>
                            <label style={{ margin: "0px" }}>Step Back Comment</label>
                            <textarea
                                className="custom-textarea"
                                value={variables.usertask_branch_manager_step_back_action_reason || ""}
                                rows={4}
                                readOnly
                            />
                        </div>
                    )}
                </>
            )}
            {!selectedReason && (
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
                                onChange={(e) => setComment(e.target.value)}
                                rows={4}
                                disabled={!task.assignee}
                                className="custom-textarea"
                            />

                        </>
                    )}

                </div>
            )}
            {groupId?.includes("CREDIT_ANALYST") && (
                <div className={`textarea-wrapper ${!task.assignee ? "disabled" : ""}`}>
                    <label style={{ margin: "0px" }}>Decline Reason</label>

                    {task?.endTime ? (
                        <textarea
                            className="custom-textarea"
                            value={getVariableValue(localVariables, "action_reason") || ""}
                            rows={4}
                            readOnly
                        />
                    ) : (
                        <>
                            {/* Dropdown */}
                            <select
                                className="custom-dropdown"
                                value={selectedReason}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setSelectedReason(value);

                                    // Auto-fill textarea if not "Other"
                                    if (value !== "Other") {
                                        setComment(value);
                                    } else {
                                        setComment("");
                                    }
                                }}
                                disabled={!task.assignee}
                            >
                                <option value="">Select a reason</option>
                                {declineReasons.map((reason, index) => (
                                    <option key={index} value={reason}>
                                        {reason}
                                    </option>
                                ))}
                            </select>

                            {/* Textarea */}
                            {selectedReason === "Other" && (
                                <textarea
                                    placeholder={
                                        !task.assignee
                                            ? "⚠️ Please claim..."
                                            : "Explain the reason..."
                                    }
                                    value={comment}
                                    onChange={(e) =>
                                        setComment(e.target.value.slice(0, MAX_LENGTH))
                                    }
                                    rows={4}
                                    disabled={!task.assignee}
                                    className="custom-textarea"
                                />
                            )}
                        </>
                    )}
                </div>
            )}
            {groupId?.includes(allowedGroups) ? (

                <div className="form-controls-row">
                    <div className={`dropdown-wrapper ${!task.assignee ? "disabled" : ""}`}>
                        <label htmlFor="decision-reason">Step Back </label>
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
                                onChange={(e) => setDecisionReason(e.target.value)}
                                disabled={!task.assignee}
                            >
                                <option value="" >-- Select a Step Back --</option>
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
                    <div className={`dropdown-wrapper ${!task.assignee ? "disabled" : ""}`}>

                    </div>
                </div>
            ) : (
                <div className="form-controls-row">
                    {/* --- 2. NEW ACTION FIELD (The Dropdown) --- */}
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
                    <div className={`dropdown-wrapper ${!task.assignee ? "disabled" : ""}`}>

                    </div>
                </div>
            )}
            {groupId?.includes(allowedGroups) ? (
                <>
                    {task.assignee && !task.endTime && (
                        <div className="decision-card">
                            <h3>Task Description</h3>
                            <p>
                                {task.description}
                            </p>
                            <div className="button-group">
                                <button
                                    disabled={!task.assignee}
                                    onClick={() => handleApprove()}
                                    className="btn-action approve"
                                >
                                    Approve
                                </button>

                                <button
                                    disabled={!task.assignee}
                                    onClick={() => handleReject()}
                                    className="btn-action reject"
                                >
                                    Reject
                                </button>

                            </div>
                        </div>
                    )}
                </>
            ) : (
                <>
                    {task.assignee && !task.endTime && (
                        <div className="decision-card">
                            <h3>Task Description</h3>

                            <p>
                                {task.description}
                            </p>

                            <div className="button-group">
                                <button
                                    disabled={!task.assignee}
                                    onClick={() => handleApprove()}
                                    className="btn-action approve"
                                >
                                    Approve
                                </button>

                                <button
                                    disabled={!task.assignee && !selectedReason}
                                    onClick={() => handleReject()}
                                    className="btn-action reject"
                                >
                                    Reject
                                </button>

                                <button
                                    disabled={!task.assignee || !decisionReason}
                                    onClick={handleSendBack}
                                    className="btn-action defer"
                                >
                                    Send Back
                                </button>

                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}