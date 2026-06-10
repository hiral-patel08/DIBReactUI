import "@/style/documentViewer.css";
import { useState, useEffect } from "react";
import { addDocumentCommentApi, downloadDocumentFileApi, getDocumentsByProcessId } from "../../../api/documentApi";
import { getDocumentCommentsApi } from "../../../api/documentApi";
import { Search, Folder, FileIcon, AlertCircle, CheckCircle2, Clock, XCircle } from "lucide-react";


export default function DocumentViewer({ fileURL, ocrContent, previewType, onClose, processInstanceId, documentId }) {
  const [activeFile, setActiveFile] = useState(documentId);
  console.log("activeFile is ", activeFile)
  const [documents, setDocuments] = useState([]);
  console.log("documents is ", documents)
  const [isDocsLoading, setIsDocsLoading] = useState(false);
  const [previewFileURL, setPreviewFileURL] = useState(fileURL);
  const [commentText, setCommentText] = useState("");
  console.log("commentText is ", commentText)
  const [selectedDocumentId, setSelectedDocumentId] = useState(documentId);
  console.log("selectedDocumentId is ", selectedDocumentId)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [comments, setComments] = useState([]);
  console.log("comments is ", comments)
  const [isCommentsLoading, setIsCommentsLoading] = useState(false);
  const [fullname, setFullname] = useState("");
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);


  if (!previewType) return null;

  const canSubmit = commentText.trim().length > 0 && selectedDocumentId;
  console.log("canSubmit is ", canSubmit)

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
  const handleAddComment = async () => {
    if (!canSubmit) return;

    try {
      setIsSubmitting(true);

      await addDocumentCommentApi(selectedDocumentId, commentText, fullname);
      await fetchComments(selectedDocumentId);

      setCommentText("");

      showMessage("Comment added successfully ✅", "success");

    } catch (err) {
      console.error(err);
      // showMessage("Failed to add comment ❌", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchDocuments = async () => {
    if (!processInstanceId) return;

    try {
      setIsDocsLoading(true);
      const data = await getDocumentsByProcessId(processInstanceId);
      setDocuments(data || []);
    } catch (err) {
      console.error(err);
      // showMessage("Error loading documents", "error");
    } finally {
      setIsDocsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [processInstanceId]);

  const handleVersionPreview = async (documentId, fileId) => {
    try {
      setIsPreviewLoading(true); // ✅ only iframe loader

      const blob = await downloadDocumentFileApi(documentId, fileId);
      const url = URL.createObjectURL(blob);

      setPreviewFileURL(url);
      setActiveFile(fileId);

    } catch (err) {
      console.error("Preview failed", err);
      setIsPreviewLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDocumentId) {
      fetchComments(selectedDocumentId);
    }
  }, [selectedDocumentId]);

  const fetchComments = async (documentId) => {
    if (!documentId) return;

    try {
      setIsCommentsLoading(true);

      const data = await getDocumentCommentsApi(documentId);
      console.log("comments API response 👉", data);

      setComments(data);

    } catch (err) {
      console.error(err);
    } finally {
      setIsCommentsLoading(false);
    }
  };

  const parseCommentText = (text) => {
    try {
      return JSON.parse(text);
    } catch {
      return { comment: text, comment_by: "Unknown" };
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";

    const words = name.trim().split(" ");

    // Take first letter of first 2 words
    const initials = words
      .slice(0, 2)
      .map(word => word.charAt(0).toUpperCase())
      .join("");

    return initials;
  };


  // type Status = "Pending review" | "Approved" | "Needs revision" | "Superseded";
  // const slug = (s: Status) =>
  //   s === "Approved" ? "approved" :
  //   s === "Pending review" ? "pending" :
  //   s === "Needs revision" ? "needs-revision" : "superseded";


  return (
    <div className="dv-container">
      {/* HEADER: Slimmer & Professional */}
      <header className="dv-top-bar">
        <div className="dv-brand">
          <span className="dv-status-dot"></span>
          <span className="dv-title">{previewType === "ocr" ? "OCR ENGINE" : "DOCUMENT REVIEW"}</span>
        </div>
        <div className="dv-actions">
          <button onClick={onClose} className="dv-close-btn">✕</button>
        </div>
      </header>

      <div className="dv-main-layout">
        {/* LEFT SIDEBAR: File Management */}
        <aside className="dvs-sidebar">
          <div className="dvs-list">
            {isDocsLoading ? (
              <div className="dvs-loader">
                <Clock className="animate-spin" size={18} />
                <span>Loading documents...</span>
              </div>
            ) : documents.length === 0 ? (
              <p className="dvs-empty">No documents found</p>
            ) : (
              documents.map((group) => {
                console.log("group is ", group);

                return (
                  <div className="dvs-group" key={group.id || group.document?.id}>

                    {/* GROUP HEADER */}
                    <div className="dvs-group-header">
                      <Folder className="dvs-group-folder" />
                      <h3 className="dvs-group-title">
                        {group.document?.documentType || "Unknown"}
                      </h3>
                    </div>

                    {/* VERSIONS */}
                    <div
                      className={`dvs-versions ${group.versions?.length > 1 ? "has-line" : ""
                        }`}
                    >
                      {group.versions?.map((version) => {
                        const isActive = activeFile === version.fileId;

                        return (
                          <div
                            key={version.id}
                            onClick={() => {
                              setActiveFile(version.fileId);
                              setSelectedDocumentId(group.document.id);
                              handleVersionPreview(group.document.id, version.fileId);
                              fetchComments(group.document.id);
                            }}
                            className={`dvs-card ${isActive ? "is-active" : ""}`}
                          >

                            {/* LINE NODE */}
                            {group.versions.length > 1 && (
                              <div
                                className={`dvs-node ${isActive ? "is-active" : ""
                                  }`}
                              />
                            )}

                            {/* TOP */}
                            <div className="dvs-card-top">
                              <div className="dvs-tags">
                                <span
                                  className={`dvs-version-pill ${isActive ? "is-active" : ""
                                    }`}
                                >
                                  {version.versionLabel || `v${version.id}`}
                                </span>
                              </div>

                              {/* ✅ FIXED DATE */}
                              <span className="dvs-date">
                                {version.createdAt
                                  ? new Date(version.createdAt).toLocaleString()
                                  : "-"}
                              </span>
                            </div>

                            {/* FILE NAME */}
                            <div className="dvs-name-row">
                              <FileIcon className="dvs-file-icon" />
                              <span
                                className="dvs-name"
                                title={
                                  group.document?.documentName
                                }
                              >
                                {
                                  group.document?.documentName ||
                                  "No File"}
                              </span>
                            </div>

                            {/* BOTTOM */}
                            <div className="dvs-card-bottom">
                              <div className="dvs-uploader">
                                <span className="dvs-avatar">
                                  {version.uploadedBy
                                    ? version.uploadedBy.charAt(0).toUpperCase()
                                    : "U"}
                                </span>

                                <span className="dvs-size">
                                  ID: {version.id}
                                </span>
                              </div>

                              {/* LATEST TAG */}
                              {group.versions.length > 1 &&
                                version === group.versions[0] && (
                                  <span className="dvs-latest">Latest</span>
                                )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* CENTER: The Viewport */}
        <main className="dv-viewport">
          {/* <div className="dv-toolbar">
            <div className="dv-zoom-controls">
              <button>−</button>
              <span>100%</span>
              <button>+</button>
            </div>
            <div className="dv-pagination">
              <button>‹</button>
              <span>Page 1 / 4</span>
              <button>›</button>
            </div>
          </div> */}

          {/* <div className="dv-canvas"> */}
          {previewType === "ocr" ? (
            <div className="dv-ocr-content" dangerouslySetInnerHTML={{ __html: ocrContent }} />
          ) : (
            // <div className="dv-paper">
            //   {/* Content goes here */}
            //   <h1 className="dv-paper-title">{activeFile}</h1>
            //   <p>Financial data overview...</p>
            // </div>
            <iframe
              key={previewFileURL}   // ✅ THIS forces reload
              src={previewFileURL}
              title="Document Preview"
              width="100%"
              height="100%"
              onLoad={() => setIsPreviewLoading(false)} // ✅ stop loader
              style={{
                border: "none",
                background: "#f8fafc"
              }}
            />
          )}
          {/* </div> */}
        </main>

        {/* RIGHT: Collaboration */}
        <section className="dv-comments">
          <div className="dv-section-header">COMMENTS ({comments.length})</div>
          <div className="dv-feed">
            {isCommentsLoading ? (
              <p>Loading comments...</p>
            ) : comments.length === 0 ? (
              <p>No comments available</p>
            ) : (
              comments.map((comment) => {
                const parsed = parseCommentText(comment.text);

                return (
                  <div key={comment.id} className="dv-card">
                    <div className="dv-card-header">
                      <div className="dv-avatar">
                        {getInitials(parsed.comment_by)}
                      </div>

                      <div className="dv-meta">
                        <span className="dv-name">
                          {parsed.comment_by || "Unknown"}
                        </span>
                      </div>
                    </div>

                    <p className="dv-text">{parsed.comment}</p>

                    <small style={{ color: "#888" }}>
                      {new Date(comment.submit_date).toLocaleString()}
                    </small>
                  </div>
                );
              })
            )}
          </div>
          <div className="dv-input-box">
            <textarea
              placeholder="Write a note..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button
              className="dv-btn-primary"
              onClick={handleAddComment}
              disabled={!canSubmit || isSubmitting}
            >
              {isSubmitting ? "Posting..." : "Post Note"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}