import { useRef, useEffect, useImperativeHandle, forwardRef } from "react";

/**
 * Point 5: A lightweight contentEditable rich-text editor.
 * Stores and returns HTML so formatting is preserved exactly as typed.
 * Supports: Bold, Italic, Underline, Strikethrough,
 *           H1/H2, Bullet list, Numbered list, Blockquote, Clear.
 */
const TOOLS = [
  { cmd: "bold",          icon: "B",  title: "Bold",          style: { fontWeight: "bold" } },
  { cmd: "italic",        icon: "I",  title: "Italic",        style: { fontStyle: "italic" } },
  { cmd: "underline",     icon: "U",  title: "Underline",     style: { textDecoration: "underline" } },
  { cmd: "strikeThrough", icon: "S̶", title: "Strikethrough" },
  { sep: true },
  { cmd: "formatBlock",   arg: "H1",  icon: "H1", title: "Heading 1" },
  { cmd: "formatBlock",   arg: "H2",  icon: "H2", title: "Heading 2" },
  { sep: true },
  { cmd: "insertUnorderedList", icon: "•≡", title: "Bullet list" },
  { cmd: "insertOrderedList",   icon: "1≡", title: "Numbered list" },
  { sep: true },
  { cmd: "formatBlock",   arg: "BLOCKQUOTE", icon: "❝", title: "Blockquote" },
  { cmd: "removeFormat",  icon: "✕",  title: "Clear formatting" },
];

function exec(cmd, arg) {
  document.execCommand(cmd, false, arg || null);
}

const RichTextEditor = forwardRef(function RichTextEditor({ initialHtml = "", placeholder = "Write here…", minHeight = 90, onChange }, ref) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && initialHtml !== undefined) {
      editorRef.current.innerHTML = initialHtml;
    }
  }, []); // only on mount

  useImperativeHandle(ref, () => ({
    getHTML: () => editorRef.current?.innerHTML || "",
    clear: () => { if (editorRef.current) editorRef.current.innerHTML = ""; },
    focus: () => editorRef.current?.focus(),
  }));

  const handleInput = () => {
    onChange?.(editorRef.current?.innerHTML || "");
  };

  const handleKeyDown = (e) => {
    // Ctrl+B/I/U shortcuts still work via browser default
    if (e.key === "Tab") {
      e.preventDefault();
      exec("insertText", "    ");
    }
  };

  return (
    <div className="rte-wrap">
      {/* Toolbar */}
      <div className="rte-toolbar" onMouseDown={(e) => e.preventDefault()}>
        {TOOLS.map((t, i) =>
          t.sep ? (
            <div key={i} className="rte-sep" />
          ) : (
            <button
              key={i}
              type="button"
              title={t.title}
              className="rte-tool-btn"
              style={t.style || {}}
              onClick={() => { exec(t.cmd, t.arg); editorRef.current?.focus(); }}
            >
              {t.icon}
            </button>
          )
        )}
      </div>

      {/* Editable area */}
      <div
        ref={editorRef}
        className="rte-editor"
        contentEditable
        suppressContentEditableWarning
        style={{ minHeight }}
        data-placeholder={placeholder}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
      />

      <style>{`
        .rte-wrap { border: 1px solid var(--input-border, rgba(255,255,255,0.1)); border-radius: 10px; overflow: hidden; background: var(--input-bg, rgba(255,255,255,0.06)); }
        .rte-wrap:focus-within { border-color: #6366f1; }

        .rte-toolbar {
          display: flex; align-items: center; gap: 2px; flex-wrap: wrap;
          padding: 6px 8px;
          background: var(--bg3, rgba(255,255,255,0.06));
          border-bottom: 1px solid var(--border, rgba(255,255,255,0.08));
        }
        .rte-tool-btn {
          background: transparent; border: none; color: var(--text2, rgba(255,255,255,0.5));
          padding: 3px 7px; border-radius: 5px; cursor: pointer;
          font-size: 12px; font-weight: 700; font-family: inherit;
          transition: background 0.15s, color 0.15s;
          user-select: none;
        }
        .rte-tool-btn:hover { background: rgba(99,102,241,0.18); color: #a5b4fc; }
        .rte-sep { width: 1px; height: 18px; background: var(--border, rgba(255,255,255,0.1)); margin: 0 4px; flex-shrink: 0; }

        .rte-editor {
          padding: 10px 12px;
          color: var(--text, #e6edf3);
          font-size: 13px; line-height: 1.6;
          font-family: inherit;
          outline: none;
          overflow-y: auto;
          max-height: 320px;
          word-break: break-word;
        }
        .rte-editor:empty::before {
          content: attr(data-placeholder);
          color: var(--text3, rgba(255,255,255,0.25));
          pointer-events: none;
        }

        /* Rich content styles inside editor */
        .rte-editor h1 { font-size: 18px; font-weight: 800; margin: 6px 0 4px; }
        .rte-editor h2 { font-size: 15px; font-weight: 700; margin: 5px 0 3px; }
        .rte-editor ul { padding-left: 20px; margin: 4px 0; }
        .rte-editor ol { padding-left: 20px; margin: 4px 0; }
        .rte-editor li { margin: 2px 0; }
        .rte-editor blockquote {
          border-left: 3px solid #6366f1; margin: 4px 0;
          padding: 4px 10px; color: var(--text2);
          font-style: italic; background: var(--bg3);
          border-radius: 0 6px 6px 0;
        }
        .rte-editor b, .rte-editor strong { font-weight: 700; color: var(--text); }
        .rte-editor i, .rte-editor em { font-style: italic; }
        .rte-editor u { text-decoration: underline; }
        .rte-editor s { text-decoration: line-through; }

        /* Render styles (outside editor, for display) */
        .rte-content { font-size: 13px; line-height: 1.6; color: var(--text); word-break: break-word; }
        .rte-content h1 { font-size: 17px; font-weight: 800; margin: 4px 0 2px; }
        .rte-content h2 { font-size: 14px; font-weight: 700; margin: 4px 0 2px; }
        .rte-content ul { padding-left: 18px; margin: 3px 0; }
        .rte-content ol { padding-left: 18px; margin: 3px 0; }
        .rte-content li { margin: 2px 0; }
        .rte-content blockquote { border-left: 3px solid #6366f1; margin: 3px 0; padding: 3px 10px; color: var(--text2); font-style: italic; background: var(--bg3); border-radius: 0 5px 5px 0; }
        .rte-content b, .rte-content strong { font-weight: 700; }
        .rte-content i, .rte-content em { font-style: italic; }
        .rte-content u { text-decoration: underline; }
        .rte-content s { text-decoration: line-through; }
        .rte-content p { margin: 2px 0; }
      `}</style>
    </div>
  );
});

export default RichTextEditor;
