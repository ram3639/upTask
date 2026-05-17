import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TaskProvider } from './contexts/TaskContext';
import AppShell from './components/layout/AppShell';
import LoginPage from './components/auth/LoginPage';
import MfaPrompt from './components/auth/MfaPrompt';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Milestones from './pages/Milestones';
import Integrations from './pages/Integrations';
import Settings from './pages/Settings';
import ProUpgrade from './components/pro/ProUpgrade';
import TopBar from './components/layout/TopBar';

// ─── Auth Callback Handler (receives JWT from OAuth redirect) ───
const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const token = searchParams.get('token');

  if (token) {
    login(token);
  }

  return <Navigate to="/dashboard" replace />;
};

// ─── Protected Route Wrapper ────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-textMuted text-sm">Loading upTask...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// ─── Pro Page Wrapper ───────────────────────────────────────────
const ProPage = () => (
  <div className="min-h-screen">
    <TopBar title="Pro Upgrade" subtitle="Unlock premium features" />
    <div className="px-8 py-6">
      <ProUpgrade />
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TaskProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/mfa" element={<MfaPrompt />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/* Protected routes inside AppShell */}
            <Route
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/milestones" element={<Milestones />} />
              <Route path="/integrations" element={<Integrations />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/pro" element={<ProPage />} />
            </Route>

            {/* Default redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </TaskProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
