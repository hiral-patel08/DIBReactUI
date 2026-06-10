import React, { useEffect, useState, useRef } from "react";
import "@/style/DocumentTab.css";
import {
    FileText,
    ChevronDown,
    PlusCircle,
    Eye,
    Download,
    Send,
    Clock,
    Scan,
    ScanText,
    CheckCircle2,
    FileSpreadsheet,
} from "lucide-react";
import {
    getDocumentsByProcessId, dispatchDocumentApi
} from "@/api/documentApi";
import { addDocumentMetadataBulkApi, getChecklistByProductApi, updateDocumentsMetadataApi, uploadDocumentApi } from "../../../api/documentApi";

export default function DocumentTab({
    task,
    processInstanceId,
    handleView,
    handleDownload,
    handleOcr,
    handleUploadNewVersion,
    showMessage,
    handlePreview,
}) {
    const [documents, setDocuments] = useState([]);
    const [isDocsLoading, setIsDocsLoading] = useState(false);
    console.log("documents API 👉", documents);
    const [expandedDoc, setExpandedDoc] = useState(null);
    const [newdocuments, setNewDocuments] = useState([]);
    const processVariables = task?.processVariables || [];
    const variablesMap = processVariables.reduce((acc, item) => {
        acc[item.name] = item.value;
        return acc;
    }, {});
    console.log("variablesMap is ", variablesMap.product_name)

    const fileInputRef = useRef(null);
    const [fullname, setFullname] = useState("");

    const [showUploadSection, setShowUploadSection] = useState(false);
    // Fetch User from localstorage
    useEffect(() => {
        const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));
        console.log("authUser is ", authUser.username)
        const firstname = authUser.firstname
        const lastname = authUser.lastname
        const fullname = firstname + " " + lastname
        console.log("full name is ", fullname)

        if (fullname) {
            setFullname(fullname);
        }

    }, []);


    const [selectedFile, setSelectedFile] = useState(null);
    const [documentTypeId, setDocumentTypeId] = useState(null);
    const [description, setDescription] = useState("");
    console.log("selectedFile , documentTypeId is ", documentTypeId)

    const [documentChecklist, setDocumentChecklist] = useState([]);

    const uploadedDocNames = [
        ...documents.map(d => d.document.documentType),
        ...newdocuments.map(d => d.name)
    ];

    const pendingDocuments = documentChecklist.filter(
        (doc) => !uploadedDocNames.includes(doc.name)
    );
    console.log("pendingDocuments is ", pendingDocuments)

    const userGroups = JSON.parse(localStorage.getItem("userGroups") || "[]");
    const allowedGroups = ["CREDIT_ADMINISTRATOR", "LEGAL_OFFICER", "BUSINESS_DEVELOPMENT_OFFICER"];
    const filteredGroupIds = userGroups
        .map(group => group.id)
        .filter(id => allowedGroups.includes(id));
    const hasAccess = filteredGroupIds.length > 0;

    console.log("hasAccess IDs:", hasAccess);
    console.log("Filtered Group IDs:", filteredGroupIds);

    const toggleVersions = (docId) => {
        setExpandedDoc(expandedDoc === docId ? null : docId);
    };

    const handleStatusChange = async (docId, version, newStatus) => {
        console.log("version is ", version)
        try {
            // ✅ extract processInstanceId from metadata array
            const fileId = version?.fileId;
            const processInstanceId = version?.metadata?.processInstanceId;

            await updateDocumentsMetadataApi(fileId, {
                processInstanceId,
                uploadedBy: fullname,
                status: newStatus
            });

            showMessage("Status updated successfully ✅", "success");

            // refresh UI
            fetchDocuments();

        } catch (err) {
            console.error("Status update failed:", err);
            showMessage("Failed to update status ❌", "error");
        }
    };

    const palette = [
        { bg: "#fef9c3", color: "#854d0e", border: "#fde047" }, // yellow
        { bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" }, // blue
        { bg: "#f0fdf4", color: "#166534", border: "#bbf7d0" }, // green
        { bg: "#f5f3ff", color: "#5b21b6", border: "#ddd6fe" }, // purple
        { bg: "#fef2f2", color: "#991b1b", border: "#fecaca" }, // red
        { bg: "#fff7ed", color: "#9a3412", border: "#ffedd5" }  // orange
    ];

    const getBadgeStyle = (code) => {
        if (!code) return palette[0];

        let hash = 0;
        for (let i = 0; i < code.length; i++) {
            hash = code.charCodeAt(i) + ((hash << 5) - hash);
        }

        return palette[Math.abs(hash) % palette.length];
    };

    const getAbbreviation = (text) => {
        if (!text) return "DOC";

        let abbr = text
            .split(' ')
            .filter(word => word.length > 0)

            .filter(word => !/^\d/.test(word))

            // Clean symbols
            .map(word => word.replace(/[^a-zA-Z]/g, ''))
            .filter(word => word.length > 0)

            .map(word => word[0])
            .join('')
            .toUpperCase();

        return abbr.substring(0, 3) || "DOC";
    };
    useEffect(() => {
        console.log("variablesMap.product_name:", variablesMap.product_name);

        const fetchChecklist = async () => {
            try {
                const data = await getChecklistByProductApi(variablesMap.product_name);

                console.log("API data:", data);

                const mapped = (data || []).map((item) => ({
                    id: item.documentTypeId,
                    name: item.documentType,
                    required: item.isMandatory,
                    status: item.isActive,
                }));
                console.log("mapped is ", mapped)

                setDocumentChecklist(mapped);

            } catch (err) {
                console.error("Checklist fetch error:", err);
            }
        };

        fetchChecklist();
    }, [variablesMap.product_name]);

    const fetchDocuments = async () => {
        if (!processInstanceId) return;

        try {
            setIsDocsLoading(true);
            const data = await getDocumentsByProcessId(processInstanceId);
            setDocuments(data || []);
        } catch (err) {
            console.error(err);
            showMessage("Error loading documents", "error");
        } finally {
            setIsDocsLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, [processInstanceId]);

    useEffect(() => {
        if (pendingDocuments.length > 0) {
            setDocumentTypeId(pendingDocuments[0].id);
        }
    }, [pendingDocuments]);

    const handleNewDocumentUpload = async (doc) => {
        if (!doc?.file) {
            showMessage("Please select a file ❌", "error");
            return;
        }

        try {
            setIsDocsLoading(true);

            // ✅ STEP 1: Upload document
            const uploadRes = await uploadDocumentApi(
                doc.file,
                doc.id,
                doc.fileName,
                doc.description
            );

            console.log("Upload Response:", uploadRes);

            const documentId = uploadRes?.id;

            if (!documentId) {
                throw new Error("Document ID not returned from API");
            }

            console.log("Document ID:", documentId);

            // ✅ STEP 2: Attach metadata
            if (processInstanceId) {
                await addDocumentMetadataBulkApi(documentId, {
                    metadata_type_id: 1,
                    value: processInstanceId,
                });
            }

            // ✅ STEP 3: Update UI state
            setNewDocuments((prev) => [
                ...prev,
                {
                    ...doc,
                    documentId,
                    status: "uploaded",
                },
            ]);
            await fetchDocuments();

            setSelectedFile(null);
            setDescription("");

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            showMessage("Document uploaded successfully ✅", "success");

        } catch (error) {
            console.error("Upload Error:", error);

            showMessage("Failed to upload document ❌", "error");

            // Optional: mark 
            setNewDocuments((prev) =>
                prev.map((d) =>
                    d.id === doc.id ? { ...d, status: "failed" } : d
                )
            );

        } finally {
            setIsDocsLoading(false);
        }
    };

    const getStatusClass = (status) => {
        const s = (status || "")
            .toLowerCase()
            .replace(/\s+/g, "_");

        if (s === "approved") return "status-approved";
        if (s === "rejected") return "status-rejected";
        if (s === "under_review" || s === "under review") return "status-review";
        if (s === "pending") return "status-pending";
        if (s === "signature_pending") return "signature-pending";
        if (s === "signed" || s === "document_signed") return "signed";

        return "status-default";
    };

    return (
        <div className="fade-in">
            <div className="card">
                <div className="card-header-flex">
                    {/* Title Group */}
                    <div className="card-header-title">
                        <FileText size={20} className="text-primary" />
                        <h3>Required Documentation</h3>
                    </div>

                    {/* Action Group */}
                    {hasAccess && !task?.endTime && (
                        <div className="header-actions">
                            {!showUploadSection ? (
                                <button
                                    className="btn btn-primary"
                                    onClick={() => setShowUploadSection(true)}
                                >
                                    <PlusCircle size={16} />
                                    <span>Upload New Document</span>
                                </button>
                            ) : (
                                <button
                                    className="btn btn-ghost"
                                    onClick={() => setShowUploadSection(false)}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    )}
                </div>
                {showUploadSection && (
                    <div className="card" id="upload-section">
                        <div className="ch">
                            <span className="ct">Upload Document</span>
                        </div>

                        <div className="cb">
                            <div className="uzone" style={{ marginBottom: 12 }}>
                                <div style={{ fontSize: 28, marginBottom: 8 }}>📁</div>

                                <div style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: "var(--ts)",
                                    marginBottom: 4
                                }}>
                                    Drag & drop files here
                                </div>

                                <div style={{ fontSize: 11, color: "var(--tm)", marginBottom: 10 }}>
                                    PDF, JPG, PNG, DOC — max 10 MB
                                </div>

                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={(e) => setSelectedFile(e.target.files[0])}
                                />
                            </div>

                            <div className="fg f2">
                                <div className="fgrp">
                                    <label className="flbl req">Document Type</label>
                                    <select
                                        className="fsel"
                                        onChange={(e) => setDocumentTypeId(Number(e.target.value))}
                                    >
                                        {pendingDocuments.length > 0 ? (
                                            pendingDocuments.map((doc) => (
                                                <option key={doc.id} value={doc.id}>
                                                    {doc.name} (Not Uploaded)
                                                </option>
                                            ))
                                        ) : (
                                            <option disabled>All documents uploaded ✅</option>
                                        )}
                                    </select>
                                </div>

                                <div className="fgrp">
                                    <label className="flbl">Narration</label>
                                    <input
                                        className="fi"
                                        placeholder="Optional description"
                                        onChange={(e) => setDescription(e.target.value)}
                                    />
                                </div>
                            </div>

                            <button
                                className="btn bp bsm"
                                onClick={() => {
                                    if (!selectedFile || !documentTypeId) {
                                        showMessage("Please select file & document type ⚠️", "warning");
                                        return;
                                    }

                                    handleNewDocumentUpload({
                                        file: selectedFile,
                                        id: documentTypeId,
                                        name: pendingDocuments.find(d => d.id === documentTypeId)?.name,
                                        fileName: selectedFile?.name,
                                        description
                                    });
                                }}
                            >
                                Upload File
                            </button>
                        </div>
                    </div>
                )}

                <div className="doc-list-container">
                    {isDocsLoading ? (
                        <div className="loading-spinner-container">
                            <Clock className="animate-spin" />
                            <p>Retrieving documents...</p>
                        </div>
                    ) : documents.length > 0 ? (
                        documents.map((doc) => (
                            <div
                                key={doc.document.id}
                                className={`doc-wrapper ${expandedDoc === doc.document.id ? "is-expanded" : ""
                                    }`}
                            >
                                {/* HEADER */}
                                <div
                                    className="doc-main-row"
                                    onClick={() => toggleVersions(doc.document.id)}
                                >
                                    <div className="doc-primary-info">
                                        {/* <div className={`category-icon doc-badge-${getAbbreviation(doc.document.documentType)}`}>
                                            {getAbbreviation(doc.document.documentType)}
                                        </div> */}
                                        {(() => {
                                            const code = getAbbreviation(doc.document.documentType);
                                            const style = getBadgeStyle(code);

                                            return (
                                                <div
                                                    className="category-icon"
                                                    style={{
                                                        backgroundColor: style.bg,
                                                        color: style.color,
                                                        border: `1px solid ${style.border}`
                                                    }}
                                                >
                                                    {code}
                                                </div>
                                            );
                                        })()}

                                        <div className="doc-text-content">
                                            <span className="doc-category-name">
                                                {doc.document.documentType || "General Document"}
                                            </span>
                                            <span className="doc-version-count">
                                                {doc.versions?.length || 0} Version(s)
                                            </span>
                                        </div>
                                    </div>

                                    <div className="doc-actions-group">
                                        <button
                                            className={`expand-pill ${expandedDoc === doc.document.id ? "active" : ""
                                                }`}
                                        >
                                            {expandedDoc === doc.document.id
                                                ? "Hide Details"
                                                : "View Details"}
                                            <ChevronDown size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* EXPANDED */}
                                <div className="versions-collapse-area">
                                    <div className="versions-inner-list">
                                        <div className="doc-expanded-header">
                                            <div className="doc-description-box">
                                                <label>Description</label>
                                                <p>
                                                    {doc.document.description ||
                                                        "No description provided."}
                                                </p>
                                            </div>
                                            {hasAccess && !task?.endTime && (
                                                <button
                                                    className="btn-upload-new"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleUploadNewVersion(doc.document.id);
                                                    }}
                                                >
                                                    <PlusCircle size={14} /> Update New Version
                                                </button>
                                            )}
                                        </div>

                                        <div className="version-header-label">
                                            File History
                                        </div>

                                        {doc.versions?.length > 0 ? (
                                            doc.versions.map((v, idx) => {
                                                const isActive = idx === 0;

                                                return (
                                                    <div
                                                        key={`${doc.document.id}-${v.id}-${idx}`}
                                                        className={`version-row-item ${isActive ? "active-version" : ""
                                                            }`}
                                                    >
                                                        <div className="v-info-group">
                                                            <div className="v-type-icon">
                                                                {v.name?.endsWith(".xlsx") ? (
                                                                    <FileSpreadsheet size={16} />
                                                                ) : (
                                                                    <FileText size={16} />
                                                                )}
                                                            </div>

                                                            <div className="v-details">
                                                                <div className="v-filename-row">
                                                                    <span className="v-filename">
                                                                        v{doc.versions.length - idx}_{doc.document.documentName}
                                                                    </span>

                                                                    <select
                                                                        className={`v-status-dropdown ${getStatusClass(v?.metadata?.status)}`}
                                                                        value={
                                                                            v?.metadata?.status === "Document Signed"
                                                                                ? "signed"
                                                                                : v?.metadata?.status === "Under Review"
                                                                                    ? "under_review"
                                                                                    : v?.metadata?.status === "Waiting for approval"
                                                                                        ? "approved"
                                                                                        : v?.metadata?.status === "Pending for signature"
                                                                                            ? "signature_pending"
                                                                                            : (v?.metadata?.status || "").toLowerCase()
                                                                        }
                                                                        onClick={(e) => e.stopPropagation()}
                                                                        onChange={(e) =>
                                                                            handleStatusChange(doc.document.id, v, e.target.value)
                                                                        }
                                                                    >
                                                                        <option value="pending">Pending</option>
                                                                        <option value="under_review">Under Review</option>
                                                                        <option value="approved">Approved</option>
                                                                        <option value="rejected">Rejected</option>
                                                                        <option value="signature_pending">Signature Pending</option>
                                                                        <option value="signed">Signed</option>
                                                                    </select>
                                                                </div>

                                                                <span className="v-meta">
                                                                    UploadedBy {v?.metadata?.uploadedBy || "Unknown"} •{" "}
                                                                    {new Date(v.createdAt).toLocaleString()}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="v-btns">
                                                            {isActive && (
                                                                <span className="active-badge">
                                                                    ACTIVE
                                                                </span>
                                                            )}

                                                            {!v.isOcrPerformed && (
                                                                <button
                                                                    className="ocr-btn"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleOcr(
                                                                            doc.document.id,
                                                                            v.id
                                                                        );
                                                                    }}
                                                                >
                                                                    OCR
                                                                </button>
                                                            )}

                                                            {v.isOcrPerformed && (
                                                                <div className="ocr-status-tag">
                                                                    <CheckCircle2 size={14} />
                                                                    <span>OCR Done</span>
                                                                </div>
                                                            )}

                                                            <button
                                                                className="v-action-btn"
                                                                title="View OCR"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleView(
                                                                        doc.document.id,
                                                                        v.fileId,
                                                                        v.fileUrl
                                                                    );
                                                                }}
                                                            >
                                                                <ScanText size={16} />
                                                            </button>


                                                            <button
                                                                className="v-action-btn"
                                                                title="Download"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDownload(
                                                                        doc.document.id,
                                                                        v.fileId,
                                                                        v.name
                                                                    );
                                                                }}
                                                            >
                                                                <Download size={16} />
                                                            </button>

                                                            <button
                                                                className="v-action-btn"
                                                                title="Preview"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handlePreview(doc.document.id, v.fileId, processInstanceId, task.taskDefinitionKey);
                                                                }}
                                                            >
                                                                <Eye size={16} />
                                                            </button>

                                                            {/* Dispatch */}
                                                            <button
                                                                className="v-action-btn"
                                                                title="Dispatch"
                                                                onClick={async (e) => {
                                                                    e.stopPropagation();
                                                                    try {
                                                                        const res = await dispatchDocumentApi(
                                                                            doc.document.id,
                                                                            v.fileId
                                                                        );

                                                                        showMessage(
                                                                            res?.message || "Email sent successfully",
                                                                            "success"
                                                                        );
                                                                    } catch (err) {
                                                                        showMessage(
                                                                            err?.response?.data?.message || "Failed to send email",
                                                                            "error"
                                                                        );
                                                                    }
                                                                }}
                                                            >
                                                                <Send size={16} />
                                                            </button>

                                                            <span className="v-tag">
                                                                v{doc.versions.length - idx}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <p className="no-versions-text">
                                                No versions uploaded yet.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="empty-state">
                            <p>No documents found</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}