import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell, Search, CheckCircle2, X, ChevronLeft, ChevronRight,
  FileText, Upload, Clock, AlertTriangle, ShieldCheck, Layers, Filter,
} from "lucide-react";
import { getDocumentsListApi, addDocumentFileApi, updateDocumentsMetadataApi, sendReminderApi } from "../api/documentApi";
import "../style/Obligations.css";

const PAGE_SIZE = 20;

export default function Obligations() {
  const [documents, setDocuments] = useState([]);
  console.log("documents is ", documents)
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [filter, setFilter] = useState("pending"); // all | submitted | pending
  const [toast, setToast] = useState(null);
  const [processInstanceId, setProcessInstanceId] = useState("");
  const [reminders, setReminders] = useState({ email: true, sms: false, portal: false });
  const [fullname, setFullname] = useState("");

  const fileInputRef = useRef(null);
  const targetDocRef = useRef(null);

  useEffect(() => {
    fetchDocuments(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset]);

  const fetchDocuments = async (currentOffset) => {
    try {
      setLoading(true);
      const data = await getDocumentsListApi(currentOffset, PAGE_SIZE);
      console.log("data is ", data)
      const list = Array.isArray(data?.data) ? data.data
        : Array.isArray(data) ? data : [];
      setTotalCount(typeof data?.count === "number" ? data.count : list.length);
      setDocuments(list);
    } catch (e) {
      console.error("Error loading documents:", e);
      setDocuments([]); setTotalCount(0);
    } finally { setLoading(false); }
  };

  const obligations = useMemo(() => documents.map((d) => {
    const id = d.id || d.uuid;
    const title = d.label || d.file_latest?.filename || "Document";
    const category = d.document_type?.label || "Uncategorized";
    const uploadedAt = d.datetime_created || d.file_latest?.timestamp || null;
    const hasFile = !!d.file_latest;
    const processInstanceId =
      d.metadata?.find(
        (m) => m.metadata_type?.label === "processInstanceId"
      )?.value || null;

    return {
      id,
      title,
      category,
      uploadedAt,
      fileId: d.file_latest?.id,
      fileSize: d.file_latest?.size || 0,
      mimetype: d.file_latest?.mimetype || "",
      metadata: d.metadata || [],
      processInstanceId,
      status: hasFile ? "Evidence Submitted" : "Pending",
      evidenceState: hasFile ? "Under Review" : "Pending",
    };
  }), [documents]);

  const stats = useMemo(() => {
    const submitted = obligations.filter((o) => o.status.toLowerCase().includes("submitted")).length;
    return { total: totalCount, submitted, pending: obligations.length - submitted };
  }, [obligations, totalCount]);

  function formatDate(s) {
    if (!s) return "—";
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }
  function formatSize(b) {
    if (!b) return "";
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  }
  function statusMeta(status = "") {
    const s = status.toLowerCase();
    if (s.includes("submitted")) return { cls: "ob-pill submitted", Icon: CheckCircle2 };
    if (s.includes("overdue")) return { cls: "ob-pill overdue", Icon: AlertTriangle };
    if (s.includes("pending")) return { cls: "ob-pill due", Icon: Clock };
    if (s.includes("due")) return { cls: "ob-pill due", Icon: Clock };
    return { cls: "ob-pill upcoming", Icon: Clock };
  }
  function fileExt(name = "") {
    const m = name.match(/\.([a-z0-9]+)$/i);
    return m ? m[1].toUpperCase() : "DOC";
  }

  const onSubmitEvidence = (o) => { targetDocRef.current = o; fileInputRef.current?.click(); };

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

  const handleFileChosen = async (e) => {
    const file = e.target.files?.[0];
    const obligation = targetDocRef.current;
    e.target.value = "";

    if (!file || !obligation) return;

    // ✅ Fetch processInstanceId correctly
    const processInstanceId = obligation.processInstanceId;

    console.log("processInstanceId is ", processInstanceId);

    if (!processInstanceId) {
      console.warn("processInstanceId not found!");
    }

    let uploadSuccess = false;

    // ✅ 1. Upload file
    try {
      await addDocumentFileApi(
        obligation.id,
        file,
        "Customer evidence submission"
      );
      uploadSuccess = true;
    } catch (err) {
      console.error("File upload failed:", err);
      setToast({
        title: "Upload failed",
        message: err?.message || "Could not upload file."
      });
      return;
    }

    // ✅ 2. Add metadata
    try {
      await updateDocumentsMetadataApi(obligation.id, {
        processInstanceId: processInstanceId,
        uploadedBy: fullname,
        status: "Document Signed"
      });
    } catch (err) {
      console.error("Metadata upload failed:", err);
      setToast({
        title: "Partial success",
        message: "File uploaded but metadata failed."
      });
    }

    // ✅ 3. Success
    if (uploadSuccess) {
      setToast({
        title: "Success",
        message: `${obligation.title} uploaded successfully.`
      });
      fetchDocuments(offset);
    }

    setTimeout(() => setToast(null), 5000);
  };

  const getStatus = (metadata = []) => {
    return (
      metadata?.find(
        (m) => m.metadata_type?.label?.toLowerCase() === "status"
      )?.value || "Pending"
    );
  };

  const getSlaDeadline = (uploadedAt, status) => {
    if (!uploadedAt || !status) return null;

    const createdDate = new Date(uploadedAt);
    const lowerStatus = status.toLowerCase();

    let daysToAdd = 0;

    if (lowerStatus.includes("pending for signature")) {
      daysToAdd = 7;
    } else if (lowerStatus.includes("waiting for approval")) {
      daysToAdd = 3;
    } else if (lowerStatus.includes("under review")) {
      daysToAdd = 7;
    } else {
      return null; // document signed → no SLA
    }

    const deadline = new Date(createdDate);
    deadline.setDate(deadline.getDate() + daysToAdd);

    return deadline;
  };

  const formatSla = (deadline) => {
    if (!deadline) return null;

    const now = new Date();

    const diffMs = deadline - now;

    if (diffMs <= 0) {
      return "SLA Expired";
    }

    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    return `${days} day${days > 1 ? "s" : ""} left`;
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return obligations.filter((o) => {
      const status = getStatus(o.metadata).toLowerCase();

      // Submitted tab
      if (filter === "submitted") {
        const isSubmitted =
          status.includes("document signed") ||
          status.includes("signed");

        if (!isSubmitted) {
          return false;
        }
      }

      // Pending tab
      if (filter === "pending") {
        const isPendingStatus =
          status.includes("pending") ||
          status.includes("review") ||
          status.includes("approval") ||
          status.includes("signature");

        if (!isPendingStatus) {
          return false;
        }
      }

      // Search filter
      if (!q) return true;

      return (
        o.title.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q)
      );
    });
  }, [obligations, search, filter]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;
  const pageStart = totalCount === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + filtered.length, totalCount);
  const hasPrev = offset > 0;
  const hasNext = offset + PAGE_SIZE < totalCount;

  function pageNumbers() {
    const out = []; const max = totalPages; const cur = currentPage; const w = 1;
    out.push(1);
    if (cur - w > 2) out.push("…");
    for (let i = Math.max(2, cur - w); i <= Math.min(max - 1, cur + w); i++) out.push(i);
    if (cur + w < max - 1) out.push("…");
    if (max > 1) out.push(max);
    return out;
  }
  const getMetadataValue = (metadata, key) => {
    console.log("metadata is ", metadata)
    return metadata?.find(
      (m) => m.metadata_type?.label === key
    )?.value;
  };

  const handleSendReminder = async (o) => {
    console.log("handleSendReminder is o ",o)
    const processInstanceId = getMetadataValue(o.metadata, "processInstanceId");

    console.log("ProcessInstanceId:", processInstanceId);

    if (!processInstanceId) {
      setToast({
        title: "Error",
        message: "ProcessInstanceId missing",
      });
      return;
    }

    if (!o.fileId) {
      setToast({
        title: "Error",
        message: "FileId missing",
      });
      return;
    }

    try {
      await sendReminderApi(o.id, o.fileId);

      setToast({
        title: "Reminder Sent",
        message: `Reminder sent for ${o.title}`,
      });

    } catch (err) {
      console.error("Reminder failed:", err);
      setToast({
        title: "Error",
        message: err?.response?.data?.message || "Failed to send reminder",
      });
    }

    setTimeout(() => setToast(null), 5000);
  };

  return (
    <div className="ob-screen">
      <header className="ob-topbar">
        <div className="ob-title-block">
          <div className="ob-eyebrow">Post-disbursement</div>
          <h1 className="ob-title">Obligations</h1>
          <p className="ob-subtitle">Track covenants, submit evidence, and stay ahead of deadlines.</p>
        </div>
        <div className="ob-search">
          <Search size={16} className="ob-search-ic" />
          <input
            type="text"
            placeholder="Search application, document, facility"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="ob-bell" aria-label="Notifications">
          <Bell size={18} />
          <span className="ob-bell-dot" />
        </button>
      </header>

      <div className="ob-stats">
        <StatCard tone="indigo" icon={<Layers size={18} />} label="Total obligations" value={stats.total} />
        <StatCard tone="green" icon={<ShieldCheck size={18} />} label="Evidence submitted" value={stats.submitted} hint="on this page" />
        <StatCard tone="amber" icon={<Clock size={18} />} label="Pending evidence" value={stats.pending} hint="on this page" />
      </div>

      <div className="ob-grid">
        <section className="ob-card ob-card--list">
          <div className="ob-card-head ob-card-head--row">
            <div>
              <h2>Covenants &amp; Obligations</h2>
              <p>Customer-facing view of post-disbursement obligations and upcoming deadlines.</p>
            </div>
            <div className="ob-tabs" role="tablist" aria-label="Filter">
              <Filter size={14} className="ob-tabs-ic" />
              {[
                { v: "all", label: "All" },
                { v: "submitted", label: "Submitted" },
                { v: "pending", label: "Pending" },
              ].map((t) => (
                <button
                  key={t.v}
                  role="tab"
                  aria-selected={filter === t.v}
                  className={`ob-tab${filter === t.v ? " active" : ""}`}
                  onClick={() => setFilter(t.v)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="ob-skeleton-list">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="ob-skeleton-row">
                  <div className="ob-skeleton ob-skeleton--icon" />
                  <div className="ob-skeleton-col">
                    <div className="ob-skeleton ob-skeleton--line lg" />
                    <div className="ob-skeleton ob-skeleton--line sm" />
                  </div>
                  <div className="ob-skeleton ob-skeleton--pill" />
                  <div className="ob-skeleton ob-skeleton--btn" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="ob-empty">
              <div className="ob-empty-ic"><FileText size={28} /></div>
              <div className="ob-empty-title">No obligations found</div>
              <div className="ob-empty-sub">Try changing the filter or clearing your search.</div>
            </div>
          ) : (
            <ul className="ob-list">
              {filtered.map((o) => {
                const { cls, Icon } = statusMeta(o.status);

                const statusFromMeta =
                  getMetadataValue(o.metadata, "status") ||        // if backend has "status"
                  getMetadataValue(o.metadata, "documentStatus") || // fallback key
                  o.metadata?.find(m =>
                    m.value?.toLowerCase().includes("sent") ||
                    m.value?.toLowerCase().includes("review") ||
                    m.value?.toLowerCase().includes("pending")
                  )?.value ||
                  o.evidenceState; // final fallback

                const slaDeadline = getSlaDeadline(
                  o.uploadedAt,
                  statusFromMeta
                );

                const slaText = formatSla(slaDeadline);

                return (
                  <li className="ob-item" key={o.id}>
                    <div className="ob-file-ic">
                      <FileText size={18} />
                      <span className="ob-file-ext">{fileExt(o.title)}</span>
                    </div>

                    <div className="ob-item-main">
                      <div className="ob-item-title" title={o.title}>{o.title}</div>
                      <div className="ob-item-sub">
                        <span className="ob-chip">{o.category}</span>
                        {o.fileSize ? (<><span className="ob-dot">•</span><span>{formatSize(o.fileSize)}</span></>) : null}
                        <span className="ob-dot">•</span>
                        <span>Status: {statusFromMeta}</span>
                      </div>
                    </div>

                    <div className="ob-item-status">
                      <span className={cls}>
                        <Icon size={12} className="ob-pill-ic" />
                        {statusFromMeta}
                      </span>

                      <div className="ob-item-date">
                        {formatDate(o.uploadedAt)}
                      </div>

                      {slaText && (
                        <div className="ob-sla-text">
                          SLA: {slaText}
                        </div>
                      )}
                    </div>

                    <div className="ob-action-group">
                      <button
                        className="ob-btn ob-btn--primary"
                        onClick={() => onSubmitEvidence(o)}
                      >
                        <Upload size={14} />
                        Submit evidence
                      </button>

                      <div className="ob-reminder-slot">
                        {(statusFromMeta
                          ?.toLowerCase()
                          ?.includes("pending for signature") ||
                          statusFromMeta?.toLowerCase() === "signature_pending") && (
                            <button
                              className="ob-btn ob-btn--secondary"
                              onClick={() => handleSendReminder(o)}
                            >
                              <Bell size={14} />
                              Reminder
                            </button>
                          )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {!loading && totalCount > 0 && (
            <div className="ob-pager">
              <div className="ob-pager-info">
                Showing <strong>{pageStart}-{pageEnd}</strong> of <strong>{totalCount}</strong>
              </div>
              <div className="ob-pager-controls">
                <button className="ob-pager-btn" disabled={!hasPrev || loading}
                  onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
                  aria-label="Previous page"><ChevronLeft size={14} /></button>
                {pageNumbers().map((p, idx) =>
                  p === "…" ? (
                    <span key={`e${idx}`} className="ob-pager-ellipsis">…</span>
                  ) : (
                    <button key={p}
                      className={`ob-pager-num${p === currentPage ? " active" : ""}`}
                      onClick={() => setOffset((p - 1) * PAGE_SIZE)}>{p}</button>
                  )
                )}
                <button className="ob-pager-btn" disabled={!hasNext || loading}
                  onClick={() => setOffset((o) => o + PAGE_SIZE)}
                  aria-label="Next page"><ChevronRight size={14} /></button>
              </div>
            </div>
          )}
        </section>

        {/* <aside className="ob-card ob-card--reminders">
          <div className="ob-card-head">
            <h2>Reminder Settings</h2>
            <p>Choose how we remind you about upcoming deadlines.</p>
          </div>

          <ReminderRow title="Email reminders" hint="Daily digest at 8:00 AM"
            on={reminders.email} onChange={(v) => setReminders((r) => ({ ...r, email: v }))} />
          <ReminderRow title="SMS reminders" hint="3 days before due date"
            on={reminders.sms} onChange={(v) => setReminders((r) => ({ ...r, sms: v }))} />
          <ReminderRow title="Portal notifications" hint="In-app alerts & bell"
            on={reminders.portal} onChange={(v) => setReminders((r) => ({ ...r, portal: v }))} />

          <div className="ob-reminder-foot">
            <ShieldCheck size={14} />
            <span>Your preferences are encrypted in transit.</span>
          </div>
        </aside> */}
      </div>

      <input ref={fileInputRef} type="file" style={{ display: "none" }} onChange={handleFileChosen} />

      {toast && (
        <div className="ob-toast" role="status">
          <CheckCircle2 size={18} className="ob-toast-ic" />
          <div className="ob-toast-body">
            <div className="ob-toast-title">{toast.title}</div>
            <div className="ob-toast-msg">{toast.message}</div>
          </div>
          <button className="ob-toast-close" onClick={() => setToast(null)} aria-label="Close">
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function StatCard({ tone = "indigo", icon, label, value, hint }) {
  return (
    <div className={`ob-stat ob-stat--${tone}`}>
      <div className="ob-stat-ic">{icon}</div>
      <div className="ob-stat-body">
        <div className="ob-stat-label">{label}</div>
        <div className="ob-stat-value">{value}</div>
        {hint && <div className="ob-stat-hint">{hint}</div>}
      </div>
    </div>
  );
}

function ReminderRow({ title, hint, on, onChange }) {
  return (
    <div className="ob-reminder-row">
      <div className="ob-reminder-text">
        <div className="ob-reminder-title">{title}</div>
        <div className="ob-reminder-hint">{hint}</div>
      </div>
      <Toggle on={on} onChange={onChange} />
    </div>
  );
}

function Toggle({ on, onChange }) {
  return (
    <button type="button" className={`ob-switch${on ? " on" : ""}`}
      onClick={() => onChange(!on)} aria-pressed={on}>
      <span className="ob-switch-thumb" />
    </button>
  );
}