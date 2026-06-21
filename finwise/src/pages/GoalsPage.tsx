import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useFinancialData } from '../hooks/useFinancialData';
import { formatCurrency, daysUntil } from '../utils';
import { addGoal, deleteGoal, updateGoal } from '../services/goals.service';
import Modal from '../components/shared/Modal';
import ProgressBar from '../components/shared/ProgressBar';
import EmptyState from '../components/shared/EmptyState';
import { Goal, GoalCategory } from '../types';
import { Plus, Trash2, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const GOAL_COLORS = ['#14b8a6','#8b5cf6','#f59e0b','#3b82f6','#ef4444','#10b981','#ec4899'];
const GOAL_TEMPLATES: { category: GoalCategory; emoji: string; label: string }[] = [
  { category: 'emergency_fund', emoji: '🛡️', label: 'Emergency Fund' },
  { category: 'vacation',       emoji: '✈️', label: 'Vacation' },
  { category: 'gadget',         emoji: '📱', label: 'New Gadget' },
  { category: 'education',      emoji: '🎓', label: 'Education' },
  { category: 'vehicle',        emoji: '🚗', label: 'Vehicle' },
  { category: 'home',           emoji: '🏠', label: 'Home / Rent' },
  { category: 'investment',     emoji: '📈', label: 'Investment' },
  { category: 'wedding',        emoji: '💍', label: 'Wedding' },
  { category: 'business',       emoji: '🏢', label: 'Business' },
  { category: 'custom',         emoji: '✨', label: 'Custom' },
];

export default function GoalsPage() {
  useFinancialData();
  const { user, goals, addGoal: addToStore, updateGoal: updateGoalStore, removeGoal } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [showAddFunds, setShowAddFunds] = useState<Goal | null>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', category: 'emergency_fund' as GoalCategory,
    targetAmount: '', targetDate: format(new Date(new Date().setFullYear(new Date().getFullYear() + 1)), 'yyyy-MM-dd'),
    color: GOAL_COLORS[0], emoji: '🛡️',
  });

  const symbol = user?.currencySymbol || '₱';
  const totalSaved = goals.reduce((a, g) => a + g.currentAmount, 0);
  const totalTarget = goals.reduce((a, g) => a + g.targetAmount, 0);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const target = parseFloat(form.targetAmount);
    if (isNaN(target) || target <= 0) return toast.error('Enter a valid target amount.');
    setLoading(true);
    try {
      const data = {
        name: form.name,
        category: form.category,
        targetAmount: target,
        currentAmount: 0,
        targetDate: form.targetDate,
        color: form.color,
        emoji: form.emoji,
        isCompleted: false,
      };
      const id = await addGoal(user.uid, data);
      addToStore({ ...data, id, uid: user.uid, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      toast.success('Goal created! 🎯');
      setShowModal(false);
      setForm({ name: '', category: 'emergency_fund', targetAmount: '', targetDate: format(new Date(new Date().setFullYear(new Date().getFullYear() + 1)), 'yyyy-MM-dd'), color: GOAL_COLORS[0], emoji: '🛡️' });
    } catch {
      toast.error('Failed to create goal.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showAddFunds) return;
    const amount = parseFloat(fundAmount);
    if (isNaN(amount) || amount <= 0) return toast.error('Enter a valid amount.');
    setLoading(true);
    try {
      const newAmount = showAddFunds.currentAmount + amount;
      const isCompleted = newAmount >= showAddFunds.targetAmount;
      await updateGoal(showAddFunds.id, { currentAmount: newAmount, isCompleted });
      updateGoalStore(showAddFunds.id, { currentAmount: newAmount, isCompleted });
      if (isCompleted) toast.success(`🎉 Goal "${showAddFunds.name}" completed! Amazing!`);
      else toast.success(`Added ${formatCurrency(amount, symbol)} to ${showAddFunds.name}!`);
      setShowAddFunds(null);
      setFundAmount('');
    } catch {
      toast.error('Failed to add funds.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this goal?')) return;
    try {
      await deleteGoal(id);
      removeGoal(id);
      toast.success('Goal deleted.');
    } catch {
      toast.error('Failed to delete.');
    }
  };

  const selectTemplate = (t: typeof GOAL_TEMPLATES[0]) => {
    setForm(f => ({ ...f, category: t.category, emoji: t.emoji, name: t.label }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Savings Goals</h1>
          <p className="page-subtitle">Dream big, save smart</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={16} /> New Goal
        </button>
      </div>

      {/* Overview */}
      {goals.length > 0 && (
        <div className="card p-5 bg-gradient-to-br from-violet-50 to-mint-50 dark:from-violet-900/10 dark:to-mint-900/10">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-semibold text-surface-600 dark:text-surface-300">Total Saved</p>
              <p className="text-2xl font-display font-bold text-surface-900 dark:text-white mt-1">
                {formatCurrency(totalSaved, symbol)}
                <span className="text-sm text-surface-400 font-normal ml-2">of {formatCurrency(totalTarget, symbol)}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-display font-bold gradient-text">{totalTarget > 0 ? ((totalSaved / totalTarget) * 100).toFixed(0) : 0}%</p>
            </div>
          </div>
          <ProgressBar value={totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0} color="#8b5cf6" height={10} />
          <p className="text-xs text-surface-400 mt-2">{goals.length} active goal{goals.length !== 1 ? 's' : ''}</p>
        </div>
      )}

      {/* Goal cards */}
      {goals.length === 0 ? (
        <EmptyState emoji="🎯" title="No goals yet" description="Set a savings goal and watch your money grow!"
          action={<button onClick={() => setShowModal(true)} className="btn-primary"><Plus size={14} /> Create Goal</button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {goals.map(g => {
            const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
            const days = daysUntil(g.targetDate);
            const remaining = g.targetAmount - g.currentAmount;
            const monthsLeft = Math.max(1, Math.ceil(days / 30));
            const monthlyNeeded = remaining / monthsLeft;

            return (
              <div key={g.id} className="card p-5 group hover:-translate-y-0.5 transition-all duration-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ background: g.color + '20' }}>
                      {g.emoji}
                    </div>
                    <div>
                      <p className="font-bold text-surface-900 dark:text-white">{g.name}</p>
                      <p className="text-xs text-surface-400">{days > 0 ? `${days} days left` : 'Past due'}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(g.id)} className="opacity-0 group-hover:opacity-100 btn-ghost p-1 text-red-400 hover:text-red-600 transition-opacity">
                    <Trash2 size={14} />
                  </button>
                </div>

                {/* Progress */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-surface-500 mb-1.5">
                    <span>{formatCurrency(g.currentAmount, symbol)} saved</span>
                    <span className="font-semibold" style={{ color: g.color }}>{pct.toFixed(0)}%</span>
                  </div>
                  <ProgressBar value={pct} color={g.color} height={10} />
                  <p className="text-xs text-surface-400 mt-1 text-right">{formatCurrency(g.targetAmount, symbol)} goal</p>
                </div>

                {/* Monthly needed */}
                {remaining > 0 && (
                  <div className="bg-surface-50 dark:bg-surface-700/50 rounded-xl p-3 mb-3">
                    <p className="text-xs text-surface-500">Save <strong className="text-surface-700 dark:text-surface-200">{formatCurrency(monthlyNeeded, symbol)}/mo</strong> to reach your goal on time</p>
                  </div>
                )}

                {g.isCompleted ? (
                  <div className="flex items-center justify-center gap-2 py-2.5 bg-mint-50 dark:bg-mint-900/20 rounded-xl">
                    <span>🎉</span>
                    <p className="text-sm font-bold text-mint-600 dark:text-mint-400">Goal Completed!</p>
                  </div>
                ) : (
                  <button onClick={() => setShowAddFunds(g)} className="w-full btn-secondary py-2 text-sm">
                    <PlusCircle size={14} /> Add Funds
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create goal modal */}
      {showModal && (
        <Modal title="Create Savings Goal" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            {/* Templates */}
            <div>
              <label className="label">Quick Templates</label>
              <div className="grid grid-cols-5 gap-2 mb-2">
                {GOAL_TEMPLATES.map(t => (
                  <button key={t.category} type="button" onClick={() => selectTemplate(t)}
                    className={`p-2 rounded-xl border-2 text-center transition-all ${form.category === t.category ? 'border-mint-400 bg-mint-50 dark:bg-mint-900/20' : 'border-surface-200 dark:border-surface-600 hover:border-mint-300'}`}>
                    <div className="text-xl">{t.emoji}</div>
                    <p className="text-[9px] font-semibold text-surface-600 dark:text-surface-300 mt-0.5 truncate">{t.label.split(' ')[0]}</p>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Goal Name</label>
              <input className="input" placeholder="e.g. iPhone 16, Emergency Fund…" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Target Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400 font-semibold">{symbol}</span>
                <input type="number" className="input pl-8" placeholder="0.00" step="0.01" min="1"
                  value={form.targetAmount} onChange={e => setForm(f => ({ ...f, targetAmount: e.target.value }))} required />
              </div>
            </div>
            <div>
              <label className="label">Target Date</label>
              <input type="date" className="input" value={form.targetDate} min={format(new Date(), 'yyyy-MM-dd')}
                onChange={e => setForm(f => ({ ...f, targetDate: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Color</label>
              <div className="flex gap-2 flex-wrap">
                {GOAL_COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                    className={`w-8 h-8 rounded-full transition-transform ${form.color === c ? 'scale-125 ring-2 ring-offset-2 ring-surface-400' : 'hover:scale-110'}`}
                    style={{ background: c }} />
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">
                {loading ? 'Creating…' : 'Create Goal'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add funds modal */}
      {showAddFunds && (
        <Modal title={`Add Funds to "${showAddFunds.name}"`} onClose={() => setShowAddFunds(null)} size="sm">
          <div className="text-center mb-5">
            <div className="text-4xl mb-2">{showAddFunds.emoji}</div>
            <ProgressBar value={showAddFunds.targetAmount > 0 ? (showAddFunds.currentAmount / showAddFunds.targetAmount) * 100 : 0} color={showAddFunds.color} height={8} />
            <p className="text-xs text-surface-400 mt-2">{formatCurrency(showAddFunds.currentAmount, symbol)} / {formatCurrency(showAddFunds.targetAmount, symbol)}</p>
          </div>
          <form onSubmit={handleAddFunds} className="space-y-4">
            <div>
              <label className="label">Amount to Add</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400 font-semibold">{symbol}</span>
                <input type="number" className="input pl-8 text-xl font-mono font-bold" placeholder="0.00" step="0.01" min="1"
                  value={fundAmount} onChange={e => setFundAmount(e.target.value)} required autoFocus />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowAddFunds(null)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">
                {loading ? 'Adding…' : 'Add Funds'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
