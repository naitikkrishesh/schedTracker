import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "./AuthContext";
import { settingsApi, sessionsApi } from "../api";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user } = useAuth();
  const [theme, setThemeState] = useState("dark");
  const [motivationHidden, setMotivationHidden] = useState(false);
  const [todoHidden, setTodoHidden] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // Point 14: active session must be visible globally (every page)
  const [activeSession, setActiveSession] = useState(null); // {active, subject_id, subject_name, start_time} | null
  const pollRef = useRef(null);

  const loadSettings = useCallback(async () => {
    if (!user) return;
    try {
      // Point 2: if this load follows a fresh login, reset panel-hidden flags
      // server-side FIRST, then read — avoids a race where the read could
      // return stale hidden=true from a previous session.
      const justLoggedIn = localStorage.getItem("st_justLoggedIn");
      if (justLoggedIn) {
        localStorage.removeItem("st_justLoggedIn");
        // await settingsApi.update({ motivation_hidden: false, todo_hidden: false });
      }
      const s = await settingsApi.get();
      setThemeState(s.theme || "dark");
      setMotivationHidden(!!s.motivation_hidden);
      setTodoHidden(!!s.todo_hidden);
    } catch (e) {
      // fall back to localStorage theme if settings fetch fails
      const local = localStorage.getItem("st_theme");
      if (local) setThemeState(local);
    }
    setSettingsLoaded(true);
  }, [user]);

  const loadActiveSession = useCallback(async () => {
    if (!user) { setActiveSession(null); return; }
    try {
      const data = await sessionsApi.getActive();
      setActiveSession(data.active ? data : null);
    } catch (e) {
      // ignore transient errors during polling
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadSettings();
      loadActiveSession();
    } else {
      setSettingsLoaded(false);
      setActiveSession(null);
    }
  }, [user, loadSettings, loadActiveSession]);

  // Poll active session every 15s so banner + button states stay correct
  // across pages/tabs (point 14), and so the post-midnight auto-close
  // (handled server-side via end_study being always callable) reflects quickly.
  useEffect(() => {
    if (!user) return;
    pollRef.current = setInterval(loadActiveSession, 15000);
    return () => clearInterval(pollRef.current);
  }, [user, loadActiveSession]);

  const toggleTheme = async () => {
    const next = theme === "dark" ? "light" : "dark";
    setThemeState(next);
    localStorage.setItem("st_theme", next);
    try { await settingsApi.update({ theme: next }); } catch (e) {}
  };

  const hideMotivation = async () => {
    setMotivationHidden(true);
    try { await settingsApi.update({ motivation_hidden: true }); } catch (e) {}
  };
  const showMotivation = async () => {
    setMotivationHidden(false);
    try { await settingsApi.update({ motivation_hidden: false }); } catch (e) {}
  };
  const hideTodo = async () => {
    setTodoHidden(true);
    try { await settingsApi.update({ todo_hidden: true }); } catch (e) {}
  };
  const showTodo = async () => {
    setTodoHidden(false);
    try { await settingsApi.update({ todo_hidden: false }); } catch (e) {}
  };

  return (
    <AppContext.Provider
      value={{
        theme, toggleTheme, settingsLoaded,
        motivationHidden, hideMotivation, showMotivation,
        todoHidden, hideTodo, showTodo,
        activeSession, refreshActiveSession: loadActiveSession,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
