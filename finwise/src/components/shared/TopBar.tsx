import { Menu, Bell, Sun, Moon, Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useLocation } from 'react-router-dom';
import { useState } from 'react';
import AddTransactionModal from '../expenses/AddTransactionModal';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/expenses':  'Expenses',
  '/income':    'Income',
  '/budgets':   'Budgets',
  '/goals':     'Goals',
  '/reports':   'Reports',
  '/settings':  'Settings',
};

export default function TopBar() {
  const { setSidebarOpen, toggleTheme, theme, notifications, user } = useAppStore();
  const location = useLocation();
  const [showAddModal, setShowAddModal] = useState(false);
  const unread = notifications.filter(n => !n.isRead).length;
  const title = PAGE_TITLES[location.pathname] || 'FinWise';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <header className="h-16 border-b border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 flex items-center justify-between px-4 md:px-6 gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden btn-ghost p-2"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-display font-bold text-surface-900 dark:text-white truncate">{title}</h1>
            {location.pathname === '/dashboard' && (
              <p className="text-xs text-surface-500 dark:text-surface-400 hidden sm:block">
                {greeting}, {user?.name?.split(' ')[0] || 'there'} 👋
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Add */}
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary py-2 px-3 text-sm hidden sm:inline-flex"
          >
            <Plus size={16} />
            <span>Add</span>
          </button>

          {/* Theme Toggle */}
          <button onClick={toggleTheme} className="btn-ghost p-2.5" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Notifications */}
          <button className="btn-ghost p-2.5 relative" aria-label="Notifications">
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-coral-500 rounded-full" />
            )}
          </button>

          {/* Avatar */}
          <div className="w-8 h-8 bg-gradient-mint rounded-full flex items-center justify-center text-white font-bold text-sm shadow-glow-mint cursor-pointer">
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
        </div>
      </header>

      {/* Mobile FAB */}
      <button
        onClick={() => setShowAddModal(true)}
        className="sm:hidden fixed bottom-6 right-6 z-10 w-14 h-14 bg-gradient-mint text-white rounded-2xl shadow-glow-mint flex items-center justify-center"
        aria-label="Add transaction"
      >
        <Plus size={24} />
      </button>

      {showAddModal && <AddTransactionModal onClose={() => setShowAddModal(false)} />}
    </>
  );
}
