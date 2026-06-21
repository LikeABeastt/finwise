// ─── User & Profile ───────────────────────────────────────────────────────────

export type ProfileType =
  | 'student'
  | 'parent'
  | 'independent_adult'
  | 'employee'
  | 'freelancer'
  | 'business_owner'
  | 'couple'
  | 'retiree'
  | 'other';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  profileType: ProfileType;
  currency: string;
  currencySymbol: string;
  country: string;
  avatar?: string;
  createdAt: string;
  onboardingCompleted: boolean;
  streak: number;
  lastActiveDate: string;
  badges: string[];
  theme: 'light' | 'dark' | 'system';
  monthlyIncomeTarget?: number;
  monthlySavingsTarget?: number;
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export type TransactionType = 'expense' | 'income';

export type ExpenseCategory =
  | 'food'
  | 'transportation'
  | 'education'
  | 'bills'
  | 'shopping'
  | 'entertainment'
  | 'healthcare'
  | 'family'
  | 'business'
  | 'rent'
  | 'subscriptions'
  | 'insurance'
  | 'custom';

export type IncomeCategory =
  | 'salary'
  | 'allowance'
  | 'freelance'
  | 'business'
  | 'side_hustle'
  | 'investment'
  | 'gift'
  | 'refund'
  | 'custom';

export type PaymentMethod =
  | 'cash'
  | 'credit_card'
  | 'debit_card'
  | 'bank_transfer'
  | 'e_wallet'
  | 'crypto'
  | 'other';

export interface Transaction {
  id: string;
  uid: string;
  type: TransactionType;
  amount: number;
  category: ExpenseCategory | IncomeCategory;
  customCategory?: string;
  notes?: string;
  date: string;
  paymentMethod?: PaymentMethod;
  isRecurring?: boolean;
  recurringInterval?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt: string;
  updatedAt: string;
}

// ─── Budget ───────────────────────────────────────────────────────────────────

export interface Budget {
  id: string;
  uid: string;
  name: string;
  category: ExpenseCategory | string;
  limit: number;
  spent: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Goals ────────────────────────────────────────────────────────────────────

export type GoalCategory =
  | 'emergency_fund'
  | 'vacation'
  | 'gadget'
  | 'education'
  | 'vehicle'
  | 'home'
  | 'investment'
  | 'wedding'
  | 'business'
  | 'custom';

export interface Goal {
  id: string;
  uid: string;
  name: string;
  category: GoalCategory;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  color: string;
  emoji: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export type NotificationType =
  | 'budget_alert'
  | 'bill_reminder'
  | 'goal_milestone'
  | 'savings_achievement'
  | 'streak'
  | 'insight'
  | 'badge';

export interface Notification {
  id: string;
  uid: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  relatedId?: string;
}

// ─── Financial Health ─────────────────────────────────────────────────────────

export interface FinancialHealthScore {
  total: number;
  grade: 'poor' | 'fair' | 'good' | 'excellent';
  savingsRate: number;
  expenseRatio: number;
  budgetConsistency: number;
  goalProgress: number;
  incomeStability: number;
  suggestions: string[];
}

// ─── Insights ─────────────────────────────────────────────────────────────────

export interface Insight {
  id: string;
  type: 'spending_trend' | 'overspending' | 'saving_opportunity' | 'summary' | 'recommendation';
  title: string;
  message: string;
  icon: string;
  severity: 'info' | 'warning' | 'success' | 'tip';
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export interface DashboardStats {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  savingsRate: number;
  budgetUsagePercent: number;
  healthScore: FinancialHealthScore;
  topExpenseCategory: string;
  streak: number;
}

// ─── Currency ─────────────────────────────────────────────────────────────────

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  flag: string;
}

// ─── Recurring Expenses ───────────────────────────────────────────────────────

export interface RecurringExpense {
  id: string;
  uid: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  dueDay: number; // 1-31
  interval: 'monthly' | 'yearly' | 'weekly';
  nextDueDate: string;
  isActive: boolean;
  createdAt: string;
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export interface AppSettings {
  uid: string;
  notifications: {
    budgetAlerts: boolean;
    billReminders: boolean;
    goalMilestones: boolean;
    weeklyReport: boolean;
    monthlyReport: boolean;
  };
  privacy: {
    hideBalances: boolean;
  };
  display: {
    compactMode: boolean;
    showCents: boolean;
  };
}
