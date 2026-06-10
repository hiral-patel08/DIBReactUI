// src/pages/profile/ProfileTab.jsx
import { useEffect, useState } from "react";
import { Edit3, Save, X, Mail, Phone, IdCard } from "lucide-react";

export default function ProfileTab({ profile, onSave }) {
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState(initFromProfile(profile));
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(initFromProfile(profile));
  }, [profile]);

  const change = (k) => (e) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const cancel = () => {
    setForm(initFromProfile(profile));
    setEdit(false);
    setError("");
    setSuccess("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      // We send the UI shape. userProfileApi.updateCurrentUserProfile will
      // translate it to the backend payload:
      // { firstName, lastName, displayName, email, mobileNo }
      await onSave({
        firstname: (form.firstname || "").trim(),
        lastname:  (form.lastname  || "").trim(),
        email:     (form.email     || "").trim(),
        mobile:    (form.mobile    || "").trim(),
        displayName: [form.firstname, form.lastname]
          .filter(Boolean)
          .join(" ")
          .trim(),
      });
      setSuccess("Your profile was updated successfully.");
      setEdit(false);
    } catch (err) {
      setError(err.message || "Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="up-panel" onSubmit={submit}>
      <div className="up-panel-head">
        <div>
          <div className="up-panel-title">Personal Information</div>
          <div className="up-panel-sub">
            Your account details and contact information on record.
          </div>
        </div>
        {!edit ? (
          <button
            type="button"
            className="up-btn up-btn-ghost"
            onClick={() => setEdit(true)}
          >
            <Edit3 size={14} /> Edit
          </button>
        ) : (
          <span style={{ fontSize: 11, color: "var(--blue)", fontWeight: 600 }}>
            EDITING
          </span>
        )}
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

        <div className="up-row">
          <div className="up-field">
            <label className="up-label">
              First Name <span className="req">*</span>
            </label>
            <input
              className={`up-input${edit ? "" : " readonly"}`}
              value={form.firstname}
              onChange={change("firstname")}
              disabled={!edit}
              placeholder="—"
              required
            />
          </div>
          <div className="up-field">
            <label className="up-label">
              Last Name <span className="req">*</span>
            </label>
            <input
              className={`up-input${edit ? "" : " readonly"}`}
              value={form.lastname}
              onChange={change("lastname")}
              disabled={!edit}
              placeholder="—"
              required
            />
          </div>
        </div>

        <div className="up-row">
          <div className="up-field">
            <label className="up-label">
              <Mail size={11} /> Email Address
            </label>
            <input
              type="email"
              className={`up-input${edit ? "" : " readonly"}`}
              value={form.email}
              onChange={change("email")}
              disabled={!edit}
              placeholder="—"
            />
          </div>
          <div className="up-field">
            <label className="up-label">
              <Phone size={11} /> Mobile Number
            </label>
            <input
              className={`up-input${edit ? "" : " readonly"}`}
              value={form.mobile}
              onChange={change("mobile")}
              disabled={!edit}
              placeholder="—"
            />
          </div>
        </div>

        <div className="up-field" style={{ marginBottom: 0 }}>
          <label className="up-label">
            <IdCard size={11} /> Username
          </label>
          <input
            className="up-input readonly"
            value={form.username}
            disabled
          />
          <div className="up-help">
            Your sign-in identifier (cannot be changed).
          </div>
        </div>
      </div>

      {edit && (
        <div className="up-actions">
          <button
            type="button"
            className="up-btn up-btn-ghost"
            onClick={cancel}
            disabled={saving}
          >
            <X size={14} /> Cancel
          </button>
          <button
            type="submit"
            className="up-btn up-btn-primary"
            disabled={saving}
          >
            <Save size={14} /> {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      )}
    </form>
  );
}

// Accepts UI shape (firstname / lastname / username / mobile) OR raw API
// shape (firstName / lastName / userId / mobileNo). Prefers UI shape if both.
function initFromProfile(p) {
  return {
    firstname: p?.firstname ?? p?.firstName ?? "",
    lastname:  p?.lastname  ?? p?.lastName  ?? "",
    username:  p?.username  ?? p?.userId    ?? "",
    email:     p?.email     ?? "",
    mobile:    p?.mobile    ?? p?.mobileNo  ?? p?.phone ?? "",
  };
}
