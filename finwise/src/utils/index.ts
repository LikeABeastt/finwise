import { Transaction, FinancialHealthScore, Budget, Goal, Currency, ProfileType } from '../types';
import { format, differenceInDays, parseISO } from 'date-fns';

// ─── Formatting ───────────────────────────────────────────────────────────────

export const formatCurrency = (
  amount: number,
  symbol = '₱',
  showCents = true
): string => {
  const formatted = showCents
    ? amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : amount.toLocaleString('en-US', { maximumFractionDigits: 0 });
  return `${symbol}${formatted}`;
};

export const formatDate = (dateStr: string): string => {
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy');
  } catch {
    return dateStr;
  }
};

export const formatShortDate = (dateStr: string): string => {
  try {
    return format(parseISO(dateStr), 'MMM d');
  } catch {
    return dateStr;
  }
};

// ─── Transaction Analytics ────────────────────────────────────────────────────

export const sumByType = (
  transactions: Transaction[],
  type: 'expense' | 'income'
): number =>
  transactions
    .filter((t) => t.type === type)
    .reduce((acc, t) => acc + t.amount, 0);

export const groupByCategory = (
  transactions: Transaction[]
): Record<string, number> => {
  return transactions.reduce((acc, t) => {
    const key = t.customCategory || t.category;
    acc[key] = (acc[key] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);
};

export const groupByDate = (
  transactions: Transaction[]
): Record<string, number> => {
  return transactions.reduce((acc, t) => {
    acc[t.date] = (acc[t.date] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);
};

// ─── Financial Health Score ───────────────────────────────────────────────────

export const calculateHealthScore = (
  transactions: Transaction[],
  budgets: Budget[],
  goals: Goal[]
): FinancialHealthScore => {
  const income = sumByType(transactions, 'income');
  const expenses = sumByType(transactions, 'expense');
  const savings = income - expenses;

  // Savings rate: 0–30 pts (target: 20%+)
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;
  const savingsScore = Math.min(30, (savingsRate / 20) * 30);

  // Expense ratio: 0–25 pts (target: expenses < 80% of income)
  const expenseRatio = income > 0 ? (expenses / income) * 100 : 100;
  const expenseScore = Math.max(0, 25 - ((expenseRatio - 80) / 20) * 25);

  // Budget consistency: 0–20 pts
  const overBudget = budgets.filter((b) => b.spent > b.limit).length;
  const budgetScore = budgets.length > 0
    ? Math.max(0, 20 - (overBudget / budgets.length) * 20)
    : 10;

  // Goal progress: 0–15 pts
  const goalProgress = goals.length > 0
    ? goals.reduce((acc, g) => acc + (g.currentAmount / g.targetAmount), 0) / goals.length
    : 0;
  const goalScore = Math.min(15, goalProgress * 15);

  // Income stability: 0–10 pts (placeholder — improves with more months of data)
  const incomeStability = 8;

  const total = Math.round(savingsScore + expenseScore + budgetScore + goalScore + incomeStability);

  const grade: FinancialHealthScore['grade'] =
    total >= 80 ? 'excellent' : total >= 60 ? 'good' : total >= 40 ? 'fair' : 'poor';

  const suggestions: string[] = [];
  if (savingsRate < 10) suggestions.push('Try to save at least 10% of your income each month.');
  if (expenseRatio > 90) suggestions.push('Your expenses are very high. Look for areas to cut back.');
  if (overBudget > 0) suggestions.push(`You're over budget in ${overBudget} categor${overBudget > 1 ? 'ies' : 'y'}.`);
  if (goals.length === 0) suggestions.push('Set a savings goal to stay motivated!');
  if (suggestions.length === 0) suggestions.push('Great job! Keep up the healthy financial habits.');

  return {
    total,
    grade,
    savingsRate,
    expenseRatio,
    budgetConsistency: budgetScore,
    goalProgress: goalProgress * 100,
    incomeStability,
    suggestions,
  };
};

// ─── Days Until ───────────────────────────────────────────────────────────────

export const daysUntil = (dateStr: string): number => {
  try {
    return differenceInDays(parseISO(dateStr), new Date());
  } catch {
    return 0;
  }
};

// ─── Category Metadata ────────────────────────────────────────────────────────

export const CATEGORY_META: Record<string, { label: string; emoji: string; color: string }> = {
  food:           { label: 'Food & Dining',    emoji: '🍔', color: '#f59e0b' },
  transportation: { label: 'Transportation',   emoji: '🚗', color: '#3b82f6' },
  education:      { label: 'Education',        emoji: '📚', color: '#8b5cf6' },
  bills:          { label: 'Bills & Utilities',emoji: '⚡', color: '#ef4444' },
  shopping:       { label: 'Shopping',         emoji: '🛍️', color: '#ec4899' },
  entertainment:  { label: 'Entertainment',    emoji: '🎮', color: '#06b6d4' },
  healthcare:     { label: 'Healthcare',       emoji: '🏥', color: '#10b981' },
  family:         { label: 'Family',           emoji: '👨‍👩‍👧', color: '#f97316' },
  business:       { label: 'Business',         emoji: '💼', color: '#6366f1' },
  rent:           { label: 'Rent / Housing',   emoji: '🏠', color: '#84cc16' },
  subscriptions:  { label: 'Subscriptions',    emoji: '📱', color: '#a855f7' },
  insurance:      { label: 'Insurance',        emoji: '🛡️', color: '#14b8a6' },
  salary:         { label: 'Salary',           emoji: '💰', color: '#22c55e' },
  allowance:      { label: 'Allowance',        emoji: '🎁', color: '#facc15' },
  freelance:      { label: 'Freelance',        emoji: '💻', color: '#3b82f6' },
  investment:     { label: 'Investment',       emoji: '📈', color: '#10b981' },
  side_hustle:    { label: 'Side Hustle',      emoji: '⚡', color: '#f97316' },
  gift:           { label: 'Gift',             emoji: '🎀', color: '#ec4899' },
  refund:         { label: 'Refund',           emoji: '↩️', color: '#06b6d4' },
  custom:         { label: 'Other',            emoji: '📌', color: '#94a3b8' },
};

export const getCategoryMeta = (category: string, customLabel?: string) => ({
  label: customLabel || CATEGORY_META[category]?.label || category,
  emoji: CATEGORY_META[category]?.emoji || '📌',
  color: CATEGORY_META[category]?.color || '#94a3b8',
});

// ─── Profile Metadata ─────────────────────────────────────────────────────────

export const PROFILE_META: Record<ProfileType, { label: string; emoji: string; description: string; suggestedCategories: string[] }> = {
  student:          { label: 'Student',          emoji: '🎓', description: 'Track allowance, school expenses & savings goals', suggestedCategories: ['allowance', 'education', 'food', 'transportation'] },
  parent:           { label: 'Parent',           emoji: '👨‍👩‍👧', description: 'Manage family budget, kids expenses & household bills', suggestedCategories: ['family', 'bills', 'food', 'healthcare'] },
  independent_adult:{ label: 'Independent Adult',emoji: '🏠', description: 'Full control over personal budget & finances', suggestedCategories: ['rent', 'bills', 'food', 'entertainment'] },
  employee:         { label: 'Employee',         emoji: '💼', description: 'Track salary, expenses & build savings', suggestedCategories: ['salary', 'food', 'transportation', 'bills'] },
  freelancer:       { label: 'Freelancer',       emoji: '💻', description: 'Manage irregular income, taxes & client payments', suggestedCategories: ['freelance', 'business', 'education', 'subscriptions'] },
  business_owner:   { label: 'Business Owner',  emoji: '🏢', description: 'Revenue tracking, operating expenses & profit overview', suggestedCategories: ['business', 'bills', 'subscriptions', 'transportation'] },
  couple:           { label: 'Couple',           emoji: '💑', description: 'Joint budgeting, shared expenses & couple goals', suggestedCategories: ['rent', 'food', 'entertainment', 'bills'] },
  retiree:          { label: 'Retiree',          emoji: '🌅', description: 'Pension management, healthcare & leisure expenses', suggestedCategories: ['healthcare', 'food', 'entertainment', 'bills'] },
  other:            { label: 'Other',            emoji: '✨', description: 'Customize your financial management experience', suggestedCategories: ['food', 'bills', 'entertainment', 'transportation'] },
};

// ─── Currencies ───────────────────────────────────────────────────────────────

export const CURRENCIES: Currency[] = [
  { code: 'PHP', symbol: '₱', name: 'Philippine Peso',   flag: '🇵🇭' },
  { code: 'USD', symbol: '$', name: 'US Dollar',          flag: '🇺🇸' },
  { code: 'EUR', symbol: '€', name: 'Euro',               flag: '🇪🇺' },
  { code: 'GBP', symbol: '£', name: 'British Pound',      flag: '🇬🇧' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen',       flag: '🇯🇵' },
  { code: 'SGD', symbol: 'S$',name: 'Singapore Dollar',   flag: '🇸🇬' },
  { code: 'AUD', symbol: 'A$',name: 'Australian Dollar',  flag: '🇦🇺' },
  { code: 'CAD', symbol: 'C$',name: 'Canadian Dollar',    flag: '🇨🇦' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee',       flag: '🇮🇳' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won',   flag: '🇰🇷' },
  { code: 'THB', symbol: '฿', name: 'Thai Baht',          flag: '🇹🇭' },
  { code: 'MYR', symbol: 'RM',name: 'Malaysian Ringgit',  flag: '🇲🇾' },
  { code: 'IDR', symbol: 'Rp',name: 'Indonesian Rupiah',  flag: '🇮🇩' },
  { code: 'AED', symbol: 'د.إ',name:'UAE Dirham',          flag: '🇦🇪' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal',        flag: '🇸🇦' },
];

// ─── Generate Insights ────────────────────────────────────────────────────────

export const generateInsights = (
  transactions: Transaction[],
  budgets: Budget[],
  goals: Goal[]
) => {
  const insights = [];
  const income = sumByType(transactions, 'income');
  const expenses = sumByType(transactions, 'expense');
  const savings = income - expenses;
  const categorySpend = groupByCategory(transactions.filter(t => t.type === 'expense'));
  const topCategory = Object.entries(categorySpend).sort((a, b) => b[1] - a[1])[0];

  if (savings > 0 && income > 0) {
    const rate = ((savings / income) * 100).toFixed(1);
    insights.push({
      id: '1', type: 'saving_opportunity' as const,
      title: '🎉 Great savings rate!',
      message: `You saved ${rate}% of your income this month. Keep it up!`,
      icon: '💚', severity: 'success' as const,
    });
  }

  if (topCategory) {
    const meta = getCategoryMeta(topCategory[0]);
    insights.push({
      id: '2', type: 'spending_trend' as const,
      title: `${meta.emoji} Top spending: ${meta.label}`,
      message: `Your highest expense category this month is ${meta.label}.`,
      icon: '📊', severity: 'info' as const,
    });
  }

  const overBudgets = budgets.filter(b => b.spent > b.limit * 0.9);
  if (overBudgets.length > 0) {
    insights.push({
      id: '3', type: 'overspending' as const,
      title: '⚠️ Budget alert',
      message: `You're near or over the limit in ${overBudgets.length} budget(s).`,
      icon: '🔴', severity: 'warning' as const,
    });
  }

  if (goals.length > 0) {
    const avgProgress = goals.reduce((a, g) => a + (g.currentAmount / g.targetAmount), 0) / goals.length * 100;
    insights.push({
      id: '4', type: 'summary' as const,
      title: '🎯 Goal progress',
      message: `You're ${avgProgress.toFixed(0)}% of the way to your average savings goal.`,
      icon: '🏆', severity: 'info' as const,
    });
  }

  return insights;
};

export const clsx = (...classes: (string | boolean | undefined | null)[]): string =>
  classes.filter(Boolean).join(' ');
