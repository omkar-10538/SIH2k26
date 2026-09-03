import { useState } from 'react';
import { Network as NetworkIcon, Eye, FileText, ShieldAlert } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { formatDate } from '@/lib/meta';
import PageHeader from '@/components/PageHeader';

export default function AnomaliesPage() {
  const {
    alertsList, entities, navigateTo, handleSelectNode, handleSelectEvidence,
  } = useInvestigation();

  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'high' | 'medium'>('all');

  const filtered = filterSeverity === 'all'
    ? alertsList
    : alertsList.filter(a => a.severity === filterSeverity);

  // Sort by severity priority
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...filtered].sort((a, b) =>
    (severityOrder[a.severity] ?? 3) - (severityOrder[b.severity] ?? 3)
  );

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <PageHeader
        title="Anomalies & Alerts"
        description={`${alertsList.length} signals detected — communication bursts, cross-community links, co-location events, and transaction anomalies`}
      />

      <div className="px-8 py-5 flex-1 overflow-y-auto">
        {alertsList.length === 0 ? (
          <div className="py-16 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-lg bg-nx-bgAlt border border-nx-border flex items-center justify-center text-nx-dim mb-4 mx-auto">
              <ShieldAlert size={20} />
            </div>
            <h3 className="text-base font-semibold text-nx-muted font-display">No anomaly signals for this case</h3>
            <p className="text-sm text-nx-dim mt-1.5">
              The SIH dataset for this case does not include the call-frequency, transaction, or co-location
              records needed to detect behavioural anomalies. This section will populate automatically for
              any case whose data supports it.
            </p>
          </div>
        ) : (
        <>
        {/* Severity filters */}
        <div className="flex items-center gap-1.5 mb-6">
          {[
            { id: 'all' as const, label: `All Signals (${alertsList.length})` },
            { id: 'critical' as const, label: `Critical (${alertsList.filter(a => a.severity === 'critical').length})` },
            { id: 'high' as const, label: `High (${alertsList.filter(a => a.severity === 'high').length})` },
            { id: 'medium' as const, label: `Medium (${alertsList.filter(a => a.severity === 'medium').length})` },
          ].map(sev => (
            <button
              key={sev.id}
              onClick={() => setFilterSeverity(sev.id)}
              className={`px-3 py-1.5 rounded text-[13px] transition-all ${
                filterSeverity === sev.id
                  ? 'bg-nx-accent/15 text-nx-accent font-semibold border border-nx-accent/30'
                  : 'text-nx-muted border border-nx-border hover:bg-nx-bgAlt'
              }`}
            >
              {sev.label}
            </button>
          ))}
        </div>

        {/* Alerts list */}
        <div className="space-y-4 max-w-4xl">
          {sorted.map((alert) => {
            const severityColor =
              alert.severity === 'critical' ? 'border-l-nx-danger' :
              alert.severity === 'high' ? 'border-l-nx-warning' :
              'border-l-nx-accent';

            const severityBadgeColor =
              alert.severity === 'critical' ? 'text-nx-danger bg-nx-danger/10' :
              alert.severity === 'high' ? 'text-nx-warning bg-nx-warning/10' :
              'text-nx-accent bg-nx-accent/10';

            const involvedEntities = alert.entityIds
              .map(eid => entities.find(e => e.id === eid))
              .filter(Boolean);

            return (
              <div
                key={alert.id}
                className={`border-l-2 ${severityColor} glass-card rounded-r-md px-5 py-4 space-y-3`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${severityBadgeColor}`}>
                        {alert.severity}
                      </span>
                      <span className="text-[12px] text-nx-dim">
                        {alert.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-nx-heading font-display">{alert.title}</h3>
                  </div>
                  <span className="text-[12px] text-nx-dim shrink-0">
                    {formatDate(alert.timestamp)}
                  </span>
                </div>

                {/* Observed vs Baseline */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="py-2 px-3 bg-black/30 rounded border border-nx-border/40">
                    <span className="text-[11px] text-nx-muted block mb-0.5">Observed Signal</span>
                    <span className="text-sm text-nx-text font-medium">{alert.observed}</span>
                  </div>
                  <div className="py-2 px-3 bg-black/30 rounded border border-nx-border/40">
                    <span className="text-[11px] text-nx-muted block mb-0.5">Historical Baseline</span>
                    <span className="text-sm text-nx-muted font-medium">{alert.baseline}</span>
                  </div>
                </div>

                {/* Reason */}
                <div className="text-sm text-nx-text leading-relaxed">
                  <span className="text-[12px] text-nx-accent font-bold block mb-0.5">Reason</span>
                  {alert.reason}
                </div>

                {/* Involved Entities */}
                {involvedEntities.length > 0 && (
                  <div>
                    <span className="text-[12px] text-nx-muted block mb-1.5">Involved Entities</span>
                    <div className="flex flex-wrap gap-1.5">
                      {involvedEntities.map(ent => (
                        <button
                          key={ent!.id}
                          onClick={() => { handleSelectNode(ent!.id); navigateTo('entities'); }}
                          className="px-2 py-1 glass-card hover:border-nx-accent/30 rounded text-[13px] text-nx-text hover:text-nx-accent transition-all"
                        >
                          {ent!.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex items-center gap-2 pt-1">
                  {involvedEntities.length > 0 && (
                    <button
                      onClick={() => navigateTo('network', { entityId: involvedEntities[0]!.id })}
                      className="px-3 py-1.5 bg-nx-accent/10 hover:bg-nx-accent/20 border border-nx-accent/30 rounded text-[13px] text-nx-accent font-semibold transition-all flex items-center gap-1.5"
                    >
                      <NetworkIcon size={12} />
                      View in Network
                    </button>
                  )}
                  {involvedEntities.length > 0 && (
                    <button
                      onClick={() => { handleSelectNode(involvedEntities[0]!.id); navigateTo('entities'); }}
                      className="px-3 py-1.5 glass-card hover:border-nx-border rounded text-[13px] text-nx-text transition-all flex items-center gap-1.5"
                    >
                      <Eye size={12} />
                      View Entity
                    </button>
                  )}
                  {alert.evidenceIds.length > 0 && (
                    <button
                      onClick={() => { handleSelectEvidence(alert.evidenceIds[0]); navigateTo('evidence', { evidenceId: alert.evidenceIds[0] }); }}
                      className="px-3 py-1.5 glass-card hover:border-nx-border rounded text-[13px] text-nx-text transition-all flex items-center gap-1.5"
                    >
                      <FileText size={12} />
                      View Evidence
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        </>
        )}
      </div>
    </div>
  );
}
