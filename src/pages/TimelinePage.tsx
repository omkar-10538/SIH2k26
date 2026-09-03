import { useMemo, useState } from 'react';
import { FileText, Search, Lock, AlertTriangle, Gavel, Network as NetworkIcon } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { getEventVisual, formatDate } from '@/lib/meta';
import { dateSortKey } from '@/data';
import PageHeader from '@/components/PageHeader';
import type { TimelineEvent } from '@/types';

const EVENT_ICONS = { FileText, Search, Lock, AlertTriangle, Gavel };

export default function TimelinePage() {
  const { events, entities, navigateTo, handleSelectNode } = useInvestigation();
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Category chips are built from whatever event_type values this case's
  // data actually contains — real events aren't a fixed enum.
  const presentCategories = useMemo(
    () => Array.from(new Set(events.map(e => e.category))),
    [events]
  );

  const filtered = filterCategory === 'all'
    ? events
    : events.filter(e => e.category === filterCategory);

  // Sort chronologically (newest first) using the mixed-precision-aware key
  const sorted = [...filtered].sort((a, b) => dateSortKey(b.date).localeCompare(dateSortKey(a.date)));

  const handleViewInNetwork = (evt: TimelineEvent) => {
    if (evt.relationshipId) {
      navigateTo('network', { edgeId: evt.relationshipId });
    } else if (evt.entityIds.length > 0) {
      navigateTo('network', { entityId: evt.entityIds[0] });
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <PageHeader
        title="Timeline"
        description={`${events.length} chronological case events, ordered from the earliest recorded date to the most recent`}
      />

      <div className="px-8 py-5 flex-1 overflow-y-auto">
        {/* Category filters */}
        <div className="flex items-center gap-1.5 mb-6 flex-wrap">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-3 py-1.5 rounded text-[13px] transition-all ${
              filterCategory === 'all'
                ? 'bg-nx-accent/15 text-nx-accent font-semibold border border-nx-accent/30'
                : 'text-nx-muted border border-nx-border hover:bg-nx-bgAlt'
            }`}
          >
            All Events ({events.length})
          </button>
          {presentCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              title={cat}
              className={`px-3 py-1.5 rounded text-[13px] transition-all max-w-[200px] truncate ${
                filterCategory === cat
                  ? 'bg-nx-accent/15 text-nx-accent font-semibold border border-nx-accent/30'
                  : 'text-nx-muted border border-nx-border hover:bg-nx-bgAlt'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Timeline list — vertical, full width */}
        {sorted.length === 0 ? (
          <p className="text-sm text-nx-dim py-8 text-center">No timeline events recorded for this case.</p>
        ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[18px] top-0 bottom-0 w-px bg-nx-border" />

          <div className="space-y-1">
            {sorted.map((evt) => {
              const visual = getEventVisual(evt.category);
              const Icon = EVENT_ICONS[visual.icon] || AlertTriangle;
              const isExpanded = expandedId === evt.id;
              const linkedEntities = evt.entityIds
                .map(eid => entities.find(e => e.id === eid))
                .filter(Boolean);

              const severityBadge =
                evt.severity === 'critical' ? 'text-nx-danger bg-nx-danger/10 border border-nx-danger/30' :
                evt.severity === 'high' ? 'text-nx-warning bg-nx-warning/10 border border-nx-warning/30' :
                null;

              return (
                <div key={evt.id} className="relative pl-10">
                  {/* Timeline dot */}
                  <div className={`absolute left-2.5 top-3.5 w-3 h-3 rounded-full border-2 transition-all ${
                    isExpanded
                      ? 'bg-nx-accent border-nx-accent'
                      : 'bg-nx-bg border-nx-border hover:border-nx-accent/50'
                  }`} />

                  {/* Event content */}
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : evt.id)}
                    className={`py-3 px-4 rounded-md cursor-pointer transition-all ${
                      isExpanded ? 'glass-card' : 'hover:bg-nx-accent/[0.04]'
                    }`}
                  >
                    {/* Top row: date + category */}
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-[12px] text-nx-muted">{formatDate(evt.date)}{evt.time ? ` • ${evt.time}` : ''}</span>
                      <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded border ${visual.colorClass} max-w-[180px] truncate`}>
                        {evt.category}
                      </span>
                      {severityBadge && (
                        <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${severityBadge}`}>
                          {evt.severity}
                        </span>
                      )}
                    </div>

                    {/* Title + description */}
                    <div className="flex items-start gap-2">
                      <Icon size={14} className="text-nx-accent mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold text-nx-heading">{evt.title}</h3>
                        <p className="text-sm text-nx-muted mt-0.5">{evt.description}</p>
                      </div>
                    </div>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-nx-border/40 space-y-3">
                        {/* Linked entities */}
                        {linkedEntities.length > 0 && (
                          <div className="flex items-center gap-2 text-[12px]">
                            <span className="text-nx-muted">Entities:</span>
                            <div className="flex flex-wrap gap-1">
                              {linkedEntities.map(ent => (
                                <button
                                  key={ent!.id}
                                  onClick={(e) => { e.stopPropagation(); handleSelectNode(ent!.id); navigateTo('entities'); }}
                                  className="px-1.5 py-0.5 rounded glass-card hover:border-nx-accent/40 text-nx-accent"
                                >
                                  {ent!.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Evidence references */}
                        {evt.evidenceIds.length > 0 && (
                          <div className="flex items-center gap-2 text-[12px]">
                            <span className="text-nx-muted">Evidence:</span>
                            <div className="flex flex-wrap gap-1">
                              {evt.evidenceIds.map((evId) => (
                                <button
                                  key={evId}
                                  onClick={(e) => { e.stopPropagation(); navigateTo('evidence', { evidenceId: evId }); }}
                                  className="px-1.5 py-0.5 rounded glass-card hover:border-nx-accent/40 text-nx-accent"
                                >
                                  {evId}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* View in network */}
                        <button
                          onClick={(e) => { e.stopPropagation(); handleViewInNetwork(evt); }}
                          className="px-3 py-1.5 bg-nx-accent/10 hover:bg-nx-accent/20 border border-nx-accent/30 rounded text-[13px] text-nx-accent font-semibold transition-all flex items-center gap-1.5"
                        >
                          <NetworkIcon size={12} />
                          View in Network
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        )}

        <div className="text-[12px] text-nx-dim mt-4 px-1">
          Showing {sorted.length} of {events.length} events
        </div>
      </div>
    </div>
  );
}
