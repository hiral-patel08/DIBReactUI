import { Activity, Monitor, MapPin, Clock } from "lucide-react";

/**
 * Static / placeholder activity feed.
 * Wire this up to a real `/users/current-user-profile/activity` endpoint
 * once the backend is ready — the layout will not need to change.
 */
export default function ActivityTab({ user }) {
  const items = [
    {
      title: "Signed in to Tera CMS",
      meta: "Today · 09:14 AM · Chrome on Windows · Nairobi, KE",
      tone: "green",
    },
    {
      title: "Approved application DIB-MUR-00138",
      meta: "Yesterday · 04:48 PM",
      tone: "blue",
    },
    {
      title: "Updated profile information",
      meta: "Mar 17, 2026 · 11:22 AM",
      tone: "blue",
    },
    {
      title: "Password changed",
      meta: "Feb 02, 2026 · 08:05 AM",
      tone: "amber",
    },
    {
      title: "Signed in from a new device",
      meta: "Jan 28, 2026 · 07:51 AM · Safari on macOS",
      tone: "amber",
    },
  ];

  return (
    <div className="up-panel">
      <div className="up-panel-head">
        <div>
          <div
            className="up-panel-title"
            style={{ display: "flex", alignItems: "center", gap: 8 }}
          >
            <Activity size={16} color="var(--blue)" /> Recent activity
          </div>
          <div className="up-panel-sub">
            Your latest sessions and account events. Anything unfamiliar should
            be reported immediately.
          </div>
        </div>
      </div>

      <div className="up-panel-body">
        {/* Current session card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: 14,
            border: "1px solid #d2e4fb",
            background: "var(--bluel)",
            borderRadius: 10,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 9,
              background: "#fff",
              color: "var(--blue)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid #bad4f8",
            }}
          >
            <Monitor size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--blued)",
              }}
            >
              Current session
            </div>
            <div
              style={{
                display: "flex",
                gap: 14,
                flexWrap: "wrap",
                fontSize: 11.5,
                color: "var(--ts)",
                marginTop: 4,
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Clock size={11} /> Active now
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <MapPin size={11} /> {user?.regionCode || "—"} ·{" "}
                {user?.branchCode || "—"}
              </span>
              <span>{typeof navigator !== "undefined" ? guessClient() : "Web"}</span>
            </div>
          </div>
          <span className="up-chip green">Trusted</span>
        </div>

        {/* Activity timeline */}
        <div className="up-activity">
          {items.map((it, i) => (
            <div className="up-act-row" key={i}>
              <span className={`up-act-dot ${it.tone}`} />
              <div className="up-act-body">
                <div className="up-act-title">{it.title}</div>
                <div className="up-act-meta">{it.meta}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function guessClient() {
  const ua = navigator.userAgent || "";
  let browser = "Browser";
  if (ua.includes("Edg/")) browser = "Edge";
  else if (ua.includes("Chrome/")) browser = "Chrome";
  else if (ua.includes("Firefox/")) browser = "Firefox";
  else if (ua.includes("Safari/")) browser = "Safari";

  let os = "this device";
  if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Mac OS")) os = "macOS";
  else if (ua.includes("Linux")) os = "Linux";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";

  return `${browser} on ${os}`;
}
