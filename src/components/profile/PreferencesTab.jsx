import { useState } from "react";
import { Settings as SettingsIcon, Bell, Mail, Globe, Moon } from "lucide-react";

export default function PreferencesTab() {
  // Local-only preferences (persisted to localStorage). Wire up to a backend
  // endpoint later if/when one becomes available — UI does not need to change.
  const [prefs, setPrefs] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("userPreferences") || "null") || {
          emailAlerts: true,
          inAppNotifications: true,
          weeklyDigest: false,
          darkSidebar: true,
          language: "en",
          timezone: "Africa/Nairobi",
        }
      );
    } catch {
      return {
        emailAlerts: true,
        inAppNotifications: true,
        weeklyDigest: false,
        darkSidebar: true,
        language: "en",
        timezone: "Africa/Nairobi",
      };
    }
  });

  const [saved, setSaved] = useState(false);

  const set = (k, v) => {
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    try {
      localStorage.setItem("userPreferences", JSON.stringify(next));
    } catch {
      /* noop */
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1400);
  };

  const Toggle = ({ on, onClick }) => (
    <div className={`up-toggle${on ? " on" : ""}`} onClick={onClick} role="switch" aria-checked={on} />
  );

  return (
    <div className="up-panel">
      <div className="up-panel-head">
        <div>
          <div
            className="up-panel-title"
            style={{ display: "flex", alignItems: "center", gap: 8 }}
          >
            <SettingsIcon size={16} color="var(--blue)" /> Preferences
          </div>
          <div className="up-panel-sub">
            Personalize how Tera CMS notifies you and how the workspace looks.
          </div>
        </div>
        {saved && (
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "var(--green)",
              background: "var(--greenl)",
              padding: "4px 10px",
              borderRadius: 16,
            }}
          >
            ✓ Saved
          </span>
        )}
      </div>

      <div className="up-panel-body">
        <SectionTitle icon={<Bell size={13} />} title="Notifications" />
        <div className="up-pref-row">
          <div className="up-pref-text">
            <div className="t">Email alerts</div>
            <div className="s">
              Receive an email for SLA breaches, approvals, and rejections.
            </div>
          </div>
          <Toggle
            on={prefs.emailAlerts}
            onClick={() => set("emailAlerts", !prefs.emailAlerts)}
          />
        </div>

        <div className="up-pref-row">
          <div className="up-pref-text">
            <div className="t">In-app notifications</div>
            <div className="s">
              Show a bell badge in the topbar when something needs attention.
            </div>
          </div>
          <Toggle
            on={prefs.inAppNotifications}
            onClick={() => set("inAppNotifications", !prefs.inAppNotifications)}
          />
        </div>

        <div className="up-pref-row">
          <div className="up-pref-text">
            <div className="t">Weekly digest</div>
            <div className="s">
              A Monday morning summary of pipeline movement and KPIs.
            </div>
          </div>
          <Toggle
            on={prefs.weeklyDigest}
            onClick={() => set("weeklyDigest", !prefs.weeklyDigest)}
          />
        </div>

        <div style={{ height: 18 }} />
        <SectionTitle icon={<Moon size={13} />} title="Appearance" />
        <div className="up-pref-row">
          <div className="up-pref-text">
            <div className="t">Dark sidebar</div>
            <div className="s">
              The default Tera CMS theme. Turn off for a fully light interface.
            </div>
          </div>
          <Toggle
            on={prefs.darkSidebar}
            onClick={() => set("darkSidebar", !prefs.darkSidebar)}
          />
        </div>

        <div style={{ height: 18 }} />
        <SectionTitle icon={<Globe size={13} />} title="Locale" />
        <div className="up-row">
          <div className="up-field" style={{ marginBottom: 0 }}>
            <label className="up-label">
              <Mail size={11} /> Language
            </label>
            <select
              className="up-select"
              value={prefs.language}
              onChange={(e) => set("language", e.target.value)}
            >
              <option value="en">English</option>
              <option value="sw">Kiswahili</option>
              <option value="ar">العربية</option>
            </select>
          </div>
          <div className="up-field" style={{ marginBottom: 0 }}>
            <label className="up-label">Timezone</label>
            <select
              className="up-select"
              value={prefs.timezone}
              onChange={(e) => set("timezone", e.target.value)}
            >
              <option value="Africa/Nairobi">Africa / Nairobi (EAT, UTC+3)</option>
              <option value="Asia/Dubai">Asia / Dubai (UTC+4)</option>
              <option value="Asia/Riyadh">Asia / Riyadh (UTC+3)</option>
              <option value="Europe/London">Europe / London (UTC+0)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ icon, title }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 11,
        fontWeight: 700,
        color: "var(--ts)",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        marginBottom: 4,
      }}
    >
      <span style={{ color: "var(--blue)" }}>{icon}</span> {title}
    </div>
  );
}
