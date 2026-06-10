import React, { useEffect, useState } from "react";
import "../../style/customerApplication.css";
import { getActiveProcesses } from "../../api/activeProcessInstances";
import { getHeaderFlowAPI } from "../../api/headerFlowApi";

// const applications = [
//     {
//         id: "DIB-MUR-2026-00128",
//         product: "Murabaha Asset Financing",
//         status: "In Progress",
//         statusTone: "success",
//         progress: 48,
//         stage: "Shariah Review",
//         amount: "KES 4,850,000",
//     },
//     {
//         id: "DIB-IJR-2026-00094",
//         product: "Ijara Equipment Financing",
//         status: "Action Required",
//         statusTone: "warning",
//         progress: 72,
//         stage: "Legal Documentation",
//         amount: "KES 11,200,000",
//     },
// ];

// const stageTimeline = [
//     { name: "Application Submitted", status: "done", actor: "Customer", time: "18 Apr, 09:15" },
//     { name: "Relationship Manager Review", status: "done", actor: "DIB RM", time: "18 Apr, 15:20" },
//     { name: "Credit Assessment", status: "done", actor: "Credit Analyst", time: "20 Apr, 11:35" },
//     { name: "Shariah Review", status: "current", actor: "Shariah Officer", time: "In progress" },
//     { name: "Credit Approval", status: "upcoming", actor: "Approval Committee", time: "Pending" },
//     { name: "Legal Documentation", status: "upcoming", actor: "Legal", time: "Pending" },
//     { name: "Disbursement", status: "upcoming", actor: "Operations", time: "Pending" },
// ];

function Icon({ name }) {
    const paths = {
        check: ["M22 11.08V12a10 10 0 1 1-5.93-9.14", "M22 4 12 14.01l-3-3"],
        clock: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "M12 6v6l4 2"],
        download: ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M7 10l5 5 5-5", "M12 15V3"],
        message: ["M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"],
    };
    return (
        <svg className="customer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {(paths[name] || []).map((d) => <path key={d} d={d} />)}
        </svg>
    );
}

function Pill({ children, tone }) {
    return <span className={`customer-pill customer-pill--${tone || "neutral"}`}>{children}</span>;
}

function SummaryBox({ label, value }) {
    return (
        <div className="customer-summary-box">
            <p className="customer-summary-box__label">{label}</p>
            <p className="customer-summary-box__value">{value}</p>
        </div>
    );
}

export default function CustomerApplications({ onRequestClarification, onExport }) {
    const [applications, setApplications] = useState([]);
    const [stageTimeline, setStageTimeline] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [selectedProcess, setSelectedProcess] = useState(null);
    const [loading, setLoading] = useState(false);

    const selected =
        applications.find((a) => a.id === selectedId) || {};

    const handleClarification = onRequestClarification || (() => alert("Clarification requested"));
    const handleExport = onExport || (() => alert("Timeline exported"));
    const [username, setUsername] = useState("");

    useEffect(() => {
        const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));
        console.log("authUser is ", authUser.username)
        const firstname = authUser.firstname
        const lastname = authUser.lastname
        const fullname = firstname + " " + lastname
        console.log("full name is ", fullname)


        if (authUser) {
            setUsername(authUser.username);
        }
    }, []);

    const fetchProcesses = async (status = "active") => {
        try {
            setLoading(true);

            const res = await getActiveProcesses(0, 100, username, status);

            let data = [];

            if (status === "completed") {
                data = res.data.data || res.data.processInstances || [];
            } else {
                data = res.data.processInstances || [];
            }

            const formatted = data.map((item) => {
                const vars = Object.fromEntries(
                    (item?.processVariables || []).map(v => [v.name, v.value])
                );

                return {
                    id: item?.businessKey || "-",
                    product: vars.product_name || "-",
                    status: item?.status || "In Progress",
                    statusTone:
                        item?.status === "COMPLETED"
                            ? "success"
                            : "info",
                    stage: vars.currentStage || "Initiated",
                    amount: vars.cost_price
                        ? `KES ${Number(vars.cost_price).toLocaleString()}`
                        : "-",
                    category: vars.product_type || "Conventional Financing Products",
                    processId: item?.processInstanceId || item?.id,
                    productType:
                        vars.product_type || "Conventional Financing Products"
                };
            });

            setApplications(formatted);

            if (formatted.length > 0) {
                setSelectedId(formatted[0].id);
                setSelectedProcess(formatted[0]);
            }

        } catch (error) {
            console.error("Error fetching processes:", error);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchProcesses("active");
    }, [username]);

    const getStageStatus = (index, currentIndex, completed) => {
        if (completed) return "done";

        if (index < currentIndex) return "done";

        if (index === currentIndex) return "current";

        return "upcoming";
    };

    const fetchFlow = async (processInstanceId) => {
        try {
            const data = await getHeaderFlowAPI(processInstanceId);

            const normalize = (str) => str?.toLowerCase().trim();

            const active =
                data?.activeStages?.map((s) => normalize(s.name)) || [];

            const completed =
                data?.completedStages?.map((s) => normalize(s.name)) || [];

            const allStages = [
                ...data?.completedStages || [],
                ...data?.activeStages || [],
                ...data?.pendingStages || []
            ];

            let currentIndex = -1;

            const timeline = allStages.map((stage, index) => {

                const isActive = active.includes(normalize(stage.name));

                if (isActive) {
                    currentIndex = index;
                }

                return {
                    name: stage.name,
                    actor: stage.assignee || "System",
                    time: stage.completedTime || "Pending",
                    status: getStageStatus(
                        index,
                        currentIndex,
                        active.length === 0
                    )
                };
            });

            setStageTimeline(timeline);

        } catch (err) {
            console.error("Header flow error:", err);
        }
    };

    useEffect(() => {
        if (selectedProcess?.processId) {
            fetchFlow(selectedProcess.processId);
        }
    }, [selectedProcess]);

    const STAGE_CONFIG = {
        "Islamic Financing Products": {
            order: ["BDO", "BM", "RCA", "Shariah", "BCC", "Legal", "Finance", "Disburse"],
            mapping: {
                BDO: ["Business Development Officer"],
                BM: ["Branch Manager", "Branch Manager Supervision"],
                RCA: ["Risk Credit Analyst"],
                Shariah: ["Shariah Officer", "Shariah Officer Supervision"],
                BCC: ["Credit Officer", "Senior Credit Manager", "Credit Committee", "Branch Credit Committee", "Credit Approval"],
                Legal: ["Legal"],
                Finance: ["Financial"],
                Disburse: ["Disbursement"]
            }
        },

        "Conventional Financing Products": {
            order: ["BDO", "BM", "RCA", "BCC", "Legal", "Finance", "Disburse"],
            mapping: {
                BDO: ["Business Development Officer"],
                BM: ["Branch Manager", "Branch Manager Supervision"],
                RCA: ["Risk Credit Analyst"],
                BCC: ["Credit Officer", "Senior Credit Manager", "Credit Committee", "Branch Credit Committee", "Credit Approval"],
                Legal: ["Legal"],
                Finance: ["Finance"],
                Disburse: ["Disbursement"]
            }
        }
    };

    const getProgress = (stageName, category) => {
        console.log("stageName, category ", stageName, category)
        if (stageName?.toLowerCase() === "initiated") {
            return 100;
        }

        const config = STAGE_CONFIG[category];
        if (!config) return 0;

        const { mapping, order } = config;

        let stageKey = null;

        for (const key in mapping) {
            if (
                mapping[key].some(
                    (s) => s.toLowerCase() === stageName?.toLowerCase()
                )
            ) {
                stageKey = key;
                break;
            }
        }

        if (!stageKey) {
            console.warn("Unknown stage:", stageName);
            return 0;
        }

        const index = order.indexOf(stageKey);

        return index !== -1
            ? ((index + 1) / order.length) * 100
            : 0;
    };

    return (
        <div className="customer-at-page">
            {/* LEFT: Application Tracker */}
            <div className="customer-at-tracker">
                <div className="customer-at-tracker__header">
                    <div>
                        <h2 className="customer-at-tracker__title">Application Tracker</h2>
                        <p className="customer-at-tracker__subtitle">
                            Transparent stage-by-stage visibility without exposing internal bank comments.
                        </p>
                    </div>
                    <Pill tone="info">{selected.id}</Pill>
                </div>

                <div className="customer-at-selector">
                    {applications.map((app) => {

                        const progress = Math.floor(
                            getProgress(app.stage, app.category)
                        );

                        return (
                            <button
                                key={app.id}
                                type="button"
                                className={`customer-at-selector__card ${selectedId === app.id
                                    ? "customer-at-selector__card--active"
                                    : ""
                                    }`}
                                onClick={() => {
                                    setSelectedId(app.id);
                                    setSelectedProcess(app);
                                }}
                            >
                                <p className="customer-at-selector__name">
                                    {app.product}
                                </p>

                                <p className="customer-at-selector__id">
                                    {app.id}
                                </p>

                                <div className="customer-at-selector__row">
                                    <Pill tone={app.statusTone}>
                                        {app.status}
                                    </Pill>

                                    <span className="customer-at-selector__pct">
                                        {progress}%
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                <div className="customer-at-timeline">
                    {stageTimeline.map((stage, i) => (
                        <div key={stage.name} className="customer-at-timeline__row">
                            <div className="customer-at-timeline__track">
                                <div className={`customer-at-timeline__dot customer-at-timeline__dot--${stage.status}`}>
                                    <Icon name={stage.status === "done" ? "check" : "clock"} />
                                </div>
                                {i < stageTimeline.length - 1 && <div className="customer-at-timeline__line" />}
                            </div>

                            <div className="customer-at-timeline__body">
                                <div className="customer-at-stage">
                                    <div className="customer-at-stage__row">
                                        <h3 className="customer-at-stage__name">{stage.name}</h3>
                                        <Pill tone={stage.status === "done" ? "success" : stage.status === "current" ? "info" : "neutral"}>
                                            {stage.status}
                                        </Pill>
                                    </div>
                                    <p className="customer-at-stage__meta">
                                        Handled by: {stage.actor} &bull; {stage.time}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* RIGHT: Case Summary */}
            <div className="customer-at-summary">
                <h2 className="customer-at-summary__title">Case Summary</h2>
                <div className="customer-at-summary__list">
                    <SummaryBox label="Product" value={selected.product} />
                    <SummaryBox label="Requested Amount" value={selected.amount} />
                    <SummaryBox label="Current Stage" value={selected.stage} />
                    <SummaryBox label="Estimated Next Update" value="Within 1 business day" />
                </div>

                {/* <div className="customer-at-summary__actions">
          <button type="button" className="customer-btn customer-btn--outline" onClick={handleClarification}>
            <Icon name="message" /> Request clarification
          </button>
          <button type="button" className="customer-btn customer-btn--dark" onClick={handleExport}>
            <Icon name="download" /> Export timeline
          </button>
        </div> */}
            </div>
        </div>
    );
}