import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { AppProvider } from "./context/AppContext";
import { useEffect } from "react";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import AdminPage from "./pages/AdminPage";
import EditProfile from "./pages/EditProfile";
import SubjectsPage from "./pages/SubjectsPage";
import SessionsPage from "./pages/SessionsPage";
import PasswordPage from "./pages/PasswordPage";

// Sets light mode on body when user is not logged in (home/login pages)
function GuestTheme() {
  useEffect(() => {
    document.body.classList.add("theme-light");
    return () => document.body.classList.remove("theme-light");
  }, []);
  return null;
}

function RequireAuth({ children }) {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  if (!user) return <Navigate to="/" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}

// '/' — show HomePage if not logged in, redirect to dashboard if logged in
function HomeRoute() {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
  return <><GuestTheme /><HomePage /></>;
}

function LoginPageGate() {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
  return <><GuestTheme /><LoginPage /></>;
}

export default function App() {
  return (
    <AppProvider>
      <Routes>
        {/* Public — show home page when not logged in */}
        <Route path="/" element={<HomeRoute />} />
        <Route path="/home" element={<HomeRoute />} />
        <Route path="/login" element={<LoginPageGate />} />

        {/* Protected */}
        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/admin" element={<RequireAdmin><AdminPage /></RequireAdmin>} />
        <Route path="/profile" element={<RequireAuth><EditProfile /></RequireAuth>} />
        <Route path="/subjects" element={<RequireAuth><SubjectsPage /></RequireAuth>} />
        <Route path="/sessions" element={<RequireAuth><SessionsPage /></RequireAuth>} />
        <Route path="/password" element={<RequireAuth><PasswordPage /></RequireAuth>} />

        {/* Fallback */}
        <Route path="*" element={<HomeRoute />} />
      </Routes>
    </AppProvider>
  );
}
