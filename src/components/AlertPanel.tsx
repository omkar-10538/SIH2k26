import { ShieldAlert, AlertTriangle, X, ArrowRight, FileText } from 'lucide-react';
import type { Alert, Entity } from '@/types';
import { formatDate } from '@/lib/meta';

interface AlertPanelProps {
  alerts: Alert[];
  allEntities: Entity[];
  onClose: () => void;
  onSelectEntity: (id: string) => void;
  onSelectEvidence: (id: string) => void;
}

export default function AlertPanel({
  alerts,
  allEntities,
  onClose,
  onSelectEntity,
  onSelectEvidence,
}: AlertPanelProps) {
  return (
    <div className="h-full flex flex-col glass-panel border-l border-nx-border text-nx-text overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-nx-border flex items-center justify-between shrink-0" style={{ background: 'rgba(244,63,94,0.04)' }}>
        <div className="flex items-center gap-2">
          <ShieldAlert size={18} className="text-nx-danger" />
          <div>
            <h2 className="text-base font-bold text-nx-heading">Suspicious Activity Alerts</h2>
            <p className="text-[12px] text-nx-muted">Explainable anomaly detection signals</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-nx-border text-nx-muted hover:text-nx-text">
          <X size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {alerts.map((alt) => {
          const borderClass =
            alt.severity === 'critical' ? 'border-nx-danger/60 bg-nx-danger/10' :
            alt.severity === 'high' ? 'border-nx-warning/60 bg-nx-warning/10' :
            'border-nx-accent/40 bg-nx-accent/10';

          const textClass =
            alt.severity === 'critical' ? 'text-nx-danger' :
            alt.severity === 'high' ? 'text-nx-warning' :
            'text-nx-accent';

          return (
            <div key={alt.id} className={`p-3.5 glass-card rounded-lg border space-y-2.5 ${borderClass}`}>
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold px-1.5 py-0.5 rounded bg-black/40 text-nx-muted">
                  {alt.type.replace('_', ' ')}
                </span>
                <span className={`text-[12px] font-bold ${textClass}`}>
                  SEVERITY: {alt.severity}
                </span>
              </div>

              <h3 className="text-base font-bold text-nx-heading font-display">{alt.title}</h3>

              {/* Observed vs Baseline Comparison */}
                <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="p-2 bg-black/30 rounded border border-nx-border">
                    <span className="text-[11px] text-nx-muted block">Observed Signal</span>
                    <span className="text-nx-text font-semibold">{alt.observed}</span>
                  </div>
                  <div className="p-2 bg-black/30 rounded border border-nx-border">
                    <span className="text-[11px] text-nx-muted block">Historical Baseline</span>
                    <span className="text-nx-muted font-semibold">{alt.baseline}</span>
                  </div>
                </div>

              {/* Reason */}
                <div className="text-sm font-sans text-nx-text bg-black/30 p-2 rounded border border-nx-border/50">
                <span className="text-[12px] text-nx-accent font-bold block mb-0.5">Reason</span>
                {alt.reason}
              </div>

              {/* Involved Entities */}
              <div className="space-y-1">
                <span className="text-[12px] text-nx-muted block">Involved Entities</span>
                <div className="flex flex-wrap gap-1">
                  {alt.entityIds.map((eid) => {
                    const ent = allEntities.find((e) => e.id === eid);
                    if (!ent) return null;
                    return (
                      <button
                        key={eid}
                        onClick={() => onSelectEntity(ent.id)}
                        className="px-2 py-1 bg-nx-bgAlt hover:bg-nx-panel border border-nx-border rounded text-[13px] text-nx-text hover:text-nx-accent font-medium transition-colors"
                      >
                        {ent.name} ({ent.id})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Evidence Links */}
              {alt.evidenceIds.length > 0 && (
                <div className="pt-2 border-t border-nx-border/50 flex items-center justify-between text-[12px]">
                  <span className="text-nx-muted">Evidence Files:</span>
                  <div className="flex gap-1">
                    {alt.evidenceIds.map((evId) => (
                      <button
                        key={evId}
                        onClick={() => onSelectEvidence(evId)}
                        className="px-1.5 py-0.5 rounded bg-nx-panel hover:bg-nx-border text-nx-accent border border-nx-accent/30"
                      >
                        {evId}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
