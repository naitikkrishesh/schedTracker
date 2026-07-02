import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { AppProvider } from "./context/AppContext";

import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import AdminPage from "./pages/AdminPage";
import EditProfile from "./pages/EditProfile";
import SubjectsPage from "./pages/SubjectsPage";
import SessionsPage from "./pages/SessionsPage";
import PasswordPage from "./pages/PasswordPage";

function RequireAuth({ children }) {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}

function HomeRedirect() {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
}

function LoginPageGate() {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
  return <LoginPage />;
}

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/login" element={<LoginPageGate />} />
        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/admin" element={<RequireAdmin><AdminPage /></RequireAdmin>} />
        {/* Point 12/16: /profile has its own real URL */}
        <Route path="/profile" element={<RequireAuth><EditProfile /></RequireAuth>} />
        {/* Point 15/16: /subjects has its own real URL */}
        <Route path="/subjects" element={<RequireAuth><SubjectsPage /></RequireAuth>} />
        {/* Point 5/16: /sessions has its own real URL */}
        <Route path="/sessions" element={<RequireAuth><SessionsPage /></RequireAuth>} />
        {/* Point 8/16: /password has its own real URL */}
        <Route path="/password" element={<RequireAuth><PasswordPage /></RequireAuth>} />
        <Route path="/" element={<HomeRedirect />} />
        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </AppProvider>
  );
}
