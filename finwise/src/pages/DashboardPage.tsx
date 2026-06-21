import { useAppStore } from '../store/useAppStore';
import { useFinancialData } from '../hooks/useFinancialData';
import { formatCurrency, getCategoryMeta, PROFILE_META } from '../utils';
import StatCard from '../components/shared/StatCard';
import EmptyState from '../components/shared/EmptyState';
import ProgressBar from '../components/shared/ProgressBar';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { format, subDays, parseISO } from 'date-fns';
import { useState } from 'react';
import AddTransactionModal from '../components/expenses/AddTransactionModal';
import { TrendingUp, TrendingDown, Target, PiggyBank, Plus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const COLORS = ['#14b8a6', '#8b5cf6', '#f59e0b', '#3b82f6', '#ef4444', '#10b981', '#ec4899', '#06b6d4'];

export default function DashboardPage() {
  const { user, transactions, budgets, goals, dashboardStats } = useAppStore();
  const { insights } = useFinancialData();
  const [showAdd, setShowAdd] = useState(false);

  const symbol = user?.currencySymbol || '₱';
  const profileMeta = user?.profileType ? PROFILE_META[user.profileType] : null;

  // Build 7-day spending chart
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayTxns = transactions.filter(t => t.date === dateStr);
    return {
      day: format(date, 'EEE'),
      income: dayTxns.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0),
      expense: dayTxns.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0),
    };
  });

  // Pie data for expense categories
  const categoryMap: Record<string, number> = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    const key = t.customCategory || t.category;
    categoryMap[key] = (categoryMap[key] || 0) + t.amount;
  });
  const pieData = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, value]) => ({ name: getCategoryMeta(name).label, value, emoji: getCategoryMeta(name).emoji }));

  const recentTxns = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const stats = dashboardStats;

  const healthGrade = stats?.healthScore.grade || 'fair';
  const gradeColor = { poor: '#ef4444', fair: '#f59e0b', good: '#14b8a6', excellent: '#8b5cf6' }[healthGrade];
  const gradeEmoji = { poor: '😟', fair: '😐', good: '😊', excellent: '🌟' }[healthGrade];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome banner */}
      <div className="bg-gradient-hero rounded-3xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {profileMeta && <span className="badge bg-white/20 text-white">{profileMeta.emoji} {profileMeta.label}</span>}
              {(user?.streak ?? 0) > 0 && <span className="badge bg-white/20 text-white">🔥 {user?.streak}-day streak</span>}
            </div>
            <h2 className="text-2xl font-display font-bold">
              {stats ? `${symbol}${stats.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
            </h2>
            <p className="text-white/70 text-sm mt-1">Net balance this month</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="bg-white/20 hover:bg-white/30 backdrop-blur px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all">
            <Plus size={16} /> Add Transaction
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Monthly Income" value={formatCurrency(stats?.monthlyIncome || 0, symbol)} icon="💰" gradient="from-mint-400 to-teal-500" trend={{ value: 0, label: 'vs last month' }} />
        <StatCard label="Monthly Expenses" value={formatCurrency(stats?.monthlyExpenses || 0, symbol)} icon="💸" gradient="from-coral-400 to-rose-500" />
        <StatCard label="Monthly Savings" value={formatCurrency(stats?.monthlySavings || 0, symbol)} icon="🐷" gradient="from-violet-400 to-purple-500" />
        <StatCard label="Savings Rate" value={`${(stats?.savingsRate || 0).toFixed(1)}%`} icon="📈" gradient="from-gold-400 to-amber-500" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spending chart */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-bold text-surface-900 dark:text-white">7-Day Overview</h3>
              <p className="text-xs text-surface-400">Income vs Expenses</p>
            </div>
          </div>
          {transactions.length === 0 ? (
            <div className="h-48 flex items-center justify-center">
              <EmptyState emoji="📊" title="No data yet" description="Add your first transaction to see the chart." />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={last7} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f04923" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f04923" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(val: number) => [formatCurrency(val, symbol), '']}
                />
                <Area type="monotone" dataKey="income" stroke="#14b8a6" strokeWidth={2.5} fill="url(#incomeGrad)" name="Income" />
                <Area type="monotone" dataKey="expense" stroke="#f04923" strokeWidth={2.5} fill="url(#expenseGrad)" name="Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Health Score */}
        <div className="card p-5 flex flex-col">
          <h3 className="font-display font-bold text-surface-900 dark:text-white mb-1">Financial Health</h3>
          <p className="text-xs text-surface-400 mb-5">Based on your spending habits</p>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative w-32 h-32 mb-4">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="12" className="dark:stroke-surface-700" />
                <circle cx="60" cy="60" r="50" fill="none" stroke={gradeColor} strokeWidth="12"
                  strokeDasharray={`${(stats?.healthScore.total || 0) * 3.14} 314`}
                  strokeLinecap="round" style={{ transition: 'stroke-dasharray 1s ease' }} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-display font-bold" style={{ color: gradeColor }}>{stats?.healthScore.total || 0}</span>
                <span className="text-xs text-surface-400">/100</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">{gradeEmoji}</span>
              <span className="font-display font-bold text-lg text-surface-900 dark:text-white capitalize">{healthGrade}</span>
            </div>
            {stats?.healthScore.suggestions.slice(0, 2).map((s, i) => (
              <p key={i} className="text-xs text-surface-500 dark:text-surface-400 text-center mb-1">{s}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent transactions */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-surface-900 dark:text-white">Recent Transactions</h3>
            <Link to="/expenses" className="text-xs text-mint-600 hover:text-mint-700 font-semibold flex items-center gap-1">
              See all <ArrowRight size={12} />
            </Link>
          </div>
          {recentTxns.length === 0 ? (
            <EmptyState emoji="🧾" title="No transactions yet" description="Start tracking your spending today." action={
              <button onClick={() => setShowAdd(true)} className="btn-primary py-2 px-4 text-sm"><Plus size={14} /> Add Transaction</button>
            } />
          ) : (
            <div className="space-y-2">
              {recentTxns.map(t => {
                const meta = getCategoryMeta(t.category, t.customCategory);
                return (
                  <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-700/50 transition-colors">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0" style={{ background: meta.color + '20' }}>
                      {meta.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-surface-900 dark:text-white truncate">{meta.label}</p>
                      <p className="text-xs text-surface-400 truncate">{t.notes || t.date}</p>
                    </div>
                    <p className={`text-sm font-mono font-bold shrink-0 ${t.type === 'income' ? 'text-mint-600' : 'text-coral-600'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount, symbol)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column: Budgets + Goals */}
        <div className="space-y-6">
          {/* Budget summary */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-surface-900 dark:text-white">Budgets</h3>
              <Link to="/budgets" className="text-xs text-mint-600 font-semibold flex items-center gap-1">View <ArrowRight size={12} /></Link>
            </div>
            {budgets.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-surface-400 mb-2">No budgets yet</p>
                <Link to="/budgets" className="text-xs text-mint-600 font-semibold">+ Create budget</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {budgets.slice(0, 3).map(b => {
                  const pct = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
                  const meta = getCategoryMeta(b.category);
                  return (
                    <div key={b.id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-surface-700 dark:text-surface-300 flex items-center gap-1.5">
                          {meta.emoji} {b.name}
                        </span>
                        <span className="text-xs text-surface-400">{pct.toFixed(0)}%</span>
                      </div>
                      <ProgressBar value={pct} color={b.color} />
                      <div className="flex justify-between mt-1">
                        <span className="text-xs text-surface-400">{formatCurrency(b.spent, symbol)}</span>
                        <span className="text-xs text-surface-400">{formatCurrency(b.limit, symbol)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Goals summary */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-surface-900 dark:text-white">Goals</h3>
              <Link to="/goals" className="text-xs text-mint-600 font-semibold flex items-center gap-1">View <ArrowRight size={12} /></Link>
            </div>
            {goals.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-surface-400 mb-2">No goals yet</p>
                <Link to="/goals" className="text-xs text-mint-600 font-semibold">+ Create goal</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {goals.slice(0, 3).map(g => {
                  const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
                  return (
                    <div key={g.id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-surface-700 dark:text-surface-300 flex items-center gap-1.5">
                          {g.emoji} {g.name}
                        </span>
                        <span className="text-xs text-surface-400">{pct.toFixed(0)}%</span>
                      </div>
                      <ProgressBar value={pct} color={g.color} />
                      <div className="flex justify-between mt-1">
                        <span className="text-xs text-surface-400">{formatCurrency(g.currentAmount, symbol)}</span>
                        <span className="text-xs text-surface-400">{formatCurrency(g.targetAmount, symbol)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div>
          <h3 className="font-display font-bold text-surface-900 dark:text-white mb-4">💡 Smart Insights</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {insights.map(ins => {
              const bg = { info: 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800', warning: 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800', success: 'bg-mint-50 dark:bg-mint-900/10 border-mint-200 dark:border-mint-800', tip: 'bg-violet-50 dark:bg-violet-900/10 border-violet-200 dark:border-violet-800' }[ins.severity];
              return (
                <div key={ins.id} className={`p-4 rounded-2xl border ${bg} animate-slide-up`}>
                  <p className="text-sm font-bold text-surface-800 dark:text-white mb-1">{ins.title}</p>
                  <p className="text-xs text-surface-600 dark:text-surface-400">{ins.message}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Category pie chart */}
      {pieData.length > 0 && (
        <div className="card p-5">
          <h3 className="font-display font-bold text-surface-900 dark:text-white mb-5">Spending by Category</h3>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ResponsiveContainer width={220} height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => [formatCurrency(v, symbol), '']} contentStyle={{ borderRadius: 12, fontSize: 12, background: '#1e293b', border: 'none' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {pieData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <p className="text-xs text-surface-600 dark:text-surface-300 truncate">{d.emoji} {d.name}</p>
                  <p className="text-xs font-mono font-semibold text-surface-800 dark:text-white ml-auto shrink-0">{formatCurrency(d.value, symbol)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAdd && <AddTransactionModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}
