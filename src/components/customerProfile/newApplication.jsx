import React, { useEffect, useState, useRef } from "react";;
import "../../style/customerNewApplication.css";
import { getProductsApi } from "../../api/productApi";
import { searchCustomerApi } from "../../api/searchCustomer";
import { useNavigate } from "react-router-dom";
import { startWorkflowApi } from "../../api/workflowApi";
import { useLocation } from "react-router-dom";
import {
    addDocumentMetadataBulkApi,
    uploadDocumentApi,
    getChecklistByProductApi
} from "../../api/documentApi";


/* ── Icon SVG ── */
const iconPaths = {
    landmark: ["M3 21h18", "M4 18h16", "M6 18V9", "M10 18V9", "M14 18V9", "M18 18V9", "M12 3 4 7v2h16V7Z"],
    building: ["M3 21h18", "M5 21V7l8-4v18", "M19 21V11l-6-3", "M9 9h1", "M9 13h1", "M9 17h1", "M15 13h1", "M15 17h1"],
    shield: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z", "M9 12l2 2 4-4"],
    card: ["M3 7h18v10H3z", "M3 10h18", "M7 15h4"],
    check: ["M22 11.08V12a10 10 0 1 1-5.93-9.14", "M22 4 12 14.01l-3-3"],
    send: ["M22 2L11 13", "M22 2l-7 20-4-9-9-4 20-7Z"],
    save: ["M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z", "M17 21v-8H7v8", "M7 3v5h8"],
    arrow: ["M5 12h14", "M12 5l7 7-7 7"],
    upload: ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M17 8l-5-5-5 5", "M12 3v12"],
    eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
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

// /* ── Product options ── */
// const products = [
//   { name: "Murabaha",          icon: "landmark", desc: "Asset purchase financing with disclosed cost and profit."       },
//   { name: "Ijara",              icon: "building", desc: "Lease-based financing for equipment and productive assets."     },
//   { name: "Wakala",             icon: "shield",   desc: "Agency-based investment or financing arrangement."                },
//   { name: "SME Working Capital", icon: "card",   desc: "Business financing for approved trading and operating needs."   },
// ];

/* ── Guided steps ── */
const steps = [
    { label: "Eligibility", status: "Complete", tone: "success" },
    { label: "Financing details", status: "In progress", tone: "info" },
    { label: "Documents", status: "Pending", tone: "neutral" },
    { label: "Customer disclosures", status: "Previewed", tone: "success" },
    { label: "Submit", status: "Ready", tone: "info" },
];

function ReadOnly({ label, value }) {
    return (
        <div className="customer-apply-calc__item">
            <p className="customer-apply-calc__label">{label}</p>
            <p className="customer-apply-calc__value">{value}</p>
        </div>
    );
}

/* ── Main component ── */
export default function customerApply({ onSubmit, onSaveDraft, onContinueDocs, showToast }) {
    const [customer, setCustomer] = useState(null);
    console.log("customer is ", customer)
    const [products, setProducts] = useState([]);
    const userGroups = JSON.parse(localStorage.getItem("userGroups")) || [];
    const isCustomer = userGroups.some((g) => g.id === "CUSTOMER");
    const isApplicationByCustomer = isCustomer ? true : false;
    console.log("isApplicationByCustomer is ", isApplicationByCustomer)
    console.log("products is ", products)
    const [selected, setSelected] = useState("Murabaha");
    const [documentChecklist, setDocumentChecklist] = useState([]);
    const [selectedUploadDoc, setSelectedUploadDoc] = useState(null);
    const [showDocuments, setShowDocuments] = useState(false);
    const [documents, setDocuments] = useState([]);
    const fileRef = useRef(null);
    const [preview, setPreview] = useState(null);
    const [form, setForm] = useState({
        customerCif: "",
        customerName: "",
        purpose: "",
        costPrice: "",
        profitRate: "12.5",
        profitAmount: "",
        tenor: "",
        paymentStructure: "",
        purposeDescription: ""
    });
    const navigate = useNavigate();


    const costPrice =
        Number(
            (form?.costPrice || "")
                .toString()
                .replace(/,/g, "")
        ) || 0;

    const profitRate =
        Number(form?.profitRate || 0);

    const tenor =
        Number(form?.tenor || 0);
    const profit = Math.round(costPrice * (profitRate / 100) * (tenor / 12));
    const total = costPrice + profit;
    const fmt = (n) => `KES ${n.toLocaleString("en-KE")}`;

    const handleSubmit = async () => {

        try {

            if (documents.length === 0) {

                alert("Please upload documents");

                return;
            }

            // =========================
            // STEP 1: START WORKFLOW
            // =========================

            const payload = {

                // CUSTOMER DETAILS
                cif_number: customer?.cifNumber,
                full_name: customer?.fullName,
                gender: customer?.gender,
                date_of_birth: customer?.dateOfBirth,
                national_id: customer?.nationalId,
                kra_id: customer?.kraPin,
                nationality: customer?.nationality,
                marital_status: customer?.maritalStatus,
                physical_address: customer?.physicalAddress,
                postal_address: customer?.postalAddress,
                mobile_number: Number(customer?.mobileNumber),
                email_id: customer?.email,
                account_number: customer?.accountNumber,
                account_type: customer?.accountType,
                bank_name: customer?.bankName,
                branch_name: customer?.branchName,
                swift_code: customer?.swiftCode,
                rmuser: customer?.relationshipManager,

                // FINANCING DETAILS
                product_type: selectedProduct?.productType,
                product_name: selectedProduct?.productName,
                cost_price: Number(form.costPrice),
                financing_tenor: Number(form.tenor),
                payment_structure: form.paymentStructure,
                profit_rate: Number(form.profitRate),
                profit_amount: Number(profit),
                total_loan_amount: Number(total),

                monthly_installment:
                    Number(total) /
                    Number(form.tenor || 1),

                asset_description: form.purpose,

                purposeDescription:
                    form.purposeDescription,

                isApplicationByCustomer:
                    isApplicationByCustomer,
                disbursement_type: disbursementType,

            };

            console.log(
                "Submitting Payload:",
                payload
            );

            const response =
                await startWorkflowApi(payload);

            console.log(
                "Workflow Started:",
                response.data
            );

            const processInstanceId =
                response.data;

            // =========================
            // STEP 2: UPLOAD DOCUMENTS
            // =========================

            const uploadedDocs = [];

            for (const doc of documents) {

                console.log("Uploading doc:", doc);

                const uploadRes =
                    await uploadDocumentApi(
                        doc.file,
                        doc.id,
                        doc.fileName,
                        doc.description || ""
                    );

                console.log(
                    "Upload Response:",
                    uploadRes
                );

                const documentId =
                    uploadRes.id;

                // =========================
                // STEP 3: ADD METADATA
                // =========================

                await addDocumentMetadataBulkApi(
                    documentId,
                    {
                        metadata_type_id: 1,

                        value: processInstanceId,

                        uploadedBy:
                            customer?.fullName,

                        status: "Under Review",
                    }
                );

                uploadedDocs.push({
                    ...doc,
                    documentId,
                    status: "Uploaded",
                });
            }

            console.log(
                "Uploaded Docs:",
                uploadedDocs
            );

            alert(
                "Application submitted successfully!"
            );

            navigate("/customer-dashboard");

        } catch (error) {

            console.error(
                "Submission Error:",
                error
            );

            alert(
                "Failed to submit application"
            );
        }
    };

    const handleDraft = () => {
        if (onSaveDraft) onSaveDraft();
        else (showToast || alert)("Draft saved.");
    };



    const selectedProduct = products.find(
        (p) => p.productName === selected
    );

    const category =
        selectedProduct?.category || "";

    const disbursementType =
        category === "Shariah Compliant" ? "SUPPLIER_PAYMENT" : "BORROWER_ACCOUNT";

    const isIslamicProduct =
        selectedProduct?.productType ===
        "Islamic Financing Products";

    useEffect(() => {

        if (!selectedProduct) return;

        setForm((prev) => ({
            ...prev,
            profitRate:
                String(
                    selectedProduct?.rateType || ""
                )
        }));

    }, [selectedProduct]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await getProductsApi();

                console.log("Products:", response.data);

                setProducts(response.data);

                if (
                    response.data.some(
                        (p) => p.productName === "Murabaha"
                    )
                ) {
                    setSelected("Murabaha");
                } else if (response.data.length > 0) {
                    setSelected(response.data[0].productName);
                }

            } catch (err) {
                console.error("Error fetching products:", err);
            }
        };

        fetchProducts();
    }, []);

    useEffect(() => {

        let isMounted = true;

        const fetchCustomer = async () => {

            try {

                if (!isCustomer) return;

                const storedUser =
                    localStorage.getItem("authenticatedUser");

                if (!storedUser) {
                    console.warn(
                        "No authenticated user found"
                    );
                    return;
                }

                const authUser = JSON.parse(storedUser);

                console.log("AUTH USER:", authUser);

                const username = authUser?.username;

                if (!username) {
                    console.warn(
                        "Username missing in authenticated user"
                    );
                    return;
                }

                const response = await searchCustomerApi(
                    username,
                    "",
                    ""
                );

                console.log(
                    "CUSTOMER RESPONSE:",
                    response
                );

                const customerData =
                    Array.isArray(response)
                        ? response[0]
                        : response;

                if (!customerData || !isMounted) {
                    return;
                }

                setCustomer(customerData);

                setForm((prev) => ({
                    ...prev,

                    customerCif:
                        customerData?.customerCif ||
                        customerData?.cifNumber ||
                        customerData?.cif ||
                        "",

                    customerName:
                        customerData?.customerName ||
                        customerData?.fullName ||
                        customerData?.name ||
                        ""
                }));

            } catch (error) {

                console.error(
                    "Failed to fetch customer details:",
                    error
                );

            }
        };

        fetchCustomer();

        return () => {
            isMounted = false;
        };

    }, [isCustomer]);

    const getProductIcon = (name = "") => {
        const lower = name.toLowerCase();

        if (lower.includes("murabaha")) return "landmark";
        if (lower.includes("ijara")) return "building";
        if (lower.includes("wakala")) return "shield";
        if (lower.includes("capital")) return "card";

        return "landmark";
    };

    const groupedProducts = products.reduce((acc, product) => {

        const type =
            product.productType || "Other Products";

        if (!acc[type]) {
            acc[type] = [];
        }

        acc[type].push(product);

        return acc;

    }, {});


    useEffect(() => {

        if (!selectedProduct) return;

        const fetchChecklist = async () => {

            try {

                const productName =
                    selectedProduct?.productName || "";

                if (!productName) return;

                const data =
                    await getChecklistByProductApi(productName);

                const mapped = (data || []).map((item) => ({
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
                }));

                setDocumentChecklist(mapped);

            } catch (err) {

                console.error("Checklist fetch error:", err);

            }
        };

        fetchChecklist();

    }, [selectedProduct]);

    const onFileInput = (e) => {

        const file = e.target.files?.[0];

        if (!file || !selectedUploadDoc) return;

        const newDoc = {
            id: selectedUploadDoc.id,
            name: selectedUploadDoc.name,
            required: selectedUploadDoc.required,
            file,
            fileName: file.name,
            status: "Uploaded",
        };

        setDocuments((prev) => {

            const filtered = prev.filter(
                (d) => d.id !== newDoc.id
            );

            return [...filtered, newDoc];
        });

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

        e.target.value = "";
    };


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

    return (
        <>
            <input
                ref={fileRef}
                type="file"
                style={{ display: "none" }}
                onChange={onFileInput}
            />
            <div className="customer-apply-page">

                {/* ── Product selector ── */}
                <div className="customer-apply-card">
                    <div className="customer-apply-card__head">
                        <h2 className="customer-apply-card__title">Start a Financing Application</h2>
                        <p className="customer-apply-card__sub">
                            A guided application flow with product-specific fields, mandatory validation,
                            and secure document capture.
                        </p>
                    </div>

                    <div className="customer-apply-products-wrapper">

                        {Object.entries(groupedProducts).map(([type, items]) => (

                            <div
                                key={type}
                                className="customer-product-group"
                            >

                                <h3 className="customer-product-group__title">
                                    {type}
                                </h3>

                                <div className="customer-apply-products">

                                    {items.map((p) => (

                                        <button
                                            key={p.id}
                                            type="button"
                                            className={`customer-product-card ${selected === p.productName
                                                ? "customer-product-card--active"
                                                : ""
                                                }`}
                                            onClick={() =>
                                                setSelected(p.productName)
                                            }
                                        >

                                            <div
                                                className={`customer-product-card__icon ${selected === p.productName
                                                    ? "customer-product-card__icon--active"
                                                    : ""
                                                    }`}
                                            >
                                                <Icon
                                                    name={getProductIcon(p.productName)}
                                                    className="customer-icon customer-icon--md"
                                                />
                                            </div>

                                            <h3 className="customer-product-card__name">
                                                {p.productName}
                                            </h3>

                                            <p className="customer-product-card__desc">
                                                {p.description}
                                            </p>

                                        </button>

                                    ))}

                                </div>
                            </div>

                        ))}

                    </div>
                </div>

                {/* ── Wizard + steps ── */}
                <div className="customer-apply-bottom">

                    {/* Wizard form */}
                    <div className="customer-apply-card customer-apply-wizard">
                        <div className="customer-apply-wizard__header">
                            <h2 className="customer-apply-card__title">{selected} Application Wizard</h2>
                        </div>

                        <div className="customer-apply-fields">

                            {/* Customer CIF */}
                            <label className="customer-apply-field">
                                <span className="customer-apply-field__label">
                                    Customer CIF
                                </span>

                                <input
                                    className="customer-apply-field__input customer-apply-field__input--readonly"
                                    value={form.customerCif ?? ""}
                                    readOnly
                                />
                            </label>

                            {/* Customer Name */}
                            <label className="customer-apply-field">
                                <span className="customer-apply-field__label">
                                    Customer Name
                                </span>

                                <input
                                    className="customer-apply-field__input customer-apply-field__input--readonly"
                                    value={form.customerName ?? ""}
                                    readOnly
                                />
                            </label>

                            {/* Purpose */}
                            <label className="customer-apply-field">
                                <span className="customer-apply-field__label">
                                    Purpose of Financing
                                </span>

                                <input
                                    className="customer-apply-field__input"
                                    value={form.purpose ?? ""}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            purpose: e.target.value
                                        }))
                                    }
                                />
                            </label>

                            {/* Cost Price */}
                            <label className="customer-apply-field">
                                <span className="customer-apply-field__label">
                                    Asset Cost Price (KES)
                                </span>

                                <input
                                    className="customer-apply-field__input"
                                    value={form.costPrice ?? ""}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            costPrice: e.target.value
                                        }))
                                    }
                                />
                            </label>

                            {/* Profit Rate */}
                            {!isIslamicProduct && (

                                <label className="customer-apply-field">

                                    <span className="customer-apply-field__label">
                                        Expected Profit Rate %
                                    </span>

                                    <input
                                        className="customer-apply-field__input customer-apply-field__input--readonly"
                                        value={
                                            form.profitRate
                                                ? `${form.profitRate}%`
                                                : ""
                                        }
                                        readOnly
                                    />

                                </label>

                            )}

                            {/* Tenor */}
                            <label className="customer-apply-field">
                                <span className="customer-apply-field__label">
                                    Preferred Tenor (months)
                                </span>

                                <input
                                    className="customer-apply-field__input"
                                    value={form.tenor ?? ""}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            tenor: e.target.value
                                        }))
                                    }
                                />
                            </label>
                            {/* Payment Structure */}
                            <label className="customer-apply-field">
                                <span className="customer-apply-field__label">
                                    Payment Structure
                                </span>

                                <select
                                    className="customer-apply-field__input"
                                    value={form.paymentStructure ?? ""}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            paymentStructure: e.target.value
                                        }))
                                    }
                                >
                                    <option value="">Select Payment Structure</option>
                                    <option value="Monthly">Monthly</option>
                                    <option value="Quarterly">Quarterly</option>
                                    <option value="Semi-Annual">Semi-Annual</option>
                                    <option value="Annual">Annual</option>
                                </select>
                            </label>
                            <label className="customer-apply-field">
                                <span className="customer-apply-field__label">
                                    Loan Purpose Description
                                </span>

                                <textarea
                                    className="customer-apply-field__textarea"
                                    rows={4}
                                    placeholder="Enter Description here..."
                                    value={form.purposeDescription ?? ""}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            purposeDescription: e.target.value
                                        }))
                                    }
                                />
                            </label>

                        </div>


                        {/* Auto-calculated disclosure */}
                        <div className="customer-apply-calc">
                            <h3 className="customer-apply-calc__title">System-calculated disclosure preview</h3>
                            <div className="customer-apply-calc__grid">
                                <ReadOnly label="Cost Price" value={fmt(costPrice)} />
                                <ReadOnly label="Profit Amount" value={fmt(profit)} />
                                <ReadOnly label="Total Sale Price" value={fmt(total)} />
                            </div>
                        </div>

                        {/* Action buttons */}
                        <div className="customer-apply-actions">
                            <button
                                type="button"
                                className="customer-btn customer-btn--outline"
                                onClick={() =>
                                    setShowDocuments(!showDocuments)
                                }
                            >
                                {showDocuments
                                    ? "Hide Documents"
                                    : "Upload Documents"}

                                <Icon
                                    name="arrow"
                                    className="customer-icon"
                                />
                            </button>

                        </div>
                    </div>

                    {/* Guided requirements sidebar */}
                    <div className="customer-apply-card customer-apply-steps">
                        <h2 className="customer-apply-card__title">Guided Requirements</h2>
                        <div className="customer-apply-steps__list">
                            {steps.map((s, i) => (
                                <div key={s.label} className="customer-apply-step">
                                    <div className={`customer-apply-step__num ${s.tone === "success" ? "customer-apply-step__num--done" : ""}`}>
                                        {s.tone === "success" ? <Icon name="check" className="customer-icon customer-icon--xs" /> : i + 1}
                                    </div>
                                    <div className="customer-apply-step__info">
                                        <span className="customer-apply-step__label">{s.label}</span>
                                        <Pill tone={s.tone}>{s.status}</Pill>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
                {showDocuments && (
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
                        <div className="customer-docs-actions">

                            <button
                                type="button"
                                className="customer-btn customer-btn--dark"
                                onClick={handleSubmit}
                            >
                                <Icon
                                    name="send"
                                    className="customer-icon"
                                />

                                Submit Application
                            </button>

                        </div>
                        </div>
                    </div>

                )}
            </div>
        </>
    );
}