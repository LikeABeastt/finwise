import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { updateUserProfile } from '../services/auth.service';
import { CURRENCIES, PROFILE_META } from '../utils';
import { ProfileType } from '../types';
import { Sun, Moon, Bell, Shield, User, Palette } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, setUser, toggleTheme, theme } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [currency, setCurrency] = useState(user?.currency || 'PHP');
  const [profileType, setProfileType] = useState<ProfileType>(user?.profileType || 'employee');

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const curr = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];
      const updates = { name, currency, currencySymbol: curr.symbol, profileType };
      await updateUserProfile(user.uid, updates);
      setUser({ ...user, ...updates });
      toast.success('Settings saved! ✅');
    } catch {
      toast.error('Failed to save settings.');
    } finally {
      setLoading(false);
    }
  };

  const profiles = Object.entries(PROFILE_META) as [ProfileType, typeof PROFILE_META[ProfileType]][];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your account and preferences</p>
        </div>
      </div>

      {/* Profile */}
      <div className="card p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-mint-100 dark:bg-mint-900/30 rounded-xl flex items-center justify-center">
            <User size={16} className="text-mint-600" />
          </div>
          <h3 className="font-display font-bold text-surface-900 dark:text-white">Profile</h3>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-mint rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-glow-mint">
            {name.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="font-semibold text-surface-900 dark:text-white">{name}</p>
            <p className="text-sm text-surface-400">{user?.email}</p>
            <p className="text-xs text-mint-600 mt-0.5">{user?.profileType ? PROFILE_META[user.profileType]?.label : ''}</p>
          </div>
        </div>

        <div>
          <label className="label">Display Name</label>
          <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
        </div>

        <div>
          <label className="label">Financial Profile</label>
          <div className="grid grid-cols-3 gap-2">
            {profiles.map(([key, meta]) => (
              <button key={key} type="button" onClick={() => setProfileType(key)}
                className={`p-3 rounded-xl border-2 text-center transition-all ${profileType === key ? 'border-mint-400 bg-mint-50 dark:bg-mint-900/20' : 'border-surface-200 dark:border-surface-600 hover:border-mint-300'}`}>
                <div className="text-2xl mb-1">{meta.emoji}</div>
                <p className="text-xs font-semibold text-surface-700 dark:text-surface-300">{meta.label}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Currency</label>
          <select className="input" value={currency} onChange={e => setCurrency(e.target.value)}>
            {CURRENCIES.map(c => (
              <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Appearance */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center">
            <Palette size={16} className="text-violet-600" />
          </div>
          <h3 className="font-display font-bold text-surface-900 dark:text-white">Appearance</h3>
        </div>

        <div className="flex items-center justify-between p-4 bg-surface-50 dark:bg-surface-700/50 rounded-xl">
          <div>
            <p className="font-semibold text-surface-800 dark:text-white">Theme</p>
            <p className="text-xs text-surface-400 mt-0.5">Currently: {theme === 'dark' ? 'Dark' : 'Light'} mode</p>
          </div>
          <button onClick={toggleTheme} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-surface-600 rounded-xl border border-surface-200 dark:border-surface-500 font-semibold text-sm text-surface-700 dark:text-surface-200 hover:border-mint-400 transition-all">
            {theme === 'dark' ? <><Sun size={15} /> Light</> : <><Moon size={15} /> Dark</>}
          </button>
        </div>
      </div>

      {/* Account Info */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-gold-100 dark:bg-gold-900/30 rounded-xl flex items-center justify-center">
            <Shield size={16} className="text-gold-600" />
          </div>
          <h3 className="font-display font-bold text-surface-900 dark:text-white">Account</h3>
        </div>

        <div className="p-4 bg-surface-50 dark:bg-surface-700/50 rounded-xl space-y-3">
          {[
            ['Email', user?.email || '—'],
            ['Member since', user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'],
            ['Current streak', `🔥 ${user?.streak || 0} days`],
            ['Badges earned', `🏅 ${user?.badges?.length || 0}`],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between">
              <span className="text-sm text-surface-500 dark:text-surface-400">{label}</span>
              <span className="text-sm font-medium text-surface-800 dark:text-white">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Save button */}
      <button onClick={handleSave} disabled={loading} className="btn-primary w-full py-3.5 text-base">
        {loading ? 'Saving…' : 'Save Changes'}
      </button>

      {/* Danger zone */}
      <div className="card p-6 border-red-200 dark:border-red-900/50">
        <h3 className="font-display font-bold text-red-600 dark:text-red-400 mb-3">Danger Zone</h3>
        <p className="text-sm text-surface-500 dark:text-surface-400 mb-4">
          Deleting your account will permanently remove all your data including transactions, budgets, and goals. This cannot be undone.
        </p>
        <button
          onClick={() => toast('Contact support to delete your account.', { icon: 'ℹ️' })}
          className="px-4 py-2 text-sm font-semibold text-red-600 border border-red-300 rounded-xl hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20 transition-all"
        >
          Delete Account
        </button>
      </div>
    </div>
  );
}
