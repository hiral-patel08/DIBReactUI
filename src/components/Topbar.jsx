// src/components/Topbar.jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Moon,
  Bell,
  Settings,
  LogOut,
  User as UserIcon,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

import { logout } from "../api/authApi";
import { getInitials } from "../utils/auth";

export default function Topbar({ user }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  // Accept either UI shape (firstname / lastname / username) or raw backend
  // shape (firstName / lastName / userId), so the topbar always shows
  // something sensible whether `user` is from cache or the live API.
  const firstname = user?.firstname ?? user?.firstName ?? "";
  const lastname  = user?.lastname  ?? user?.lastName  ?? "";
  const username  = user?.username  ?? user?.userId    ?? "";

  const initials =
    user?.initials ||
    getInitials({ firstname, lastname, username }) ||
    "??";

  const fullName =
    [firstname, lastname].filter(Boolean).join(" ") ||
    user?.displayName ||
    username ||
    "Guest";

  const role =
    user?.groups?.[0]?.name || user?.groups?.[0]?.id || "Member";

  // close menu on outside click + Esc
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const goProfile = (tab) => {
    setOpen(false);
    navigate(tab ? `/profile?tab=${tab}` : "/profile");
  };

  return (
    <header className="tb">
      <div className="tb-logo">
        <div className="tb-mark">
          <Moon size={20} />
        </div>
        <div>
          <div className="tb-name">DIB Financing</div>
          <div className="tb-sub">Secure Self-Service</div>
        </div>
      </div>

      <div className="tb-div" />

      <div className="tb-search">
        <span style={{ fontSize: 13 }}>🔍</span>
        <span>Search applications, customers, references…</span>
      </div>

      <div className="tb-right">
        <div className="tb-client">DIB Bank Kenya</div>

        <div
          className="tb-role"
          onClick={() => goProfile()}
          title="Open my profile"
        >
          <span>◈</span>
          <span>{firstname || username || "User"}</span>
        </div>

        <div className="tb-ico" style={{ position: "relative" }}>
          <Bell size={15} />
          <div className="tb-dot" />
        </div>
        <div className="tb-ico" onClick={() => goProfile("preferences")}>
          <Settings size={15} />
        </div>

        {/* Avatar + dropdown */}
        <div className="av-menu-wrap" ref={wrapRef}>
          <div
            className="tb-av"
            title="Open account menu"
            onClick={() => setOpen((o) => !o)}
            style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
          >
            {initials}
            <ChevronDown
              size={14}
              style={{
                marginLeft: 2,
                opacity: 0.8,
                display: "block",
              }}
            />
          </div>

          {open && (
            <div className="av-menu" role="menu">
              <div className="av-menu-head">
                <div className="av-mini">{initials}</div>
                <div style={{ minWidth: 0 }}>
                  <div className="n">{fullName}</div>
                  <div className="r">{role}</div>
                </div>
              </div>

              <div className="av-menu-i" onClick={() => goProfile("profile")}>
                <span className="ic">
                  <UserIcon size={14} />
                </span>
                My Profile
              </div>
              <div className="av-menu-i" onClick={() => goProfile("security")}>
                <span className="ic">
                  <ShieldCheck size={14} />
                </span>
                Security & Password
              </div>
              <div
                className="av-menu-i"
                onClick={() => goProfile("preferences")}
              >
                <span className="ic">
                  <Settings size={14} />
                </span>
                Preferences
              </div>

              <div className="av-menu-divider" />

              <div className="av-menu-i danger" onClick={onLogout}>
                <span className="ic">
                  <LogOut size={14} />
                </span>
                Sign out
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
