import React, { useRef, useState, useEffect } from "react";
import "../../style/customerDocuments.css";
import { getChecklistByProductApi } from "../../api/documentApi";
import { useLocation, useNavigate } from "react-router-dom";

/* ── Icons ── */
const iconPaths = {
    upload: ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M17 8l-5-5-5 5", "M12 3v12"],
    eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
    check: ["M22 11.08V12a10 10 0 1 1-5.93-9.14", "M22 4 12 14.01l-3-3"],
    clock: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "M12 6v6l4 2"],
    alert: ["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z", "M12 9v4", "M12 17h.01"],
    file: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z", "M14 2v6h6", "M8 13h8", "M8 17h5"],
    x: ["M18 6 6 18", "M6 6l12 12"],
    cloudUp: ["M18 15l-6-6-6 6", "M12 9v12", "M4.35 15.25A7 7 0 1 1 19.65 15.25"],
};

function Icon({ name, className }) {
    const paths = iconPaths[name] || [];
    return (
        <svg className={className || "customer-icon"} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true">
            {paths.map((d) => <path key={d} d={d} />)}
        </svg>
    );
}

function Pill({ children, tone }) {
    return <span className={`customer-pill customer-pill--${tone || "neutral"}`}>{children}</span>;
}

const initialDocs = [
    { name: "National ID / Passport", status: "Verified", owner: "Customer", updated: "18 Apr", type: "Identity", version: "v2", fileName: "national-id.pdf" },
    { name: "KRA PIN Certificate", status: "Verified", owner: "Customer", updated: "18 Apr", type: "Tax", version: "v1", fileName: "kra-pin.pdf" },
    { name: "3 Months Bank Statements", status: "Under Review", owner: "Customer", updated: "19 Apr", type: "Financial", version: "v1", fileName: "bank-statements.pdf" },
    { name: "Asset Proforma Invoice", status: "Verified", owner: "Supplier", updated: "20 Apr", type: "Asset", version: "v1", fileName: "proforma-invoice.pdf" },
    { name: "Takaful Certificate", status: "Required", owner: "Customer", updated: "Pending", type: "Insurance", version: "Missing", fileName: "" },
];

function statusTone(s) {
    if (s === "Verified") return "success";
    if (s === "Required") return "warning";
    if (s === "Under Review") return "info";
    return "neutral";
}

function Modal({ doc, onClose }) {
    if (!doc) return null;
    return (
        <div className="customer-doc-modal-backdrop" onClick={onClose}>
            <div className="customer-doc-modal" onClick={(e) => e.stopPropagation()}>
                <div className="customer-doc-modal__header">
                    <h3 className="customer-doc-modal__title">{doc.name}</h3>
                    <button className="customer-doc-modal__close" onClick={onClose} aria-label="Close">
                        <Icon name="x" className="customer-icon" />
                    </button>
                </div>
                <div className="customer-doc-modal__body">
                    <Icon name="file" className="customer-icon customer-doc-modal__file-icon" />
                    {doc.fileName
                        ? <p><strong>File:</strong> {doc.fileName}</p>
                        : <p className="customer-doc-modal__empty">No document uploaded yet.</p>}
                    <p><strong>Type:</strong> {doc.type}</p>
                    <p><strong>Version:</strong> {doc.version}</p>
                    <p><strong>Owner:</strong> {doc.owner}</p>
                    <p><strong>Last updated:</strong> {doc.updated}</p>
                    <div className="customer-doc-modal__status">
                        <Pill tone={statusTone(doc.status)}>{doc.status}</Pill>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function customerDocuments({ onToast }) {
    const location = useLocation();
    const [documentChecklist, setDocumentChecklist] = useState([]);
    console.log("documentChecklist is ", documentChecklist)
    const selectedProduct =
        location.state?.selectedProduct;
    const [selectedUploadDoc, setSelectedUploadDoc] = useState(null);
    console.log("selectedUploadDoc is ", selectedUploadDoc)
    const [dragging, setDragging] = useState(false);
    const [preview, setPreview] = useState(null);
    const fileRef = useRef(null);
    const [showDocuments, setShowDocuments] = useState(false);
    const [documents, setDocuments] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const navigate = useNavigate();

    const notify = onToast || ((msg) => alert(msg));

    const uploadDoc = (
        docName,
        fileName = "uploaded-document.pdf"
    ) => {
        setDocumentChecklist((curr) =>
            curr.map((d) => {
                if (d.name !== docName)
                    return d;
                const currentVersion =
                    d.version || "v0";
                const vNum =
                    Number(
                        currentVersion.replace("v", "")
                    ) + 1;
                return {
                    ...d,
                    status: "Under Review",
                    updated: "Just now",
                    version: `v${vNum}`,
                    fileName
                };
            })
        );
        notify(`${docName} uploaded.`);
    };

    // const handleFile = (file) => {
    //     if (!file) return;
    //     const target =
    //         documentChecklist.find(
    //             (d) => d.required === "Required"
    //         ) || documentChecklist[0];
    //     uploadDoc(target.name, file.name);
    // };

    const onFileInput = (e) => {

        const file = e.target.files?.[0];

        if (!file || !selectedUploadDoc) return;

        setSelectedFile(file);

        const newDoc = {
            id: selectedUploadDoc.id,
            name: selectedUploadDoc.name,
            required: selectedUploadDoc.required,
            file,
            fileName: file.name,
            status: "Uploaded",
        };

        setDocuments((prev) => {

            // replace existing same document
            const filtered = prev.filter(
                (d) => d.id !== newDoc.id
            );

            return [...filtered, newDoc];
        });

        // update checklist UI
        setDocumentChecklist((prev) =>
            prev.map((doc) =>
                doc.id === selectedUploadDoc.id
                    ? {
                        ...doc,
                        fileName: file.name,
                        status: "Uploaded",
                        updated: "Just now",
                    }
                    : doc
            )
        );

        console.log("Uploaded documents:", documents);

        e.target.value = "";
    };

    const verifiedCount =
        documentChecklist.filter(
            (d) => d.status === "Verified"
        ).length;

    const requiredCount =
        documentChecklist.filter(
            (d) => d.required === "Required"
        ).length;

    const reviewCount =
        documentChecklist.filter(
            (d) => d.status === "Under Review"
        ).length;

    useEffect(() => {
        if (!selectedProduct) return;
        const fetchChecklist = async () => {

            try {

                const productName =
                    selectedProduct?.productName || "";

                if (!productName) return;

                const data =
                    await getChecklistByProductApi(
                        productName
                    );

                console.log("API data:", data);

                const mapped = (data || []).map(
                    (item) => ({
                        id: item.documentTypeId,
                        name: item.documentType,
                        required: item.isMandatory
                            ? "Required"
                            : "Optional",
                        status: item.isActive
                            ? "Active"
                            : "Inactive",
                        owner: "Customer",
                        updated: "Pending",
                        type: "Document",
                    })
                );

                setDocumentChecklist(mapped);

            } catch (err) {

                console.error(
                    "Checklist fetch error:",
                    err
                );
            }
        };
        fetchChecklist();
    }, [selectedProduct]);

    const handleAddDocument = () => {
        if (!selectedFile || !documentTypeId) {
            message.error("Select file and document type");
            return;
        }

        const docMeta = documentChecklist.find(
            (d) => d.id === Number(documentTypeId),
        );

        const newDoc = {
            id: Number(documentTypeId),
            name: docMeta?.name,
            file: selectedFile,
            fileName: selectedFile.name,
            description,
            status: "pending",
        };

        setDocuments((prev) => {
            const filtered = prev.filter((d) => d.id !== newDoc.id);
            return [...filtered, newDoc];
        });

        setSelectedFile(null);
        setDescription("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };


    const handleContinueApplication = () => {

        navigate("/new", {
            state: {
                selectedProduct,
                documents
            }
        });

    };




    return (
        <div className="customer-docs-page">
            <Modal
                doc={preview}
                onClose={() => setPreview(null)}
            />

            <input
                ref={fileRef}
                type="file"
                style={{ display: "none" }}
                onChange={onFileInput}
            />

            <div className="customer-docs-stats">
                <div className="customer-docs-stat customer-docs-stat--success">
                    <Icon
                        name="check"
                        className="customer-icon customer-docs-stat__icon"
                    />

                    <div>
                        <p className="customer-docs-stat__num">
                            {verifiedCount}
                        </p>

                        <p className="customer-docs-stat__label">
                            Verified
                        </p>
                    </div>
                </div>

                <div className="customer-docs-stat customer-docs-stat--info">
                    <Icon
                        name="clock"
                        className="customer-icon customer-docs-stat__icon"
                    />

                    <div>
                        <p className="customer-docs-stat__num">
                            {reviewCount}
                        </p>

                        <p className="customer-docs-stat__label">
                            Under Review
                        </p>
                    </div>
                </div>

                <div className="customer-docs-stat customer-docs-stat--warning">
                    <Icon
                        name="alert"
                        className="customer-icon customer-docs-stat__icon"
                    />

                    <div>
                        <p className="customer-docs-stat__num">
                            {requiredCount}
                        </p>

                        <p className="customer-docs-stat__label">
                            Required
                        </p>
                    </div>
                </div>
            </div>

            <div className="customer-docs-checklist">
                <div className="customer-docs-checklist__header">
                    <h2 className="customer-docs-checklist__title">
                        Document Checklist
                    </h2>

                    <Pill tone="info">
                        {documentChecklist.length} documents
                    </Pill>
                </div>

                <div className="customer-docs-table">
                    <div className="customer-docs-table__head">
                        <span>Document</span>
                        <span>Type / Version</span>
                        <span>Owner</span>
                        <span>Updated</span>
                        <span>Status</span>
                        <span>Actions</span>
                    </div>

                    {documentChecklist.map((doc) => (
                        <div
                            key={doc.name}
                            className="customer-docs-table__row"
                        >
                            <div className="customer-docs-table__cell">
                                <div className="customer-doc-name-wrap">
                                    <div className="customer-doc-file-icon">
                                        <Icon
                                            name="file"
                                            className="customer-icon customer-icon--sm"
                                        />
                                    </div>

                                    <div>
                                        <p className="customer-doc-name">
                                            {doc.name}
                                        </p>

                                        {doc.fileName && (
                                            <p className="customer-doc-filename">
                                                {doc.fileName}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="customer-docs-table__cell">
                                <p className="customer-doc-meta">
                                    {doc.type}
                                </p>

                                <p className="customer-doc-version">
                                    {doc.version}
                                </p>
                            </div>

                            <div className="customer-docs-table__cell">
                                <p className="customer-doc-meta">
                                    {doc.owner}
                                </p>
                            </div>

                            <div className="customer-docs-table__cell">
                                <p className="customer-doc-meta">
                                    {doc.updated}
                                </p>
                            </div>

                            <div className="customer-docs-table__cell">
                                <div className="customer-doc-status-wrap">
                                    <Pill
                                        tone={
                                            doc.required === "Required"
                                                ? "warning"
                                                : "success"
                                        }
                                    >
                                        {doc.required}
                                    </Pill>

                                    <Pill
                                        tone={
                                            doc.status === "Under Review"
                                                ? "info"
                                                : doc.status === "Active"
                                                    ? "success"
                                                    : "neutral"
                                        }
                                    >
                                        {doc.status}
                                    </Pill>
                                </div>
                            </div>

                            <div className="customer-docs-table__cell customer-docs-table__cell--actions">
                                <button
                                    type="button"
                                    className="customer-doc-action-btn"
                                    onClick={() => {
                                        setSelectedUploadDoc(doc);
                                        fileRef.current?.click();
                                    }}
                                >
                                    <Icon
                                        name="upload"
                                        className="customer-icon customer-icon--sm"
                                    />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="customer-docs-actions">

                <button
                    type="button"
                    className="customer-btn customer-btn--dark"
                    onClick={handleContinueApplication}
                >
                    Continue Application
                </button>

            </div>
        </div>
    );
}