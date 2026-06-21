import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, TrendingDown, TrendingUp, Target, PiggyBank,
  FileBarChart, Settings, LogOut, Zap, X
} from 'lucide-react';
import { logout } from '../../services/auth.service';
import { useAppStore } from '../../store/useAppStore';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/expenses',  icon: TrendingDown,     label: 'Expenses' },
  { to: '/income',    icon: TrendingUp,        label: 'Income' },
  { to: '/budgets',   icon: Target,            label: 'Budgets' },
  { to: '/goals',     icon: PiggyBank,         label: 'Goals' },
  { to: '/reports',   icon: FileBarChart,      label: 'Reports' },
];

export default function Sidebar() {
  const { user, sidebarOpen, setSidebarOpen, reset } = useAppStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      reset();
      navigate('/login');
      toast.success('Logged out. See you soon! 👋');
    } catch {
      toast.error('Failed to logout.');
    }
  };

  return (
    <aside
      className={`
        fixed top-0 left-0 h-full z-30 w-[260px]
        bg-white dark:bg-surface-900 border-r border-surface-200 dark:border-surface-700
        flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-surface-200 dark:border-surface-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-mint rounded-xl flex items-center justify-center shadow-glow-mint">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <span className="font-display font-bold text-xl text-surface-900 dark:text-white">
            Fin<span className="gradient-text">Wise</span>
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden btn-ghost p-1.5"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      {/* User mini-card */}
      <div className="px-4 py-4 border-b border-surface-100 dark:border-surface-700/50">
        <div className="flex items-center gap-3 p-3 bg-mint-50 dark:bg-mint-900/20 rounded-xl">
          <div className="w-9 h-9 bg-gradient-mint rounded-full flex items-center justify-center text-white font-bold text-sm shadow-glow-mint">
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-surface-900 dark:text-white truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-surface-500 dark:text-surface-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto no-scrollbar">
        <p className="px-3 pb-2 text-xs font-semibold text-surface-400 uppercase tracking-wider">Main</p>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => isActive ? 'nav-item-active flex' : 'nav-item flex'}
          >
            <Icon size={18} className="shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}

        <div className="divider" />
        <p className="px-3 pb-2 text-xs font-semibold text-surface-400 uppercase tracking-wider">Account</p>

        <NavLink
          to="/settings"
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) => isActive ? 'nav-item-active flex' : 'nav-item flex'}
        >
          <Settings size={18} className="shrink-0" />
          <span>Settings</span>
        </NavLink>
      </nav>

      {/* Streak + Logout */}
      <div className="px-4 py-4 border-t border-surface-200 dark:border-surface-700 space-y-3">
        {(user?.streak ?? 0) > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 bg-gold-50 dark:bg-gold-900/20 rounded-xl">
            <span className="text-lg">🔥</span>
            <div>
              <p className="text-xs font-bold text-gold-700 dark:text-gold-400">{user?.streak}-day streak!</p>
              <p className="text-[11px] text-gold-600/70 dark:text-gold-500/70">Keep logging daily</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full nav-item text-coral-600 dark:text-coral-400 hover:bg-coral-50 dark:hover:bg-coral-900/20"
        >
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
