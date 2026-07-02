import { useState, useEffect, useRef } from "react";

export default function AddItemModal({ title, placeholder, onSubmit, onCancel, error, loading, confirmLabel = "Add" }) {
  const [value, setValue] = useState("");
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const submit = () => {
    if (!value.trim()) return;
    onSubmit(value.trim());
  };

  return (
    <div className="aim-overlay" onClick={onCancel}>
      <div className="aim-card" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <input
          ref={inputRef}
          className="aim-input"
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        {error && <div className="aim-error">⚠ {error}</div>}
        <div className="aim-actions">
          <button className="aim-cancel" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="aim-confirm" onClick={submit} disabled={loading || !value.trim()}>
            {loading ? "Saving…" : confirmLabel}
          </button>
        </div>
      </div>

      <style>{`
        .aim-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 200; animation: aim-fade 0.2s ease; }
        @keyframes aim-fade { from{opacity:0} to{opacity:1} }
        .aim-card { background: var(--modal-bg, #161b27); border: 1px solid var(--border, rgba(255,255,255,0.1)); border-radius: 18px; width: 100%; max-width: 380px; padding: 24px; animation: aim-up 0.2s ease; }
        @keyframes aim-up { from{transform:translateY(16px);opacity:0} to{transform:translateY(0);opacity:1} }
        .aim-card h3 { font-size: 16px; color: var(--text, #fff); margin-bottom: 14px; }
        .aim-input { width: 100%; background: var(--input-bg, rgba(255,255,255,0.06)); border: 1px solid var(--input-border, rgba(255,255,255,0.1)); border-radius: 10px; padding: 11px 14px; color: var(--text, #fff); font-size: 14px; outline: none; }
        .aim-input:focus { border-color: #6366f1; }
        .aim-error { background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.3); color: #fca5a5; padding: 8px 12px; border-radius: 8px; font-size: 12px; margin-top: 12px; }
        .aim-actions { display: flex; gap: 10px; margin-top: 16px; }
        .aim-cancel { flex: 1; background: var(--bg3, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.1)); color: var(--text2, rgba(255,255,255,0.5)); padding: 10px; border-radius: 10px; cursor: pointer; font-size: 13px; font-weight: 600; }
        .aim-confirm { flex: 1; background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; color: #fff; padding: 10px; border-radius: 10px; cursor: pointer; font-size: 13px; font-weight: 600; }
        .aim-confirm:disabled, .aim-cancel:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
    </div>
  );
}
