interface ProgressBarProps {
  value: number; // 0–100
  color?: string;
  height?: number;
  showLabel?: boolean;
  animate?: boolean;
}

export default function ProgressBar({ value, color = '#14b8a6', height = 8, showLabel = false, animate = true }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, value));
  const isWarning = pct >= 80 && pct < 100;
  const isDanger  = pct >= 100;
  const barColor  = isDanger ? '#ef4444' : isWarning ? '#f59e0b' : color;

  return (
    <div className="w-full">
      <div
        className="w-full bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden"
        style={{ height }}
      >
        <div
          className={`h-full rounded-full ${animate ? 'transition-all duration-700 ease-out' : ''}`}
          style={{ width: `${pct}%`, background: barColor }}
        />
      </div>
      {showLabel && (
        <p className="text-xs text-surface-500 dark:text-surface-400 mt-1 text-right">{pct.toFixed(0)}%</p>
      )}
    </div>
  );
}
