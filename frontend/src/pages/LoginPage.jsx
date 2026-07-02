import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api";

export default function LoginPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setError(""); setSuccess(""); setLoading(true);
    try {
      if (mode === "login") {
        const data = await authApi.login({ email: form.email, password: form.password });
        await login(data);
      } else {
        const data = await authApi.register(form);
        setSuccess(data.message);
        setMode("login");
        setForm({ name: "", email: "", password: "" });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root">
      <div className="auth-bg">
        <div className="auth-blob b1" />
        <div className="auth-blob b2" />
        <div className="auth-blob b3" />
      </div>

      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-icon">◈</span>
          <span className="brand-name">SchedTracker</span>
        </div>
        <p className="auth-tagline">Track every minute of your learning journey</p>

        <div className="tab-row">
          <button className={`tab-btn ${mode === "login" ? "active" : ""}`} onClick={() => { setMode("login"); setError(""); setSuccess(""); }}>Sign In</button>
          <button className={`tab-btn ${mode === "register" ? "active" : ""}`} onClick={() => { setMode("register"); setError(""); setSuccess(""); }}>Register</button>
        </div>

        <div className="form-body">
          {mode === "register" && (
            <div className="field">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={handle} placeholder="Your name" />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handle} placeholder="••••••••" onKeyDown={(e) => e.key === "Enter" && submit()} />
          </div>

          {error && <div className="msg error">⚠ {error}</div>}
          {success && <div className="msg success">✓ {success}</div>}

          <button className="submit-btn" onClick={submit} disabled={loading}>
            {loading ? <span className="spinner" /> : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>

          {mode === "register" && (
            <p className="hint">After registration, an admin will review and approve your account before you can log in.</p>
          )}
        </div>
      </div>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .auth-root {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          background: #0b0f1a;
          font-family: 'DM Sans', sans-serif;
          position: relative; overflow: hidden;
        }
        .auth-bg { position: absolute; inset: 0; pointer-events: none; }
        .auth-blob {
          position: absolute; border-radius: 50%;
          filter: blur(80px); opacity: 0.18;
          animation: drift 8s ease-in-out infinite alternate;
        }
        .b1 { width: 500px; height: 500px; background: #4f46e5; top: -100px; left: -100px; animation-delay: 0s; }
        .b2 { width: 400px; height: 400px; background: #7c3aed; bottom: -80px; right: -80px; animation-delay: 2s; }
        .b3 { width: 300px; height: 300px; background: #2563eb; top: 50%; left: 50%; transform: translate(-50%,-50%); animation-delay: 4s; }
        @keyframes drift { from { transform: scale(1) translate(0,0); } to { transform: scale(1.15) translate(20px, -20px); } }

        .auth-card {
          position: relative; z-index: 1;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          padding: 48px 40px;
          width: 100%; max-width: 420px;
          box-shadow: 0 25px 60px rgba(0,0,0,0.5);
          animation: slideUp 0.5s ease;
        }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }

        .auth-brand { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
        .brand-icon { font-size: 28px; color: #818cf8; }
        .brand-name { font-size: 24px; font-weight: 700; color: #fff; letter-spacing: -0.5px; }
        .auth-tagline { color: rgba(255,255,255,0.45); font-size: 13px; margin-bottom: 28px; }

        .tab-row { display: flex; background: rgba(255,255,255,0.05); border-radius: 10px; padding: 4px; margin-bottom: 28px; }
        .tab-btn { flex: 1; padding: 9px; border: none; background: transparent; color: rgba(255,255,255,0.5); font-size: 14px; font-weight: 500; cursor: pointer; border-radius: 8px; transition: all 0.2s; }
        .tab-btn.active { background: rgba(99,102,241,0.7); color: #fff; }

        .form-body { display: flex; flex-direction: column; gap: 16px; }
        .field { display: flex; flex-direction: column; gap: 6px; }
        label { font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.5); letter-spacing: 0.5px; text-transform: uppercase; }
        input { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 12px 14px; color: #fff; font-size: 14px; outline: none; transition: border-color 0.2s; }
        input:focus { border-color: #6366f1; }
        input::placeholder { color: rgba(255,255,255,0.25); }

        .msg { padding: 10px 14px; border-radius: 8px; font-size: 13px; }
        .error { background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3); color: #fca5a5; }
        .success { background: rgba(34,197,94,0.15); border: 1px solid rgba(34,197,94,0.3); color: #86efac; }

        .submit-btn { padding: 13px; background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; border-radius: 10px; color: #fff; font-size: 15px; font-weight: 600; cursor: pointer; transition: opacity 0.2s, transform 0.1s; display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 4px; }
        .submit-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .spinner { width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .hint { font-size: 12px; color: rgba(255,255,255,0.35); text-align: center; line-height: 1.5; }
      `}</style>
    </div>
  );
}
