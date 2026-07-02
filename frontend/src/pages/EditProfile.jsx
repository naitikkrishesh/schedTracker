import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { profileApi } from "../api";
import PageShell from "../components/PageShell";
import PasswordModal from "../components/PasswordModal";

function fmtTime(mins) {
  if (!mins || mins <= 0) return "0m";
  const h = Math.floor(mins / 60), m = Math.round(mins % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
function fmtDate(dt) {
  if (!dt) return "—";
  return new Date(dt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });
}

export default function EditProfile() {
  const { user, updateUserName, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  // point 7: member_since reveal gate
  const [showMemberPw, setShowMemberPw] = useState(false);
  const [memberPwErr, setMemberPwErr] = useState("");
  const [memberPwLoading, setMemberPwLoading] = useState(false);

  const loadProfile = async () => {
    try {
      const d = await profileApi.get();
      setProfile(d);
      setName(d.name);
      setEmail(d.email);
      setLoading(false);
    } catch (e) { setLoading(false); }
  };

  useEffect(() => { loadProfile(); }, []);

  const showMsg = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 4000);
  };

  const handleSave = async () => {
    if (!name.trim()) return showMsg("error", "Name cannot be empty.");
    if (newPw && newPw !== confirmPw) return showMsg("error", "New passwords do not match.");
    if (newPw && newPw.length < 6) return showMsg("error", "Password must be at least 6 characters.");
    if (newPw && !currentPw) return showMsg("error", "Enter your current password to change it.");

    setSaving(true);
    try {
      const payload = { name: name.trim(), email };
      if (newPw) { payload.current_password = currentPw; payload.new_password = newPw; }
      await profileApi.update(payload);

      if (name.trim() !== user.name) updateUserName(name.trim());

      setCurrentPw(""); setNewPw(""); setConfirmPw("");
      showMsg("success", "Profile updated successfully!");
      setProfile((p) => ({ ...p, name: name.trim(), email }));
    } catch (e) {
      showMsg("error", e.message);
    }
    setSaving(false);
  };

  // point 7: reveal member-since behind category password
  const handleRevealMemberSince = async (password) => {
    setMemberPwLoading(true); setMemberPwErr("");
    try {
      const d = await profileApi.get(true, password);
      setProfile(d);
      setShowMemberPw(false);
    } catch (e) {
      setMemberPwErr(e.message);
    }
    setMemberPwLoading(false);
  };

  const statCards = profile ? [
    {
      label: "Member Since",
      value: profile.member_since_locked ? "🔒 Locked" : fmtDate(profile.created_at),
      icon: "📅",
      locked: profile.member_since_locked,
      onClick: profile.member_since_locked ? () => { setMemberPwErr(""); setShowMemberPw(true); } : undefined,
    },
    // point 16/15: card navigates to /subjects
    { label: "Total Subjects", value: profile.total_subjects, icon: "📚", onClick: () => navigate("/subjects") },
    // point 5/16: card navigates to /sessions
    { label: "Study Sessions", value: profile.total_sessions, icon: "⏱", onClick: () => navigate("/sessions") },
    { label: "Total Study Time", value: fmtTime(profile.total_minutes), icon: "🏆" },
  ] : [];

  return (
    <PageShell maxWidth={1200}>
      {/* Point 12: back button below the logo, not in the header itself */}

      <div className="ep-stack">
        <div className="ep-hero">
          <div className="avatar-circle">{user?.name?.charAt(0).toUpperCase() || "?"}</div>
          <div>
            <h1>{profile?.name || user?.name}</h1>
            <p className="ep-email">{profile?.email || "—"}</p>
            <span className="ep-role-badge">{user?.role === "admin" ? "🛡 Admin" : "👤 Learner"}</span>
          </div>
        </div>

        {!loading && (
          <div className="ep-stats">
            {statCards.map((c) => (
              <div
                className={`ep-stat${c.onClick ? " ep-stat-clickable" : ""}${c.locked ? " ep-stat-locked" : ""}`}
                key={c.label}
                onClick={c.onClick}
              >
                <span className="ep-stat-icon">{c.icon}</span>
                <div className="ep-stat-val">{c.value}</div>
                <div className="ep-stat-label">{c.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="ep-card">
          <div className="ep-card-title">✏️ Edit Profile</div>

          {msg && (
            <div className={`ep-msg ${msg.type}`}>{msg.type === "success" ? "✓ " : "⚠ "}{msg.text}</div>
          )}

          <div className="ep-form">
            <div className="ep-section-label">Personal Info</div>
            <div className="field-row">
              <div className="field">
                <label>Full Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="ep-input" />
              </div>
              <div className="field">
                <label>Email Address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="ep-input" />
              </div>
            </div>
            
            <div className="ep-section-label" style={{ marginTop: 28 }}>
            <span className="" onClick={() => navigate("/password")} aria-label="Manage action passwords">Change Passwords </span>
            
            <span className="optional-tag">optional</span></div>
            <div className="field">
              <label>Current Password</label>
              <input type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} placeholder="Enter current password" className="ep-input" autoComplete="current-password" />
            </div>
            <div className="field-row">
              <div className="field">
                <label>New Password</label>
                <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder="Min 6 characters" className="ep-input" autoComplete="new-password" />
              </div>
              <div className="field">
                <label>Confirm New Password</label>
                <input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="Repeat new password"
                  className={`ep-input${newPw && confirmPw && newPw !== confirmPw ? " input-error" : ""}`}
                  autoComplete="new-password" />
                {newPw && confirmPw && newPw !== confirmPw && <span className="field-hint error">Passwords don't match</span>}
                {newPw && confirmPw && newPw === confirmPw && <span className="field-hint ok">✓ Passwords match</span>}
              </div>
            </div>

            <div className="ep-actions">
              <button className="ep-cancel-btn" onClick={() => navigate(-1)}>Cancel</button>
              <button className="ep-save-btn" onClick={handleSave} disabled={saving}>
                {saving ? <><span className="spinner" /> Saving…</> : "💾 Save Changes"}
              </button>
            </div>
          </div>
        </div>

        <div className="danger-card">
          <div className="danger-title">⚠ Danger Zone</div>
          <div className="danger-row">
            <div>
              <div className="danger-label">Sign out of all sessions</div>
              <div className="danger-sub">This will log you out and clear your local session.</div>
            </div>
            <button className="danger-btn" onClick={logout}>Sign Out</button>
          </div>
        </div>
      </div>

      {showMemberPw && (
        <PasswordModal
          title="View Member Since"
          subtitle="This information is password-protected."
          loading={memberPwLoading}
          error={memberPwErr}
          onConfirm={handleRevealMemberSince}
          onCancel={() => setShowMemberPw(false)}
        />
      )}

      <style>{`
        .back-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 7px 14px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
        .back-btn:hover { color: var(--text); border-color: #6366f1; }

        .ep-stack { display: flex; flex-direction: column; gap: 24px; }

        .ep-hero { display: flex; align-items: center; gap: 20px; }
        .avatar-circle { width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 700; color: #fff; flex-shrink: 0; box-shadow: 0 0 24px rgba(99,102,241,0.4); }
        .ep-hero h1 { font-size: 26px; font-weight: 700; color: var(--text); }
        .ep-email { font-size: 14px; color: var(--text2); margin-top: 4px; }
        .ep-role-badge { display: inline-block; margin-top: 6px; background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.3); color: #a5b4fc; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }

        .ep-stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; }
        .ep-stat { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 18px 16px; text-align: center; transition: border-color 0.2s, transform 0.15s; }
        .ep-stat-clickable { cursor: pointer; }
        .ep-stat-clickable:hover { border-color: rgba(99,102,241,0.35); transform: translateY(-2px); }
        .ep-stat-locked { background: rgba(239,68,68,0.04); border-color: rgba(239,68,68,0.15); }
        .ep-stat-icon { font-size: 22px; display: block; margin-bottom: 8px; }
        .ep-stat-val { font-size: 18px; font-weight: 700; color: var(--text); }
        .ep-stat-label { font-size: 11px; color: var(--text2); margin-top: 3px; text-transform: uppercase; letter-spacing: 0.5px; }

        .ep-card { background: var(--card); border: 1px solid var(--border); border-radius: 20px; padding: 28px; }
        .ep-card-title { font-size: 17px; font-weight: 700; color: var(--text); margin-bottom: 20px; }
        .ep-section-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: var(--text2); margin-bottom: 12px; }
        .optional-tag { font-size: 10px; font-weight: 400; background: var(--bg3); color: var(--text3); padding: 2px 7px; border-radius: 20px; margin-left: 6px; text-transform: none; letter-spacing: 0; }

        .ep-msg { padding: 11px 16px; border-radius: 10px; font-size: 13px; margin-bottom: 18px; }
        .ep-msg.success { background: rgba(34,197,94,0.12); border: 1px solid rgba(34,197,94,0.3); color: #86efac; }
        .ep-msg.error { background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.3); color: #fca5a5; }

        .ep-form { display: flex; flex-direction: column; gap: 14px; }
        .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .field { display: flex; flex-direction: column; gap: 6px; }
        label { font-size: 12px; font-weight: 600; color: var(--text2); letter-spacing: 0.3px; }
        .ep-input { background: var(--input-bg); border: 1px solid var(--input-border); border-radius: 10px; padding: 11px 14px; color: var(--text); font-size: 14px; outline: none; font-family: inherit; }
        .ep-input:focus { border-color: #6366f1; }
        .ep-input.input-error { border-color: rgba(239,68,68,0.5); }
        .field-hint { font-size: 11px; margin-top: 2px; }
        .field-hint.error { color: #fca5a5; }
        .field-hint.ok { color: #86efac; }

        .ep-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 8px; }
        .ep-cancel-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 10px 20px; border-radius: 10px; cursor: pointer; font-size: 14px; font-weight: 600; }
        .ep-save-btn { background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; color: #fff; padding: 10px 24px; border-radius: 10px; cursor: pointer; font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
        .ep-save-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .spinner { width: 15px; height: 15px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .danger-card { background: rgba(239,68,68,0.05); border: 1px solid rgba(239,68,68,0.2); border-radius: 16px; padding: 22px 24px; }
        .danger-title { font-size: 14px; font-weight: 700; color: #fca5a5; margin-bottom: 14px; }
        .danger-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
        .danger-label { font-size: 14px; color: var(--text); font-weight: 600; }
        .danger-sub { font-size: 12px; color: var(--text2); margin-top: 3px; }
        .danger-btn { background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.35); color: #fca5a5; padding: 8px 18px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; }

        /* Point 8: the secret button is small, low-contrast, unlabeled — easy to miss on purpose */
        .secret-zone { display: flex; justify-content: flex-end; padding: 4px 8px; }
        .secret-btn {
          background: transparent; border: none; color: var(--text3);
          width: 22px; height: 22px; cursor: pointer; font-size: 14px;
          opacity: 0.35; transition: opacity 0.2s;
        }
        .secret-btn:hover { opacity: 0.9; }

        @media (max-width: 640px) {
          .ep-stats { grid-template-columns: 1fr 1fr; }
          .field-row { grid-template-columns: 1fr; }
          .ep-hero { flex-direction: column; align-items: flex-start; }
          .ep-actions { flex-direction: column; }
          .ep-save-btn, .ep-cancel-btn { width: 100%; justify-content: center; }
        }
      `}</style>
    </PageShell>
  );
}
