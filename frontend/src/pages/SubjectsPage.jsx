// import { useState, useEffect, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import { subjectsApi } from "../api";
// import PageShell from "../components/PageShell";
// import AddItemModal from "../components/AddItemModal";
// import PasswordModal from "../components/PasswordModal";


// function fmtDateTime(dt) {
//   if (!dt) return "—";
//   return new Date(dt + "Z").toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
// }
// export default function SubjectsPage() {
//   const navigate = useNavigate();
//   const [subjects, setSubjects] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const [editTarget, setEditTarget] = useState(null); // subject being edited
//   const [pwPrompt, setPwPrompt] = useState(null); // { mode: "edit"|"delete", subject, newName? }
//   const [pwErr, setPwErr] = useState("");
//   const [pwLoading, setPwLoading] = useState(false);

//   const load = useCallback(async () => {
//     try { setSubjects(await subjectsApi.getAll()); } catch (e) {}
//     setLoading(false);
//   }, []);
 
//   useEffect(() => { load(); }, [load]);

//   const startEdit = (subject) => setEditTarget(subject);

//   const handleEditNameSubmit = (newName) => {
//     setEditTarget(null);
//     setPwErr("");
//     setPwPrompt({ mode: "edit", subject: editTarget, newName });
//   };

//   const startDelete = (subject) => {
//     setPwErr("");
//     setPwPrompt({ mode: "delete", subject });
//   };

//   const confirmPassword = async (password) => {
//     setPwLoading(true); setPwErr("");
//     try {
//       if (pwPrompt.mode === "edit") {
//         await subjectsApi.edit(pwPrompt.subject.id, pwPrompt.newName, password);
//       } else {
//         await subjectsApi.remove(pwPrompt.subject.id, password);
//       }
//       setPwPrompt(null);
//       await load();
//     } catch (e) {
//       setPwErr(e.message);
//     }
//     setPwLoading(false);
//   };



  
//   const requestPassword = (category, onConfirm) => {
//     setPwErr("");
//     setPwPrompt({ category, onConfirm });
//   };

//   const handleComplete = () => {
//     const category = subject.is_completed ? "undo_complete" : "subject_complete";
//     requestPassword(category, async (password) => {
//       await subjectsApi.toggleComplete(subject.id, password);
//       onRefresh();
//     });
//   };

//   return (
//     <PageShell maxWidth={1500}>
//       <div className="sp-page-header">
//         <h1>📚 All Subjects</h1>
//         <p className="sp-sub">Edit or remove your subjects. Both actions require password verification if set.</p>
//       </div>

//       {loading ? (
//         <div className="sp-loading">Loading…</div>
//       ) : subjects.length === 0 ? (
//         <div className="sp-empty">No subjects yet.</div>
//       ) : (
//         <div className="ses-list-card">
//           <div className="ses-table-head">
//             <span>Subject</span><span>Added</span><span>Completed</span><span>Actions</span>
//           </div>
//           {subjects.map((s) => (
//             <div key={s.id} className={`ses-row${s.is_completed ? " ses-active" : ""}`}>
//               <span className="ses-subject">
//                 <div className="sp-row-left">
//                 <span className={`sp-dot${s.is_completed ? " done" : ""}`} />
//                 <span className="sp-name">{s.name}</span>
//                 {s.is_completed && <span className="sp-badge">Completed</span>}
//               </div>
//               </span>
//               <span className="ses-time">{fmtDateTime(s.created_at)}</span>
//               <span className="ses-time">{fmtDateTime(s.completed_at)}</span>
             
              
//               <span className="sp-row-actions">
//                 <button className="sp-btn sp-btn-edit" onClick={() => startEdit(s)}>✎ Edit</button>
//                 <button className="sp-btn sp-btn-del" onClick={() => startDelete(s)}>🗑 Delete</button>
//                 <button className={`sp-btn ${s.is_completed ? "btn-undo" : "btn-done"}`} onClick={handleComplete}>
//             { s.is_completed ? "↩ Undo" : "✓ Done"}{" Not working"}
//           </button>
//               </span>
//             </div>
//           ))}
//         </div>
//       )}








//         {/* <div className="sp-list-card">
//           {subjects.map((s) => (
//             <div key={s.id} className={`sp-row${s.is_completed ? " sp-row-done" : ""}`}>
//               <div className="sp-row-left">
//                 <span className={`sp-dot${s.is_completed ? " done" : ""}`} />
//                 <span className="sp-name">{s.name}</span>
//                 {s.is_completed && <span className="sp-badge">Completed</span>}
//               </div>
              
//               <div className="sp">{fmtDateTime(s.created_at)}{console.log(subjects)}</div>  
//               <div className="sp-row-actions">
//                 <button className="sp-btn sp-btn-edit" onClick={() => startEdit(s)}>✎ Edit</button>
//                 <button className="sp-btn sp-btn-del" onClick={() => startDelete(s)}>🗑 Delete</button>
//               </div>
//             </div>
//           ))}
//         </div> */}




//       {editTarget && (
//         <AddItemModal
//           title={`Rename "${editTarget.name}"`}
//           placeholder="New subject name"
//           confirmLabel="Continue"
//           onSubmit={handleEditNameSubmit}
//           onCancel={() => setEditTarget(null)}
//         />
//       )}

//       {pwPrompt && (
//         <PasswordModal
//           title={pwPrompt.mode === "edit" ? "Confirm Edit" : "Confirm Delete"}
//           subtitle={
//             pwPrompt.mode === "edit"
//               ? `Rename "${pwPrompt.subject.name}" to "${pwPrompt.newName}"`
//               : `This will remove "${pwPrompt.subject.name}" from your subject list.`
//           }
//           loading={pwLoading}
//           error={pwErr}
//           onConfirm={confirmPassword}
//           onCancel={() => setPwPrompt(null)}
//         />
//       )}

//       <style>{`
//         .back-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 7px 14px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
//         .back-btn:hover { color: var(--text); border-color: #6366f1; }

//         .sp-page-header { margin-bottom: 24px; }
//         .sp-page-header h1 { font-size: 24px; font-weight: 700; color: var(--text); }
//         .sp-sub { font-size: 13px; color: var(--text2); margin-top: 6px; }

//         .sp-loading, .sp-empty { padding: 48px; text-align: center; color: var(--text2); background: var(--card); border: 1px solid var(--border); border-radius: 16px; }

//         .sp-list-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
//         .sp-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 22px; border-bottom: 1px solid var(--border2); gap: 14px; flex-wrap: wrap; }
//         .sp-row:last-child { border-bottom: none; }
//         .sp-row-done { opacity: 0.55; }
//         .sp-row-left { display: flex; align-items: center; gap: 10px; }
//         .sp-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(96,165,250,0.6); }
//         .sp-dot.done { background: #34d399; }
//         .sp-name { font-size: 15px; color: var(--text); font-weight: 600; }
//         .sp-badge { background: rgba(34,197,94,0.12); color: #86efac; border: 1px solid rgba(34,197,94,0.25); padding: 2px 9px; border-radius: 20px; font-size: 11px; font-weight: 700; }

//         .sp-row-actions { display: flex; gap: 8px; }
//         .sp-btn { padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; }
//         .sp-btn-edit { background: rgba(99,102,241,0.15); color: #a5b4fc; border: 1px solid rgba(99,102,241,0.3); }
//         .sp-btn-edit:hover { background: rgba(99,102,241,0.28); }
//         .sp-btn-del { background: rgba(239,68,68,0.12); color: #fca5a5; border: 1px solid rgba(239,68,68,0.28); }
//         .sp-btn-del:hover { background: rgba(239,68,68,0.25); }

//         .ses-list-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
//         .ses-table-head, .ses-row {
//           display: grid; grid-template-columns: 2fr 1.4fr 1.4fr 1.4fr;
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

//         .ses-actions { text-align: center; }
//         .ses-del-btn { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); color: #fca5a5; width: 28px; height: 28px; border-radius: 8px; cursor: pointer; font-size: 12px; }
//         .ses-del-btn:hover { background: rgba(239,68,68,0.25); }

//         .btn-done { background: rgba(34,197,94,0.15); color: #86efac; border: 1px solid rgba(34,197,94,0.3); }
//         .btn-done:hover { background: rgba(34,197,94,0.28); }
//         .btn-undo { background: rgba(251,191,36,0.12); color: #fcd34d; border: 1px solid rgba(251,191,36,0.3); }
//         .btn-undo:hover { background: rgba(251,191,36,0.25); }


//       `}</style>
//     </PageShell>
//   );
// }




import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { subjectsApi } from "../api";
import PageShell from "../components/PageShell";
import AddItemModal from "../components/AddItemModal";
import { usePasswordGate } from "../components/usePasswordGate";

const PAGE_SIZE = 10;

function fmtDateTime(dt) {
  if (!dt) return "—";
  return new Date(dt + "Z").toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
}
export default function SubjectsPage() {
  const navigate = useNavigate();
  const { gate, PasswordGateModal } = usePasswordGate();

  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [editTarget, setEditTarget] = useState(null);

  const load = useCallback(async () => {
    try { setSubjects(await subjectsApi.getAll()); } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleComplete = (subject) => {
    const category = subject.is_completed ? "undo_complete" : "subject_complete";
    gate(category, async (password) => {
      await subjectsApi.toggleComplete(subject.id, password);
      await load();
    });
  };

  const handleEditNameSubmit = (newName) => {
    const target = editTarget;
    setEditTarget(null);
    gate("edit_subject", async (password) => {
      await subjectsApi.edit(target.id, newName, password);
      await load();
    });
  };

  const handleDelete = (subject) => {
    gate("delete_subject", async (password) => {
      await subjectsApi.remove(subject.id, password);
      await load();
    });
  };

  // ── server-side style filtering + pagination ──────────────────────────────
  const filtered = subjects.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // totals across ALL (not just page) — qualifying sessions not available here
  // so we show counts only
  const totalSubjects = subjects.length;
  const completedCount = subjects.filter((s) => s.is_completed).length;

  return (
    <PageShell maxWidth={1500}>
      {/* <button className="back-btn" onClick={() => navigate(-1)}>← Back</button> */}

      <div className="sp-page-header">
        <div>
          <h1>📚 All Subjects</h1>
          <p className="sp-sub">Edit or remove your subjects. Both actions require password verification if set.</p>
        </div>
        <input
          className="sp-search"
          placeholder="Search subjects…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {loading ? (
        <div className="sp-loading">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="sp-empty">{search ? "No subjects match your search." : "No subjects yet."}</div>
      ) : (
        <>
          <div className="sp-list-card">
            {/* Table header */}
            <div className="sp-thead">
              <span>Subject</span>
              <span>Status</span>
              <span>Created </span>
              <span>Completed</span>
              <span style={{textAlign:"right"}}>Actions</span>
            </div>

            {pageData.map((s) => (
              <div key={s.id} className={`sp-row${s.is_completed ? " sp-row-done" : ""}`}>
                <div className="sp-row-left">
                  <span className={`sp-dot${s.is_completed ? " done" : ""}`} />
                  <span className="sp-name">{s.name}</span>
                  
                </div>
                
             
                <span>
                  {s.is_completed
                    ? <span className="sp-badge sp-badge-done">✓ Completed</span>
                    : <span className="sp-badge sp-badge-active">In Progress</span>
                  }
                </span>

                {/* <div className="sp-row-center"> */}
                  <span className="sp-name">{fmtDateTime(s.created_at)}</span>
                  <span className="se-name">{fmtDateTime(s.completed_at)}</span>
                  
                {/* </div> */}
                
                <div className="sp-row-actions">
                  <button
                    className={`sp-btn ${s.is_completed ? "sp-btn-undo" : "sp-btn-complete"}`}
                    onClick={() => handleComplete(s)}
                  >
                    {s.is_completed ? "↩ Undo" : "✓ Done"}
                  </button>
                  <button className="sp-btn sp-btn-edit" onClick={() => setEditTarget(s)}>✎ Edit</button>
                  <button className="sp-btn sp-btn-del" onClick={() => handleDelete(s)}>🗑</button>
                </div>
              </div>
            ))}

            {/* Footer totals */}
            <div className="sp-tfoot">
              <span>Total: {totalSubjects} subject{totalSubjects !== 1 ? "s" : ""}</span>
              <span>{completedCount} completed · {totalSubjects - completedCount} in progress</span>
              <span></span>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="sp-pagination">
              <button className="sp-pg-btn" disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
              <span className="sp-pg-info">Page {page} of {totalPages} · {filtered.length} results</span>
              <button className="sp-pg-btn" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next →</button>
            </div>
          )}
        </>
      )}

      {editTarget && (
        <AddItemModal
          title={`Rename "${editTarget.name}"`}
          placeholder="New subject name"
          confirmLabel="Continue"
          onSubmit={handleEditNameSubmit}
          onCancel={() => setEditTarget(null)}
        />
      )}

      {PasswordGateModal}

      <style>{`
        .back-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 7px 14px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
        .back-btn:hover { color: var(--text); border-color: #6366f1; }

        .sp-page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; gap: 16px; flex-wrap: wrap; }
        .sp-page-header h1 { font-size: 24px; font-weight: 700; color: var(--text); }
        .sp-sub { font-size: 13px; color: var(--text2); margin-top: 6px; }
        .sp-search { background: var(--input-bg); border: 1px solid var(--input-border); border-radius: 10px; padding: 9px 14px; color: var(--text); font-size: 13px; outline: none; min-width: 200px; }
        .sp-search:focus { border-color: #6366f1; }
        .sp-search::placeholder { color: var(--text3); }

        .sp-loading, .sp-empty { padding: 48px; text-align: center; color: var(--text2); background: var(--card); border: 1px solid var(--border); border-radius: 16px; }

        .sp-list-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
        .sp-thead, .sp-tfoot {
          display: grid; grid-template-columns: 250px 250px 250px 250px 250px;
          gap: 10px; align-items: center; padding: 11px 22px;
        }
        .sp-thead { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: var(--text2); border-bottom: 1px solid var(--border2); }
        .sp-tfoot { border-top: 2px solid var(--border); background: var(--bg3); font-size: 12px; font-weight: 600; color: var(--text2); }

        .sp-row { display: grid; grid-template-columns: 250px 250px 250px 250px 250px; gap: 10px; align-items: center; padding: 14px 22px; border-bottom: 1px solid var(--border2); }
        .sp-row:last-of-type { border-bottom: none; }
        .sp-row:hover { background: var(--row-hover); }
        .sp-row-done { opacity: 0.6; }
        .sp-row-center { display: flex; align-items: center; gap: 10px; }
        .sp-row-left { display: flex; align-items: center; gap: 10px; }
        .sp-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(96,165,250,0.7); flex-shrink: 0; }
        .sp-dot.done { background: #34d399; }
        .sp-name { font-size: 14px; color: var(--text); font-weight: 600; }
        .sp-badge { padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; }
        .sp-badge-done { background: rgba(34,197,94,0.12); color: #86efac; border: 1px solid rgba(34,197,94,0.25); }
        .sp-badge-active { background: rgba(99,102,241,0.1); color: #a5b4fc; border: 1px solid rgba(99,102,241,0.25); }

        .sp-row-actions { display: flex; gap: 6px; justify-content: flex-end; align-items: center; }
        .sp-btn { padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; white-space: nowrap; }
        .sp-btn-complete { background: rgba(34,197,94,0.15); color: #86efac; border: 1px solid rgba(34,197,94,0.3); }
        .sp-btn-complete:hover { background: rgba(34,197,94,0.28); }
        .sp-btn-undo { background: rgba(251,191,36,0.12); color: #fcd34d; border: 1px solid rgba(251,191,36,0.3); }
        .sp-btn-undo:hover { background: rgba(251,191,36,0.25); }
        .sp-btn-edit { background: rgba(99,102,241,0.15); color: #a5b4fc; border: 1px solid rgba(99,102,241,0.3); }
        .sp-btn-edit:hover { background: rgba(99,102,241,0.28); }
        .sp-btn-del { background: rgba(239,68,68,0.12); color: #fca5a5; border: 1px solid rgba(239,68,68,0.28); padding: 6px 10px; }
        .sp-btn-del:hover { background: rgba(239,68,68,0.25); }

        .sp-pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 16px; flex-wrap: wrap; }
        .sp-pg-btn { background: var(--card); border: 1px solid var(--border); color: var(--text2); padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; }
        .sp-pg-btn:disabled { opacity: 0.35; cursor: not-allowed; }
        .sp-pg-btn:not(:disabled):hover { border-color: #6366f1; color: #a5b4fc; }
        .sp-pg-info { font-size: 13px; color: var(--text2); }

        @media (max-width: 700px) {
          .sp-thead { display: none; }
          .sp-row { grid-template-columns: 1fr; gap: 8px; }
          .sp-row-actions { justify-content: flex-start; flex-wrap: wrap; }
          .sp-tfoot { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </PageShell>
  );
}
