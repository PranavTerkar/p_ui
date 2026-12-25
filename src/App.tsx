import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import * as api from "./lib/api";
import type { AuthUser } from "./lib/api";
import AuthLayout from "./components/AuthLayout";
import PublicLayout from "./components/PublicLayout";
import LandingPage from "./components/LandingPage";
import WebhooksPage from "./components/WebhooksPage";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import Dashboard from "./components/Dashboard";

type Session = {
  token: string;
  user: AuthUser;
};

const STORAGE_KEY = "auth_session";

function loadSession(): Session | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

function App() {
  const [session, setSession] = useState<Session | null>(loadSession);
  const [sessionExpired, setSessionExpired] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Where to go after logging in: the page that sent you to log in, if any.
  const from: string = location.state?.from ?? "/dashboard";

  useEffect(() => {
    api.setSessionExpiredHandler(() => {
      localStorage.removeItem(STORAGE_KEY);
      setSession(null);
      setSessionExpired(true);
    });
  }, []);

  const handleLogin = async (email: string, password: string) => {
    setSessionExpired(false);
    const res = await api.login(email, password);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(res));
    setSession(res);
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    await api.register(name, email, password);
    await handleLogin(email, password);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    // A full page load, so nothing of this account stays in memory.
    window.location.assign("/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <Routes>
        <Route element={<PublicLayout isAuthenticated={!!session} />}>
          <Route path="/" element={<LandingPage isAuthenticated={!!session} />} />
          <Route path="/webhooks" element={<WebhooksPage isAuthenticated={!!session} />} />
        </Route>

        <Route element={session ? <Navigate to={from} replace /> : <AuthLayout />}>
          <Route
            path="/login"
            element={
              <>
                {sessionExpired && (
                  <div className="mb-4 w-full max-w-sm rounded-md bg-amber-50 px-4 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                    Your session expired. Please log in again.
                  </div>
                )}
                <LoginForm
                  onSubmit={handleLogin}
                  onSwitchToRegister={() => navigate("/register", { state: location.state })}
                />
              </>
            }
          />
          <Route
            path="/register"
            element={
              <RegisterForm
                onSubmit={handleRegister}
                onSwitchToLogin={() => navigate("/login", { state: location.state })}
              />
            }
          />
        </Route>

        {/* One route for every section, so moving between them keeps the dashboard's state. */}
        <Route
          path="/dashboard/:section?"
          element={
            session ? (
              <Dashboard token={session.token} user={session.user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace state={{ from: location.pathname }} />
            )
          }
        />

        <Route path="/landing" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
