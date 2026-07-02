import { useState, useEffect, useRef } from "react";

/**
 * Point 7: generic password-prompt modal used before sensitive actions.
 * Usage: <PasswordModal title="..." onConfirm={(pw) => ...} onCancel={() => ...} />
 */
export default function PasswordModal({ title, subtitle, onConfirm, onCancel, error, loading }) {
  const [password, setPassword] = useState("");
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const submit = () => {
    if (!password) return;
    onConfirm(password);
  };

  return (
    <div className="pwm-overlay" onClick={onCancel}>
      <div className="pwm-card" onClick={(e) => e.stopPropagation()}>
        <div className="pwm-icon">🔒</div>
        <h3>{title || "Password Required"}</h3>
        {subtitle && <p className="pwm-sub">{subtitle}</p>}
        <input
          ref={inputRef}
          type="password"
          className="pwm-input"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        {error && <div className="pwm-error">⚠ {error}</div>}
        <div className="pwm-actions">
          <button className="pwm-cancel" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="pwm-confirm" onClick={submit} disabled={loading || !password}>
            {loading ? "Verifying…" : "Confirm"}
          </button>
        </div>
      </div>

      <style>{`
        .pwm-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.65); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 200; animation: pwm-fade 0.2s ease; }
        @keyframes pwm-fade { from{opacity:0} to{opacity:1} }
        .pwm-card { background: var(--modal-bg, #161b27); border: 1px solid var(--border, rgba(255,255,255,0.1)); border-radius: 20px; width: 100%; max-width: 360px; padding: 28px; text-align: center; animation: pwm-up 0.2s ease; }
        @keyframes pwm-up { from{transform:translateY(16px);opacity:0} to{transform:translateY(0);opacity:1} }
        .pwm-icon { font-size: 30px; margin-bottom: 8px; }
        .pwm-card h3 { font-size: 17px; color: var(--text, #fff); margin-bottom: 4px; }
        .pwm-sub { font-size: 12px; color: var(--text2, rgba(255,255,255,0.45)); margin-bottom: 18px; }
        .pwm-input { width: 100%; background: var(--input-bg, rgba(255,255,255,0.06)); border: 1px solid var(--input-border, rgba(255,255,255,0.1)); border-radius: 10px; padding: 11px 14px; color: var(--text, #fff); font-size: 14px; outline: none; text-align: center; letter-spacing: 2px; }
        .pwm-input:focus { border-color: #6366f1; }
        .pwm-error { background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.3); color: #fca5a5; padding: 8px 12px; border-radius: 8px; font-size: 12px; margin-top: 12px; }
        .pwm-actions { display: flex; gap: 10px; margin-top: 18px; }
        .pwm-cancel { flex: 1; background: var(--bg3, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.1)); color: var(--text2, rgba(255,255,255,0.5)); padding: 10px; border-radius: 10px; cursor: pointer; font-size: 13px; font-weight: 600; }
        .pwm-confirm { flex: 1; background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; color: #fff; padding: 10px; border-radius: 10px; cursor: pointer; font-size: 13px; font-weight: 600; }
        .pwm-confirm:disabled, .pwm-cancel:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
    </div>
  );
}
