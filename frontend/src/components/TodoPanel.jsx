import { useState, useEffect, useCallback } from "react";
import { todosApi } from "../api";
import AddItemModal from "./AddItemModal";

export default function TodoPanel({ onHide }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saveErr, setSaveErr] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try { setItems(await todosApi.list()); } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (text) => {
    setSaving(true); setSaveErr("");
    try { await todosApi.add(text); setShowAdd(false); await load(); }
    catch (e) { setSaveErr(e.message); }
    setSaving(false);
  };

  const handleEdit = async (text) => {
    setSaving(true); setSaveErr("");
    try { await todosApi.edit(editingId, text); setEditingId(null); await load(); }
    catch (e) { setSaveErr(e.message); }
    setSaving(false);
  };

  const handleToggle = async (id) => {
    try { await todosApi.toggle(id); load(); } catch (e) { alert(e.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this to-do?")) return;
    try { await todosApi.remove(id); load(); } catch (e) { alert(e.message); }
  };

  const editingItem = items.find((i) => i.id === editingId);
  const pending = items.filter((i) => !i.is_done).length;

  return (
    <div className="side-panel">
      <div className="sp-header">
        <h3>✅ To-Do <span className="sp-count">{pending}</span></h3>
        <div className="sp-header-actions">
          <button className="sp-add-btn" onClick={() => setShowAdd(true)}>+ Add</button>
          <button className="sp-remove-panel-btn" onClick={onHide} title="Remove this panel until next login">✕</button>
        </div>
      </div>

      {loading ? (
        <div className="sp-loading">Loading…</div>
      ) : items.length === 0 ? (
        <div className="sp-empty">No tasks yet. Add your first to-do!</div>
      ) : (
        <div className="sp-list">
          {items.map((t) => (
            <div key={t.id} className={`sp-item${t.is_done ? " sp-item-done" : ""}`}>
              <label className="sp-check-row">
                <input type="checkbox" checked={t.is_done} onChange={() => handleToggle(t.id)} />
                <span className="sp-item-text">{t.text}</span>
              </label>
              <div className="sp-item-actions">
                <button onClick={() => setEditingId(t.id)} title="Edit">✎</button>
                <button onClick={() => handleDelete(t.id)} title="Remove">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <AddItemModal
          title="Add a To-Do"
          placeholder="e.g. Revise Chapter 5 notes"
          confirmLabel="Add"
          loading={saving}
          error={saveErr}
          onSubmit={handleAdd}
          onCancel={() => { setShowAdd(false); setSaveErr(""); }}
        />
      )}
      {editingItem && (
        <AddItemModal
          title="Edit To-Do"
          placeholder="Edit your task"
          confirmLabel="Save"
          loading={saving}
          error={saveErr}
          onSubmit={handleEdit}
          onCancel={() => { setEditingId(null); setSaveErr(""); }}
        />
      )}

      <style>{`
        .side-panel { background: var(--card, rgba(255,255,255,0.04)); border: 1px solid var(--border, rgba(255,255,255,0.08)); border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 12px; height: fit-content; }
        .sp-header { display: flex; align-items: center; justify-content: space-between; }
        .sp-header h3 { font-size: 15px; color: var(--text); display: flex; align-items: center; gap: 6px; }
        .sp-count { background: rgba(99,102,241,0.18); color: #a5b4fc; font-size: 11px; padding: 1px 8px; border-radius: 20px; font-weight: 700; }
        .sp-header-actions { display: flex; gap: 6px; }
        .sp-add-btn { background: rgba(99,102,241,0.18); border: 1px solid rgba(99,102,241,0.35); color: #a5b4fc; padding: 5px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; }
        .sp-add-btn:hover { background: rgba(99,102,241,0.3); }
        .sp-remove-panel-btn { background: var(--bg3, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.1)); color: var(--text2); width: 26px; height: 26px; border-radius: 8px; cursor: pointer; font-size: 12px; }
        .sp-remove-panel-btn:hover { background: rgba(239,68,68,0.18); color: #fca5a5; }
        .sp-loading, .sp-empty { color: var(--text2); font-size: 13px; padding: 12px 4px; text-align: center; }
        .sp-list { display: flex; flex-direction: column; gap: 8px; max-height: 360px; overflow-y: auto; }
        .sp-item { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; background: var(--bg3, rgba(255,255,255,0.05)); border: 1px solid var(--border2, rgba(255,255,255,0.06)); border-radius: 10px; padding: 10px 12px; }
        .sp-item-done { opacity: 0.5; }
        .sp-item-done .sp-item-text { text-decoration: line-through; }
        .sp-check-row { display: flex; align-items: flex-start; gap: 8px; flex: 1; cursor: pointer; }
        .sp-check-row input { margin-top: 2px; accent-color: #6366f1; cursor: pointer; }
        .sp-item-text { font-size: 13px; color: var(--text); line-height: 1.4; word-break: break-word; }
        .sp-item-actions { display: flex; gap: 4px; flex-shrink: 0; }
        .sp-item-actions button { background: transparent; border: none; color: var(--text3); cursor: pointer; font-size: 12px; padding: 3px 5px; border-radius: 5px; }
        .sp-item-actions button:hover { background: var(--bg3); color: var(--text); }
      `}</style>
    </div>
  );
}
