import { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useFinancialData } from '../hooks/useFinancialData';
import { formatCurrency, formatDate, getCategoryMeta } from '../utils';
import { deleteTransaction } from '../services/transactions.service';
import AddTransactionModal from '../components/expenses/AddTransactionModal';
import EmptyState from '../components/shared/EmptyState';
import { Plus, Trash2, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function ExpensesPage() {
  useFinancialData();
  const { user, transactions, removeTransaction } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [filterMonth, setFilterMonth] = useState(format(new Date(), 'yyyy-MM'));

  const symbol = user?.currencySymbol || '₱';
  const expenses = transactions.filter(t => t.type === 'expense');

  const filtered = useMemo(() => {
    return expenses.filter(t => {
      const matchMonth = filterMonth ? t.date.startsWith(filterMonth) : true;
      const matchSearch = search ? (t.notes?.toLowerCase().includes(search.toLowerCase()) || getCategoryMeta(t.category).label.toLowerCase().includes(search.toLowerCase())) : true;
      const matchCat = filterCat !== 'all' ? t.category === filterCat : true;
      return matchMonth && matchSearch && matchCat;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, filterMonth, search, filterCat]);

  const total = filtered.reduce((a, t) => a + t.amount, 0);
  const categories = [...new Set(expenses.map(t => t.category))];

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      removeTransaction(id);
      toast.success('Transaction deleted.');
    } catch {
      toast.error('Failed to delete.');
    }
  };

  // Group by date
  const grouped = filtered.reduce((acc, t) => {
    acc[t.date] = acc[t.date] || [];
    acc[t.date].push(t);
    return acc;
  }, {} as Record<string, typeof filtered>);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-subtitle">Track where your money goes</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus size={16} /> Add Expense
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-xs text-surface-400 mb-1">This period</p>
          <p className="text-xl font-display font-bold text-coral-600">{formatCurrency(total, symbol)}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs text-surface-400 mb-1">Transactions</p>
          <p className="text-xl font-display font-bold text-surface-800 dark:text-white">{filtered.length}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs text-surface-400 mb-1">Daily avg</p>
          <p className="text-xl font-display font-bold text-surface-800 dark:text-white">
            {filtered.length > 0 ? formatCurrency(total / Math.max(Object.keys(grouped).length, 1), symbol) : formatCurrency(0, symbol)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input type="text" className="input pl-8" placeholder="Search transactions…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <input type="month" className="input sm:w-40" value={filterMonth} onChange={e => setFilterMonth(e.target.value)} />
        <select className="input sm:w-44" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{getCategoryMeta(c).emoji} {getCategoryMeta(c).label}</option>)}
        </select>
      </div>

      {/* Transaction list */}
      {filtered.length === 0 ? (
        <EmptyState emoji="🧾" title="No expenses found" description="Add your first expense or adjust your filters."
          action={<button onClick={() => setShowAdd(true)} className="btn-primary"><Plus size={14} /> Add Expense</button>} />
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a)).map(([date, txns]) => (
            <div key={date}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wide">{formatDate(date)}</p>
                <p className="text-xs font-mono text-coral-600">{formatCurrency(txns.reduce((a, t) => a + t.amount, 0), symbol)}</p>
              </div>
              <div className="card divide-y divide-surface-100 dark:divide-surface-700/50 overflow-hidden">
                {txns.map(t => {
                  const meta = getCategoryMeta(t.category, t.customCategory);
                  return (
                    <div key={t.id} className="flex items-center gap-3 p-4 hover:bg-surface-50 dark:hover:bg-surface-700/30 transition-colors group">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0" style={{ background: meta.color + '20' }}>
                        {meta.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-surface-900 dark:text-white">{meta.label}</p>
                        {t.notes && <p className="text-xs text-surface-400 truncate">{t.notes}</p>}
                        <p className="text-xs text-surface-400">{t.paymentMethod?.replace('_', ' ')}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-mono font-bold text-coral-600">-{formatCurrency(t.amount, symbol)}</p>
                      </div>
                      <button onClick={() => handleDelete(t.id)} className="opacity-0 group-hover:opacity-100 btn-ghost p-1.5 text-red-400 hover:text-red-600 transition-opacity">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && <AddTransactionModal onClose={() => setShowAdd(false)} defaultType="expense" />}
    </div>
  );
}
