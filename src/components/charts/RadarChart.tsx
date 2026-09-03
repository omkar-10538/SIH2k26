// Dependency-free SVG radar/spider chart. Each axis is independently
// normalized against its own `max` (axes are different units — entity
// counts vs. a 0-100 priority score — so a shared scale would be
// meaningless), then plotted as a regular polygon. Built for small-
// multiples use (one case per mini radar) but supports multiple
// overlaid series if ever needed.
interface RadarAxis {
  key: string;
  label: string;
  max: number;
}

interface RadarSeriesData {
  key: string;
  color: string;
  values: Record<string, number>;
}

interface RadarChartProps {
  axes: RadarAxis[];
  series: RadarSeriesData[];
  size?: number;
}

export default function RadarChart({ axes, series, size = 170 }: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2 - 30;
  const n = axes.length;

  const angleFor = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pointFor = (i: number, frac: number): [number, number] => {
    const a = angleFor(i);
    return [cx + maxR * frac * Math.cos(a), cy + maxR * frac * Math.sin(a)];
  };

  const gridLevels = [0.25, 0.5, 0.75, 1];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      {/* Grid rings */}
      {gridLevels.map((level) => (
        <polygon
          key={level}
          points={axes.map((_, i) => pointFor(i, level).join(',')).join(' ')}
          fill="none"
          className="stroke-nx-border"
          strokeWidth={1}
        />
      ))}

      {/* Axis spokes */}
      {axes.map((_, i) => {
        const [x, y] = pointFor(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} className="stroke-nx-border" strokeWidth={1} />;
      })}

      {/* Series polygons */}
      {series.map((s) => {
        const pts = axes
          .map((axis, i) => {
            const raw = s.values[axis.key] ?? 0;
            const frac = axis.max > 0 ? Math.min(1, raw / axis.max) : 0;
            return pointFor(i, frac).join(',');
          })
          .join(' ');
        return (
          <g key={s.key}>
            <polygon points={pts} fill={s.color} fillOpacity={0.22} stroke={s.color} strokeWidth={1.5} />
            {axes.map((axis, i) => {
              const raw = s.values[axis.key] ?? 0;
              const frac = axis.max > 0 ? Math.min(1, raw / axis.max) : 0;
              const [x, y] = pointFor(i, frac);
              return <circle key={axis.key} cx={x} cy={y} r={2.5} fill={s.color} />;
            })}
          </g>
        );
      })}

      {/* Axis labels */}
      {axes.map((axis, i) => {
        const [x, y] = pointFor(i, 1.28);
        return (
          <text
            key={axis.key}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-nx-dim"
            style={{ fontSize: 10.5, fontFamily: 'Arial, Helvetica, sans-serif', letterSpacing: '0.03em' }}
          >
            {axis.label}
          </text>
        );
      })}
    </svg>
  );
}
