import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useFinancialData } from '../hooks/useFinancialData';
import { formatCurrency, formatDate, getCategoryMeta, sumByType, groupByCategory } from '../utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  useFinancialData();
  const { user, transactions, budgets, goals } = useAppStore();
  const [period, setPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));

  const symbol = user?.currencySymbol || '₱';

  // Monthly data for 12 months
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const d = subMonths(new Date(), 11 - i);
    const monthStr = format(d, 'yyyy-MM');
    const txns = transactions.filter(t => t.date.startsWith(monthStr));
    return {
      month: format(d, 'MMM yy'),
      income: sumByType(txns, 'income'),
      expenses: sumByType(txns, 'expense'),
      savings: sumByType(txns, 'income') - sumByType(txns, 'expense'),
    };
  });

  // Current month filtered
  const monthTxns = transactions.filter(t => t.date.startsWith(selectedMonth));
  const monthIncome = sumByType(monthTxns, 'income');
  const monthExpenses = sumByType(monthTxns, 'expense');
  const monthSavings = monthIncome - monthExpenses;
  const categoryBreakdown = groupByCategory(monthTxns.filter(t => t.type === 'expense'));
  const topCategories = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1]);

  // CSV Export
  const exportCSV = () => {
    const rows = [
      ['Date', 'Type', 'Category', 'Amount', 'Notes', 'Payment Method'],
      ...transactions.map(t => [
        t.date, t.type, getCategoryMeta(t.category).label,
        t.amount.toFixed(2), t.notes || '', t.paymentMethod || ''
      ])
    ];
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `finwise-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click(); URL.revokeObjectURL(url);
    toast.success('CSV exported! 📊');
  };

  // PDF Export (simple text-based)
  const exportPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      const pg = doc.internal.pageSize;
      let y = 20;

      // Header
      doc.setFillColor(20, 184, 166);
      doc.rect(0, 0, pg.getWidth(), 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('FinWise Financial Report', 20, 25);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated: ${format(new Date(), 'MMMM d, yyyy')} | User: ${user?.name}`, 20, 35);
      y = 55;

      // Summary
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Monthly Summary', 20, y); y += 10;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text(`Total Income:   ${symbol}${monthIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 20, y); y += 8;
      doc.text(`Total Expenses: ${symbol}${monthExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 20, y); y += 8;
      doc.text(`Net Savings:    ${symbol}${monthSavings.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 20, y); y += 8;
      doc.text(`Savings Rate:   ${monthIncome > 0 ? ((monthSavings / monthIncome) * 100).toFixed(1) : 0}%`, 20, y); y += 15;

      // Top categories
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Top Expense Categories', 20, y); y += 10;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      topCategories.slice(0, 8).forEach(([cat, amount]) => {
        const meta = getCategoryMeta(cat);
        doc.text(`${meta.label}: ${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 20, y); y += 8;
      });
      y += 10;

      // Recent transactions
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Recent Transactions', 20, y); y += 10;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      transactions.slice(0, 20).forEach(t => {
        if (y > 270) { doc.addPage(); y = 20; }
        const meta = getCategoryMeta(t.category);
        const sign = t.type === 'income' ? '+' : '-';
        doc.text(`${t.date}  ${meta.label.padEnd(18)}  ${sign}${symbol}${t.amount.toFixed(2)}  ${t.notes || ''}`, 20, y);
        y += 7;
      });

      doc.save(`finwise-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
      toast.success('PDF exported! 📄');
    } catch {
      toast.error('PDF export failed. Try CSV instead.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Understand your financial patterns</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn-secondary py-2 px-3 text-sm">
            <FileSpreadsheet size={15} /> CSV
          </button>
          <button onClick={exportPDF} className="btn-primary py-2 px-3 text-sm">
            <FileText size={15} /> PDF
          </button>
        </div>
      </div>

      {/* Period selector */}
      <div className="flex gap-2 p-1 bg-surface-100 dark:bg-surface-800 rounded-xl w-fit">
        {(['monthly', 'annual'] as const).map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${period === p ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-white shadow-soft' : 'text-surface-500 hover:text-surface-700'}`}>
            {p}
          </button>
        ))}
      </div>

      {period === 'monthly' && (
        <div className="flex gap-3 items-center">
          <label className="label mb-0">Month:</label>
          <input type="month" className="input w-44" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} />
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-5 text-center">
          <p className="text-xs text-surface-400 mb-1">Income</p>
          <p className="text-xl font-display font-bold text-mint-600">{formatCurrency(period === 'monthly' ? monthIncome : monthlyData.reduce((a, m) => a + m.income, 0), symbol)}</p>
        </div>
        <div className="card p-5 text-center">
          <p className="text-xs text-surface-400 mb-1">Expenses</p>
          <p className="text-xl font-display font-bold text-coral-600">{formatCurrency(period === 'monthly' ? monthExpenses : monthlyData.reduce((a, m) => a + m.expenses, 0), symbol)}</p>
        </div>
        <div className="card p-5 text-center">
          <p className="text-xs text-surface-400 mb-1">Savings</p>
          <p className={`text-xl font-display font-bold ${(period === 'monthly' ? monthSavings : monthlyData.reduce((a, m) => a + m.savings, 0)) >= 0 ? 'text-mint-600' : 'text-coral-600'}`}>
            {formatCurrency(period === 'monthly' ? monthSavings : monthlyData.reduce((a, m) => a + m.savings, 0), symbol)}
          </p>
        </div>
      </div>

      {/* Annual trend chart */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-surface-900 dark:text-white mb-5">12-Month Income vs Expenses</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={monthlyData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-surface-700" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12, fontSize: 12 }}
              formatter={(v: number) => [formatCurrency(v, symbol), '']} />
            <Bar dataKey="income" fill="#14b8a6" radius={[4, 4, 0, 0]} name="Income" />
            <Bar dataKey="expenses" fill="#f04923" radius={[4, 4, 0, 0]} name="Expenses" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Savings trend */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-surface-900 dark:text-white mb-5">Savings Trend</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={monthlyData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-surface-700" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12, fontSize: 12 }}
              formatter={(v: number) => [formatCurrency(v, symbol), 'Savings']} />
            <Line type="monotone" dataKey="savings" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Category breakdown */}
      {topCategories.length > 0 && (
        <div className="card p-5">
          <h3 className="font-display font-bold text-surface-900 dark:text-white mb-5">
            {period === 'monthly' ? 'Monthly' : 'Annual'} Expense Breakdown
          </h3>
          <div className="space-y-3">
            {topCategories.map(([cat, amount]) => {
              const meta = getCategoryMeta(cat);
              const pct = monthExpenses > 0 ? (amount / monthExpenses) * 100 : 0;
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-surface-700 dark:text-surface-300 flex items-center gap-2">
                      <span>{meta.emoji}</span> {meta.label}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-surface-400">{pct.toFixed(1)}%</span>
                      <span className="text-sm font-mono font-bold text-surface-800 dark:text-white w-28 text-right">{formatCurrency(amount, symbol)}</span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: meta.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Transaction table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between">
          <h3 className="font-display font-bold text-surface-900 dark:text-white">Transaction History</h3>
          <span className="badge badge-mint">{period === 'monthly' ? monthTxns.length : transactions.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-50 dark:bg-surface-700/50">
              <tr>
                {['Date', 'Category', 'Type', 'Notes', 'Amount'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100 dark:divide-surface-700/50">
              {(period === 'monthly' ? monthTxns : transactions).slice(0, 50).sort((a, b) => b.date.localeCompare(a.date)).map(t => {
                const meta = getCategoryMeta(t.category, t.customCategory);
                return (
                  <tr key={t.id} className="hover:bg-surface-50 dark:hover:bg-surface-700/30 transition-colors">
                    <td className="px-4 py-3 text-surface-600 dark:text-surface-400 whitespace-nowrap">{formatDate(t.date)}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <span>{meta.emoji}</span>
                        <span className="text-surface-800 dark:text-surface-200">{meta.label}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${t.type === 'income' ? 'badge-mint' : 'badge-coral'} capitalize`}>{t.type}</span>
                    </td>
                    <td className="px-4 py-3 text-surface-500 dark:text-surface-400 max-w-xs truncate">{t.notes || '—'}</td>
                    <td className={`px-4 py-3 font-mono font-bold whitespace-nowrap ${t.type === 'income' ? 'text-mint-600' : 'text-coral-600'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount, symbol)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
