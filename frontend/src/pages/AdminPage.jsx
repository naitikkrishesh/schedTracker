import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../api";
import PageShell from "../components/PageShell";

function fmtTime(mins) {
  if (!mins) return "—";
  const h = Math.floor(mins / 60), m = Math.round(mins % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
function fmtDate(dt) {
  if (!dt) return "—";
  return new Date(dt).toLocaleString();
}

export default function AdminPage() {
  const [tab, setTab] = useState("pending");
  const [pending, setPending] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [studyLogs, setStudyLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, u, s] = await Promise.all([
        adminApi.getPendingUsers(),
        adminApi.getAllUsers(),
        adminApi.getAllStudyHours(),
      ]);
      setPending(p); setAllUsers(u); setStudyLogs(s);
    } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const approve = async (id) => {
    try { const r = await adminApi.approveUser(id); setActionMsg(r.message); load(); }
    catch (e) { setActionMsg(e.message); }
  };
  const reject = async (id) => {
    if (!confirm("Reject and remove this user?")) return;
    try { const r = await adminApi.rejectUser(id); setActionMsg(r.message); load(); }
    catch (e) { setActionMsg(e.message); }
  };

  useEffect(() => {
    if (actionMsg) { const t = setTimeout(() => setActionMsg(""), 3000); return () => clearTimeout(t); }
  }, [actionMsg]);

  const qualifyingLogs = studyLogs.filter((s) => s.qualifies);

  return (
    <PageShell maxWidth={1200}>
      <div className="admin-hero">
        <h1>Admin Panel</h1>
        <p className="hero-sub">Manage users and monitor learning activity</p>
      </div>

      <div className="stat-row">
        <div className="stat-card orange"><div className="stat-num">{pending.length}</div><div className="stat-label">Pending Approvals</div></div>
        <div className="stat-card blue"><div className="stat-num">{allUsers.filter((u) => u.is_approved).length}</div><div className="stat-label">Active Users</div></div>
        <div className="stat-card purple"><div className="stat-num">{qualifyingLogs.length}</div><div className="stat-label">Qualifying Sessions</div></div>
        <div className="stat-card green"><div className="stat-num">{fmtTime(qualifyingLogs.reduce((a, s) => a + (s.duration_minutes || 0), 0))}</div><div className="stat-label">Total Study Time</div></div>
      </div>

      {actionMsg && <div className="action-toast">✓ {actionMsg}</div>}

      <div className="tabs">
        {[["pending", `Pending (${pending.length})`], ["users", "All Users"], ["logs", "Study Logs"]].map(([k, label]) => (
          <button key={k} className={`tab ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      <div className="panel">
        {loading && <div className="loading">Loading...</div>}

        {!loading && tab === "pending" && (
          pending.length === 0 ? <div className="empty">🎉 No pending approvals</div> : (
            <table className="data-table">
              <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Registered</th><th>Actions</th></tr></thead>
              <tbody>
                {pending.map((u) => (
                  <tr key={u.id}>
                    <td className="td-id">{u.id}</td>
                    <td className="td-name">{u.name}</td>
                    <td className="td-email">{u.email}</td>
                    <td className="td-date">{fmtDate(u.created_at)}</td>
                    <td className="td-actions">
                      <button className="btn btn-approve" onClick={() => approve(u.id)}>✓ Approve</button>
                      <button className="btn btn-reject" onClick={() => reject(u.id)}>✕ Reject</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}

        {!loading && tab === "users" && (
          allUsers.length === 0 ? <div className="empty">No users yet</div> : (
            <table className="data-table">
              <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Status</th><th>Registered</th></tr></thead>
              <tbody>
                {allUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="td-id">{u.id}</td>
                    <td className="td-name">{u.name}</td>
                    <td className="td-email">{u.email}</td>
                    <td><span className={`status-badge ${u.is_approved ? "approved" : "pending"}`}>{u.is_approved ? "✓ Active" : "⏳ Pending"}</span></td>
                    <td className="td-date">{fmtDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}

        {!loading && tab === "logs" && (
          studyLogs.length === 0 ? <div className="empty">No study sessions recorded yet</div> : (
            <table className="data-table">
              <thead><tr><th>#</th><th>User</th><th>Subject</th><th>Start</th><th>End</th><th>Duration</th></tr></thead>
              <tbody>
                {studyLogs.map((log, i) => (
                  <tr key={log.id} className={log.qualifies === false ? "row-noqualify" : ""}>
                    <td className="td-id">{i + 1}</td>
                    <td className="td-name">{log.user_name}</td>
                    <td>{log.subject_name}</td>
                    <td className="td-date">{fmtDate(log.start_time)}</td>
                    <td className="td-date">{log.end_time ? fmtDate(log.end_time) : <span className="live-tag">● Live</span>}</td>
                    <td>
                      <span className="time-val">{fmtTime(log.duration_minutes)}</span>
                      {log.qualifies === false && <span className="noqualify-tag">not counted</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </div>

      <style>{`
        .admin-hero { margin-bottom: 28px; }
        .admin-hero h1 { font-size: 28px; font-weight: 700; color: var(--text); }
        .hero-sub { color: var(--text2); font-size: 14px; margin-top: 6px; }

        .stat-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
        .stat-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 18px 22px; }
        .stat-card.orange { border-color: rgba(251,146,60,0.2); }
        .stat-card.blue { border-color: rgba(96,165,250,0.2); }
        .stat-card.purple { border-color: rgba(167,139,250,0.2); }
        .stat-card.green { border-color: rgba(52,211,153,0.2); }
        .stat-num { font-size: 28px; font-weight: 700; color: var(--text); }
        .stat-label { font-size: 12px; color: var(--text2); margin-top: 4px; }

        .action-toast { background: rgba(34,197,94,0.15); border: 1px solid rgba(34,197,94,0.3); color: #86efac; padding: 10px 16px; border-radius: 10px; margin-bottom: 16px; font-size: 14px; }

        .tabs { display: flex; gap: 4px; margin-bottom: 16px; background: var(--bg3); border-radius: 12px; padding: 4px; width: fit-content; }
        .tab { padding: 9px 20px; border: none; background: transparent; color: var(--text2); font-size: 14px; font-weight: 500; cursor: pointer; border-radius: 8px; }
        .tab.active { background: rgba(99,102,241,0.6); color: #fff; }

        .panel { background: var(--bg2); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
        .loading, .empty { padding: 48px; text-align: center; color: var(--text2); font-size: 15px; }

        .data-table { width: 100%; border-collapse: collapse; }
        .data-table th { padding: 12px 18px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.8px; text-transform: uppercase; color: var(--text2); border-bottom: 1px solid var(--border2); }
        .data-table td { padding: 13px 18px; border-bottom: 1px solid var(--border2); font-size: 14px; vertical-align: middle; }
        .data-table tr:last-child td { border-bottom: none; }
        .data-table tr:hover td { background: var(--row-hover); }
        .row-noqualify { opacity: 0.55; }

        .td-id { color: var(--text3); font-size: 12px; }
        .td-name { font-weight: 600; color: var(--text); }
        .td-email { color: var(--text2); font-size: 13px; }
        .td-date { color: var(--text2); font-size: 12px; }
        .td-actions { display: flex; gap: 8px; }

        .btn { padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; }
        .btn-approve { background: rgba(34,197,94,0.15); color: #86efac; border: 1px solid rgba(34,197,94,0.3); }
        .btn-reject { background: rgba(239,68,68,0.12); color: #fca5a5; border: 1px solid rgba(239,68,68,0.25); }

        .status-badge { padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .status-badge.approved { background: rgba(34,197,94,0.12); color: #86efac; border: 1px solid rgba(34,197,94,0.25); }
        .status-badge.pending { background: rgba(251,191,36,0.12); color: #fcd34d; border: 1px solid rgba(251,191,36,0.25); }

        .time-val { color: #a5b4fc; font-weight: 600; }
        .live-tag { color: #34d399; font-size: 12px; font-weight: 600; }
        .noqualify-tag { margin-left: 8px; background: var(--bg3); color: var(--text3); font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 10px; text-transform: uppercase; }

        @media (max-width: 768px) { .stat-row { grid-template-columns: 1fr 1fr; } }
      `}</style>
    </PageShell>
  );
}
