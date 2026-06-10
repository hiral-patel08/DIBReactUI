import React, { useEffect, useState } from "react";
import "@/style/PreviousCommentsTab.css";
import { getPreviousTaskComments } from "../../../api/PreviousCommentsApi";
import { User, Cpu, Clock, CheckCircle2, XCircle, AlertCircle, RotateCcw } from "lucide-react";

const Comment = ({ processInstanceId }) => {
  const [commentsData, setCommentsData] = useState([]);
  console.log("commentsData is ", commentsData)
  const [loading, setLoading] = useState(false);

  const formatAction = (action) => {
    if (!action) return "-";
    return action.charAt(0).toUpperCase() + action.slice(1).toLowerCase();
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const actionIcon = (action = "") => {
    console.log("action by user is ", action)
    const a = action.toLowerCase();
    if (a.includes("approve")) return <CheckCircle2 size={12} />;
    if (a.includes("reject")) return <XCircle size={12} />;
    if (a.includes("send_back")) return <RotateCcw size={12} />;
    return <AlertCircle size={12} />;
  };

  const getInitials = (name = "") =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);

  useEffect(() => {
    const fetchComments = async () => {
      if (processInstanceId) {
        try {
          setLoading(true);
          const data = await getPreviousTaskComments(processInstanceId);
          console.log("process comment data is ",data)
          const sorted = data.sort((a, b) => new Date(b.actionTime) - new Date(a.actionTime));
          setCommentsData(sorted || []);
        } catch (err) {
          console.error("Failed to fetch comments:", err);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchComments();
  }, [processInstanceId]);

  return (
    <div className="comments-timeline-wrapper fade-in">
      {loading ? (
        <div className="loading-state">Loading history...</div>
      ) : commentsData.length === 0 ? (
        <div className="empty-state">No previous comments found.</div>
      ) : (
        <div>
          {commentsData.map((item, index) => (
            <div key={item.id || index} >
              <div className={`hs-detail-card status-${item.action}`}>
                <div className={`hs-detail-bar status-${item.action}`} />
                <div className="hs-detail-body">
                  <div className="hs-detail-left">
                    <div className="hs-detail-head">
                      <div className={`hs-detail-icon status-${item.action}`}>
                        {actionIcon(item.action)}
                      </div>
                      <div>
                        <h3 className="hs-detail-task">{item.taskName}</h3>
                        <div className="hs-detail-meta">
                          <span className={`hs-detail-status status-${item.action}`}>
                            {formatAction(item.action)}
                          </span>
                          <span className="hs-dot-sep">•</span>
                          <span className="hs-detail-time">
                            <Clock size={13} /> {formatDate(item.actionTime)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="hs-actor">
                      {item.actionByName ? (
                        <>
                          <div className="hs-actor-avatar">
                            {getInitials(item.actionByName)}
                          </div>
                          <div>
                            <p className="hs-actor-name">{item.actionByName}</p>
                            <p className="hs-actor-role">
                              <User size={12} /> Human Approver
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="hs-actor-avatar hs-actor-system">
                            <Cpu size={18} />
                          </div>
                          <div>
                            <p className="hs-actor-name">System Automated</p>
                            <p className="hs-actor-role">
                              <Cpu size={12} /> Background Check
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="hs-detail-right">
                    <h4 className="hs-note-title">Audit Note</h4>
                    {item.comments ? (
                      <div className="hs-note">
                        <span className="hs-note-bar" />
                        <p className="hs-note-text">"{item.comments}"</p>
                      </div>
                    ) : (
                      <div className="hs-note-empty">
                        <AlertCircle size={28} />
                        <p>No comments recorded for this step.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Comment;