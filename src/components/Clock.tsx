import { useEffect, useState } from 'react';
import { Clock as ClockIcon } from 'lucide-react';

// Live wall clock for the top bar. Ticks once a second and shows the
// officer's local time alongside the date, so timestamps read off evidence
// and event records can be judged against "now" without leaving the app.
export default function Clock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const time = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const date = now.toLocaleDateString(undefined, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });

  return (
    <div
      className="flex items-center gap-2 px-2.5 h-9 rounded border shrink-0 select-none"
      style={{
        background: 'var(--nx-control-bg)',
        borderColor: 'var(--nx-border)',
      }}
      title={now.toString()}
    >
      <ClockIcon size={13} style={{ color: 'var(--nx-dim)' }} className="shrink-0" />
      <span
        className="text-sm font-semibold tabular-nums leading-none"
        style={{ color: 'var(--nx-heading)' }}
      >
        {time}
      </span>
      <span
        className="text-[12px] leading-none hidden lg:inline"
        style={{ color: 'var(--nx-muted)' }}
      >
        {date}
      </span>
    </div>
  );
}
