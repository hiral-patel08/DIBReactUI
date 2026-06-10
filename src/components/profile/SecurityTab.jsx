import { useMemo, useState } from "react";
import { Eye, EyeOff, ShieldCheck, KeyRound } from "lucide-react";
//import { resetPassword } from "@/api/userProfileApi";

const RULES = [
  { key: "len", label: "At least 8 characters", test: (v) => v.length >= 8 },
  {
    key: "up",
    label: "One uppercase letter (A–Z)",
    test: (v) => /[A-Z]/.test(v),
  },
  {
    key: "lo",
    label: "One lowercase letter (a–z)",
    test: (v) => /[a-z]/.test(v),
  },
  { key: "num", label: "One number (0–9)", test: (v) => /\d/.test(v) },
  {
    key: "sp",
    label: "One special character (!@#$…)",
    test: (v) => /[^A-Za-z0-9]/.test(v),
  },
];

export default function SecurityTab() {
  const [show, setShow] = useState({ cur: false, nw: false, cf: false });
  const [form, setForm] = useState({ cur: "", nw: "", cf: "" });
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const change = (k) => (e) => {
    setForm((p) => ({ ...p, [k]: e.target.value }));
    if (success) setSuccess("");
    if (error) setError("");
  };

  const passed = useMemo(
    () => RULES.filter((r) => r.test(form.nw)).length,
    [form.nw],
  );

  const strengthClass =
    passed <= 1 ? "s1" : passed === 2 ? "s2" : passed === 3 ? "s3" : "s4";
  const strengthLabel = !form.nw
    ? ""
    : passed <= 1
      ? "Very weak"
      : passed === 2
        ? "Weak"
        : passed === 3
          ? "Fair"
          : passed === 4
            ? "Strong"
            : "Excellent";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!form.cur || !form.nw || !form.cf) {
      setError("Please fill in all the password fields.");
      return;
    }
    if (form.nw !== form.cf) {
      setError("New password and confirmation do not match.");
      return;
    }
    if (passed < 4) {
      setError("New password does not meet the security requirements.");
      return;
    }
    setBusy(true);
    try {
      await resetPassword({
        currentPassword: form.cur,
        newPassword: form.nw,
      });
      setSuccess(
        "Password updated. Use your new password next time you sign in.",
      );
      setForm({ cur: "", nw: "", cf: "" });
    } catch (err) {
      setError(err.message || "Could not update password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="up-panel" onSubmit={submit}>
      <div className="up-panel-head">
        <div>
          <div
            className="up-panel-title"
            style={{ display: "flex", alignItems: "center", gap: 8 }}
          >
            <ShieldCheck size={16} color="var(--blue)" /> Reset password
          </div>
          <div className="up-panel-sub">
            Use a strong, unique password that you don’t reuse anywhere else.
          </div>
        </div>
      </div>

      <div className="up-panel-body">
        {success && (
          <div className="up-alert success">
            <span className="ico">✓</span>
            <div>{success}</div>
          </div>
        )}
        {error && (
          <div className="up-alert error">
            <span className="ico">⚠</span>
            <div>{error}</div>
          </div>
        )}

        {/* Current */}
        <div className="up-field">
          <label className="up-label">
            <KeyRound size={11} /> Current password{" "}
            <span className="req">*</span>
          </label>
          <div className="up-pwd-wrap">
            <input
              type={show.cur ? "text" : "password"}
              className="up-input"
              value={form.cur}
              onChange={change("cur")}
              placeholder="Enter current password"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="up-pwd-eye"
              onClick={() => setShow((s) => ({ ...s, cur: !s.cur }))}
            >
              {show.cur ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* New */}
        <div className="up-row">
          <div className="up-field">
            <label className="up-label">
              New password <span className="req">*</span>
            </label>
            <div className="up-pwd-wrap">
              <input
                type={show.nw ? "text" : "password"}
                className="up-input"
                value={form.nw}
                onChange={change("nw")}
                placeholder="Enter new password"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="up-pwd-eye"
                onClick={() => setShow((s) => ({ ...s, nw: !s.nw }))}
              >
                {show.nw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <div className="up-pwd-strength">
              {[1, 2, 3, 4].map((i) => (
                <span key={i} className={passed >= i ? strengthClass : ""} />
              ))}
            </div>
            {strengthLabel && (
              <div className="up-pwd-meter-label">
                Strength: <strong>{strengthLabel}</strong>
              </div>
            )}
          </div>

          <div className="up-field">
            <label className="up-label">
              Confirm new password <span className="req">*</span>
            </label>
            <div className="up-pwd-wrap">
              <input
                type={show.cf ? "text" : "password"}
                className="up-input"
                value={form.cf}
                onChange={change("cf")}
                placeholder="Re-enter new password"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="up-pwd-eye"
                onClick={() => setShow((s) => ({ ...s, cf: !s.cf }))}
              >
                {show.cf ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {form.cf && form.cf !== form.nw && (
              <div
                className="up-help"
                style={{ color: "#b91c1c", fontWeight: 600 }}
              >
                Passwords do not match.
              </div>
            )}
          </div>
        </div>

        {/* Rules */}
        <div
          style={{
            background: "#f8fafc",
            border: "1px solid var(--bdr)",
            borderRadius: 10,
            padding: "12px 14px",
            marginTop: 8,
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "var(--ts)",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Password requirements
          </div>
          <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {RULES.map((r) => {
              const ok = r.test(form.nw);
              return (
                <li
                  key={r.key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 12,
                    color: ok ? "var(--green)" : "var(--ts)",
                    padding: "3px 0",
                  }}
                >
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: ok ? "var(--greenl)" : "#e2e8f0",
                      color: ok ? "var(--green)" : "#94a3b8",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    {ok ? "✓" : "·"}
                  </span>
                  {r.label}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="up-actions">
        <button
          type="button"
          className="up-btn up-btn-ghost"
          onClick={() => setForm({ cur: "", nw: "", cf: "" })}
          disabled={busy}
        >
          Clear
        </button>
        <button type="submit" className="up-btn up-btn-primary" disabled={busy}>
          {busy ? "Updating…" : "Update password"}
        </button>
      </div>
    </form>
  );
}
