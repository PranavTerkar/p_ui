import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import * as api from "./lib/api";
import type { AuthUser } from "./lib/api";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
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

  useEffect(() => {
    api.setSessionExpiredHandler(() => {
      localStorage.removeItem(STORAGE_KEY);
      setSession(null);
      setSessionExpired(true);
      navigate("/login");
    });
  }, [navigate]);

  const handleLogin = async (email: string, password: string) => {
    setSessionExpired(false);
    const res = await api.login(email, password);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(res));
    setSession(res);
    navigate("/dashboard");
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    await api.register(name, email, password);
    await handleLogin(email, password);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    navigate("/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar isAuthenticated={!!session} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/landing" element={<Navigate to="/" replace />} />
          <Route path="/webhooks" element={<WebhooksPage />} />

          <Route
            path="/login"
            element={
              session ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <div className="flex flex-col items-center justify-center px-4 py-16">
                  {sessionExpired && (
                    <div className="mb-4 w-full max-w-sm rounded-md bg-amber-50 px-4 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                      Your session expired. Please log in again.
                    </div>
                  )}
                  <LoginForm onSubmit={handleLogin} onSwitchToRegister={() => navigate("/register")} />
                </div>
              )
            }
          />

          <Route
            path="/register"
            element={
              session ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <div className="flex items-center justify-center px-4 py-16">
                  <RegisterForm onSubmit={handleRegister} onSwitchToLogin={() => navigate("/login")} />
                </div>
              )
            }
          />

          <Route
            path="/dashboard"
            element={
              session ? (
                <div className="flex items-center justify-center px-4 py-16">
                  <Dashboard token={session.token} user={session.user} onLogout={handleLogout} />
                </div>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
