import type { PriorityBreakdown } from '@/types';

interface PriorityScoreProps {
  totalScore: number;
  breakdown: PriorityBreakdown;
  role: string;
}

export default function PriorityScore({ totalScore, breakdown, role }: PriorityScoreProps) {
  // Score color badge
  const scoreColor =
    totalScore >= 80 ? 'text-nx-danger border-nx-danger/40 bg-nx-danger/10' :
    totalScore >= 60 ? 'text-nx-warning border-nx-warning/40 bg-nx-warning/10' :
    'text-nx-accent border-nx-accent/40 bg-nx-accent/10';

  const factors = [
    { label: 'CENTRALITY', score: breakdown.centrality, weight: '30%' },
    { label: 'EVIDENCE', score: breakdown.evidenceFrequency, weight: '25%' },
    { label: 'ANOMALY', score: breakdown.anomalyScore, weight: '20%' },
    { label: 'CROSS-COMMUNITY', score: breakdown.crossCommunity, weight: '15%' },
    { label: 'RECENCY', score: breakdown.recency, weight: '10%' },
  ];

  return (
    <div className="bg-nx-bgAlt/80 border border-nx-border rounded-lg p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[12px] text-nx-muted">Investigation Priority</span>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-2xl font-bold px-2 py-0.5 rounded border ${scoreColor}`}>
              {totalScore} <span className="text-sm font-normal text-nx-muted">/ 100</span>
            </span>
            <span className="text-sm px-2 py-0.5 rounded bg-nx-panel border border-nx-border text-nx-text">
              {role}
            </span>
          </div>
        </div>
      </div>

      {/* Factor Bars */}
      <div className="space-y-1.5 pt-1">
        {factors.map((f) => (
          <div key={f.label} className="space-y-0.5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-nx-muted">{f.label} <span className="text-nx-dim">({f.weight})</span></span>
              <span className="text-nx-text font-semibold">{f.score}</span>
            </div>
            <div className="w-full h-1.5 bg-nx-panel rounded-full overflow-hidden flex">
              <div
                className={`h-full transition-all duration-500 ${
                  f.score >= 80 ? 'bg-nx-danger' : f.score >= 50 ? 'bg-nx-accent' : 'bg-nx-dim'
                }`}
                style={{ width: `${f.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
