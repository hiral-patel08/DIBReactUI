import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { claimTaskAPI, completeTaskAPI, unclaimTaskAPI, getHistoricTaskById } from "@/api/taskService.js";
import { getAuditAPI } from "@/api/auditService";
import { terminateProcessAPI } from "@/api/terminateProcessAPI";
import { downloadDocumentFileApi, submitOcrApi, openOcrFileApi, addDocumentFileApi, getDocumentsByProcessId } from "@/api/documentApi";
import { getProcessDiagramUrl } from "@/api/diagramUrlApi";
import { getSentBackList } from "@/api/sentBackListApi";
import { stepBackTaskAPI } from "@/api/stepBackAPI";

/**
 * Shared hook for all task detail pages.
 *
 * @param {string} navigatePath  - Route to navigate to after approve/reject/sendback (e.g. "/usertask_branch_manager")
 * @param {Function} buildApprovePayload - Optional fn(basePayload, ctx) => object to merge extra fields into the approve payload
 */
export function useTaskDetails(navigatePath, buildApprovePayload) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [fullname, setFullname] = useState("");
  const [isClaimed, setIsClaimed] = useState(false);
  const [fetchloading, setFetchLoading] = useState(true);
  const [task, setTask] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [activeTab, setActiveTab] = useState("details");

  const [comment, setComment] = useState("");
  const MAX_LENGTH = 500;
  const isCommentValid = comment && comment.trim().length >= 20;

  const [decisionReason, setDecisionReason] = useState("");

  const [documents, setDocuments] = useState([]);
  const [isDocsLoading, setIsDocsLoading] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState(null);

  const [auditLogs, setAuditLogs] = useState([]);
  const [isAuditLoading, setIsAuditLoading] = useState(false);

  const [diagramUrl, setDiagramUrl] = useState("");
  const [diagramloading, setDiagramLoading] = useState(false);

  const [previewFileURL, setPreviewFileURL] = useState(null);
  const [previewOcrContent, setPreviewOcrContent] = useState("");
  const [previewType, setPreviewType] = useState(null);

  const [sentBackList, setSentBackList] = useState([]);
  const [sentBackLoading, setSentBackLoading] = useState(false);
  const [error, setError] = useState(null);

  const [message, setMessage] = useState({ text: "", type: "" });
  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const variables = {
    ...Object.fromEntries(
      task.processVariables?.map((v) => [v.name, v.value]) || []
    ),
  
    loanApplication: task?.data?.loanApplication,
    customer: task?.data?.customer,
  };
  
  const localVariables = task.taskLocalVariables;

  const getVariableValue = (vars, name) =>
    vars?.find((v) => v.name === name)?.value || "";

  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));
    const firstname = authUser?.firstname || "";
    const lastname = authUser?.lastname || "";
    setFullname(`${firstname} ${lastname}`.trim());
    if (authUser?.username) setUsername(authUser.username);
    if (!location.state) fetchTask();
  }, []);

  useEffect(() => {
    const fetchAuditData = async () => {
      if (activeTab === "audit" && task?.processInstanceId) {
        try {
          setIsAuditLoading(true);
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
          setDiagramUrl("");
          const response = await getProcessDiagramUrl(task.processInstanceId);
          if (response?.data) {
            setDiagramUrl(URL.createObjectURL(response.data));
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

  useEffect(() => {
    if (task?.processInstanceId) fetchSentBackList(task.processInstanceId);
  }, [task?.processInstanceId]);

  const fetchSentBackList = async (processInstanceId) => {
    if (!processInstanceId) return;
    try {
      setSentBackLoading(true);
      setError(null);
      const result = await getSentBackList(processInstanceId);
      const list = result.taskInstances;
      setSentBackList(list || []);
      if (!list?.length) showMessage("No sent back records found ⚠️", "warning");
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to fetch sent back list ❌";
      setError(msg);
      showMessage(msg, "error");
    } finally {
      setSentBackLoading(false);
    }
  };

  const fetchTask = async () => {
    try {
      setFetchLoading(true);
      const response = await getHistoricTaskById(id);
      setTask(response.data);
    } catch (error) {
      console.error("Error fetching task:", error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleClaimTask = async () => {
    try {
      await claimTaskAPI(username, task.id);
      showMessage("Task claimed successfully! 🎉", "success");
      setTask((prev) => ({ ...prev, assignee: fullname }));
      setIsClaimed(true);
    } catch (error) {
      console.error("Error claiming task:", error);
      showMessage("Failed to claim task", "error");
    }
  };

  const handleUnclaimTask = async () => {
    try {
      await unclaimTaskAPI(task.id);
      showMessage("Task Unclaimed successfully! 🎉", "success");
      setTask((prev) => ({ ...prev, assignee: null }));
      setIsClaimed(false);
    } catch (error) {
      console.error("Error unclaiming task:", error);
      showMessage("Failed to unclaim task", "error");
    }
  };

  const handleApproveTask = async (extraPayload = {}) => {
    try {
      if (!comment) {
        showMessage("Please enter a comment before submitting ⚠️", "warning");
        return;
      }
      const basePayload = { action: "Approved", action_reason: comment, action_by: username };
      const payload = buildApprovePayload
        ? buildApprovePayload(basePayload, { variables, task, username, comment })
        : { ...basePayload, ...extraPayload };
      await completeTaskAPI(task.id, payload);
      showMessage("Task completed successfully ✅", "success");
      setIsCompleted(true);
      task.endTime = new Date();
      navigate(navigatePath);
    } catch (error) {
      console.error("Error:", error);
      showMessage("Failed to complete task ❌", "error");
    }
  };

  const handleRejectTask = async () => {
    try {
      if (!comment) {
        showMessage("Please enter comment before rejecting ⚠️", "warning");
        return;
      }
      await terminateProcessAPI(task.processInstanceId, comment);
      showMessage("Process terminated successfully ❌", "error");
      task.endTime = new Date();
      navigate(navigatePath);
    } catch (error) {
      console.error("Terminate Error:", error);
      showMessage("Failed to terminate process ❌", "error");
    }
  };

  const handleSendBackTask = async () => {
    try {
      if (!comment) {
        showMessage("Please enter comment before sending back ⚠️", "warning");
        return;
      }
      if (!decisionReason) {
        showMessage("Please select a reason/stage for sending back ⚠️", "warning");
        return;
      }
      const payload = {
        action: "Sent back",
        action_reason: comment,
        action_by: username,
        step_back_to: decisionReason,
      };
      await stepBackTaskAPI(task.processInstanceId, task.taskDefinitionKey, decisionReason, payload);
      showMessage("Request for more info sent successfully ✅", "success");
      setIsCompleted(true);
      task.endTime = new Date();
      navigate(navigatePath);
    } catch (error) {
      console.error("Error:", error);
      showMessage("Failed to send task back ❌", "error");
    }
  };

  const handleOcr = async (documentId, versionId) => {
    try {
      setIsDocsLoading(true);
      await submitOcrApi(documentId);
      showMessage("OCR completed successfully ✅", "success");
      setDocuments((prevDocs) =>
        prevDocs.map((doc) => ({
          ...doc,
          versions: doc.versions.map((v) =>
            v.id === versionId ? { ...v, isOcrPerformed: true } : v
          ),
        }))
      );
    } catch (error) {
      console.error("OCR failed", error);
      showMessage("OCR failed ❌", "error");
    } finally {
      setIsDocsLoading(false);
    }
  };

  const handleView = async (documentId, fileId) => {
    try {
      setIsDocsLoading(true);
      const text = await openOcrFileApi(documentId, fileId);
      if (!text || typeof text !== "string") throw new Error("Invalid OCR response");
      const safeText = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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

  const handlePreview = async (documentId, fileId, processInstanceId) => {
    const blob = await downloadDocumentFileApi(documentId, fileId);
    const url = URL.createObjectURL(blob);
    navigate("/document-viewer", {
      state: { documentId, processInstanceId, fileURL: url, previewType: "file" },
    });
  };

  const handleDownload = async (documentId, fileId, fileName = "file") => {
    try {
      const blob = await downloadDocumentFileApi(documentId, fileId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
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

  const handleUploadNewVersion = (docId) => {
    setSelectedDocId(docId);
    document.getElementById("fileUploadInput").click();
  };

  const handleUploadVersion = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedDocId || !task?.processInstanceId) return;
    try {
      setIsDocsLoading(true);
      await addDocumentFileApi(selectedDocId, file, "New version uploaded");
      showMessage("New version uploaded successfully ✅", "success");
      const updatedDocs = await getDocumentsByProcessId(task.processInstanceId);
      setDocuments(updatedDocs);
    } catch (error) {
      showMessage("Failed to upload document ❌", "error");
    } finally {
      setIsDocsLoading(false);
      e.target.value = null;
    }
  };

  const closeOcrViewer = () => {
    if (previewFileURL) URL.revokeObjectURL(previewFileURL);
    setPreviewFileURL(null);
    setPreviewOcrContent("");
    setPreviewType(null);
  };

  return {
    id,
    navigate,
    username,
    fullname,
    isClaimed,
    fetchloading,
    task,
    isCompleted,
    activeTab,
    setActiveTab,
    comment,
    setComment,
    MAX_LENGTH,
    isCommentValid,
    decisionReason,
    setDecisionReason,
    documents,
    setDocuments,
    isDocsLoading,
    setIsDocsLoading,
    auditLogs,
    isAuditLoading,
    diagramUrl,
    diagramloading,
    previewFileURL,
    previewOcrContent,
    previewType,
    sentBackList,
    sentBackLoading,
    error,
    message,
    setMessage,
    showMessage,
    variables,
    localVariables,
    getVariableValue,
    handleClaimTask,
    handleUnclaimTask,
    handleApproveTask,
    handleRejectTask,
    handleSendBackTask,
    handleOcr,
    handleView,
    handlePreview,
    handleDownload,
    handleUploadNewVersion,
    handleUploadVersion,
    closeOcrViewer,
  };
}
