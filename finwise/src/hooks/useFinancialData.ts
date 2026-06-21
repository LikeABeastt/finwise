import { useEffect, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getTransactions } from '../services/transactions.service';
import { getBudgets } from '../services/budgets.service';
import { getGoals } from '../services/goals.service';
import { calculateHealthScore, sumByType, generateInsights } from '../utils';
import { format } from 'date-fns';

export function useFinancialData() {
  const { user, setTransactions, setBudgets, setGoals, setDashboardStats, transactions, budgets, goals } = useAppStore();

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [txns, buds, gls] = await Promise.all([
        getTransactions(user.uid),
        getBudgets(user.uid),
        getGoals(user.uid),
      ]);

      setTransactions(txns);
      setBudgets(buds);
      setGoals(gls);

      // Current month stats
      const now = new Date();
      const monthStr = format(now, 'yyyy-MM');
      const monthTxns = txns.filter(t => t.date.startsWith(monthStr));
      const income = sumByType(monthTxns, 'income');
      const expenses = sumByType(monthTxns, 'expense');
      const savings = income - expenses;

      // Budget usage
      const totalLimit = buds.reduce((a, b) => a + b.limit, 0);
      const totalSpent = buds.reduce((a, b) => a + b.spent, 0);
      const budgetUsage = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

      const health = calculateHealthScore(monthTxns, buds, gls);

      setDashboardStats({
        totalBalance: income - expenses,
        monthlyIncome: income,
        monthlyExpenses: expenses,
        monthlySavings: savings,
        savingsRate: income > 0 ? (savings / income) * 100 : 0,
        budgetUsagePercent: budgetUsage,
        healthScore: health,
        topExpenseCategory: '',
        streak: user.streak || 0,
      });
    } catch (err) {
      console.error('Failed to load financial data:', err);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const insights = generateInsights(transactions, budgets, goals);

  return { loadData, insights };
}
