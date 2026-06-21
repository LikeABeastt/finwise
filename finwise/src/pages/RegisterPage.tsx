import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Eye, EyeOff } from 'lucide-react';
import { registerWithEmail, loginWithGoogle, createUserProfile, getUserProfile } from '../services/auth.service';
import { useAppStore } from '../store/useAppStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setUser } = useAppStore();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return toast.error('Please fill in all fields.');
    if (password.length < 6) return toast.error('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const user = await registerWithEmail(email, password, name);
      await createUserProfile(user.uid, {
        uid: user.uid, name, email,
        currency: 'PHP', currencySymbol: '₱',
        country: 'Philippines',
        onboardingCompleted: false,
        theme: 'light',
      });
      const profile = await getUserProfile(user.uid);
      setUser(profile);
      toast.success('Account created! Let\'s set things up 🎉');
      navigate('/onboarding');
    } catch (err: any) {
      const msg = err.code === 'auth/email-already-in-use' ? 'Email already in use.' : 'Registration failed.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      const user = await loginWithGoogle();
      let profile = await getUserProfile(user.uid);
      if (!profile) {
        await createUserProfile(user.uid, {
          uid: user.uid, name: user.displayName || 'User',
          email: user.email || '', currency: 'PHP', currencySymbol: '₱',
          country: 'Philippines', onboardingCompleted: false,
        });
        profile = await getUserProfile(user.uid);
      }
      setUser(profile);
      navigate(profile?.onboardingCompleted ? '/dashboard' : '/onboarding');
    } catch {
      toast.error('Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--color-bg)]">
      <div className="w-full max-w-sm animate-slide-up">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 bg-gradient-mint rounded-xl flex items-center justify-center shadow-glow-mint">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <span className="text-xl font-display font-bold text-surface-900 dark:text-white">FinWise</span>
        </div>

        <h1 className="text-3xl font-display font-bold text-surface-900 dark:text-white mb-1">Create account</h1>
        <p className="text-surface-500 dark:text-surface-400 mb-8">Start your financial journey today</p>

        <button onClick={handleGoogle} disabled={loading}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 border-2 border-surface-200 dark:border-surface-600 rounded-xl hover:border-mint-400 hover:bg-mint-50 dark:hover:bg-mint-900/10 transition-all duration-200 font-semibold text-surface-700 dark:text-surface-200 mb-6 disabled:opacity-50">
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <div className="relative flex items-center mb-6">
          <div className="flex-1 h-px bg-surface-200 dark:bg-surface-700" />
          <span className="px-4 text-xs text-surface-400">or with email</span>
          <div className="flex-1 h-px bg-surface-200 dark:bg-surface-700" />
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input type="text" className="input" placeholder="Juan dela Cruz"
              value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" placeholder="you@email.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} className="input pr-10"
                placeholder="At least 6 characters" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-surface-500">
          Already have an account?{' '}
          <Link to="/login" className="text-mint-600 hover:text-mint-700 font-semibold">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
