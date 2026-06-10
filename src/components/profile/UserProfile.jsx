// src/pages/profile/UserProfile.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  User,
  ShieldCheck,
  Users as UsersIcon,
  Activity,
  Settings as SettingsIcon,
  LogOut,
  ChevronRight,
  CheckCircle2,
  MapPin,
  Building2,
} from "lucide-react";

import {
  getCurrentUserProfile,
  updateCurrentUserProfile,
} from "../../api/userProfileApi";
import { logout } from "../../api/authApi";
import { getStoredUser, getInitials } from "../../utils/auth";

import ProfileTab from "./ProfileTab";
import SecurityTab from "./SecurityTab";
import GroupsTab from "./GroupsTab";
import ActivityTab from "./ActivityTab";
import PreferencesTab from "./PreferencesTab";

import "../../style/userProfile.css";

const TABS = [
  { id: "profile",     label: "Profile",         icon: User },
  { id: "security",    label: "Security",        icon: ShieldCheck },
  { id: "groups",      label: "Groups & Roles",  icon: UsersIcon },
  { id: "activity",    label: "Activity",        icon: Activity },
  { id: "preferences", label: "Preferences",     icon: SettingsIcon },
];

export default function UserProfile() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get("tab") || "profile";
  const [active, setActive] = useState(initialTab);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null);

  const stored = useMemo(() => getStoredUser(), []);

  // Keep tab in sync if the URL changes (e.g. user clicks a topbar item again)
  useEffect(() => {
    const t = searchParams.get("tab") || "profile";
    if (t !== active) setActive(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Load the live profile from the backend.
  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getCurrentUserProfile();
        if (alive) setProfile(data);
      } catch (e) {
        // Show the error AND fall back to the locally stored user so the page
        // is never empty.
        if (alive) {
          setError(e.message || "Could not load your profile.");
          setProfile(stored);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [stored]);

  const handleSelect = (id) => {
    if (id === "signout") {
      handleSignOut();
      return;
    }
    setActive(id);
    setSearchParams({ tab: id }, { replace: true });
  };

  const handleSignOut = async () => {
    try {
      await logout();
    } catch {
      /* logout already handles fallback redirect */
    }
  };

  // Saves through the API and merges the result back into state.
  const handleSave = async (payload) => {
    const updated = await updateCurrentUserProfile(payload);
    setProfile((prev) => ({ ...(prev || {}), ...(updated || payload) }));
    return updated || payload;
  };

  const display = profile || stored || {};

  // Read both UI shape and raw API shape, so the hero shows the right thing
  // whether the data came from the live API or the localStorage cache.
  const firstname = display?.firstname ?? display?.firstName ?? "";
  const lastname  = display?.lastname  ?? display?.lastName  ?? "";
  const username  = display?.username  ?? display?.userId    ?? "";

  const initials =
    display?.initials ||
    getInitials({ firstname, lastname, username }) ||
    "??";

  const fullName =
    [firstname, lastname].filter(Boolean).join(" ") ||
    display?.displayName ||
    username ||
    "User";

  const primaryGroup =
    display?.groups?.[0]?.name ||
    display?.groups?.[0]?.id ||
    "Member";

  return (
    <div className="up-wrap">
      {/* breadcrumb */}
      <div className="up-crumb">
        <a onClick={() => navigate("/dashboard")}>Dashboard</a>
        <span className="up-crumb-sep">/</span>
        <span style={{ color: "var(--tp)", fontWeight: 600 }}>My Profile</span>
      </div>

      {/* Hero */}
      <div className="up-hero">
        <div className="up-avatar">
          {initials}
          <span className="up-avatar-badge" title="Active session" />
        </div>

        <div className="up-id-block">
          <div className="up-name">
            {fullName}
            <span className="up-chip green">
              <CheckCircle2 size={12} /> Active
            </span>
          </div>
          <div className="up-uname">
            <code>{username || "—"}</code>
            <span className="up-chip">{primaryGroup}</span>
          </div>
        </div>

        <div className="up-hero-meta">
          {display?.branchCode && (
            <div className="up-hero-stat">
              <div className="k">
                <Building2 size={11} style={{ verticalAlign: "-2px" }} /> Branch
              </div>
              <div className="v">{display.branchCode}</div>
            </div>
          )}
          {display?.regionCode && (
            <div className="up-hero-stat">
              <div className="k">
                <MapPin size={11} style={{ verticalAlign: "-2px" }} /> Region
              </div>
              <div className="v">{display.regionCode}</div>
            </div>
          )}
        </div>
      </div>

      {/* Grid: nav + panel */}
      <div className="up-grid">
        {/* LEFT NAV */}
        <aside className="up-nav">
          <div className="up-nav-section">Account</div>
          {TABS.map((t) => {
            const Icon = t.icon;
            const isOn = active === t.id;
            return (
              <div
                key={t.id}
                className={`up-nav-i${isOn ? " on" : ""}`}
                onClick={() => handleSelect(t.id)}
              >
                <span className="up-nav-ic">
                  <Icon size={16} />
                </span>
                <span style={{ flex: 1 }}>{t.label}</span>
                {isOn && <ChevronRight size={14} />}
              </div>
            );
          })}
        </aside>

        {/* RIGHT PANEL */}
        <section>
          {loading ? (
            <PanelSkeleton />
          ) : (
            <>
              {error && (
                <div className="up-alert warn" style={{ marginBottom: 14 }}>
                  <span className="ico">⚠</span>
                  <div>
                    <strong>Could not refresh from server.</strong> Showing the
                    information cached from your last sign-in. ({error})
                  </div>
                </div>
              )}

              {active === "profile" && (
                <ProfileTab profile={display} onSave={handleSave} />
              )}
              {active === "security" && <SecurityTab />}
              {active === "groups" && (
                <GroupsTab groups={display?.groups || []} />
              )}
              {active === "activity" && <ActivityTab user={display} />}
              {active === "preferences" && <PreferencesTab />}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function PanelSkeleton() {
  return (
    <div className="up-panel">
      <div className="up-panel-head">
        <div>
          <div
            style={{
              height: 14,
              width: 160,
              background: "#eef2f7",
              borderRadius: 6,
            }}
          />
          <div
            style={{
              height: 10,
              width: 240,
              background: "#f1f5f9",
              borderRadius: 6,
              marginTop: 8,
            }}
          />
        </div>
      </div>
      <div className="up-panel-body">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              height: 38,
              background: "#f1f5f9",
              borderRadius: 8,
              marginBottom: 12,
            }}
          />
        ))}
      </div>
    </div>
  );
}
