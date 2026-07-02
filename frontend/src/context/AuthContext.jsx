import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const name = localStorage.getItem("userName");
    const userId = localStorage.getItem("userId");
    if (token) setUser({ token, role, name, userId: parseInt(userId) });
    setAuthLoading(false);
  }, []);

  const login = async (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    localStorage.setItem("userName", data.name);
    localStorage.setItem("userId", data.user_id ?? data.userId);
    // localStorage.setItem("st_justLoggedIn", "1"); // consumed once by AppContext to reset panel visibility
    setUser({ token: data.token, role: data.role, name: data.name, userId: data.user_id ?? data.userId });
  };

  const updateUserName = (name) => {
    localStorage.setItem("userName", name);
    setUser((u) => ({ ...u, name }));
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUserName, authLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
