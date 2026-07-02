import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { subjectsApi } from "../api";
import PageShell from "../components/PageShell";
import AddItemModal from "../components/AddItemModal";
import PasswordModal from "../components/PasswordModal";
import MotivationPanel from "../components/MotivationPanel";
import TodoPanel from "../components/TodoPanel";

// ─── Helpers ────────────────────────────────────────────────────────────────
function fmtTime(mins) {
  if (!mins || mins <= 0) return "0m";
  const h = Math.floor(mins / 60), m = Math.round(mins % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
function fmtElapsed(s) {
  if (!s || s < 0) return "0s";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${h > 0 ? h + "h " : ""}${m > 0 || h > 0 ? m + "m " : ""}${sec}s`;
}

// Live elapsed timer hook
function useElapsed(isActive, startTime) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!isActive || !startTime) { setElapsed(0); return; }
    const startMs = new Date(startTime + "Z").getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - startMs) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isActive, startTime]);
  return elapsed;
}

// ─── Subject Row ─────────────────────────────────────────────────────────────
function SubjectRow({ subject, hours, anyActiveSession, isThisActive, activeStartTime, onRefresh, requestPassword }) {
  const [loading, setLoading] = useState(false);
  const elapsed = useElapsed(isThisActive, activeStartTime);
  const navigate = useNavigate();

  const handleStart = async () => {
    setLoading(true);
    try { await subjectsApi.startStudy(subject.id); await onRefresh(); }
    catch (e) { alert(e.message); }
    setLoading(false);
  };

  const handleEnd = async () => {
    setLoading(true);
    try { await subjectsApi.endStudy(subject.id); await onRefresh(); }
    catch (e) { alert(e.message); }
    setLoading(false);
  };

  // Point 7: complete / undo are password-gated categories
  const handleComplete = () => {
    const category = subject.is_completed ? "undo_complete" : "subject_complete";
    requestPassword(category, async (password) => {
      await subjectsApi.toggleComplete(subject.id, password);
      onRefresh();
    });
  };

  // point 5: lock Start if ANY other subject session is active
  const startLocked = !isThisActive && anyActiveSession;

  return (
    <tr className={`row${subject.is_completed ? " completed" : ""}${isThisActive ? " studying" : ""}`}>
      <td>
        <div className="td-name-inner">
          <span className={`dot${isThisActive ? " active" : ""}`} />
          <span className="subj-label">{subject.name}</span>
          {subject.is_completed && <span className="badge-done">✓ Done</span>}
        </div>
      </td>
      <td>
        <div className="td-time-inner">
          <span className="time-val">{fmtTime(hours?.total_minutes)}</span>
          {isThisActive && elapsed > 0 && <span className="live-badge">⏱ {fmtElapsed(elapsed)}</span>}
        </div>
      </td>
      <td>
        <button className="sessions-btn" onClick={() => navigate("/sessions")}>
          {hours?.sessions ?? 0} session{(hours?.sessions ?? 0) !== 1 ? "s" : ""}
        </button>
      </td>
      <td>
        <div className="td-actions-inner">
          {!subject.is_completed && (
            isThisActive
              ? <button className="btn btn-end" onClick={handleEnd} disabled={loading}>⏹ End</button>
              : (
                <button
                  className="btn btn-start"
                  onClick={handleStart}
                  disabled={loading || startLocked}
                  title={startLocked ? "End the current active session first" : ""}
                >▶ Start</button>
              )
          )}
          {/* <button className={`btn ${subject.is_completed ? "btn-undo" : "btn-done"}`} onClick={handleComplete}>
            {subject.is_completed ? "↩ Undo" : "✓ Done"}
          </button> */}
        </div>
      </td>
    </tr>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth();
  const { motivationHidden, todoHidden, hideMotivation, hideTodo, activeSession, refreshActiveSession } = useApp();
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [hoursMap, setHoursMap] = useState({}); // { subjectId: {total_minutes, is_active, sessions} }
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("active");
  const [dateFilter, setDateFilter] = useState("today"); // point 10: default today
  const [customDate, setCustomDate] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);

  // password gate state (point 7)
  const [pwPrompt, setPwPrompt] = useState(null); // { category, onConfirm }
  const [pwErr, setPwErr] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const requestPassword = (category, onConfirm) => {
    setPwErr("");
    setPwPrompt({ category, onConfirm });
  };

  const confirmPassword = async (password) => {
    setPwLoading(true); setPwErr("");
    try {
      await pwPrompt.onConfirm(password);
      setPwPrompt(null);
    } catch (e) {
      setPwErr(e.message);
    }
    setPwLoading(false);
  };

  const loadAll = useCallback(async () => {
    try {
      const subs = await subjectsApi.getAll();
      setSubjects(subs);
      const results = await Promise.all(
        subs.map((s) => subjectsApi.getHours(s.id, dateFilter, dateFilter === "custom" ? customDate : null).catch(() => ({ total_minutes: 0, is_active: false, sessions: 0 })))
      );
      const map = {};
      subs.forEach((s, i) => { map[s.id] = results[i]; });
      setHoursMap(map);
    } catch (e) {}
    setLoading(false);
    refreshActiveSession();
  }, [dateFilter, customDate, refreshActiveSession]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // refresh periodically so totals / active state stay current across tabs (point 11/14)
  useEffect(() => {
    const id = setInterval(loadAll, 20000);
    return () => clearInterval(id);
  }, [loadAll]);

  const completed = subjects.filter((s) => s.is_completed).length;
  const inProgress = subjects.length - completed;
  const pct = subjects.length > 0 ? Math.round((completed / subjects.length) * 100) : 0;

  const anyActiveSession = !!activeSession;
  const activeSubjectId = activeSession?.subject_id;

  const visible = subjects.filter((s) =>
    filter === "all" ? true : filter === "done" ? s.is_completed : !s.is_completed
  );

  // Point 10: footer totals computed ONLY from the currently filtered date range
  const totalMinutes = Object.values(hoursMap).reduce((a, h) => a + (h?.total_minutes || 0), 0);
  const totalSessions = Object.values(hoursMap).reduce((a, h) => a + (h?.sessions || 0), 0);

  const bothHidden = motivationHidden && todoHidden;
  const gridClass = bothHidden
    ? "dash-grid-none"
    : motivationHidden
      ? "dash-grid-no-left"
      : todoHidden
        ? "dash-grid-no-right"
        : "";

  return (
    <PageShell maxWidth={1500}>
      <div className={`dash-grid ${gridClass}`}>
        {/* LEFT: Motivation panel (point 1) — fully removed from layout when hidden */}
        {!motivationHidden && (
          <div className="side-col">
            <MotivationPanel onHide={hideMotivation} />
          </div>
        )}

        {/* CENTER: Subject table */}
        <div className="center-col">
          <div className="dash-hero">
            <div>
              <h1>Welcome back, <span className="name-accent">{user?.name?.split(" ")[0]}</span> 👋</h1>
              <p className="hero-sub">Track your learning progress across all subjects</p>
            </div>
            {subjects.length > 0 && (
              <div className="progress-ring-wrap">
                <svg width="74" height="74" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="var(--border)" strokeWidth="8" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#6366f1" strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 34}`}
                    strokeDashoffset={`${2 * Math.PI * 34 * (1 - pct / 100)}`}
                    strokeLinecap="round" transform="rotate(-90 40 40)"
                    style={{ transition: "stroke-dashoffset 0.8s ease" }} />
                  <text x="40" y="45" textAnchor="middle" fill="var(--text)" fontSize="16" fontWeight="700">{pct}%</text>
                </svg>
                <span className="ring-label">Complete</span>
              </div>
            )}
          </div>

          <div className="stat-row">
            <div className="stat-card"><div className="stat-num">{subjects.length}</div><div className="stat-label">Total Subjects</div></div>
            <div className="stat-card green"><div className="stat-num">{completed}</div><div className="stat-label">Completed</div></div>
            <div className="stat-card blue"><div className="stat-num">{inProgress}</div><div className="stat-label">In Progress</div></div>
          </div>

          <div className="section-card">
            <div className="section-header">
              <div className="sh-left">
                <h2>📚 My Subjects</h2>
                <div className="filter-tabs">
                  {[ ["active", "Active"],["all", "All"], ["done", "Done"]].map(([k, l]) => (
                    <button key={k} className={`ftab${filter === k ? " active" : ""}`} onClick={() => setFilter(k)}>{l}</button>
                  ))}
                </div>
              </div>
              <button className="add-btn" onClick={() => setShowAddModal(true)}>+ Add Subject</button>
            </div>

            {/* Point 10: date filter row — Today (default) / Yesterday / Custom / All */}
            <div className="date-filter-row">
              {[["today", "Today"], ["yesterday", "Yesterday"], ["custom", "Custom"], ["all", "Entire Period"]].map(([k, l]) => (
                <button key={k} className={`dfbtn${dateFilter === k ? " df-active" : ""}`} onClick={() => setDateFilter(k)}>{l}</button>
              ))}
              {dateFilter === "custom" && (
                <input type="date" className="date-pick" value={customDate} onChange={(e) => setCustomDate(e.target.value)} />
              )}
            </div>

            {loading ? (
              <div className="skeleton-wrap">{[1, 2, 3].map((i) => <div key={i} className="skeleton-row" />)}</div>
            ) : visible.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">{filter === "done" ? "🏆" : "📖"}</div>
                <p>{filter === "done" ? "No completed subjects yet." : filter === "active" ? "No active subjects." : "No subjects yet. Add your first one above!"}</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="subj-table">
                  <thead><tr><th>Subject</th><th>Study Time</th><th>Sessions</th><th>Actions</th></tr></thead>
                  <tbody>
                    {visible.map((s) => (
                      <SubjectRow
                        key={s.id}
                        subject={s}
                        hours={hoursMap[s.id]}
                        anyActiveSession={anyActiveSession}
                        isThisActive={anyActiveSession && activeSubjectId === s.id}
                        activeStartTime={anyActiveSession && activeSubjectId === s.id ? activeSession.start_time : null}
                        onRefresh={loadAll}
                        requestPassword={requestPassword}
                      />
                    ))}
                  </tbody>
                  {visible.length > 0 && (
                    <tfoot>
                      <tr className="tfoot-row">
                        <td><span className="tfoot-label">Totals ({visible.length} subject{visible.length !== 1 ? "s" : ""})</span></td>
                        <td><span className="tfoot-val">{fmtTime(totalMinutes)}</span></td>
                        <td><span className="tfoot-val">{totalSessions} session{totalSessions !== 1 ? "s" : ""}</span></td>
                        <td></td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Todo panel (point 1) — fully removed from layout when hidden */}
        {!todoHidden && (
          <div className="side-col">
            <TodoPanel onHide={hideTodo} />
          </div>
        )}
      </div>

      {/* Point 1: Add Subject via modal popup (not inline field) */}
      {showAddModal && (
        <AddItemModal
          title="Add a New Subject"
          placeholder="e.g. Organic Chemistry"
          confirmLabel="Continue"
          onSubmit={(name) => {
            setShowAddModal(false);
            requestPassword("add_subject", async (password) => {
              await subjectsApi.add(name, password);
              await loadAll();
            });
          }}
          onCancel={() => setShowAddModal(false)}
        />
      )}

      {/* Point 7: password prompt for gated actions */}
      {pwPrompt && (
        <PasswordModal
          title="Password Required"
          subtitle={`This action (${pwPrompt.category.replace(/_/g, " ")}) is password-protected.`}
          loading={pwLoading}
          error={pwErr}
          onConfirm={confirmPassword}
          onCancel={() => setPwPrompt(null)}
        />
      )}

      <style>{`
        .dash-grid { display: grid; grid-template-columns: 260px 1fr 260px; gap: 20px; align-items: start; }
        .dash-grid-no-left { grid-template-columns: 1fr 260px; }
        .dash-grid-no-right { grid-template-columns: 260px 1fr; }
        .dash-grid-none { grid-template-columns: 1fr; }
        .side-col { min-width: 0; }
        .center-col { min-width: 0; }

        .dash-hero { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
        .dash-hero h1 { font-size: 26px; font-weight: 700; color: var(--text); }
        .name-accent { color: #818cf8; }
        .hero-sub { color: var(--text2); font-size: 14px; margin-top: 6px; }
        .progress-ring-wrap { display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .ring-label { font-size: 10px; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; }

        .stat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 24px; }
        .stat-card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 18px 20px; }
        .stat-num { font-size: 28px; font-weight: 700; color: var(--text); }
        .stat-card.green .stat-num { color: #34d399; }
        .stat-card.blue .stat-num { color: #60a5fa; }
        .stat-label { font-size: 12px; color: var(--text2); margin-top: 4px; }

        .section-card { background: var(--bg2); border: 1px solid var(--border); border-radius: 18px; overflow: hidden; }
        .section-header { display: flex; align-items: flex-start; justify-content: space-between; padding: 18px 22px; border-bottom: 1px solid var(--border2); flex-wrap: wrap; gap: 12px; }
        .sh-left { display: flex; flex-direction: column; gap: 10px; }
        .section-header h2 { font-size: 17px; color: var(--text); }
        .filter-tabs { display: flex; gap: 4px; }
        .ftab { padding: 5px 14px; border: 1px solid var(--border); background: transparent; color: var(--text2); font-size: 12px; font-weight: 600; cursor: pointer; border-radius: 20px; }
        .ftab.active { background: rgba(99,102,241,0.2); border-color: rgba(99,102,241,0.5); color: #a5b4fc; }
        .add-btn { background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; border-radius: 10px; color: #fff; padding: 9px 18px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
        .add-btn:hover { opacity: 0.88; }

        .date-filter-row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; padding: 14px 22px; border-bottom: 1px solid var(--border2); }
        .dfbtn { padding: 5px 14px; border: 1px solid var(--border); background: transparent; color: var(--text2); font-size: 12px; font-weight: 600; cursor: pointer; border-radius: 20px; }
        .dfbtn.df-active { background: rgba(99,102,241,0.2); border-color: rgba(99,102,241,0.5); color: #a5b4fc; }
        .date-pick { background: var(--input-bg); border: 1px solid var(--input-border); border-radius: 8px; padding: 5px 10px; color: var(--text); font-size: 12px; outline: none; }

        .skeleton-wrap { padding: 16px 0; }
        .skeleton-row { height: 50px; margin: 4px 16px; border-radius: 8px; background: linear-gradient(90deg, var(--skeleton1) 25%, var(--skeleton2) 50%, var(--skeleton1) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

        .empty-state { padding: 48px; text-align: center; color: var(--text2); }
        .empty-icon { font-size: 36px; margin-bottom: 10px; }

        .table-wrap { overflow-x: auto; }
        .subj-table { width: 100%; border-collapse: collapse; }
        .subj-table th { padding: 11px 18px; text-align: left; font-size: 10px; font-weight: 600; letter-spacing: 0.8px; text-transform: uppercase; color: var(--text2); border-bottom: 1px solid var(--border2); }
        tr.row { transition: background 0.15s; }
        tr.row:hover { background: var(--row-hover); }
        tr.row.completed { opacity: 0.5; }
        tr.row.studying { background: rgba(99,102,241,0.05); }
        .subj-table td { padding: 12px 18px; border-bottom: 1px solid var(--border2); vertical-align: middle; }

        .tfoot-row td { padding: 11px 18px; border-top: 2px solid var(--border); border-bottom: none; background: var(--bg3); }
        .tfoot-label { font-size: 11px; font-weight: 700; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; }
        .tfoot-val { font-size: 13px; font-weight: 700; color: #a5b4fc; }

        .td-name-inner { display: flex; align-items: center; gap: 9px; }
        .dot { width: 7px; height: 7px; border-radius: 50%; background: rgba(128,128,128,0.35); flex-shrink: 0; }
        .dot.active { background: #34d399; box-shadow: 0 0 8px #34d399; animation: blink 1.5s infinite; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        .subj-label { font-size: 14px; color: var(--text); }
        .badge-done { background: rgba(34,197,94,0.12); color: #86efac; border: 1px solid rgba(34,197,94,0.25); padding: 2px 8px; border-radius: 20px; font-size: 10px; font-weight: 700; }

        .td-time-inner { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
        .time-val { color: #a5b4fc; font-weight: 700; font-size: 13px; }
        .live-badge { font-size: 11px; color: #34d399; background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.2); padding: 2px 8px; border-radius: 20px; }

        .sessions-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 4px 11px; border-radius: 20px; font-size: 11px; cursor: pointer; }
        .sessions-btn:hover { background: rgba(99,102,241,0.15); border-color: rgba(99,102,241,0.4); color: #a5b4fc; }

        .td-actions-inner { display: flex; gap: 6px; flex-wrap: wrap; }
        .btn { padding: 6px 12px; border-radius: 8px; font-size: 11px; font-weight: 600; cursor: pointer; border: none; }
        .btn:disabled { opacity: 0.35; cursor: not-allowed; }
        .btn-start { background: rgba(99,102,241,0.18); color: #a5b4fc; border: 1px solid rgba(99,102,241,0.35); }
        .btn-start:hover:not(:disabled) { background: rgba(99,102,241,0.35); }
        .btn-end { background: rgba(239,68,68,0.15); color: #fca5a5; border: 1px solid rgba(239,68,68,0.3); }
        .btn-end:hover:not(:disabled) { background: rgba(239,68,68,0.3); }
        .btn-done { background: rgba(34,197,94,0.15); color: #86efac; border: 1px solid rgba(34,197,94,0.3); }
        .btn-done:hover { background: rgba(34,197,94,0.28); }
        .btn-undo { background: rgba(251,191,36,0.12); color: #fcd34d; border: 1px solid rgba(251,191,36,0.3); }
        .btn-undo:hover { background: rgba(251,191,36,0.25); }

        @media (max-width: 980px) {
          .dash-grid { grid-template-columns: 1fr; }
          .side-col { order: 3; }
        }
        @media (max-width: 640px) {
          .stat-row { grid-template-columns: 1fr 1fr; }
          .section-header { flex-direction: column; }
          .progress-ring-wrap { display: none; }
        }
      `}</style>
    </PageShell>
  );
}
