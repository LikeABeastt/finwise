import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile, Transaction, Budget, Goal, Notification, DashboardStats } from '../types';

interface AppState {
  // Auth
  user: UserProfile | null;
  isAuthLoading: boolean;

  // Data
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  notifications: Notification[];
  dashboardStats: DashboardStats | null;

  // UI
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: UserProfile | null) => void;
  setAuthLoading: (v: boolean) => void;
  setTransactions: (t: Transaction[]) => void;
  setBudgets: (b: Budget[]) => void;
  setGoals: (g: Goal[]) => void;
  setNotifications: (n: Notification[]) => void;
  setDashboardStats: (s: DashboardStats) => void;
  addTransaction: (t: Transaction) => void;
  updateTransaction: (id: string, data: Partial<Transaction>) => void;
  removeTransaction: (id: string) => void;
  addBudget: (b: Budget) => void;
  updateBudget: (id: string, data: Partial<Budget>) => void;
  removeBudget: (id: string) => void;
  addGoal: (g: Goal) => void;
  updateGoal: (id: string, data: Partial<Goal>) => void;
  removeGoal: (id: string) => void;
  markNotificationRead: (id: string) => void;
  toggleTheme: () => void;
  setSidebarOpen: (v: boolean) => void;
  setLoading: (v: boolean) => void;
  reset: () => void;
}

const initialState = {
  user: null,
  isAuthLoading: true,
  transactions: [],
  budgets: [],
  goals: [],
  notifications: [],
  dashboardStats: null,
  theme: 'light' as const,
  sidebarOpen: false,
  isLoading: false,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,

      setUser: (user) => set({ user }),
      setAuthLoading: (isAuthLoading) => set({ isAuthLoading }),
      setTransactions: (transactions) => set({ transactions }),
      setBudgets: (budgets) => set({ budgets }),
      setGoals: (goals) => set({ goals }),
      setNotifications: (notifications) => set({ notifications }),
      setDashboardStats: (dashboardStats) => set({ dashboardStats }),

      addTransaction: (t) => set((s) => ({ transactions: [t, ...s.transactions] })),
      updateTransaction: (id, data) =>
        set((s) => ({
          transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...data } : t)),
        })),
      removeTransaction: (id) =>
        set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) })),

      addBudget: (b) => set((s) => ({ budgets: [b, ...s.budgets] })),
      updateBudget: (id, data) =>
        set((s) => ({
          budgets: s.budgets.map((b) => (b.id === id ? { ...b, ...data } : b)),
        })),
      removeBudget: (id) =>
        set((s) => ({ budgets: s.budgets.filter((b) => b.id !== id) })),

      addGoal: (g) => set((s) => ({ goals: [g, ...s.goals] })),
      updateGoal: (id, data) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, ...data } : g)),
        })),
      removeGoal: (id) =>
        set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        })),

      toggleTheme: () =>
        set((s) => {
          const next = s.theme === 'light' ? 'dark' : 'light';
          document.documentElement.classList.toggle('dark', next === 'dark');
          return { theme: next };
        }),

      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setLoading: (isLoading) => set({ isLoading }),

      reset: () => set(initialState),
    }),
    {
      name: 'finwise-store',
      partialize: (s) => ({ theme: s.theme }),
    }
  )
);
