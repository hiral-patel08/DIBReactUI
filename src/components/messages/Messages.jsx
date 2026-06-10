// src/components/messages/Messages.jsx
import React, { useEffect, useState, useCallback } from "react";
import {
    CheckCircle2,
    AlertCircle,
    Inbox,
} from "lucide-react";
import { getMessagesApi } from "../../api/messagesApi";
import "@/style/messages.css";


// ─── helpers ────────────────────────────────────────────────────────────────

function formatTimestamp(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (isNaN(date.getTime())) return "";

    const now = new Date();
    const isToday =
        date.getDate() === now.getDate() &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();

    const timeStr = date.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
    });

    if (isToday) return `Today, ${timeStr}`;

    const dateStr = date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
    });
    return `${dateStr}, ${timeStr}`;
}

// ─── UI components ──────────────────────────────────────────────────────────

function SkeletonList() {
    return (
        <div className="msg-skeleton-list">
            {[1, 2, 3].map((i) => (
                <div className="msg-skeleton-row" key={i}>
                    <div className="msg-skeleton sm" />
                    <div className="msg-skeleton lg" />
                    <div className="msg-skeleton md" />
                </div>
            ))}
        </div>
    );
}

function EmptyMessages() {
    return (
        <div className="msg-empty">
            <div className="msg-empty-ic">
                <Inbox size={24} />
            </div>
            <div className="msg-empty-title">No messages yet</div>
            <div className="msg-empty-sub">
                Your secure messages will appear here.
            </div>
        </div>
    );
}

function Toast({ toast }) {
    if (!toast) return null;
    return (
        <div className="msg-toast-wrap">
            <div className={`msg-toast ${toast.type}`}>
                {toast.type === "success" ? (
                    <CheckCircle2 size={16} />
                ) : (
                    <AlertCircle size={16} />
                )}
                {toast.message}
            </div>
        </div>
    );
}

// ─── main component ──────────────────────────────────────────────────────────

export default function Messages() {
    const [messages, setMessages] = useState([]);
    console.log("messages is ",messages)
    const [loading, setLoading] = useState(true);
    const [selectedId, setSelectedId] = useState(null);
    const [toast, setToast] = useState(null);

    // ── fetch messages ──
    const fetchMessages = useCallback(async () => {
        try {
            setLoading(true);
    
            const user = JSON.parse(localStorage.getItem("authenticatedUser"));
            const userId = user?.username; 
    
            if (!userId) {
                console.error("No userId found for user");
                setMessages([]);
                return;
            }
    
            const result = await getMessagesApi(userId); 
    
            console.log("API result:", result);
    
            const list = result?.content|| [];
    
            setMessages(list);
    
            if (list.length > 0 && !selectedId) {
                setSelectedId(list[0].id);
            }
    
        } catch (err) {
            console.error("Error fetching messages:", err);
            setMessages([]);
        } finally {
            setLoading(false);
        }
    }, [selectedId]);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    // ── auto-dismiss toast ──
    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(null), 3000);
        return () => clearTimeout(t);
    }, [toast]);

    // ── render ──
    return (
        <div className="msg-screen">
            <div className="msg-topbar">
                <h1 className="msg-title">Messages</h1>
            </div>

            <div className="msg-grid">
                <div className="msg-card">
                    <div className="msg-card-head">
                        <h2>Secure Messages</h2>
                    </div>

                    {loading ? (
                        <SkeletonList />
                    ) : messages.length === 0 ? (
                        <EmptyMessages />
                    ) : (
                        <ul className="msg-list">
                            {messages.map((msg) => (
                                <li
                                    key={msg.id}
                                    className={[
                                        "msg-item",
                                        selectedId === msg.id ? "selected" : "",
                                        !msg.read ? "unread" : "",
                                    ].join(" ")}
                                    onClick={() => setSelectedId(msg.id)}
                                >
                                    <div className="msg-item-meta">
                                        {/* ✅ FIXED fields */}
                                        <span className="msg-sender">
                                            {msg.sentFrom}
                                        </span>

                                        <span className="msg-time">
                                            {formatTimestamp(msg.dateTime)}
                                        </span>
                                    </div>

                                    <div className="msg-item-subject">
                                        Ref: {msg.referenceNo}
                                    </div>

                                    <div className="msg-item-body">
                                        {msg.notification}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            <Toast toast={toast} />
        </div>
    );
}