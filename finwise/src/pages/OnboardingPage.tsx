import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, ChevronLeft } from 'lucide-react';
import { updateUserProfile } from '../services/auth.service';
import { useAppStore } from '../store/useAppStore';
import { ProfileType } from '../types';
import { PROFILE_META, CURRENCIES } from '../utils';
import toast from 'react-hot-toast';

const STEPS = ['Welcome', 'Profile', 'Currency', 'Done'];

export default function OnboardingPage() {
  const { user, setUser } = useAppStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [selectedProfile, setSelectedProfile] = useState<ProfileType>('employee');
  const [selectedCurrency, setSelectedCurrency] = useState('PHP');
  const [loading, setLoading] = useState(false);

  const profiles = Object.entries(PROFILE_META) as [ProfileType, typeof PROFILE_META[ProfileType]][];
  const currency = CURRENCIES.find(c => c.code === selectedCurrency) || CURRENCIES[0];

  const handleFinish = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const currencyData = CURRENCIES.find(c => c.code === selectedCurrency) || CURRENCIES[0];
      const updates = {
        profileType: selectedProfile,
        currency: selectedCurrency,
        currencySymbol: currencyData.symbol,
        onboardingCompleted: true,
      };
      await updateUserProfile(user.uid, updates);
      setUser({ ...user, ...updates });
      toast.success('All set! Welcome to FinWise 🎉');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to save. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-mint-500 via-teal-500 to-violet-600 flex items-center justify-center p-4">
      {/* Progress dots */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex gap-2">
        {STEPS.map((_, i) => (
          <div key={i} className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-white' : i < step ? 'w-2 bg-white/80' : 'w-2 bg-white/30'}`} />
        ))}
      </div>

      <div className="w-full max-w-lg bg-white dark:bg-surface-800 rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
        {/* Step 0: Welcome */}
        {step === 0 && (
          <div className="p-8 text-center">
            <div className="text-7xl mb-4 animate-float">👋</div>
            <h1 className="text-3xl font-display font-bold text-surface-900 dark:text-white mb-3">
              Welcome, {user?.name?.split(' ')[0]}!
            </h1>
            <p className="text-surface-500 dark:text-surface-400 mb-8">
              Let's take 2 minutes to personalize your FinWise experience. We'll set up your profile so you get the most relevant insights.
            </p>
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[['🎯', 'Set Goals'], ['💡', 'Get Insights'], ['📊', 'Track Spending']].map(([e, t]) => (
                <div key={t} className="bg-mint-50 dark:bg-mint-900/20 rounded-2xl p-4 text-center">
                  <div className="text-2xl mb-1">{e}</div>
                  <p className="text-xs font-semibold text-mint-700 dark:text-mint-400">{t}</p>
                </div>
              ))}
            </div>
            <button onClick={() => setStep(1)} className="btn-primary w-full py-3.5 text-base">
              Let's get started <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* Step 1: Profile Type */}
        {step === 1 && (
          <div className="p-8">
            <h2 className="text-2xl font-display font-bold text-surface-900 dark:text-white mb-1">What describes you?</h2>
            <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">We'll personalize your dashboard based on your financial situation.</p>
            <div className="grid grid-cols-3 gap-3 mb-8 max-h-72 overflow-y-auto pr-1">
              {profiles.map(([key, meta]) => (
                <button
                  key={key}
                  onClick={() => setSelectedProfile(key)}
                  className={`p-3 rounded-2xl border-2 text-center transition-all duration-150 ${
                    selectedProfile === key
                      ? 'border-mint-400 bg-mint-50 dark:bg-mint-900/20 scale-105 shadow-glow-mint'
                      : 'border-surface-200 dark:border-surface-600 hover:border-mint-300'
                  }`}
                >
                  <div className="text-3xl mb-1">{meta.emoji}</div>
                  <p className="text-xs font-semibold text-surface-700 dark:text-surface-300 leading-tight">{meta.label}</p>
                </button>
              ))}
            </div>
            {selectedProfile && (
              <div className="bg-mint-50 dark:bg-mint-900/20 rounded-2xl p-4 mb-6 animate-fade-in">
                <p className="text-sm text-mint-700 dark:text-mint-400">
                  <strong>{PROFILE_META[selectedProfile].emoji} {PROFILE_META[selectedProfile].label}:</strong>{' '}
                  {PROFILE_META[selectedProfile].description}
                </p>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => setStep(0)} className="btn-secondary flex-1 py-3">
                <ChevronLeft size={16} /> Back
              </button>
              <button onClick={() => setStep(2)} className="btn-primary flex-1 py-3">
                Continue <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Currency */}
        {step === 2 && (
          <div className="p-8">
            <h2 className="text-2xl font-display font-bold text-surface-900 dark:text-white mb-1">Your currency</h2>
            <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">All amounts will be displayed in your chosen currency.</p>
            <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1 mb-8">
              {CURRENCIES.map(c => (
                <button
                  key={c.code}
                  onClick={() => setSelectedCurrency(c.code)}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all duration-150 ${
                    selectedCurrency === c.code
                      ? 'border-mint-400 bg-mint-50 dark:bg-mint-900/20'
                      : 'border-surface-200 dark:border-surface-600 hover:border-mint-300'
                  }`}
                >
                  <span className="text-2xl">{c.flag}</span>
                  <div>
                    <p className="font-semibold text-sm text-surface-800 dark:text-white">{c.code} {c.symbol}</p>
                    <p className="text-xs text-surface-400">{c.name}</p>
                  </div>
                  {selectedCurrency === c.code && <Check size={14} className="ml-auto text-mint-500 shrink-0" />}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">
                <ChevronLeft size={16} /> Back
              </button>
              <button onClick={() => setStep(3)} className="btn-primary flex-1 py-3">
                Continue <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Done */}
        {step === 3 && (
          <div className="p-8 text-center">
            <div className="w-20 h-20 bg-gradient-mint rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow-mint animate-bounce-soft">
              <Check size={36} className="text-white" />
            </div>
            <h2 className="text-3xl font-display font-bold text-surface-900 dark:text-white mb-3">You're all set!</h2>
            <p className="text-surface-500 dark:text-surface-400 mb-6">
              Your FinWise account is personalized as a{' '}
              <strong className="text-surface-800 dark:text-white">{PROFILE_META[selectedProfile].emoji} {PROFILE_META[selectedProfile].label}</strong>{' '}
              with <strong className="text-surface-800 dark:text-white">{currency.flag} {currency.code}</strong>.
            </p>
            <div className="bg-gradient-to-br from-mint-50 to-violet-50 dark:from-mint-900/10 dark:to-violet-900/10 rounded-2xl p-4 mb-8 text-left space-y-2">
              <p className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-3">Here's what to do next:</p>
              {['Add your first expense', 'Set up a monthly budget', 'Create a savings goal'].map((t, i) => (
                <div key={t} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-mint-100 dark:bg-mint-900/30 rounded-full flex items-center justify-center text-xs font-bold text-mint-600 dark:text-mint-400">{i + 1}</div>
                  <p className="text-sm text-surface-600 dark:text-surface-300">{t}</p>
                </div>
              ))}
            </div>
            <button onClick={handleFinish} disabled={loading} className="btn-primary w-full py-3.5 text-base">
              {loading ? 'Setting up…' : '🚀 Go to Dashboard'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
