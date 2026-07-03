// import { useState, useEffect, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import { sessionsApi } from "../api";
// import PageShell from "../components/PageShell";
// import PasswordModal from "../components/PasswordModal";

// const MIN_QUALIFYING_MINUTES = 5;

// function fmtTime(mins) {
//   if (!mins || mins <= 0) return "0m";
//   const h = Math.floor(mins / 60), m = Math.round(mins % 60);
//   return h > 0 ? `${h}h ${m}m` : `${m}m`;
// }
// function fmtDateTime(dt) {
//   if (!dt) return "—";
//   return new Date(dt + "Z").toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
// }

// export default function SessionsPage() {
//   const navigate = useNavigate();
//   const [sessions, setSessions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [pwErr, setPwErr] = useState("");
//   const [pwLoading, setPwLoading] = useState(false);

//   const load = useCallback(async () => {
//     try { setSessions(await sessionsApi.list()); } catch (e) {}
//     setLoading(false);
//   }, []);

//   useEffect(() => { load(); }, [load]);

//   const confirmDelete = async (password) => {
//     setPwLoading(true); setPwErr("");
//     try {
//       await sessionsApi.remove(deleteTarget.id, password);
//       setDeleteTarget(null);
//       await load();
//     } catch (e) {
//       setPwErr(e.message);
//     }
//     setPwLoading(false);
//   };

//   // point 6: visually flag sub-5-min sessions as non-qualifying (not counted)
//   const qualifies = (s) => s.end_time && s.duration_minutes != null && s.duration_minutes >= MIN_QUALIFYING_MINUTES;

//   return (
//     <PageShell maxWidth={1500}>
     
//       <div className="ses-page-header">
//         <h1>⏱ All Sessions</h1>
//         <p className="ses-sub">Every study session across all subjects. Sessions under {MIN_QUALIFYING_MINUTES} minutes don't count toward your totals.</p>
//       </div>

//       {loading ? (
//         <div className="ses-loading">Loading…</div>
//       ) : sessions.length === 0 ? (
//         <div className="ses-empty">No sessions recorded yet.</div>
//       ) : (
//         <div className="ses-list-card">
//           <div className="ses-table-head">
//             <span>Subject</span><span>Start</span><span>End</span><span>Duration</span><span></span>
//           </div>
//           {sessions.map((s) => (
//             <div key={s.id} className={`ses-row${s.is_active ? " ses-active" : ""}${!qualifies(s) && !s.is_active ? " ses-noqualify" : ""}`}>
//               <span className="ses-subject">{s.subject_name}</span>
//               <span className="ses-time">{fmtDateTime(s.start_time)}</span>
//               <span className="ses-time">{s.is_active ? <span className="ses-live">● Live now</span> : fmtDateTime(s.end_time)}</span>
//               <span className="ses-dur">
//                 {s.is_active ? "ongoing" : fmtTime(s.duration_minutes)}
//                 {!s.is_active && !qualifies(s) && <span className="ses-tag">not counted</span>}
//               </span>
//               <span className="ses-actions">
//                 {!s.is_active && (
//                   <button className="ses-del-btn" onClick={() => { setPwErr(""); setDeleteTarget(s); }}>🗑</button>
//                 )}
//               </span>
//             </div>
//           ))}
//         </div>
//       )}

//       {deleteTarget && (
//         <PasswordModal
//           title="Confirm Delete Session"
//           subtitle={`Remove the session for "${deleteTarget.subject_name}" on ${fmtDateTime(deleteTarget.start_time)}?`}
//           loading={pwLoading}
//           error={pwErr}
//           onConfirm={confirmDelete}
//           onCancel={() => setDeleteTarget(null)}
//         />
//       )}

//       <style>{`
//         .back-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 7px 14px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
//         .back-btn:hover { color: var(--text); border-color: #6366f1; }

//         .ses-page-header { margin-bottom: 24px; }
//         .ses-page-header h1 { font-size: 24px; font-weight: 700; color: var(--text); }
//         .ses-sub { font-size: 13px; color: var(--text2); margin-top: 6px; }

//         .ses-loading, .ses-empty { padding: 48px; text-align: center; color: var(--text2); background: var(--card); border: 1px solid var(--border); border-radius: 16px; }

//         .ses-list-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
//         .ses-table-head, .ses-row {
//           display: grid; grid-template-columns: 1.2fr 1.4fr 1.4fr 1fr 0.4fr;
//           gap: 10px; align-items: center; padding: 13px 20px;
//         }
//         .ses-table-head { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: var(--text2); border-bottom: 1px solid var(--border2); }
//         .ses-row { border-bottom: 1px solid var(--border2); font-size: 13px; }
//         .ses-row:last-child { border-bottom: none; }
//         .ses-row:hover { background: var(--row-hover); }
//         .ses-active { background: rgba(52,211,153,0.05); }
//         .ses-noqualify { opacity: 0.55; }

//         .ses-subject { font-weight: 600; color: var(--text); }
//         .ses-time { color: var(--text2); font-size: 12px; }
//         .ses-live { color: #34d399; font-weight: 700; font-size: 12px; }
//         .ses-dur { color: #a5b4fc; font-weight: 700; display: flex; flex-direction: column; gap: 2px; }
//         .ses-tag { background: var(--bg3); color: var(--text3); font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 10px; width: fit-content; text-transform: uppercase; }

//         .ses-actions { text-align: right; }
//         .ses-del-btn { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); color: #fca5a5; width: 28px; height: 28px; border-radius: 8px; cursor: pointer; font-size: 12px; }
//         .ses-del-btn:hover { background: rgba(239,68,68,0.25); }

//         @media (max-width: 700px) {
//           .ses-table-head { display: none; }
//           .ses-row { grid-template-columns: 1fr; gap: 4px; padding: 14px 16px; }
//           .ses-actions { text-align: left; margin-top: 6px; }
//         }
//       `}</style>
//     </PageShell>
//   );
// }




import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { sessionsApi } from "../api";
import PageShell from "../components/PageShell";
import { usePasswordGate } from "../components/usePasswordGate";

const MIN_QUALIFYING_MINUTES = 5;
const PAGE_SIZE = 15;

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
  const { gate, PasswordGateModal } = usePasswordGate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("all"); // "all" | "qualifying" | "active"

  const load = useCallback(async () => {
    try { setSessions(await sessionsApi.list()); } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const qualifies = (s) =>
    s.end_time && s.duration_minutes != null && s.duration_minutes >= MIN_QUALIFYING_MINUTES;

  const handleDelete = (s) => {
    gate("delete_session", async (password) => {
      await sessionsApi.remove(s.id, password);
      await load();
    });
  };

  // ── Filter + search ───────────────────────────────────────────────────────
  const filtered = sessions.filter((s) => {
    const matchSearch = s.subject_name.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filterMode === "qualifying") return qualifies(s);
    if (filterMode === "active") return s.is_active;
    return true;
  });

  // ── Pagination ────────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ── Footer totals — ALWAYS across ALL sessions (not just filtered/page) ──
  // Point 6: <5 min not included in totals
  const qualifyingSessions = sessions.filter(qualifies);
  const footerTotalSessions = qualifyingSessions.length;
  const footerTotalMinutes = qualifyingSessions.reduce((a, s) => a + (s.duration_minutes || 0), 0);

  return (
    <PageShell maxWidth={1500}>
      {/* <button className="back-btn" onClick={() => navigate(-1)}>← Back</button> */}

      <div className="ses-page-header">
        <div>
          <h1>⏱ All Sessions</h1>
          <p className="ses-sub">
            Every study session across all subjects. Sessions under {MIN_QUALIFYING_MINUTES} min
            don't count toward totals.
          </p>
        </div>
        <input
          className="ses-search"
          placeholder="Search by subject…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {/* Filter tabs */}
      <div className="ses-filter-row">
        {[["all","All"],["qualifying","Qualifying (≥5m)"],["active","Live"]].map(([k,l]) => (
          <button
            key={k}
            className={`ses-ftab${filterMode === k ? " active" : ""}`}
            onClick={() => { setFilterMode(k); setPage(1); }}
          >{l}</button>
        ))}
        <span className="ses-count">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {loading ? (
        <div className="ses-loading">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="ses-empty">No sessions found.</div>
      ) : (
        <>
          <div className="ses-list-card">
            {/* Table header */}
            <div className="ses-thead">
              <span>Subject</span>
              <span>Start (IST)</span>
              <span>End (IST)</span>
              <span>Duration</span>
              <span style={{textAlign:"right"}}>Delete</span>
            </div>

            {pageData.map((s) => (
              <div
                key={s.id}
                className={`ses-row${s.is_active ? " ses-active" : ""}${!qualifies(s) && !s.is_active ? " ses-noqualify" : ""}`}
              >
                <span className="ses-subject">{s.subject_name}</span>
                <span className="ses-time">{fmtDateTime(s.start_time)}</span>
                <span className="ses-time">
                  {s.is_active ? <span className="ses-live">● Live</span> : fmtDateTime(s.end_time)}
                </span>
                <span className="ses-dur">
                  {s.is_active ? "ongoing" : fmtTime(s.duration_minutes)}
                  {!s.is_active && !qualifies(s) && (
                    <span className="ses-tag">not counted</span>
                  )}
                </span>
                {/* Point 3: delete only on /sessions page */}
                <span className="ses-actions">
                  {!s.is_active && (
                    <button className="ses-del-btn" onClick={() => handleDelete(s)} title="Delete session">🗑</button>
                  )}
                </span>
              </div>
            ))}

            {/* Footer totals — all qualifying sessions across all pages */}
            <div className="ses-tfoot">
              <span>All subjects</span>
              <span></span>
              <span></span>
              <span className="ses-tfoot-val">
                {fmtTime(footerTotalMinutes)}
                <span className="ses-tfoot-label">total (qualifying)</span>
              </span>
              <span className="ses-tfoot-val" style={{textAlign:"right"}}>
                {footerTotalSessions} session{footerTotalSessions !== 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="ses-pagination">
              <button className="ses-pg-btn" disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
              <span className="ses-pg-info">
                Page {page} of {totalPages} · showing {(page-1)*PAGE_SIZE + 1}–{Math.min(page*PAGE_SIZE, filtered.length)} of {filtered.length}
              </span>
              <button className="ses-pg-btn" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next →</button>
            </div>
          )}
        </>
      )}

      {PasswordGateModal}

      <style>{`
        .back-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 7px 14px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
        .back-btn:hover { color: var(--text); border-color: #6366f1; }

        .ses-page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; gap: 16px; flex-wrap: wrap; }
        .ses-page-header h1 { font-size: 24px; font-weight: 700; color: var(--text); }
        .ses-sub { font-size: 13px; color: var(--text2); margin-top: 6px; }
        .ses-search { background: var(--input-bg); border: 1px solid var(--input-border); border-radius: 10px; padding: 9px 14px; color: var(--text); font-size: 13px; outline: none; min-width: 200px; }
        .ses-search:focus { border-color: #6366f1; }
        .ses-search::placeholder { color: var(--text3); }

        .ses-filter-row { display: flex; align-items: center; gap: 6px; margin-bottom: 16px; flex-wrap: wrap; }
        .ses-ftab { padding: 6px 14px; border: 1px solid var(--border); background: transparent; color: var(--text2); font-size: 12px; font-weight: 600; cursor: pointer; border-radius: 20px; }
        .ses-ftab.active { background: rgba(99,102,241,0.18); border-color: rgba(99,102,241,0.4); color: #a5b4fc; }
        .ses-count { margin-left: auto; font-size: 12px; color: var(--text2); }

        .ses-loading, .ses-empty { padding: 48px; text-align: center; color: var(--text2); background: var(--card); border: 1px solid var(--border); border-radius: 16px; }

        .ses-list-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
        .ses-thead, .ses-row, .ses-tfoot {
          display: grid; grid-template-columns: 1.3fr 1.5fr 1.5fr 1fr 60px;
          gap: 10px; align-items: center; padding: 12px 20px;
        }
        .ses-thead { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: var(--text2); border-bottom: 1px solid var(--border2); }
        .ses-tfoot { border-top: 2px solid var(--border); background: var(--bg3); }
        .ses-tfoot-val { font-size: 13px; font-weight: 700; color: #a5b4fc; display: flex; flex-direction: column; gap: 1px; }
        .ses-tfoot-label { font-size: 10px; font-weight: 600; color: var(--text3); text-transform: uppercase; }

        .ses-row { border-bottom: 1px solid var(--border2); font-size: 13px; }
        .ses-row:last-of-type { border-bottom: none; }
        .ses-row:hover { background: var(--row-hover); }
        .ses-active { background: rgba(52,211,153,0.05) !important; }
        .ses-noqualify { opacity: 0.55; }

        .ses-subject { font-weight: 600; color: var(--text); }
        .ses-time { color: var(--text2); font-size: 12px; }
        .ses-live { color: #34d399; font-weight: 700; }
        .ses-dur { color: #a5b4fc; font-weight: 700; display: flex; flex-direction: column; gap: 2px; }
        .ses-tag { background: var(--bg3); color: var(--text3); font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 10px; width: fit-content; text-transform: uppercase; }

        .ses-actions { display: flex; justify-content: flex-end; }
        .ses-del-btn { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); color: #fca5a5; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; font-size: 13px; display: flex; align-items: center; justify-content: center; }
        .ses-del-btn:hover { background: rgba(239,68,68,0.25); }

        .ses-pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 16px; flex-wrap: wrap; }
        .ses-pg-btn { background: var(--card); border: 1px solid var(--border); color: var(--text2); padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; }
        .ses-pg-btn:disabled { opacity: 0.35; cursor: not-allowed; }
        .ses-pg-btn:not(:disabled):hover { border-color: #6366f1; color: #a5b4fc; }
        .ses-pg-info { font-size: 13px; color: var(--text2); }

        @media (max-width: 700px) {
          .ses-thead { display: none; }
          .ses-row, .ses-tfoot { grid-template-columns: 1fr 1fr; gap: 6px; padding: 12px 16px; }
          .ses-actions { justify-content: flex-start; }
        }
      `}</style>
    </PageShell>
  );
}
