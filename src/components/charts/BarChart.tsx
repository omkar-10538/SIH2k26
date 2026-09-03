// Lightweight, dependency-free horizontal stacked bar chart used on the
// Dashboard. No charting library is installed in this project, so this is
// hand-built SVG/CSS to avoid requiring `npm install` for a new dependency.
interface BarSeries {
  key: string;
  label: string;
  color: string;
}

interface BarDatum {
  label: string;
  sublabel?: string;
  values: Record<string, number>;
  onClick?: () => void;
}

interface BarChartProps {
  data: BarDatum[];
  series: BarSeries[];
  hideLegend?: boolean;
}

export default function BarChart({ data, series, hideLegend }: BarChartProps) {
  const totals = data.map((d) => series.reduce((sum, s) => sum + (d.values[s.key] || 0), 0));
  const maxTotal = Math.max(...totals, 1);

  return (
    <div className="space-y-3">
      {data.map((d, i) => {
        const total = totals[i];
        return (
          <div
            key={d.label}
            className={`space-y-1 ${d.onClick ? 'cursor-pointer group/row' : ''}`}
            onClick={d.onClick}
          >
            <div className="flex items-baseline justify-between text-sm">
              <span className={`text-nx-text font-medium truncate max-w-[65%] ${d.onClick ? 'group-hover/row:text-nx-accent transition-colors' : ''}`}>
                {d.label}
              </span>
              <span className="text-nx-muted shrink-0 tabular-nums">
                {total}
                {d.sublabel ? <span className="text-nx-dim"> · {d.sublabel}</span> : null}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-sm bg-nx-bgAlt/80 overflow-hidden flex border border-nx-border/40">
              {series.map((s) => {
                const v = d.values[s.key] || 0;
                if (v <= 0) return null;
                const widthPct = (v / maxTotal) * 100;
                return (
                  <div
                    key={s.key}
                    className="group/seg relative h-full transition-all duration-500"
                    style={{ width: `${widthPct}%`, backgroundColor: s.color }}
                  >
                    {/* Always-dark tooltip regardless of theme, so it keeps literal white text rather than the theme's heading color (which is dark in the light theme). */}
                    <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 rounded bg-black/90 border border-nx-border text-[13px] text-white whitespace-nowrap opacity-0 group-hover/seg:opacity-100 transition-opacity z-10">
                      {s.label}: <strong>{v}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Legend */}
      {!hideLegend && series.length > 1 && (
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-nx-border/30">
          {series.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5 text-[13px] text-nx-muted">
              <span className="w-2 h-2 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
