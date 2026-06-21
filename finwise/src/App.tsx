import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebase';
import { getUserProfile } from './services/auth.service';
import { useAppStore } from './store/useAppStore';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import ExpensesPage from './pages/ExpensesPage';
import IncomePage from './pages/IncomePage';
import BudgetsPage from './pages/BudgetsPage';
import GoalsPage from './pages/GoalsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

// Layout
import AppLayout from './components/shared/AppLayout';

function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, isAuthLoading } = useAppStore();
  if (isAuthLoading) return <SplashScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.onboardingCompleted) return <Navigate to="/onboarding" replace />;
  return children;
}

function RequireOnboarding({ children }: { children: JSX.Element }) {
  const { user, isAuthLoading } = useAppStore();
  if (isAuthLoading) return <SplashScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function GuestOnly({ children }: { children: JSX.Element }) {
  const { user, isAuthLoading } = useAppStore();
  if (isAuthLoading) return <SplashScreen />;
  if (user?.onboardingCompleted) return <Navigate to="/dashboard" replace />;
  return children;
}

function SplashScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-mint-500 to-violet-600">
      <div className="text-center animate-fade-in">
        <div className="text-6xl mb-4 animate-float">💚</div>
        <h1 className="text-3xl font-display font-bold text-white mb-2">FinWise</h1>
        <p className="text-white/70 text-sm">Loading your finances…</p>
        <div className="mt-6 flex gap-1.5 justify-center">
          {[0,1,2].map(i => (
            <div key={i} className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { setUser, setAuthLoading, toggleTheme, theme } = useAppStore();

  useEffect(() => {
    // Apply saved theme
    document.documentElement.classList.toggle('dark', theme === 'dark');

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          setUser(profile);
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: theme === 'dark' ? '#1e293b' : '#fff',
            color: theme === 'dark' ? '#f1f5f9' : '#0f172a',
            borderRadius: '12px',
            border: theme === 'dark' ? '1px solid #334155' : '1px solid #e2e8f0',
            fontSize: '14px',
            fontWeight: 500,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          },
          success: { iconTheme: { primary: '#14b8a6', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <Routes>
        {/* Guest */}
        <Route path="/login"          element={<GuestOnly><LoginPage /></GuestOnly>} />
        <Route path="/register"       element={<GuestOnly><RegisterPage /></GuestOnly>} />
        <Route path="/forgot-password"element={<ForgotPasswordPage />} />

        {/* Onboarding */}
        <Route path="/onboarding" element={<RequireOnboarding><OnboardingPage /></RequireOnboarding>} />

        {/* App */}
        <Route path="/" element={<RequireAuth><AppLayout /></RequireAuth>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="expenses"  element={<ExpensesPage />} />
          <Route path="income"    element={<IncomePage />} />
          <Route path="budgets"   element={<BudgetsPage />} />
          <Route path="goals"     element={<GoalsPage />} />
          <Route path="reports"   element={<ReportsPage />} />
          <Route path="settings"  element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
