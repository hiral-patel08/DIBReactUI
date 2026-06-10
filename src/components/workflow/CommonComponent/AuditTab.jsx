import React from "react";
import { User, CheckCircle2, ClipboardX, Cpu } from "lucide-react";
import "@/style/DetailsTab.css";

export default function AuditTab({
    auditLogs,
    isAuditLoading
}) {
    

    return (
        <div className="task-audit-fade-in">
            <div className="task-audit-card">
                <div className="task-audit-header-flex">
                    <div className="task-audit-header-title">
                        <CheckCircle2 size={20} className="text-primary" />
                        <h3>Audit History</h3>
                    </div>
                </div>

                <div className="task-audit-timeline-container">
                    {isAuditLoading ? (
                        <div className="task-audit-skeleton-container">
                            {[1, 2, 3].map((n) => (
                                <div key={n} className="task-audit-timeline-item skeleton-shimmer">
                                    <div className="task-audit-timeline-left">
                                        <div style={{ height: '20px', background: '#e2e8f0', borderRadius: '4px' }}></div>
                                    </div>
                                    <div className="task-audit-timeline-divider">
                                        <div className="task-audit-timeline-dot" style={{ background: '#cbd5e1' }}></div>
                                        <div className="task-audit-timeline-line"></div>
                                    </div>
                                    <div className="task-audit-timeline-content">
                                        <div style={{ height: '80px', background: '#f1f5f9', borderRadius: '8px', width: '100%' }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : auditLogs && auditLogs.length > 0 ? (
                        auditLogs.map((log, index) => {
                            const rawDate = log.startTime || log.createTime || log.logDate;
                            const logDate = rawDate ? new Date(rawDate) : null;

                            const formattedDateTime = logDate
                                ? logDate.toLocaleString('en-US', {
                                    year: 'numeric',
                                    month: 'numeric',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: true
                                })
                                : "--/--/----, --:--:--";

                            return (
                                <div key={log.id || index} className="task-audit-timeline-item">
                                    {/* LEFT SIDE: Action Label */}
                                    <div className="task-audit-timeline-left">
                                        <div className="task-audit-action-label">
                                            {log.action || "System"}
                                        </div>
                                    </div>

                                    {/* CENTER: Spine */}
                                    <div className="task-audit-timeline-divider">
                                        <div className={`task-audit-timeline-dot ${log.endTime || log.status === 'Completed' ? 'task-audit-completed' : 'task-audit-active'}`}>
                                            {log.userId || log.assignee || log.actionedBy ? <User size={14} /> : <Cpu size={14} />}
                                        </div>
                                        {index !== auditLogs.length - 1 && <div className="task-audit-timeline-line"></div>}
                                    </div>

                                    {/* RIGHT SIDE: Content Card */}
                                    <div className="task-audit-timeline-content">
                                        <div className="task-audit-content-card">
                                            <div className="task-audit-info-stack">
                                                <h4 className="task-audit-title">
                                                    {log.title || log.taskName || "Task Update"}
                                                </h4>
                                                <div className="task-audit-meta">
                                                    <span className="task-audit-by">By: <strong>{log.actionedBy || log.assignee || log.userId || "System"}</strong></span>
                                                    <span className="task-audit-separator">•</span>
                                                    <span className="task-audit-timestamp">{new Date(log.createdDateTime).toLocaleString()}</span>
                                                </div>
                                            </div>

                                            {log.comment && (
                                                <div className="task-audit-comment-bubble">
                                                    "{log.comment}"
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="task-audit-empty-container">
                            <div className="task-audit-empty-card">
                                <div className="task-audit-empty-icon-wrapper">
                                    <ClipboardX size={40} className="task-audit-empty-icon" />
                                    <div className="task-audit-empty-pulse"></div>
                                </div>

                                <h3 className="task-audit-empty-title">No History Found</h3>
                                <p className="task-audit-empty-message">
                                    There are currently no recorded logs or actions for this task.
                                    System-generated logs will appear here once the process begins.
                                </p>

                                {/* Optional: A button to manually refresh just the audit logs */}
                                <button
                                    className="task-audit-refresh-btn"
                                >
                                    Refresh Logs
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}