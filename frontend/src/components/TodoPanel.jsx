// import { useState, useEffect, useCallback } from "react";
// import { todosApi } from "../api";
// import AddItemModal from "./AddItemModal";

// export default function TodoPanel({ onHide }) {
//   const [items, setItems] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [showAdd, setShowAdd] = useState(false);
//   const [editingId, setEditingId] = useState(null);
//   const [saveErr, setSaveErr] = useState("");
//   const [saving, setSaving] = useState(false);

//   const load = useCallback(async () => {
//     try { setItems(await todosApi.list()); } catch (e) {}
//     setLoading(false);
//   }, []);

//   useEffect(() => { load(); }, [load]);

//   const handleAdd = async (text) => {
//     setSaving(true); setSaveErr("");
//     try { await todosApi.add(text); setShowAdd(false); await load(); }
//     catch (e) { setSaveErr(e.message); }
//     setSaving(false);
//   };

//   const handleEdit = async (text) => {
//     setSaving(true); setSaveErr("");
//     try { await todosApi.edit(editingId, text); setEditingId(null); await load(); }
//     catch (e) { setSaveErr(e.message); }
//     setSaving(false);
//   };

//   const handleToggle = async (id) => {
//     try { await todosApi.toggle(id); load(); } catch (e) { alert(e.message); }
//   };

//   const handleDelete = async (id) => {
//     if (!confirm("Remove this to-do?")) return;
//     try { await todosApi.remove(id); load(); } catch (e) { alert(e.message); }
//   };

//   const editingItem = items.find((i) => i.id === editingId);
//   const pending = items.filter((i) => !i.is_done).length;

//   return (
//     <div className="side-panel">
//       <div className="sp-header">
//         <h3>✅ To-Do <span className="sp-count">{pending}</span></h3>
//         <div className="sp-header-actions">
//           <button className="sp-add-btn" onClick={() => setShowAdd(true)}>+ Add</button>
//           <button className="sp-remove-panel-btn" onClick={onHide} title="Remove this panel until next login">✕</button>
//         </div>
//       </div>

//       {loading ? (
//         <div className="sp-loading">Loading…</div>
//       ) : items.length === 0 ? (
//         <div className="sp-empty">No tasks yet. Add your first to-do!</div>
//       ) : (
//         <div className="sp-list">
//           {items.map((t) => (
//             <div key={t.id} className={`sp-item${t.is_done ? " sp-item-done" : ""}`}>
//               <label className="sp-check-row">
//                 <input type="checkbox" checked={t.is_done} onChange={() => handleToggle(t.id)} />
//                 <span className="sp-item-text">{t.text}</span>
//               </label>
//               <div className="sp-item-actions">
//                 <button onClick={() => setEditingId(t.id)} title="Edit">✎</button>
//                 <button onClick={() => handleDelete(t.id)} title="Remove">✕</button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       {showAdd && (
//         <AddItemModal
//           title="Add a To-Do"
//           placeholder="e.g. Revise Chapter 5 notes"
//           confirmLabel="Add"
//           loading={saving}
//           error={saveErr}
//           onSubmit={handleAdd}
//           onCancel={() => { setShowAdd(false); setSaveErr(""); }}
//         />
//       )}
//       {editingItem && (
//         <AddItemModal
//           title="Edit To-Do"
//           placeholder="Edit your task"
//           confirmLabel="Save"
//           loading={saving}
//           error={saveErr}
//           onSubmit={handleEdit}
//           onCancel={() => { setEditingId(null); setSaveErr(""); }}
//         />
//       )}

//       <style>{`
//         .side-panel { background: var(--card, rgba(255,255,255,0.04)); border: 1px solid var(--border, rgba(255,255,255,0.08)); border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 12px; height: fit-content; }
//         .sp-header { display: flex; align-items: center; justify-content: space-between; }
//         .sp-header h3 { font-size: 15px; color: var(--text); display: flex; align-items: center; gap: 6px; }
//         .sp-count { background: rgba(99,102,241,0.18); color: #a5b4fc; font-size: 11px; padding: 1px 8px; border-radius: 20px; font-weight: 700; }
//         .sp-header-actions { display: flex; gap: 6px; }
//         .sp-add-btn { background: rgba(99,102,241,0.18); border: 1px solid rgba(99,102,241,0.35); color: #a5b4fc; padding: 5px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; }
//         .sp-add-btn:hover { background: rgba(99,102,241,0.3); }
//         .sp-remove-panel-btn { background: var(--bg3, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.1)); color: var(--text2); width: 26px; height: 26px; border-radius: 8px; cursor: pointer; font-size: 12px; }
//         .sp-remove-panel-btn:hover { background: rgba(239,68,68,0.18); color: #fca5a5; }
//         .sp-loading, .sp-empty { color: var(--text2); font-size: 13px; padding: 12px 4px; text-align: center; }
//         .sp-list { display: flex; flex-direction: column; gap: 8px; max-height: 360px; overflow-y: auto; }
//         .sp-item { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; background: var(--bg3, rgba(255,255,255,0.05)); border: 1px solid var(--border2, rgba(255,255,255,0.06)); border-radius: 10px; padding: 10px 12px; }
//         .sp-item-done { opacity: 0.5; }
//         .sp-item-done .sp-item-text { text-decoration: line-through; }
//         .sp-check-row { display: flex; align-items: flex-start; gap: 8px; flex: 1; cursor: pointer; }
//         .sp-check-row input { margin-top: 2px; accent-color: #6366f1; cursor: pointer; }
//         .sp-item-text { font-size: 13px; color: var(--text); line-height: 1.4; word-break: break-word; }
//         .sp-item-actions { display: flex; gap: 4px; flex-shrink: 0; }
//         .sp-item-actions button { background: transparent; border: none; color: var(--text3); cursor: pointer; font-size: 12px; padding: 3px 5px; border-radius: 5px; }
//         .sp-item-actions button:hover { background: var(--bg3); color: var(--text); }
//       `}</style>
//     </div>
//   );
// }




import { useState, useEffect, useCallback, useRef } from "react";
import { todosApi } from "../api";
import RichTextEditor from "./RichTextEditor";

export default function TodoPanel({ onHide }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const addEditorRef = useRef(null);
  const editEditorRef = useRef(null);

  const load = useCallback(async () => {
    try { setItems(await todosApi.list()); } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => { if (addOpen) setTimeout(() => addEditorRef.current?.focus(), 50); }, [addOpen]);
  useEffect(() => { if (editingId) setTimeout(() => editEditorRef.current?.focus(), 50); }, [editingId]);

  const handleAdd = async () => {
    const html = addEditorRef.current?.getHTML() || "";
    if (!html || html === "<br>" || html.trim() === "") return;
    setSaving(true);
    try {
      await todosApi.add(html);
      addEditorRef.current?.clear();
      setAddOpen(false);
      await load();
    } catch (e) { alert(e.message); }
    setSaving(false);
  };

  const handleEdit = async () => {
    const html = editEditorRef.current?.getHTML() || "";
    if (!html || html === "<br>" || html.trim() === "") return;
    setSaving(true);
    try {
      await todosApi.edit(editingId, html);
      setEditingId(null);
      await load();
    } catch (e) { alert(e.message); }
    setSaving(false);
  };

  const handleToggle = async (id) => {
    try { await todosApi.toggle(id); load(); } catch (e) { alert(e.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this task?")) return;
    try { await todosApi.remove(id); load(); } catch (e) { alert(e.message); }
  };

  const pending = items.filter((i) => !i.is_done).length;
  const editingItem = items.find((i) => i.id === editingId);

  return (
    <div className="side-panel">
      <div className="sp-header">
        <h3>✅ To-Do {pending > 0 && <span className="sp-count">{pending}</span>}</h3>
        <div className="sp-header-actions">
          <button className="sp-add-btn" onClick={() => { setEditingId(null); setAddOpen((o) => !o); }}>
            {addOpen ? "Cancel" : "+ Add"}
          </button>
          <button className="sp-hide-btn" onClick={onHide} title="Hide panel">✕</button>
        </div>
      </div>

      {/* Inline rich-text add */}
      {addOpen && (
        <div className="sp-inline-add">
          <RichTextEditor
            ref={addEditorRef}
            placeholder="Describe your task… (supports bold, lists, headings)"
            minHeight={90}
          />
          <div className="sp-inline-actions">
            <button className="sp-cancel-btn" onClick={() => setAddOpen(false)}>Cancel</button>
            <button className="sp-save-btn" onClick={handleAdd} disabled={saving}>
              {saving ? "Saving…" : "Add Task"}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="sp-empty">Loading…</div>
      ) : items.length === 0 ? (
        <div className="sp-empty">No tasks yet. Add one above!</div>
      ) : (
        <div className="sp-list">
          {items.map((t) => (
            <div key={t.id} className={`sp-item${t.is_done ? " sp-item-done" : ""}`}>
              {editingId === t.id ? (
                <div className="sp-edit-wrap" style={{ width: "100%" }}>
                  <RichTextEditor
                    ref={editEditorRef}
                    initialHtml={editingItem?.text || ""}
                    minHeight={80}
                  />
                  <div className="sp-inline-actions">
                    <button className="sp-cancel-btn" onClick={() => setEditingId(null)}>Cancel</button>
                    <button className="sp-save-btn" onClick={handleEdit} disabled={saving}>
                      {saving ? "Saving…" : "Save"}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="sp-check-row">
                    <input
                      type="checkbox"
                      className="sp-checkbox"
                      checked={t.is_done}
                      onChange={() => handleToggle(t.id)}
                    />
                    {/* Point 5: render stored HTML preserving format */}
                    <div
                      className="rte-content sp-item-content"
                      dangerouslySetInnerHTML={{ __html: t.text }}
                    />
                  </div>
                  <div className="sp-item-btns">
                    <button onClick={() => { setAddOpen(false); setEditingId(t.id); }} title="Edit">✎</button>
                    <button onClick={() => handleDelete(t.id)} title="Remove">✕</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <style>{`
        .side-panel { background: var(--card); border: 1px solid var(--border); border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 12px; }
        .sp-header { display: flex; align-items: center; justify-content: space-between; }
        .sp-header h3 { font-size: 15px; font-weight: 700; color: var(--text); display: flex; align-items: center; gap: 6px; }
        .sp-count { background: rgba(99,102,241,0.18); color: #a5b4fc; font-size: 11px; padding: 1px 8px; border-radius: 20px; font-weight: 700; }
        .sp-header-actions { display: flex; gap: 6px; }
        .sp-add-btn { background: rgba(99,102,241,0.18); border: 1px solid rgba(99,102,241,0.35); color: #a5b4fc; padding: 5px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; }
        .sp-add-btn:hover { background: rgba(99,102,241,0.3); }
        .sp-hide-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); width: 26px; height: 26px; border-radius: 8px; cursor: pointer; font-size: 12px; }
        .sp-hide-btn:hover { background: rgba(239,68,68,0.18); color: #fca5a5; }

        .sp-inline-add { display: flex; flex-direction: column; gap: 8px; }
        .sp-edit-wrap { display: flex; flex-direction: column; gap: 8px; }
        .sp-inline-actions { display: flex; gap: 8px; justify-content: flex-end; }
        .sp-save-btn { background: linear-gradient(135deg,#6366f1,#8b5cf6); border: none; color: #fff; padding: 7px 16px; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer; }
        .sp-save-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .sp-cancel-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 7px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; }

        .sp-empty { color: var(--text2); font-size: 13px; text-align: center; padding: 12px 4px; }
        .sp-list { display: flex; flex-direction: column; gap: 8px; max-height: 420px; overflow-y: auto; }
        .sp-item { background: var(--bg3); border: 1px solid var(--border2); border-radius: 10px; padding: 10px 12px; display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
        .sp-item-done { opacity: 0.55; }
        .sp-item-done .rte-content { text-decoration: line-through; opacity: 0.7; }
        .sp-check-row { display: flex; align-items: flex-start; gap: 8px; flex: 1; min-width: 0; }
        .sp-checkbox { margin-top: 3px; accent-color: #6366f1; cursor: pointer; flex-shrink: 0; width: 15px; height: 15px; }
        .sp-item-content { flex: 1; min-width: 0; }
        .sp-item-btns { display: flex; gap: 4px; flex-shrink: 0; }
        .sp-item-btns button { background: transparent; border: none; color: var(--text3); cursor: pointer; font-size: 12px; padding: 3px 6px; border-radius: 5px; }
        .sp-item-btns button:hover { background: rgba(255,255,255,0.08); color: var(--text); }
      `}</style>
    </div>
  );
}
