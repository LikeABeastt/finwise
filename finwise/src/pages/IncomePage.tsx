import { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useFinancialData } from '../hooks/useFinancialData';
import { formatCurrency, formatDate, getCategoryMeta } from '../utils';
import { deleteTransaction } from '../services/transactions.service';
import AddTransactionModal from '../components/expenses/AddTransactionModal';
import EmptyState from '../components/shared/EmptyState';
import { Plus, Trash2, Search } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import { format, subMonths } from 'date-fns';

export default function IncomePage() {
  useFinancialData();
  const { user, transactions, removeTransaction } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [filterMonth, setFilterMonth] = useState(format(new Date(), 'yyyy-MM'));

  const symbol = user?.currencySymbol || '₱';
  const allIncome = transactions.filter(t => t.type === 'income');

  const filtered = useMemo(() =>
    allIncome.filter(t => {
      const matchMonth = filterMonth ? t.date.startsWith(filterMonth) : true;
      const matchSearch = search ? (t.notes?.toLowerCase().includes(search.toLowerCase()) || getCategoryMeta(t.category).label.toLowerCase().includes(search.toLowerCase())) : true;
      return matchMonth && matchSearch;
    }).sort((a, b) => b.date.localeCompare(a.date)),
    [allIncome, filterMonth, search]
  );

  const total = filtered.reduce((a, t) => a + t.amount, 0);

  // 6-month trend
  const monthlyTrend = Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(new Date(), 5 - i);
    const monthStr = format(d, 'yyyy-MM');
    const amount = allIncome.filter(t => t.date.startsWith(monthStr)).reduce((a, t) => a + t.amount, 0);
    return { month: format(d, 'MMM'), amount };
  });

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this income entry?')) return;
    try {
      await deleteTransaction(id);
      removeTransaction(id);
      toast.success('Income deleted.');
    } catch {
      toast.error('Failed to delete.');
    }
  };

  const grouped = filtered.reduce((acc, t) => {
    acc[t.date] = acc[t.date] || [];
    acc[t.date].push(t);
    return acc;
  }, {} as Record<string, typeof filtered>);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Income</h1>
          <p className="page-subtitle">All your earnings in one place</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus size={16} /> Add Income
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5">
          <p className="text-xs text-surface-400 mb-1">Total This Period</p>
          <p className="text-2xl font-display font-bold text-mint-600">{formatCurrency(total, symbol)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-surface-400 mb-1">Sources</p>
          <p className="text-2xl font-display font-bold text-surface-800 dark:text-white">
            {[...new Set(filtered.map(t => t.category))].length}
          </p>
        </div>
      </div>

      {/* 6-month chart */}
      {allIncome.length > 0 && (
        <div className="card p-5">
          <h3 className="font-display font-bold text-surface-900 dark:text-white mb-4">Income Trend (6 months)</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={monthlyTrend} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12, fontSize: 12 }}
                formatter={(v: number) => [formatCurrency(v, symbol), 'Income']} />
              <Bar dataKey="amount" fill="#14b8a6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input className="input pl-8" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <input type="month" className="input sm:w-40" value={filterMonth} onChange={e => setFilterMonth(e.target.value)} />
      </div>

      {/* Income list */}
      {filtered.length === 0 ? (
        <EmptyState emoji="💰" title="No income found" description="Start logging your income sources."
          action={<button onClick={() => setShowAdd(true)} className="btn-primary"><Plus size={14} /> Add Income</button>} />
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a)).map(([date, txns]) => (
            <div key={date}>
              <p className="text-xs font-semibold text-surface-500 uppercase tracking-wide mb-2">{formatDate(date)}</p>
              <div className="card divide-y divide-surface-100 dark:divide-surface-700/50 overflow-hidden">
                {txns.map(t => {
                  const meta = getCategoryMeta(t.category, t.customCategory);
                  return (
                    <div key={t.id} className="flex items-center gap-3 p-4 hover:bg-surface-50 dark:hover:bg-surface-700/30 group transition-colors">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: meta.color + '20' }}>
                        {meta.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-surface-900 dark:text-white">{meta.label}</p>
                        {t.notes && <p className="text-xs text-surface-400 truncate">{t.notes}</p>}
                      </div>
                      <p className="text-sm font-mono font-bold text-mint-600">+{formatCurrency(t.amount, symbol)}</p>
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

      {showAdd && <AddTransactionModal onClose={() => setShowAdd(false)} defaultType="income" />}
    </div>
  );
}
