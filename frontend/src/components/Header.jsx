import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";

export default function Header() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, activeSession, motivationHidden, todoHidden, showMotivation, showTodo } = useApp();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const initial = user?.name?.charAt(0).toUpperCase() || "?";

  return (
    <header className="gh-header">
      <div className="gh-left" onClick={() => navigate(user?.role === "admin" ? "/admin" : "/dashboard")}>
        <span className="gh-brand-icon">◈</span>
        <span className="gh-brand-text">SchedTracker</span>
      </div>

      <div className="gh-right">
        {/* Point 14: global "You are Studying" banner, visible on every page */}
        {activeSession && (
          <span className="gh-active-banner" onClick={() => navigate("/sessions")} title={`Studying: ${activeSession.subject_name}`}>
            ● You are Studying
          </span>
        )}

        {/* Point 13: ONLY a profile icon in the header corner; dropdown holds everything else */}
        <div className="gh-profile-wrap" ref={menuRef}>
          <button className="gh-avatar-btn" onClick={() => setMenuOpen((o) => !o)}>
            {initial}
          </button>
          {menuOpen && (
            <div className="gh-dropdown">
              <div className="gh-dd-user">
                <div className="gh-dd-name">{user?.name}</div>
                <div className="gh-dd-role">{user?.role === "admin" ? "Administrator" : "Learner"}</div>
              </div>
              <button className="gh-dd-item" onClick={() => { setMenuOpen(false); navigate("/profile"); }}>
                👤 Profile
              </button>
              <button className="gh-dd-item" onClick={() => { toggleTheme(); }}>
                {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
              </button>

              {(motivationHidden || todoHidden) && (
                <>
                  <div className="gh-dd-divider" />
                  <div className="gh-dd-section-label">Hidden Panels</div>
                  {motivationHidden && (
                    <button className="gh-dd-item" onClick={() => { showMotivation(); setMenuOpen(false); }}>
                      ✨ Restore Motivation
                    </button>
                  )}
                  {todoHidden && (
                    <button className="gh-dd-item" onClick={() => { showTodo(); setMenuOpen(false); }}>
                      ✅ Restore To-Do
                    </button>
                  )}
                </>
              )}

              <div className="gh-dd-divider" />
              <button className="gh-dd-item gh-dd-danger" onClick={logout}>
                🚪 Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .gh-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 32px; background: var(--header-bg, rgba(13,17,23,0.85));
          border-bottom: 1px solid var(--border, rgba(255,255,255,0.08));
          position: sticky; top: 0; z-index: 50; backdrop-filter: blur(12px);
        }
        .gh-left { display: flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; }
        .gh-brand-icon { font-size: 22px; color: #818cf8; }
        .gh-brand-text { font-size: 18px; font-weight: 700; color: var(--text, #fff); }

        .gh-right { display: flex; align-items: center; gap: 14px; }

        .gh-active-banner {
          background: rgba(52,211,153,0.12); border: 1px solid rgba(52,211,153,0.3);
          color: #34d399; padding: 6px 14px; border-radius: 20px; font-size: 12px;
          font-weight: 600; cursor: pointer; animation: gh-pulse 2s infinite;
          white-space: nowrap;
        }
        @keyframes gh-pulse { 0%,100%{opacity:1} 50%{opacity:0.55} }

        .gh-profile-wrap { position: relative; }
        .gh-avatar-btn {
          width: 38px; height: 38px; border-radius: 50%; border: none; cursor: pointer;
          background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff;
          font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center;
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .gh-avatar-btn:hover { transform: scale(1.05); box-shadow: 0 0 0 4px rgba(99,102,241,0.18); }

        .gh-dropdown {
          position: absolute; top: 48px; right: 0; min-width: 210px;
          background: var(--modal-bg, #161b27); border: 1px solid var(--border, rgba(255,255,255,0.1));
          border-radius: 14px; padding: 8px; box-shadow: 0 16px 40px rgba(0,0,0,0.4);
          animation: gh-drop 0.15s ease; z-index: 60;
        }
        @keyframes gh-drop { from { opacity:0; transform: translateY(-6px);} to { opacity:1; transform: translateY(0);} }
        .gh-dd-user { padding: 10px 12px; border-bottom: 1px solid var(--border, rgba(255,255,255,0.08)); margin-bottom: 6px; }
        .gh-dd-name { font-size: 14px; font-weight: 700; color: var(--text, #fff); }
        .gh-dd-role { font-size: 11px; color: var(--text2, rgba(255,255,255,0.4)); margin-top: 2px; }
        .gh-dd-item {
          width: 100%; text-align: left; background: transparent; border: none;
          color: var(--text, #e6edf3); padding: 9px 12px; border-radius: 8px; cursor: pointer;
          font-size: 13px; font-weight: 500; transition: background 0.15s;
        }
        .gh-dd-item:hover { background: var(--bg3, rgba(255,255,255,0.06)); }
        .gh-dd-danger { color: #fca5a5; }
        .gh-dd-danger:hover { background: rgba(239,68,68,0.12); }
        .gh-dd-divider { height: 1px; background: var(--border, rgba(255,255,255,0.08)); margin: 6px 4px; }
        .gh-dd-section-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: var(--text3, rgba(255,255,255,0.25)); padding: 4px 12px 2px; }

        @media (max-width: 480px) {
          .gh-header { padding: 12px 16px; }
          .gh-active-banner { display: none; }
        }
      `}</style>
    </header>
  );
}
