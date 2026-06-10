import React, { useState, useEffect } from "react";
import { getHeaderFlowAPI } from "../../../api/headerFlowApi";
import {
    FileText, Brain, ClipboardCheck, Scale, Gavel,
    Banknote, FolderOpen, ShieldCheck, MessageSquare, GitBranch,
} from "lucide-react";

export default function ActiveTabButton({
    setActiveTab,
    activeTab,
    task,
    variables
}) {
    const [groupID, setGroupID] = useState([]);
    console.log("groupID is ", groupID)
    const [currentStage, setCurrentStage] = useState("");
    console.log("currentStage is ", currentStage)
    useEffect(() => {
        const userGroups = JSON.parse(localStorage.getItem("userGroups"));
        if (userGroups) {
            const groupIds = userGroups.map((group) => group.id);
            setGroupID(groupIds);
        }
    }, []);
    useEffect(() => {
        if (task?.processVariables) {
            const variables = Object.fromEntries(
                task.processVariables.map(v => [v.name, v.value])
            );

            setCurrentStage(variables.currentStage);
        }
    }, [task]);


    const isApplicationByCustomer =
        task?.processVariables?.find(
            (v) => v.name === "isApplicationByCustomer"
        )?.value;

    const [headerFlow, setHeaderFlow] = useState(null);
    const [isHeaderFlowLoading, setIsHeaderFlowLoading] = useState(false);
    useEffect(() => {
        const fetchHeaderFlow = async () => {
            if (task?.processInstanceId) {
                try {
                    setIsHeaderFlowLoading(true);

                    console.log("header flow api started");

                    const data = await getHeaderFlowAPI(task.processInstanceId);
                    console.log("data is ", data)

                    setHeaderFlow(data);

                } catch (error) {
                    console.error("Failed to load header flow:", error);
                } finally {
                    setIsHeaderFlowLoading(false);
                }
            }
        };

        fetchHeaderFlow();
    }, [task?.processInstanceId]);
    console.log("headerFlow is ", headerFlow)

    const completedStages = headerFlow?.completedStages || [];
    const activeStages = headerFlow?.activeStages || [];
    console.log("completedStages is ", completedStages)
    const completedStagesnames = completedStages.map(stage => stage.name);
    console.log("completedStagesnames is ", completedStagesnames)
    const activeStagesNames = activeStages?.map(stage => stage.name) || [];

    const isBDO = groupID?.includes("BUSINESS_DEVELOPMENT_OFFICER")
    console.log("isBDO is ", isBDO)

    const hasStage = (stageName) => {
        console.log("stageName is ", stageName)
        if (isBDO) {
            return completedStagesnames?.includes(stageName);
        }
        return (
            completedStagesnames?.includes(stageName) ||
            activeStagesNames?.includes(stageName)
        );
    };


    return (
        <div className="tabs">
            <button
                className={activeTab === "details" ? "tab active" : "tab"}
                onClick={() => setActiveTab("details")}
            >
                <FileText className="tab-icon" strokeWidth={2} />
                Details
            </button>
            {variables?.isApplicationByCustomer && (
                <button
                className={activeTab === "customer_details" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("customer_details")}
                >
                    Customer Details
                </button>
            )}
            {hasStage("Risk Credit Analyst") && (
                <button
                    className={activeTab === "ai_analysis" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("ai_analysis")}
                >
                    <Brain className="tab-icon" strokeWidth={2} />
                    AI Score Analysis
                </button>
            )}
            {hasStage("Risk Credit Analyst") && (
                <button
                    className={activeTab === "rca_checklist" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("rca_checklist")}
                >
                    <ClipboardCheck className="tab-icon" strokeWidth={2} />
                    RCA Checklist
                </button>
            )}
            {hasStage("Shariah Officer") && (
                <button
                    className={activeTab === "shariah_compliance" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("shariah_compliance")}
                >
                    <Scale className="tab-icon" strokeWidth={2} />
                    Shariah Compliance
                </button>
            )}
            {hasStage("Legal") && (
                <button
                    className={activeTab === "legal" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("legal")}
                >
                    <Gavel className="tab-icon" strokeWidth={2} />
                    Legal Compliance
                </button>
            )}
            {hasStage("Disbursement") && (
                <button
                    className={activeTab === "instruction" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("instruction")}
                >
                    <Banknote className="tab-icon" strokeWidth={2} />
                    Loan Disbursement Instruction
                </button>
            )}
            <button
                className={activeTab === "documents" ? "tab active" : "tab"}
                onClick={() => setActiveTab("documents")}
            >
                <FolderOpen className="tab-icon" strokeWidth={2} />
                Documents
            </button>
            <button
                className={activeTab === "audit" ? "tab active" : "tab"}
                onClick={() => setActiveTab("audit")}
            >
                <ShieldCheck className="tab-icon" strokeWidth={2} />
                Audit
            </button>
            <button
                className={activeTab === "comments" ? "tab active" : "tab"}
                onClick={() => setActiveTab("comments")}
            >
                <MessageSquare className="tab-icon" strokeWidth={2} />
                Previous Comments
            </button>
            <button
                className={activeTab === "diagram" ? "tab active" : "tab"}
                onClick={() => setActiveTab("diagram")}
            >
                <GitBranch className="tab-icon" strokeWidth={2} />
                Diagram
            </button>
        </div>
    );
}