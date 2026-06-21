interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: string;
  trend?: { value: number; label: string };
  gradient?: string;
  className?: string;
}

export default function StatCard({ label, value, sub, icon, trend, gradient, className = '' }: StatCardProps) {
  const isPositive = trend ? trend.value >= 0 : true;

  return (
    <div className={`card p-5 flex flex-col gap-3 ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wide">{label}</p>
          <p className={`text-2xl font-display font-bold mt-1 ${gradient ? `bg-gradient-to-r ${gradient} bg-clip-text text-transparent` : 'text-surface-900 dark:text-white'}`}>
            {value}
          </p>
          {sub && <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${gradient ? `bg-gradient-to-br ${gradient} shadow-soft` : 'bg-surface-100 dark:bg-surface-700'}`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className="flex items-center gap-1.5">
          <span className={`text-xs font-semibold ${isPositive ? 'text-mint-600' : 'text-coral-600'}`}>
            {isPositive ? '↑' : '↓'} {Math.abs(trend.value).toFixed(1)}%
          </span>
          <span className="text-xs text-surface-400">{trend.label}</span>
        </div>
      )}
    </div>
  );
}
