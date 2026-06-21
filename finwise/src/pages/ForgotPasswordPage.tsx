import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Zap } from 'lucide-react';
import { resetPassword } from '../services/auth.service';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
      toast.success('Reset email sent!');
    } catch {
      toast.error('Failed to send reset email. Check the address.');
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

        {sent ? (
          <div className="text-center">
            <div className="text-5xl mb-4">📬</div>
            <h1 className="text-2xl font-display font-bold text-surface-900 dark:text-white mb-2">Check your inbox!</h1>
            <p className="text-surface-500 dark:text-surface-400 mb-6 text-sm">We sent a password reset link to <strong>{email}</strong>.</p>
            <Link to="/login" className="btn-primary inline-flex">Back to Login</Link>
          </div>
        ) : (
          <>
            <Link to="/login" className="inline-flex items-center gap-2 text-sm text-surface-500 hover:text-surface-900 dark:hover:text-white mb-6 transition-colors">
              <ArrowLeft size={16} /> Back to Login
            </Link>
            <h1 className="text-3xl font-display font-bold text-surface-900 dark:text-white mb-1">Forgot password?</h1>
            <p className="text-surface-500 dark:text-surface-400 mb-8 text-sm">Enter your email and we'll send you a reset link.</p>
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="label">Email Address</label>
                <input type="email" className="input" placeholder="you@email.com"
                  value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? 'Sending…' : 'Send Reset Link'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
