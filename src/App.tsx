import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { KhataPage } from './pages/KhataPage';
import { LandingPage } from './pages/LandingPage';
import { LiveActivityPage } from './pages/LiveActivityPage';
import { LoginPage } from './pages/LoginPage';
import { StockPage } from './pages/StockPage';
import { storageService } from './services/storageService';
import { AuthSession } from './types';

export function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let mounted = true;
    storageService
      .getActiveSession()
      .then((active) => {
        if (mounted) {
          setSession(active);
        }
      })
      .finally(() => {
        if (mounted) {
          setCheckingAuth(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#060D1A] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-blue-900 border-t-blue-500 animate-spin" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Loading BolKhata...
          </p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            session ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LandingPage onAuthenticated={(next) => setSession(next)} />
            )
          }
        />
        <Route
          path="/login"
          element={
            session ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage initialTab="signin" onAuthenticated={(next) => setSession(next)} />
            )
          }
        />
        <Route
          path="/signup"
          element={
            session ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage initialTab="signup" onAuthenticated={(next) => setSession(next)} />
            )
          }
        />

        {/* Protected Separate Workspace Pages */}
        <Route
          element={
            session ? (
              <WorkspaceProvider
                session={session}
                onSessionUpdate={(next) => setSession(next)}
                onSignedOut={() => setSession(null)}
              >
                <WorkspaceLayout />
              </WorkspaceProvider>
            ) : (
              <Navigate to="/" replace />
            )
          }
        >
          <Route path="/dashboard" element={<LiveActivityPage />} />
          <Route path="/khata" element={<KhataPage />} />
          <Route path="/stock" element={<StockPage />} />
        </Route>

        <Route path="*" element={<Navigate to={session ? '/dashboard' : '/'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
