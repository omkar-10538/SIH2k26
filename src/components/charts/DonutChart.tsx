// Lightweight, dependency-free SVG donut chart used on the Dashboard. No
// charting library is installed in this project, so this is hand-built to
// avoid requiring `npm install` for a new dependency.
interface DonutSlice {
  key: string;
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutSlice[];
  centerLabel?: string;
  size?: number;
}

export default function DonutChart({ data, centerLabel, size = 140 }: DonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const radius = 50;
  const strokeWidth = 16;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;

  return (
    <div className="flex items-center gap-5 flex-wrap">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 120 120" width={size} height={size} className="-rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" style={{ stroke: 'var(--nx-border)' }} strokeWidth={strokeWidth} />
          {data.map((d) => {
            const frac = d.value / total;
            const len = frac * circumference;
            const offset = cumulative;
            cumulative += len;
            if (d.value <= 0) return null;
            return (
              <circle
                key={d.key}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={d.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${len} ${circumference - len}`}
                strokeDashoffset={-offset}
                className="transition-all duration-300 hover:opacity-80"
                style={{ cursor: 'default' }}
              >
                <title>{d.label}: {d.value} ({Math.round(frac * 100)}%)</title>
              </circle>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-bold text-nx-heading tabular-nums">{total}</span>
          {centerLabel && <span className="text-[12px] text-nx-dim">{centerLabel}</span>}
        </div>
      </div>

      <div className="space-y-1.5 min-w-0 flex-1">
        {data.filter((d) => d.value > 0).map((d) => (
          <div key={d.key} className="flex items-center gap-2.5 text-sm">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: d.color }} />
            <span className="text-nx-text truncate">{d.label}</span>
            <span className="text-nx-muted ml-auto pl-3 tabular-nums shrink-0">
              {d.value}
              <span className="text-nx-dim"> · {Math.round((d.value / total) * 100)}%</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
