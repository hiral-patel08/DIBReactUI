import "../../style/processDetails.css";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { processInstanceDetails } from "../../api/activeProcessInstances";
import {
  FileText,
  Download,
  Eye,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  PlusCircle,
  FileCheck,
  ClipboardX,
  Cpu,
  History,
  User,
  CreditCard,
  TrendingUp,
  Clock,
  CheckCircle,
} from "lucide-react";
import { getAuditAPI } from "../../api/auditService";
import {
  downloadDocumentFileApi,
  getDocumentsByProcessId,
  openOcrFileApi,
  submitOcrApi,
} from "../../api/documentApi";
import DetailsTab from "../workflow/CommonComponent/DetailsTab";
import DiagramTab from "../workflow/CommonComponent/DiagramTab";
import Comment from "../workflow/CommonComponent/PreviousCommentsTab";
import AuditTab from "../workflow/CommonComponent/AuditTab";
import DocumentTab from "../workflow/CommonComponent/DocumentTab";
import { getProcessDiagramUrl } from "../../api/diagramUrlApi";
import HeaderDiagram from "../workflow/CommonComponent/headerDiagram";
import TaskDetailsHeader from "../workflow/CommonComponent/TaskDetailsHeader";
import AIRiskScoreTab from "../workflow/CommonComponent/AIRiskScoreTab";
import ActiveTabButton from "../workflow/CommonComponent/ActiveTabButton";
import OrcViewer from "../workflow/CommonComponent/ocrViewer";
import RCAChecklist from "../workflow/CommonComponent/RCAChecklist";
import ShariahComplianceTab from "../workflow/CommonComponent/ShariahComplianceTab";
import LegalComplianceTab from "../workflow/CommonComponent/LegalComplianceTab";
import DisbursementChecklistTab from "../workflow/CommonComponent/DisbursementChecklistTab";

export default function ApplicationDetails() {
  const [activeTab, setActiveTab] = useState("details");
  const { id } = useParams();
  const [variables, setVariables] = useState({});
  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState(null);
  console.log("task is ", task);
  const navigate = useNavigate();

  // Use in Audit
  const [auditLogs, setAuditLogs] = useState([]);
  const [isAuditLoading, setIsAuditLoading] = useState(false);

  // Use in Diagram
  const [diagramUrl, setDiagramUrl] = useState("");
  const [diagramloading, setDiagramLoading] = useState([]);

  // Use in Document
  const [expandedDoc, setExpandedDoc] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isDocsLoading, setIsDocsLoading] = useState(false);
  const toggleVersions = (docId) => {
    setExpandedDoc(expandedDoc === docId ? null : docId);
  };

  const mapVariables = (variables = []) => {
    const obj = {};
    variables.forEach((v) => {
      obj[v.name] = v.value;
    });
    return obj;
  };

  const fetchedDocsRef = useRef(false);

  const [previewFileURL, setPreviewFileURL] = useState(null);
  const [previewOcrContent, setPreviewOcrContent] = useState("");
  const [previewType, setPreviewType] = useState(null);

  // Set Message for  Message Template
  const [message, setMessage] = useState({ text: "", type: "" });
  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000); // Auto-hide after 5s
  };
  const [fetchloading, setFetchLoading] = useState(true);

  useEffect(() => {
    fetchTaskDetails();
  }, [id]);

  const fetchTaskDetails = async () => {
    try {
      const res = await processInstanceDetails(id, 0, 10);
      const task = res.data;
      console.log("task is ", task);

      if (task) {
        setTask(task);

        console.log("application data:", task.data);

        setTask(task);

        setVariables(task.data);

        setLoading(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Audit By processInstanceId
  useEffect(() => {
    const fetchAuditData = async () => {
      if (activeTab === "audit" && task?.processInstanceId) {
        try {
          setIsAuditLoading(true);
          console.log("audit api is started");
          const data = await getAuditAPI(task.processInstanceId);
          setAuditLogs(data);
        } catch (error) {
          console.error("Failed to load audit logs:", error);
        } finally {
          setIsAuditLoading(false);
        }
      }
    };
    fetchAuditData();
  }, [activeTab, task?.processInstanceId]);

  useEffect(() => {
    const fetchDiagram = async () => {
      if (activeTab === "diagram" && task?.processInstanceId) {
        try {
          setDiagramLoading(true);

          // 🔥 Clear old diagram (important)
          setDiagramUrl("");

          const response = await getProcessDiagramUrl(task.processInstanceId);

          if (response?.data) {
            const imageObjectURL = URL.createObjectURL(response.data);
            setDiagramUrl(imageObjectURL);
          }
        } catch (error) {
          console.error("Error fetching diagram:", error);
        } finally {
          setDiagramLoading(false);
        }
      }
    };

    fetchDiagram();
  }, [activeTab, task?.processInstanceId]);

  const handleView = async (documentId, fileId) => {
    try {
      setIsDocsLoading(true);

      const text = await openOcrFileApi(documentId, fileId);

      if (!text || typeof text !== "string") {
        throw new Error("Invalid OCR response");
      }

      const safeText = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      setPreviewType("ocr");
      setPreviewOcrContent(safeText);
      setPreviewFileURL(null);
    } catch (error) {
      console.error("View failed", error);
      showMessage("Failed to open OCR", "error");
    } finally {
      setIsDocsLoading(false);
    }
  };

  // Download Document
  const handleDownload = async (documentId, fileId, fileName = "file") => {
    try {
      const blob = await downloadDocumentFileApi(documentId, fileId);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      // link.download = fileName;
      link.download = fileName || `file_${fileId}`;

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
      showMessage("Download failed ❌", "error");
    }
  };

  // Submit OCR
  const handleOcr = async (documentId, versionId) => {
    try {
      setIsDocsLoading(true);

      await submitOcrApi(documentId);

      showMessage("OCR completed successfully ✅", "success");

      // 🔥 IMPORTANT: Update UI locally
      setDocuments((prevDocs) =>
        prevDocs.map((doc) => ({
          ...doc,
          versions: doc.versions.map((v) =>
            v.id === versionId ? { ...v, isOcrPerformed: true } : v,
          ),
        })),
      );
    } catch (error) {
      console.error("OCR failed", error);
      showMessage("OCR failed ❌", "error");
    } finally {
      setIsDocsLoading(false);
    }
  };

  const handlePreview = async (documentId, fileId, processInstanceId) => {
    const blob = await downloadDocumentFileApi(documentId, fileId);
    const url = URL.createObjectURL(blob);

    navigate("/document-viewer", {
      state: {
        documentId: documentId,
        processInstanceId: processInstanceId,
        fileURL: url,
        previewType: "file",
      },
    });
  };

  const [CHECKLIST_ITEMS, setChecklistItems] = useState([]);
  const [checklistAnswers, setChecklistAnswers] = useState(
    Array(CHECKLIST_ITEMS.length).fill(null),
  );
  const handleChecklistAnswer = (index, answer) => {
    console.log("index or answer", index, answer);
    setChecklistAnswers((prev) => {
      const next = [...prev];
      next[index] = prev[index] === answer ? null : answer;
      return next;
    });
  };

  if (loading)
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Fetching Application Data...</p>
      </div>
    );

  const InfoRow = ({ label, value }) => (
    <div className="info-row">
      <span className="label">{label}</span>
      <span className="value">{value || "—"}</span>
    </div>
  );

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "105vh",
      }}
    >
      {/* LEFT SIDE */}
      <div
        style={{
          width: previewType ? "60%" : "100%",
          transition: "0.3s",
        }}
      >
        <div className="app-container">
          {message.text && (
            <div className={`message-toast ${message.type}`}>
              <div className="message-content">
                {message.type === "success" && <CheckCircle2 size={18} />}
                {message.type === "error" && (
                  <PlusCircle
                    style={{ transform: "rotate(45deg)" }}
                    size={18}
                  />
                )}
                {message.type === "warning" && <Clock size={18} />}
                <span>{message.text}</span>
              </div>
              <button
                className="close-toast"
                onClick={() => setMessage({ text: "", type: "" })}
              >
                ×
              </button>
            </div>
          )}
          <HeaderDiagram
              processInstanceId={task?.processInstanceId}
              productType={
                variables?.product_type ||
                variables?.loanApplication?.productType
              }
            />

          <TaskDetailsHeader variables={variables} task={task} />
          <nav className="tab-navigation">
            <ActiveTabButton
              setActiveTab={setActiveTab}
              activeTab={activeTab}
              task={task}
            />
          </nav>

          <main className="content-area">
            {activeTab === "details" && (
              <DetailsTab variables={variables} task={task} />
            )}

            {activeTab === "ai_analysis" && <AIRiskScoreTab task={task} />}

            {activeTab === "rca_checklist" && (
              <RCAChecklist
                productName={variables.product_name}
                productType={variables.product_type}
                stage={task.taskDefinitionKey}
                task={task}
              />
            )}

            {activeTab === "shariah_compliance" && (
              <ShariahComplianceTab
                task={task}
                productName={variables?.productName || variables?.product_name}
                productType={variables?.productType || variables?.product_type}
                handleChecklistAnswer={handleChecklistAnswer}
                setChecklistAnswers={setChecklistAnswers}
                checklistAnswers={checklistAnswers}
                setChecklistItems={setChecklistItems}
                CHECKLIST_ITEMS={CHECKLIST_ITEMS}
              />
            )}

            {activeTab === "legal" && (
              <LegalComplianceTab
                task={task}
                productName={variables?.productName || variables?.product_name}
                productType={variables?.productType || variables?.product_type}
                stage={task.taskDefinitionKey}
              />
            )}

            {activeTab === "instruction" && (
              <>
                <DisbursementChecklistTab
                  productName={
                    variables?.productName || variables?.product_name
                  }
                  productType={
                    variables?.productType || variables?.product_type
                  }
                  stage={task?.taskDefinitionKey}
                  task={task}
                  variables={variables}
                />
              </>
            )}

            {activeTab === "documents" && (
              <DocumentTab
                task={task}
                processInstanceId={task.processInstanceId}
                handleView={handleView}
                handleDownload={handleDownload}
                handleOcr={handleOcr}
                // handleUploadNewVersion={handleUploadNewVersion}
                isDocsLoading={isDocsLoading}
                setIsDocsLoading={setIsDocsLoading}
                showMessage={showMessage}
                handlePreview={handlePreview}
              />
            )}

            {activeTab === "audit" && (
              <AuditTab auditLogs={auditLogs} isAuditLoading={isAuditLoading} />
            )}

            {activeTab === "comments" && (
              <Comment processInstanceId={task.processInstanceId} />
            )}

            {activeTab === "diagram" && <DiagramTab diagramUrl={diagramUrl} />}
          </main>
        </div>
      </div>

      <OrcViewer
        fileURL={previewFileURL}
        ocrContent={previewOcrContent}
        previewType={previewType}
        onClose={() => {
          if (previewFileURL) URL.revokeObjectURL(previewFileURL);
          setPreviewFileURL(null);
          setPreviewOcrContent("");
          setPreviewType(null);
        }}
      />
    </div>
  );
}
