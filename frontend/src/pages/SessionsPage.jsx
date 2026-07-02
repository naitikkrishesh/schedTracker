import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { sessionsApi } from "../api";
import PageShell from "../components/PageShell";
import PasswordModal from "../components/PasswordModal";

const MIN_QUALIFYING_MINUTES = 5;

function fmtTime(mins) {
  if (!mins || mins <= 0) return "0m";
  const h = Math.floor(mins / 60), m = Math.round(mins % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
function fmtDateTime(dt) {
  if (!dt) return "—";
  return new Date(dt + "Z").toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
}

export default function SessionsPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [pwErr, setPwErr] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const load = useCallback(async () => {
    try { setSessions(await sessionsApi.list()); } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const confirmDelete = async (password) => {
    setPwLoading(true); setPwErr("");
    try {
      await sessionsApi.remove(deleteTarget.id, password);
      setDeleteTarget(null);
      await load();
    } catch (e) {
      setPwErr(e.message);
    }
    setPwLoading(false);
  };

  // point 6: visually flag sub-5-min sessions as non-qualifying (not counted)
  const qualifies = (s) => s.end_time && s.duration_minutes != null && s.duration_minutes >= MIN_QUALIFYING_MINUTES;

  return (
    <PageShell maxWidth={1500}>
     
      <div className="ses-page-header">
        <h1>⏱ All Sessions</h1>
        <p className="ses-sub">Every study session across all subjects. Sessions under {MIN_QUALIFYING_MINUTES} minutes don't count toward your totals.</p>
      </div>

      {loading ? (
        <div className="ses-loading">Loading…</div>
      ) : sessions.length === 0 ? (
        <div className="ses-empty">No sessions recorded yet.</div>
      ) : (
        <div className="ses-list-card">
          <div className="ses-table-head">
            <span>Subject</span><span>Start</span><span>End</span><span>Duration</span><span></span>
          </div>
          {sessions.map((s) => (
            <div key={s.id} className={`ses-row${s.is_active ? " ses-active" : ""}${!qualifies(s) && !s.is_active ? " ses-noqualify" : ""}`}>
              <span className="ses-subject">{s.subject_name}</span>
              <span className="ses-time">{fmtDateTime(s.start_time)}</span>
              <span className="ses-time">{s.is_active ? <span className="ses-live">● Live now</span> : fmtDateTime(s.end_time)}</span>
              <span className="ses-dur">
                {s.is_active ? "ongoing" : fmtTime(s.duration_minutes)}
                {!s.is_active && !qualifies(s) && <span className="ses-tag">not counted</span>}
              </span>
              <span className="ses-actions">
                {!s.is_active && (
                  <button className="ses-del-btn" onClick={() => { setPwErr(""); setDeleteTarget(s); }}>🗑</button>
                )}
              </span>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <PasswordModal
          title="Confirm Delete Session"
          subtitle={`Remove the session for "${deleteTarget.subject_name}" on ${fmtDateTime(deleteTarget.start_time)}?`}
          loading={pwLoading}
          error={pwErr}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <style>{`
        .back-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 7px 14px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
        .back-btn:hover { color: var(--text); border-color: #6366f1; }

        .ses-page-header { margin-bottom: 24px; }
        .ses-page-header h1 { font-size: 24px; font-weight: 700; color: var(--text); }
        .ses-sub { font-size: 13px; color: var(--text2); margin-top: 6px; }

        .ses-loading, .ses-empty { padding: 48px; text-align: center; color: var(--text2); background: var(--card); border: 1px solid var(--border); border-radius: 16px; }

        .ses-list-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
        .ses-table-head, .ses-row {
          display: grid; grid-template-columns: 1.2fr 1.4fr 1.4fr 1fr 0.4fr;
          gap: 10px; align-items: center; padding: 13px 20px;
        }
        .ses-table-head { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: var(--text2); border-bottom: 1px solid var(--border2); }
        .ses-row { border-bottom: 1px solid var(--border2); font-size: 13px; }
        .ses-row:last-child { border-bottom: none; }
        .ses-row:hover { background: var(--row-hover); }
        .ses-active { background: rgba(52,211,153,0.05); }
        .ses-noqualify { opacity: 0.55; }

        .ses-subject { font-weight: 600; color: var(--text); }
        .ses-time { color: var(--text2); font-size: 12px; }
        .ses-live { color: #34d399; font-weight: 700; font-size: 12px; }
        .ses-dur { color: #a5b4fc; font-weight: 700; display: flex; flex-direction: column; gap: 2px; }
        .ses-tag { background: var(--bg3); color: var(--text3); font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 10px; width: fit-content; text-transform: uppercase; }

        .ses-actions { text-align: right; }
        .ses-del-btn { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); color: #fca5a5; width: 28px; height: 28px; border-radius: 8px; cursor: pointer; font-size: 12px; }
        .ses-del-btn:hover { background: rgba(239,68,68,0.25); }

        @media (max-width: 700px) {
          .ses-table-head { display: none; }
          .ses-row { grid-template-columns: 1fr; gap: 4px; padding: 14px 16px; }
          .ses-actions { text-align: left; margin-top: 6px; }
        }
      `}</style>
    </PageShell>
  );
}
