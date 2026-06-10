import React, { useState, useEffect } from "react";
import "@/style/ExternalEngagementsTab.css";
import { addProcessVariablesApi } from "../../../api/AddProcessVariablesApi";

export default function ExternalEngagementsTab({
    task
}) {
    const [engagements, setEngagements] = useState([]);
    console.log("ExternalEngagementsTab task is ", task)
    const processVariables = task.processVariables
    console.log("processVariables is ", processVariables)
    const existingEngagementsVar = processVariables?.find(
        item => item.name === "engagements"
    );

    const existingEngagements =
        existingEngagementsVar?.value || [];
    console.log("existingEngagements is ", existingEngagements)
    useEffect(() => {
        if (existingEngagements && existingEngagements.length > 0) {
            setEngagements(existingEngagements);
        }
    }, [existingEngagements]);

    const TASKS = [
        { id: 1, label: "Title search" },
        { id: 2, label: "Valuation" },
        { id: 3, label: "Charge deed drafting" },
        { id: 4, label: "Charge deed execution" },
        { id: 5, label: "Stamp duty" },
        { id: 6, label: "Charge registration" },
        { id: 7, label: "Insurance" },
        { id: 8, label: "Certificate filed in DMS" }
    ];

    const Party = [
        { id: 1, label: "Machakos County Lands Registry" },
        { id: 2, label: "KRA eCitizen (Stamp Duty)" },
        { id: 3, label: "Insurance broker" },
        { id: 4, label: "Alphaline Solutions Ltd" },
        { id: 5, label: "Knight Frank Kenya (Valuer)" },
        { id: 6, label: "Other" }
    ];

    const [form, setForm] = useState({
        party: "",
        task: "",
        action: "",
        reference: "",
        date: "",
        status: "In progress"
    });

    const handleSubmit = async (e) => {
        e.preventDefault(); // 🚀 stops page reload

        try {
            const processInstanceId = task?.processInstanceId;

            if (!processInstanceId) {
                alert("Process ID missing");
                return;
            }

            const updatedEngagements = [
                ...engagements,   // ✅ correct
                {
                    party: form.party,
                    task: form.task,
                    action: form.action,
                    reference: form.reference,
                    date: form.date,
                    status: form.status
                }
            ];

            await addProcessVariablesApi(processInstanceId, {
                engagements: updatedEngagements
            });

            alert("Saved to Flowable ✅");

        } catch (error) {
            console.error(error.response || error);
            alert("Error saving variables ❌");
        }
    };

    return (
        <div id="pane-engage" className="pane">
            <div className="g2" style={{ alignItems: "start" }}>
                <div className="card">
                    <div className="ch">
                        <span className="ct">Active external engagements</span>
                    </div>
                    <div className="cb0">
                        {engagements.map((eng, index) => (
                            <div className="eng-row" key={index}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 12, fontWeight: 700 }}>
                                        {eng.party}
                                        <span className="tag tG" style={{ marginLeft: 6 }}>
                                            {eng.task}
                                        </span>
                                    </div>

                                    <div style={{ fontSize: 11, color: "var(--tm)" }}>
                                        {eng.action}
                                    </div>
                                </div>

                                <span className="b bB bnd">
                                    {eng.status}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="cb" style={{ borderTop: "1px solid var(--bdr)" }}>
                        <div className="fg f2" style={{ marginBottom: 8 }}>
                            <div className="fgrp">
                                <label className="flbl req">Party</label>
                                <select
                                    className="fsel"
                                    value={form.party}
                                    onChange={(e) => setForm({ ...form, party: e.target.value })}
                                >
                                    <option>Select task…</option>
                                    {Party.map(party => (
                                        <option key={party.id}>
                                            {party.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="fgrp">
                                <label className="flbl req">Links to task</label>
                                <select
                                    className="fsel"
                                    value={form.task}
                                    onChange={(e) => setForm({ ...form, task: e.target.value })}
                                >
                                    <option>Select task…</option>
                                    {TASKS.map(task => (
                                        <option key={task.id}>
                                            Task {task.id} — {task.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="fgrp" style={{ marginBottom: 8 }}>
                            <label className="flbl req">Action taken / outcome</label>
                            <textarea
                                className="fta"
                                value={form.action}
                                onChange={(e) => setForm({ ...form, action: e.target.value })}
                                placeholder="Describe the action and result — include reference numbers…"
                            />
                        </div>
                        <div className="fg f2" style={{ marginBottom: 8 }}>
                            <div className="fgrp">
                                <label className="flbl">External reference</label>
                                <input
                                    className="fi"
                                    value={form.reference}
                                    onChange={(e) => setForm({ ...form, reference: e.target.value })}
                                    placeholder="E.g. KMC/LR/CH/2026/00441"
                                />
                            </div>
                            <div className="fgrp">
                                <label className="flbl">Follow-up date</label>
                                <input
                                    type="date"
                                    className="fi"
                                    value={form.date}
                                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                                />
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            <div className="fgrp" style={{ flex: 1 }}>
                                <label className="flbl">Also update task status to</label>
                                <select
                                    className="fsel"
                                    value={form.status}
                                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                                >
                                    <option>— no change —</option>
                                    <option>In progress</option>
                                    <option>Done ✓</option>
                                    <option>Blocked</option>
                                    <option>Confirmed ✓</option>
                                    <option>Pending</option>
                                    <option>Overdue !</option>
                                    <option>Search done ✓</option>
                                </select>
                            </div>
                            <button
                                type="button"   // 🔥 prevents submit behavior
                                className="btn bp bsm"
                                style={{ marginTop: 16 }}
                                onClick={handleSubmit}
                            >
                                Log &amp; update task
                            </button>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="ch">
                        <span className="ct">
                            Prior stage conditions — what legal must action
                        </span>
                    </div>
                    <div className="cb0">
                        <table className="tbl">
                            <thead>
                                <tr>
                                    <th>Condition</th>
                                    <th>Source</th>
                                    <th>Legal action</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>First charge — LR/MKS/4572 (LRA s.79)</td>
                                    <td>
                                        <span className="tag tB" style={{ fontSize: 9 }}>
                                            RCA Cond 1
                                        </span>
                                    </td>
                                    <td>Execute deed, pay stamp duty, register at Machakos</td>
                                    <td>
                                        <span className="b bB bnd">In progress</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Wakala asset insurance (KES 60M, DIB payee)</td>
                                    <td>
                                        <span className="tag tB" style={{ fontSize: 9 }}>
                                            RCA Cond 2
                                        </span>
                                    </td>
                                    <td>Obtain policy on approved panel, upload original schedule</td>
                                    <td>
                                        <span className="b bR bnd">Outstanding</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Annual accounts covenant</td>
                                    <td>
                                        <span className="tag tB" style={{ fontSize: 9 }}>
                                            RCA Cond 3
                                        </span>
                                    </td>
                                    <td>Confirmed in FA Clause 18 — verified in v1.1</td>
                                    <td>
                                        <span className="b bG bnd">Done ✓</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Off-taker concentration covenant</td>
                                    <td>
                                        <span className="tag tB" style={{ fontSize: 9 }}>
                                            RCA Cond 4
                                        </span>
                                    </td>
                                    <td>Confirmed in FA Clause 19 — verified in v1.1</td>
                                    <td>
                                        <span className="b bG bnd">Done ✓</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Wakala agreement executed before asset delivery</td>
                                    <td>
                                        <span className="tag tP" style={{ fontSize: 9 }}>
                                            Shariah Gate
                                        </span>
                                    </td>
                                    <td>Borrower signature outstanding on WAK-001</td>
                                    <td>
                                        <span className="b bA bnd">Awaiting borrower</span>
                                    </td>
                                </tr>
                                <tr className="hi">
                                    <td>Equity Bank exposure reduction (KES 2M)</td>
                                    <td>
                                        <span className="tag tT" style={{ fontSize: 9 }}>
                                            BCC Cond 5
                                        </span>
                                    </td>
                                    <td>Post-disbursement — monitored at 60 days</td>
                                    <td>
                                        <span className="b bN bnd">Post-disburse</span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div className="cb" style={{ borderTop: "1px solid var(--bdr)" }}>
                        <div style={{ display: "flex", gap: 8 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ts)" }}>
                                Prior stage comments
                            </div>
                        </div>
                        <div className="aprow" style={{ marginTop: 8, padding: "10px 0" }}>
                            <div className="apav" style={{ background: "#1B6FD8" }}>
                                AK
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 12, fontWeight: 700 }}>
                                    Ayesha Kapoor — RCA ·{" "}
                                    <span className="b bG bnd" style={{ fontSize: 9 }}>
                                        Conditions attached
                                    </span>{" "}
                                    · 4/13/2026
                                </div>
                                <div
                                    style={{
                                        fontSize: 11,
                                        color: "var(--ts)",
                                        marginTop: 4,
                                        lineHeight: "1.5"
                                    }}
                                >
                                    External obligations (Equity + KCB) detected via OCR — not
                                    declared at origination. Revenue concentration (~60% Supermart
                                    Kenya) flagged. DSR 38.4% within cap. All four conditions attached
                                    — charge registration and insurance are critical pre-disbursement.
                                </div>
                            </div>
                        </div>
                        <div className="aprow">
                            <div className="apav" style={{ background: "#6D28D9" }}>
                                SR
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 12, fontWeight: 700 }}>
                                    Sheikh A. Rahman — Shariah ·{" "}
                                    <span className="b bP bnd" style={{ fontSize: 9 }}>
                                        Approved
                                    </span>{" "}
                                    · 4/14/2026
                                </div>
                                <div
                                    style={{
                                        fontSize: 11,
                                        color: "var(--ts)",
                                        marginTop: 4,
                                        lineHeight: "1.5"
                                    }}
                                >
                                    All 7 Shariah items confirmed. Wakala sequence verified.{" "}
                                    <b>
                                        Wakala Agency Agreement must be executed before asset delivery
                                        or payment instruction to supplier.
                                    </b>{" "}
                                    Wakala termination clause must reference delivery confirmation.
                                </div>
                            </div>
                        </div>
                        <div className="aprow" style={{ borderBottom: "none" }}>
                            <div className="apav" style={{ background: "#0F766E" }}>
                                FO
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 12, fontWeight: 700 }}>
                                    F. Ochieng — BCC ·{" "}
                                    <span className="b bG bnd" style={{ fontSize: 9 }}>
                                        Approved
                                    </span>{" "}
                                    · 4/15/2026
                                </div>
                                <div
                                    style={{
                                        fontSize: 11,
                                        color: "var(--ts)",
                                        marginTop: 4,
                                        lineHeight: "1.5"
                                    }}
                                >
                                    All RCA conditions accepted. BCC Condition 5: Equity Bank exposure
                                    to reduce by KES 2M within 60 days of disbursement — legal to
                                    include in post-disbursement monitoring covenant. Disbursement
                                    target: April 30, 2026.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

    );
}