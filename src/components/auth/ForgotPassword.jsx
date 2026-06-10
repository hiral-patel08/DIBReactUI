import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, ShieldCheck, KeyRound, CheckCircle2, Eye, EyeOff } from "lucide-react";
import {
  requestForgotPasswordToken,
  verifyForgotPasswordToken,
  submitForgotPasswordReset,
} from "../../api/userProfileApi";

import "../../style/userProfile.css";

const STEPS = [
  { id: 1, label: "Identify" },
  { id: 2, label: "Token"    },
  { id: 3, label: "Verify"   },
  { id: 4, label: "Reset"    },
];

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resetToken, setResetToken] = useState("");
  const [pwd, setPwd] = useState({ nw: "", cf: "" });
  const [show, setShow] = useState({ nw: false, cf: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [resendIn, setResendIn] = useState(0);

  const otpRefs = useRef([]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  /* ---- step 1: identify ---- */
  const submitIdentify = async (e) => {
    e.preventDefault();
    setError("");
    if (!identifier.trim()) {
      setError("Please enter your username or email.");
      return;
    }
    setBusy(true);
    try {
      await requestForgotPasswordToken(identifier.trim());
      setInfo("We’ve sent a 6-digit verification code to the email on file.");
      setResendIn(45);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  /* ---- step 2 -> 3: enter & verify OTP ---- */
  const setOtpAt = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) otpRefs.current[i + 1]?.focus();
  };
  const handleOtpKey = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      otpRefs.current[i - 1]?.focus();
    }
  };
  const handleOtpPaste = (e) => {
    const txt = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
    if (!txt) return;
    e.preventDefault();
    const next = txt.split("").concat(["", "", "", "", "", ""]).slice(0, 6);
    setOtp(next);
    otpRefs.current[Math.min(txt.length, 5)]?.focus();
  };

  const submitVerify = async (e) => {
    e.preventDefault();
    setError("");
    const code = otp.join("");
    if (code.length < 6) {
      setError("Please enter the full 6-digit code.");
      return;
    }
    setBusy(true);
    try {
      const res = await verifyForgotPasswordToken({
        identifier: identifier.trim(),
        token: code,
      });
      // backend returns a short-lived reset token to use in step 4
      setResetToken(res?.resetToken || code);
      setInfo("Code verified. Choose a new password to finish.");
      setStep(4);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (resendIn > 0) return;
    setError("");
    setBusy(true);
    try {
      await requestForgotPasswordToken(identifier.trim());
      setInfo("A new verification code has been sent.");
      setResendIn(45);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  /* ---- step 4: reset password ---- */
  const submitReset = async (e) => {
    e.preventDefault();
    setError("");
    if (!pwd.nw || !pwd.cf) {
      setError("Please enter and confirm your new password.");
      return;
    }
    if (pwd.nw !== pwd.cf) {
      setError("Passwords do not match.");
      return;
    }
    if (pwd.nw.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      await submitForgotPasswordReset({
        identifier: identifier.trim(),
        resetToken,
        newPassword: pwd.nw,
      });
      setInfo("Your password has been reset. You can now sign in.");
      setStep(5);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  /* ---------- Layout ---------- */
  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #0F1F3D 0%, #1B3A6B 50%, #1C0D04 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: '"Inter", sans-serif',
        padding: 20,
      }}
    >
      <div
        style={{
          position: "fixed",
          inset: 0,
          opacity: 0.04,
          backgroundImage:
            "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
          backgroundSize: "32px 32px",
          pointerEvents: "none",
        }}
      />

      <div style={{ width: "100%", maxWidth: 460, position: "relative" }}>
        <button
          onClick={() => navigate("/login")}
          style={{
            background: "transparent",
            border: "none",
            color: "rgba(255,255,255,0.7)",
            cursor: "pointer",
            fontSize: 12,
            fontWeight: 600,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 14,
            fontFamily: "Inter, sans-serif",
          }}
        >
          <ArrowLeft size={14} /> Back to sign in
        </button>

        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            boxShadow: "0 24px 80px rgba(0,0,0,0.35)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              background: "#F8FAFC",
              borderBottom: "1px solid #E2E8F0",
              padding: "18px 28px",
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "#0F172A",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <KeyRound size={16} color="#1B6FD8" /> Forgot your password?
            </div>
            <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>
              We’ll help you regain access in just a few steps.
            </div>
          </div>

          <div style={{ padding: "20px 28px 24px" }}>
            <Stepper step={step === 5 ? 4 : step} />

            {error && (
              <div className="up-alert error">
                <span className="ico">⚠</span>
                <div>{error}</div>
              </div>
            )}
            {info && !error && step !== 5 && (
              <div className="up-alert info">
                <span className="ico">ℹ</span>
                <div>{info}</div>
              </div>
            )}

            {step === 1 && (
              <form onSubmit={submitIdentify}>
                <div className="up-field">
                  <label className="up-label">
                    <Mail size={11} /> Username or email
                  </label>
                  <input
                    className="up-input"
                    autoFocus
                    placeholder="e.g. patricia.w  or  patricia@dib.co.ke"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (error) setError("");
                    }}
                  />
                  <div className="up-help">
                    Enter the username or email associated with your DIB Tera
                    CMS account.
                  </div>
                </div>
                <button
                  type="submit"
                  className="up-btn up-btn-primary"
                  style={{ width: "100%", justifyContent: "center" }}
                  disabled={busy}
                >
                  {busy ? "Sending…" : "Send verification code"}
                </button>
              </form>
            )}

            {step === 2 && (
              <div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "12px 0 18px",
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 14,
                      background: "var(--bluel)",
                      color: "var(--blue)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 10,
                    }}
                  >
                    <Mail size={22} />
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "var(--tp)",
                    }}
                  >
                    Check your email
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--tm)",
                      marginTop: 4,
                    }}
                  >
                    A 6-digit verification code is on its way to the email
                    linked to <strong>{identifier}</strong>.
                  </div>
                </div>
                <button
                  type="button"
                  className="up-btn up-btn-primary"
                  style={{ width: "100%", justifyContent: "center" }}
                  onClick={() => {
                    setInfo("Enter the 6-digit code we just sent.");
                    setStep(3);
                  }}
                >
                  I have the code →
                </button>
                <div
                  style={{
                    textAlign: "center",
                    marginTop: 12,
                    fontSize: 12,
                    color: "var(--tm)",
                  }}
                >
                  Didn’t get it?{" "}
                  <button
                    type="button"
                    className="fp-link"
                    onClick={resend}
                    disabled={busy || resendIn > 0}
                  >
                    {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <form onSubmit={submitVerify}>
                <div
                  style={{
                    textAlign: "center",
                    fontSize: 12,
                    color: "var(--tm)",
                    marginBottom: 12,
                  }}
                >
                  Enter the 6-digit code we sent to your email.
                </div>
                <div className="fp-otp" onPaste={handleOtpPaste}>
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => (otpRefs.current[i] = el)}
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={(e) => setOtpAt(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKey(i, e)}
                      autoFocus={i === 0}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="up-btn up-btn-primary"
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    marginTop: 16,
                  }}
                  disabled={busy}
                >
                  {busy ? "Verifying…" : "Verify code"}
                </button>
                <div
                  style={{
                    textAlign: "center",
                    marginTop: 12,
                    fontSize: 12,
                    color: "var(--tm)",
                  }}
                >
                  Didn’t receive it?{" "}
                  <button
                    type="button"
                    className="fp-link"
                    onClick={resend}
                    disabled={busy || resendIn > 0}
                  >
                    {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                  </button>
                </div>
              </form>
            )}

            {step === 4 && (
              <form onSubmit={submitReset}>
                <div
                  style={{
                    textAlign: "center",
                    fontSize: 13,
                    color: "var(--ts)",
                    marginBottom: 12,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <ShieldCheck size={14} color="var(--blue)" />
                  Choose a new password for your account.
                </div>

                <div className="up-field">
                  <label className="up-label">New password</label>
                  <div className="up-pwd-wrap">
                    <input
                      type={show.nw ? "text" : "password"}
                      className="up-input"
                      value={pwd.nw}
                      onChange={(e) => setPwd((p) => ({ ...p, nw: e.target.value }))}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      autoFocus
                    />
                    <button
                      type="button"
                      className="up-pwd-eye"
                      onClick={() => setShow((s) => ({ ...s, nw: !s.nw }))}
                    >
                      {show.nw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="up-field">
                  <label className="up-label">Confirm new password</label>
                  <div className="up-pwd-wrap">
                    <input
                      type={show.cf ? "text" : "password"}
                      className="up-input"
                      value={pwd.cf}
                      onChange={(e) => setPwd((p) => ({ ...p, cf: e.target.value }))}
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
                </div>

                <button
                  type="submit"
                  className="up-btn up-btn-primary"
                  style={{ width: "100%", justifyContent: "center" }}
                  disabled={busy}
                >
                  {busy ? "Saving…" : "Reset password"}
                </button>
              </form>
            )}

            {step === 5 && (
              <div style={{ textAlign: "center", padding: "12px 0" }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 16,
                    background: "var(--greenl)",
                    color: "var(--green)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 12,
                  }}
                >
                  <CheckCircle2 size={28} />
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "var(--tp)",
                  }}
                >
                  Password reset complete
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: "var(--tm)",
                    marginTop: 6,
                    marginBottom: 20,
                  }}
                >
                  You can now sign in with your new password.
                </div>
                <button
                  className="up-btn up-btn-primary"
                  style={{ width: "100%", justifyContent: "center" }}
                  onClick={() => navigate("/login")}
                >
                  Go to sign in →
                </button>
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            textAlign: "center",
            marginTop: 18,
            fontSize: 11,
            color: "rgba(255,255,255,0.32)",
          }}
        >
          © 2026 NLS Tech Solutions Ltd · Tera CMS v2.4 · CBK Regulated
        </div>
      </div>
    </div>
  );
}

function Stepper({ step }) {
  return (
    <div className="fp-stepper">
      {STEPS.map((s, i) => {
        const state =
          step > s.id ? "done" : step === s.id ? "on" : "";
        return (
          <div key={s.id} className={`fp-step ${state}`} style={{ flex: i === STEPS.length - 1 ? "0 0 auto" : 1 }}>
            <span className="dot">{step > s.id ? "✓" : s.id}</span>
            <span className="lbl">{s.label}</span>
            {i < STEPS.length - 1 && <span className="bar" />}
          </div>
        );
      })}
    </div>
  );
}
