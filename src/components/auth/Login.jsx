import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { loginUser } from "../../api/authApi";
export default function Login({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || "/dashboard";
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password.trim()) {
      setError("All fields are required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const user = await loginUser(form.username, form.password);
      console.log("Login input:", form.username);
      localStorage.clear();
      localStorage.setItem("token", user.token);
      const payload = JSON.parse(atob(user.token.split(".")[1]));
      console.log("Token user:", payload.sub);
      localStorage.setItem("user", JSON.stringify(user));
      onLogin(user);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  return <div
    style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0F1F3D 0%, #1B3A6B 50%, #1C0D04 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: '"Inter", sans-serif',
      padding: "20px"
    }}
  >
    <div
      style={{
        position: "fixed",
        inset: 0,
        opacity: 0.04,
        backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
        backgroundSize: "32px 32px",
        pointerEvents: "none"
      }}
    />

    <div style={{ width: "100%", maxWidth: 420, position: "relative" }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: "linear-gradient(135deg, #1B6FD8, #5B9BF0)",
            color: "#fff",
            fontSize: 22,
            fontWeight: 800,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 14,
            boxShadow: "0 8px 32px rgba(27,111,216,0.35)"
          }}
        >
          T
        </div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: "#fff",
            letterSpacing: "-0.01em"
          }}
        >
          NLS Tech Solutions Ltd
        </div>
        <div
          style={{
            fontSize: 12,
            color: "rgba(255,255,255,0.45)",
            marginTop: 4,
            letterSpacing: "0.06em",
            textTransform: "uppercase"
          }}
        >
          Tera CMS · Credit Management System
        </div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginTop: 10,
            background: "rgba(232,168,74,0.15)",
            border: "1px solid rgba(232,168,74,0.3)",
            borderRadius: 20,
            padding: "4px 12px",
            fontSize: 11,
            color: "#E8A84A",
            fontWeight: 600
          }}
        >
          <span>☽</span> DIB Bank Kenya
        </div>
      </div>

      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          boxShadow: "0 24px 80px rgba(0,0,0,0.35)",
          overflow: "hidden"
        }}
      >
        <div
          style={{
            background: "#F8FAFC",
            borderBottom: "1px solid #E2E8F0",
            padding: "18px 28px"
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
            Sign in to your account
          </div>
          <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>
            Enter your credentials to access the system
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: "24px 28px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#475569",
                  display: "block",
                  marginBottom: 6
                }}
              >
                Username / Email
              </label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Enter Username"
                autoComplete="username"
                required
                style={{
                  width: "100%",
                  padding: "10px 13px",
                  border: `1.5px solid ${error ? "#FCA5A5" : "#E2E8F0"}`,
                  borderRadius: 8,
                  fontSize: 13,
                  fontFamily: "Inter, sans-serif",
                  color: "#0F172A",
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
            </div>

            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 6
                }}
              >
                <label
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#475569"
                  }}
                >
                  Password
                </label>
              </div>

              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  style={{
                    width: "100%",
                    padding: "10px 40px 10px 13px",
                    border: `1.5px solid ${error ? "#FCA5A5" : "#E2E8F0"}`,
                    borderRadius: 8,
                    fontSize: 13,
                    fontFamily: "Inter, sans-serif",
                    color: "#0F172A",
                    outline: "none",
                    boxSizing: "border-box"
                  }}
                />
                <span
                  onClick={() => setShowPassword((p) => !p)}
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    cursor: "pointer",
                    fontSize: 14,
                    color: "#94A3B8",
                    userSelect: "none"
                  }}
                >
                  {showPassword ? "\u{1F648}" : "\u{1F441}"}
                </span>
              </div>
            </div>

            {error && <div
              style={{
                background: "#FEE2E2",
                border: "1px solid #FCA5A5",
                borderRadius: 8,
                padding: "9px 13px",
                fontSize: 12,
                color: "#991B1B"
              }}
            >
              ⚠ {error}
            </div>}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "11px",
                background: loading ? "#93C5FD" : "#1B6FD8",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "Inter, sans-serif",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8
              }}
            >
              {loading ? <>
                <span
                  style={{
                    width: 14,
                    height: 14,
                    border: "2px solid rgba(255,255,255,0.4)",
                    borderTopColor: "#fff",
                    borderRadius: "50%",
                    display: "inline-block",
                    animation: "spin 0.7s linear infinite"
                  }}
                />
                Signing in...
              </> : "\u2192 Sign In"}
            </button>
          </div>
        </form>
      </div>

      <div
        style={{
          textAlign: "center",
          marginTop: 20,
          fontSize: 11,
          color: "rgba(255,255,255,0.3)"
        }}
      >
        © 2026 NLS Tech Solutions Ltd · Tera CMS v2.4 · CBK Regulated
      </div>
    </div>

    <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
  </div>;
}
