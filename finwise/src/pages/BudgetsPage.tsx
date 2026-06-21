import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useFinancialData } from '../hooks/useFinancialData';
import { formatCurrency, getCategoryMeta, CATEGORY_META } from '../utils';
import { addBudget, deleteBudget } from '../services/budgets.service';
import Modal from '../components/shared/Modal';
import ProgressBar from '../components/shared/ProgressBar';
import EmptyState from '../components/shared/EmptyState';
import { Budget, ExpenseCategory } from '../types';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { format, startOfMonth, endOfMonth } from 'date-fns';

const BUDGET_COLORS = ['#14b8a6','#8b5cf6','#f59e0b','#3b82f6','#ef4444','#10b981','#ec4899','#06b6d4'];
const EXPENSE_CATS: ExpenseCategory[] = ['food','transportation','education','bills','shopping','entertainment','healthcare','family','business','rent','subscriptions','insurance'];

export default function BudgetsPage() {
  useFinancialData();
  const { user, budgets, addBudget: addToStore, removeBudget } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', category: 'food' as ExpenseCategory, limit: '', period: 'monthly' as const, color: BUDGET_COLORS[0]
  });

  const symbol = user?.currencySymbol || '₱';
  const totalLimit = budgets.reduce((a, b) => a + b.limit, 0);
  const totalSpent = budgets.reduce((a, b) => a + b.spent, 0);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.limit) return;
    const limit = parseFloat(form.limit);
    if (isNaN(limit) || limit <= 0) return toast.error('Enter a valid limit.');
    setLoading(true);
    try {
      const now = new Date();
      const data = {
        name: form.name || getCategoryMeta(form.category).label,
        category: form.category,
        limit,
        spent: 0,
        period: form.period,
        startDate: format(startOfMonth(now), 'yyyy-MM-dd'),
        endDate: format(endOfMonth(now), 'yyyy-MM-dd'),
        color: form.color,
      };
      const id = await addBudget(user.uid, data);
      addToStore({ ...data, id, uid: user.uid, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as Budget);
      toast.success('Budget created! 🎯');
      setShowModal(false);
      setForm({ name: '', category: 'food', limit: '', period: 'monthly', color: BUDGET_COLORS[0] });
    } catch {
      toast.error('Failed to create budget.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this budget?')) return;
    try {
      await deleteBudget(id);
      removeBudget(id);
      toast.success('Budget deleted.');
    } catch {
      toast.error('Failed to delete.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Budgets</h1>
          <p className="page-subtitle">Set limits, stay on track</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={16} /> New Budget
        </button>
      </div>

      {/* Overview */}
      {budgets.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-semibold text-surface-700 dark:text-surface-300">Total Budget Usage</p>
              <p className="text-2xl font-display font-bold text-surface-900 dark:text-white mt-1">
                {formatCurrency(totalSpent, symbol)} <span className="text-sm text-surface-400 font-normal">of {formatCurrency(totalLimit, symbol)}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-display font-bold gradient-text">{totalLimit > 0 ? ((totalSpent / totalLimit) * 100).toFixed(0) : 0}%</p>
              <p className="text-xs text-surface-400">used</p>
            </div>
          </div>
          <ProgressBar value={totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0} />
        </div>
      )}

      {/* Budget cards */}
      {budgets.length === 0 ? (
        <EmptyState emoji="🎯" title="No budgets yet" description="Create spending limits to keep your finances in check."
          action={<button onClick={() => setShowModal(true)} className="btn-primary"><Plus size={14} /> Create Budget</button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {budgets.map(b => {
            const pct = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
            const meta = getCategoryMeta(b.category);
            const isWarning = pct >= 80 && pct < 100;
            const isDanger = pct >= 100;
            return (
              <div key={b.id} className="card p-5 group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl" style={{ background: b.color + '20' }}>
                      {meta.emoji}
                    </div>
                    <div>
                      <p className="font-semibold text-surface-900 dark:text-white">{b.name}</p>
                      <p className="text-xs text-surface-400 capitalize">{b.period}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isDanger && <AlertTriangle size={16} className="text-red-500" />}
                    {isWarning && <AlertTriangle size={16} className="text-amber-500" />}
                    <button onClick={() => handleDelete(b.id)} className="opacity-0 group-hover:opacity-100 btn-ghost p-1 text-red-400 hover:text-red-600 transition-opacity">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <ProgressBar value={pct} color={b.color} />

                <div className="flex items-center justify-between mt-3">
                  <div>
                    <p className="text-lg font-display font-bold text-surface-900 dark:text-white">{formatCurrency(b.spent, symbol)}</p>
                    <p className="text-xs text-surface-400">spent of {formatCurrency(b.limit, symbol)}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-display font-bold ${isDanger ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-mint-600'}`}>
                      {pct.toFixed(0)}%
                    </p>
                    <p className="text-xs text-surface-400">
                      {isDanger ? `Over by ${formatCurrency(b.spent - b.limit, symbol)}` : `${formatCurrency(b.limit - b.spent, symbol)} left`}
                    </p>
                  </div>
                </div>

                {isDanger && (
                  <div className="mt-3 p-2.5 bg-red-50 dark:bg-red-900/10 rounded-xl flex items-center gap-2">
                    <AlertTriangle size={14} className="text-red-500 shrink-0" />
                    <p className="text-xs text-red-600 dark:text-red-400">Over budget! Consider reducing spending.</p>
                  </div>
                )}
                {isWarning && !isDanger && (
                  <div className="mt-3 p-2.5 bg-amber-50 dark:bg-amber-900/10 rounded-xl flex items-center gap-2">
                    <AlertTriangle size={14} className="text-amber-500 shrink-0" />
                    <p className="text-xs text-amber-600 dark:text-amber-400">Approaching your budget limit.</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add budget modal */}
      {showModal && (
        <Modal title="Create Budget" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="label">Budget Name</label>
              <input className="input" placeholder="e.g. Monthly Food Budget" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label className="label">Category</label>
              <div className="grid grid-cols-4 gap-2">
                {EXPENSE_CATS.map(cat => {
                  const meta = CATEGORY_META[cat];
                  return (
                    <button key={cat} type="button" onClick={() => setForm(f => ({ ...f, category: cat }))}
                      className={`p-2.5 rounded-xl border-2 text-center transition-all ${form.category === cat ? 'border-mint-400 bg-mint-50 dark:bg-mint-900/20' : 'border-surface-200 dark:border-surface-600'}`}>
                      <div className="text-xl">{meta?.emoji || '📌'}</div>
                      <p className="text-[10px] font-semibold text-surface-600 dark:text-surface-300 mt-0.5 truncate">{(meta?.label || cat).split(' ')[0]}</p>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="label">Spending Limit</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400 font-semibold">{symbol}</span>
                <input type="number" className="input pl-8" placeholder="0.00" step="0.01" min="1"
                  value={form.limit} onChange={e => setForm(f => ({ ...f, limit: e.target.value }))} required />
              </div>
            </div>
            <div>
              <label className="label">Color</label>
              <div className="flex gap-2 flex-wrap">
                {BUDGET_COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                    className={`w-8 h-8 rounded-full transition-transform ${form.color === c ? 'scale-125 ring-2 ring-offset-2 ring-surface-400' : 'hover:scale-110'}`}
                    style={{ background: c }} />
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">
                {loading ? 'Creating…' : 'Create Budget'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
