import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { passwordsApi } from "../api";
import PageShell from "../components/PageShell";

const CATEGORY_LABELS = {
  subject_complete: { label: "Mark Subject Complete", icon: "✓" },
  undo_complete: { label: "Undo Subject Complete", icon: "↩" },
  add_subject: { label: "Add New Subject", icon: "➕" },
  edit_subject: { label: "Edit Subject", icon: "✎" },
  delete_subject: { label: "Delete Subject", icon: "🗑" },
  delete_session: { label: "Delete Session", icon: "⏱" },
  view_member_since: { label: "View Member Since (Profile)", icon: "📅" },
};

export default function PasswordPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // active panel: { mode: "set"|"change"|"delete", category }
  const [panel, setPanel] = useState(null);
  const [form, setForm] = useState({ account_password: "", new_password: "", confirm_password: "", current_category_password: "", category_password: "" });
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try { setCategories(await passwordsApi.listCategories()); } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openPanel = (mode, category) => {
    setPanel({ mode, category });
    setForm({ account_password: "", new_password: "", confirm_password: "", current_category_password: "", category_password: "" });
    setErr(""); setSuccess("");
  };

  const closePanel = () => { setPanel(null); setErr(""); };

  const handleField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async () => {
    setErr(""); setSaving(true);
    try {
      if (panel.mode === "set") {
        if (form.new_password.length < 4) throw new Error("Password must be at least 4 characters");
        if (form.new_password !== form.confirm_password) throw new Error("Passwords do not match");
        await passwordsApi.set(panel.category, form.new_password, form.account_password);
        setSuccess(`Password set for "${CATEGORY_LABELS[panel.category].label}"`);
      } else if (panel.mode === "change") {
        if (form.new_password.length < 4) throw new Error("Password must be at least 4 characters");
        if (form.new_password !== form.confirm_password) throw new Error("Passwords do not match");
        await passwordsApi.change(panel.category, form.current_category_password, form.new_password);
        setSuccess(`Password updated for "${CATEGORY_LABELS[panel.category].label}"`);
      } else if (panel.mode === "delete") {
        // point 9: requires BOTH account password and category password
        await passwordsApi.remove(panel.category, form.account_password, form.category_password);
        setSuccess(`Password removed for "${CATEGORY_LABELS[panel.category].label}"`);
      }
      setPanel(null);
      await load();
      setTimeout(() => setSuccess(""), 4000);
    } catch (e) {
      setErr(e.message);
    }
    setSaving(false);
  };

  return (
    <PageShell maxWidth={1500}>
      
      <div className="pp-header">
        <h1>🔐 Action Passwords</h1>
        <p className="pp-sub">
          By default, nothing is password-protected. Set a password for any action below to require
          it before that action can be performed.
        </p>
      </div>

      {success && <div className="pp-success">✓ {success}</div>}

      {loading ? (
        <div className="pp-loading">Loading…</div>
      ) : (
        <div className="pp-list">
          {categories.map((c) => {
            const meta = CATEGORY_LABELS[c.category] || { label: c.category, icon: "🔒" };
            return (
              <div key={c.category} className="pp-row">
                <div className="pp-row-left">
                  <span className="pp-icon">{meta.icon}</span>
                  <div>
                    <div className="pp-label">{meta.label}</div>
                    <div className={`pp-status${c.is_set ? " set" : ""}`}>{c.is_set ? "Password set" : "No password set"}</div>
                  </div>
                </div>
                <div className="pp-row-actions">
                  {!c.is_set ? (
                    <button className="pp-btn pp-btn-set" onClick={() => openPanel("set", c.category)}>Set Password</button>
                  ) : (
                    <>
                      <button className="pp-btn pp-btn-change" onClick={() => openPanel("change", c.category)}>Change</button>
                      <button className="pp-btn pp-btn-remove" onClick={() => openPanel("delete", c.category)}>Remove</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Inline panel for set/change/delete — kept on-page rather than a modal so
          users can see which category they're acting on at all times. */}
      {panel && (
        <div className="pp-overlay" onClick={closePanel}>
          <div className="pp-panel" onClick={(e) => e.stopPropagation()}>
            <h3>
              {panel.mode === "set" && `Set Password — ${CATEGORY_LABELS[panel.category].label}`}
              {panel.mode === "change" && `Change Password — ${CATEGORY_LABELS[panel.category].label}`}
              {panel.mode === "delete" && `Remove Password — ${CATEGORY_LABELS[panel.category].label}`}
            </h3>

            {panel.mode === "set" && (
              <>
                <div className="pp-field">
                  <label>Your Account Password (to verify it's you)</label>
                  <input type="password" value={form.account_password} onChange={handleField("account_password")} />
                </div>
                <div className="pp-field">
                  <label>New Category Password</label>
                  <input type="password" value={form.new_password} onChange={handleField("new_password")} placeholder="Min 4 characters" />
                </div>
                <div className="pp-field">
                  <label>Confirm New Password</label>
                  <input type="password" value={form.confirm_password} onChange={handleField("confirm_password")} />
                </div>
              </>
            )}

            {panel.mode === "change" && (
              <>
                <div className="pp-field">
                  <label>Current Category Password</label>
                  <input type="password" value={form.current_category_password} onChange={handleField("current_category_password")} />
                </div>
                <div className="pp-field">
                  <label>New Category Password</label>
                  <input type="password" value={form.new_password} onChange={handleField("new_password")} placeholder="Min 4 characters" />
                </div>
                <div className="pp-field">
                  <label>Confirm New Password</label>
                  <input type="password" value={form.confirm_password} onChange={handleField("confirm_password")} />
                </div>
              </>
            )}

            {panel.mode === "delete" && (
              <>
                <p className="pp-panel-warn">Removing a password requires verifying both your account password and the current category password.</p>
                <div className="pp-field">
                  <label>Your Account Password</label>
                  <input type="password" value={form.account_password} onChange={handleField("account_password")} />
                </div>
                <div className="pp-field">
                  <label>Current Category Password</label>
                  <input type="password" value={form.category_password} onChange={handleField("category_password")} />
                </div>
              </>
            )}

            {err && <div className="pp-err">⚠ {err}</div>}

            <div className="pp-panel-actions">
              <button className="pp-cancel" onClick={closePanel} disabled={saving}>Cancel</button>
              <button className={`pp-confirm${panel.mode === "delete" ? " danger" : ""}`} onClick={submit} disabled={saving}>
                {saving ? "Saving…" : panel.mode === "delete" ? "Remove Password" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .back-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 7px 14px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
        .back-btn:hover { color: var(--text); border-color: #6366f1; }

        .pp-header { margin-bottom: 20px; }
        .pp-header h1 { font-size: 24px; font-weight: 700; color: var(--text); }
        .pp-sub { font-size: 13px; color: var(--text2); margin-top: 8px; line-height: 1.6; max-width: 560px; }

        .pp-success { background: rgba(34,197,94,0.12); border: 1px solid rgba(34,197,94,0.3); color: #86efac; padding: 10px 16px; border-radius: 10px; font-size: 13px; margin-bottom: 16px; }
        .pp-loading { padding: 40px; text-align: center; color: var(--text2); }

        .pp-list { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
        .pp-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 22px; border-bottom: 1px solid var(--border2); gap: 14px; flex-wrap: wrap; }
        .pp-row:last-child { border-bottom: none; }
        .pp-row-left { display: flex; align-items: center; gap: 12px; }
        .pp-icon { font-size: 18px; }
        .pp-label { font-size: 14px; font-weight: 600; color: var(--text); }
        .pp-status { font-size: 11px; color: var(--text2); margin-top: 2px; }
        .pp-status.set { color: #34d399; }

        .pp-row-actions { display: flex; gap: 8px; }
        .pp-btn { padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; }
        .pp-btn-set { background: rgba(99,102,241,0.18); color: #a5b4fc; border: 1px solid rgba(99,102,241,0.35); }
        .pp-btn-change { background: var(--bg3); color: var(--text2); border: 1px solid var(--border); }
        .pp-btn-remove { background: rgba(239,68,68,0.1); color: #fca5a5; border: 1px solid rgba(239,68,68,0.25); }

        .pp-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 20px; }
        .pp-panel { background: var(--modal-bg); border: 1px solid var(--border); border-radius: 18px; width: 100%; max-width: 420px; padding: 26px; }
        .pp-panel h3 { font-size: 16px; color: var(--text); margin-bottom: 18px; }
        .pp-panel-warn { font-size: 12px; color: var(--text2); background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.2); padding: 10px 12px; border-radius: 10px; margin-bottom: 16px; line-height: 1.5; }
        .pp-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
        .pp-field label { font-size: 11px; font-weight: 600; color: var(--text2); }
        .pp-field input { background: var(--input-bg); border: 1px solid var(--input-border); border-radius: 9px; padding: 10px 12px; color: var(--text); font-size: 13px; outline: none; }
        .pp-field input:focus { border-color: #6366f1; }
        .pp-err { background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.3); color: #fca5a5; padding: 9px 12px; border-radius: 8px; font-size: 12px; margin-top: 4px; }
        .pp-panel-actions { display: flex; gap: 10px; margin-top: 16px; }
        .pp-cancel { flex: 1; background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 10px; border-radius: 10px; cursor: pointer; font-size: 13px; font-weight: 600; }
        .pp-confirm { flex: 1; background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; color: #fff; padding: 10px; border-radius: 10px; cursor: pointer; font-size: 13px; font-weight: 600; }
        .pp-confirm.danger { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .pp-confirm:disabled, .pp-cancel:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
    </PageShell>
  );
}
