import { FileStack, Clock, ArrowRight, GitCommit } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { getInvestigationPriority } from '@/lib/computation';
import { getEvidenceVisual, formatDate } from '@/lib/meta';
import { dateSortKey } from '@/data';

export default function CaseOverviewPage() {
  const {
    currentCase, entities, relationships, evidenceList, communities, alertsList, events,
    navigateTo, handleSelectNode
  } = useInvestigation();

  // Top priority entities (persons only, sorted by score)
  const personEntities = entities.filter(e => e.type === 'person');
  const prioritized = personEntities
    .map(e => ({ entity: e, priority: getInvestigationPriority(e.id, entities, relationships, evidenceList, alertsList) }))
    .sort((a, b) => b.priority.totalScore - a.priority.totalScore)
    .slice(0, 5);

  // Evidence grouped by bucketed type code, for the Evidence Breakdown panel.
  const evidenceBreakdown = (() => {
    const byCode = new Map<string, { code: string; label: string; color: string; count: number }>();
    for (const ev of evidenceList) {
      const v = getEvidenceVisual(ev.type);
      const existing = byCode.get(v.code);
      if (existing) existing.count += 1;
      else byCode.set(v.code, { code: v.code, label: v.label, color: v.color, count: 1 });
    }
    return [...byCode.values()].sort((a, b) => b.count - a.count);
  })();

  // Recent events (most recent first)
  const recentEvents = [...events]
    .sort((a, b) => dateSortKey(b.date).localeCompare(dateSortKey(a.date)))
    .slice(0, 5);

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Page header — title, case name and the case facts read as one
          block, so there is no rule cutting between a heading and the
          details that belong to it. */}
      <div className="px-8 pt-7 pb-6">
        <h1 className="text-2xl font-bold text-nx-heading font-display">Case Overview</h1>
        <p className="text-sm text-nx-muted mt-1">
          {currentCase ? `${currentCase.name} — ${currentCase.crimeCategory}` : 'Case investigation summary'}
        </p>

        {currentCase && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-sm text-nx-muted mt-3">
            <span><span className="text-nx-dim">Location — </span>{currentCase.districtOrCity}, {currentCase.state}</span>
            <span>
              <span className="text-nx-dim">Window — </span>
              {formatDate(currentCase.incidentStart)}
              {currentCase.incidentEnd && currentCase.incidentEnd !== currentCase.incidentStart ? ` to ${formatDate(currentCase.incidentEnd)}` : ''}
            </span>
            <span>
              <span className="text-nx-dim">Status — </span>
              <span className="text-nx-accent font-semibold">{currentCase.status}</span>
            </span>
          </div>
        )}
      </div>

      <div className="px-8 pb-6 space-y-8 max-w-[1600px]">
        {/* Case Stats Row — one bordered strip, figures separated by rules rather than six identical cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 glass-card rounded-xl overflow-hidden divide-x divide-y lg:divide-y-0 divide-nx-border">
          {[
            { label: 'Entities', value: entities.filter(e => e.type !== 'case').length, color: 'text-nx-heading' },
            { label: 'Relationships', value: relationships.length, color: 'text-nx-accent' },
            { label: 'Evidence', value: evidenceList.length, color: 'text-nx-warning' },
            { label: 'Timeline events', value: events.length, color: 'text-emerald-400' },
            { label: 'High priority', value: prioritized.filter(p => p.priority.totalScore >= 70).length, color: 'text-nx-danger' },
            { label: 'Active alerts', value: alertsList.length, color: 'text-orange-400' },
          ].map((stat) => (
            <div key={stat.label} className="py-4 px-4">
              <span className="text-sm text-nx-muted block mb-1">{stat.label}</span>
              <span className={`text-2xl font-bold font-display ${stat.color}`}>{stat.value}</span>
            </div>
          ))}
        </div>

        {/* Two-column layout: Priorities + Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Investigation Priorities — a plain ranked list, not a card grid */}
          <section className="glass-card rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-nx-border">
              <GitCommit size={16} className="text-nx-accent shrink-0" />
              <h2 className="text-base font-semibold font-display text-nx-heading">Top investigation priorities</h2>
            </div>

            <div className="divide-y divide-nx-border">
              {prioritized.length === 0 && (
                <p className="text-sm text-nx-dim py-6 px-4">No individuals recorded for this case.</p>
              )}
              {prioritized.map(({ entity, priority }, i) => {
                const scoreColor =
                  priority.totalScore >= 80 ? 'text-nx-danger' :
                  priority.totalScore >= 60 ? 'text-nx-warning' :
                  'text-nx-accent';

                return (
                  <div
                    key={entity.id}
                    onClick={() => { handleSelectNode(entity.id); navigateTo('network', { entityId: entity.id }); }}
                    className="flex items-center gap-3 py-3 px-4 hover:bg-nx-bgAlt/40 cursor-pointer transition-colors"
                  >
                    <span className="text-sm text-nx-dim w-4 shrink-0 text-right">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <span className="text-base font-semibold text-nx-heading block truncate">{entity.name}</span>
                      <span className="text-sm text-nx-muted">{priority.role}</span>
                    </div>
                    <span className={`text-lg font-bold font-display shrink-0 ${scoreColor}`}>
                      {priority.totalScore}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Evidence Breakdown */}
          <section className="glass-card rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-nx-border">
              <div className="flex items-center gap-2">
                <FileStack size={16} className="text-nx-warning shrink-0" />
                <h2 className="text-base font-semibold font-display text-nx-heading">Evidence breakdown</h2>
              </div>
              <button
                onClick={() => navigateTo('evidence')}
                className="text-sm text-nx-accent hover:underline flex items-center gap-1"
              >
                View all <ArrowRight size={12} />
              </button>
            </div>

            <div className="divide-y divide-nx-border">
              {evidenceBreakdown.length === 0 ? (
                <div className="py-6 px-4 text-center">
                  <p className="text-sm text-nx-dim">No evidence recorded for this case.</p>
                </div>
              ) : evidenceBreakdown.map((group) => {
                const pct = evidenceList.length > 0 ? Math.round((group.count / evidenceList.length) * 100) : 0;
                return (
                  <div
                    key={group.code}
                    onClick={() => navigateTo('evidence')}
                    className="py-3 px-4 hover:bg-nx-bgAlt/40 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: group.color }}
                        />
                        <span className="text-sm text-nx-text truncate">{group.label}</span>
                        <span className="text-sm text-nx-dim shrink-0">
                          · {group.count} item{group.count === 1 ? '' : 's'}
                        </span>
                      </div>
                      <span className="text-sm text-nx-muted shrink-0">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-nx-bgAlt/60 overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: group.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Recent Activity */}
        <section>
          <div className="mb-4">
            <h2 className="text-base font-semibold font-display text-nx-heading flex items-center gap-2">
              <Clock size={16} className="text-nx-accent" />
              Recent activity
            </h2>
          </div>

          <table className="w-full text-sm border border-nx-border rounded-xl overflow-hidden">
            <thead>
              <tr className="border-b border-nx-border">
                <th className="text-left py-3 px-4 text-nx-muted font-semibold text-sm">Date</th>
                <th className="text-left py-3 px-4 text-nx-muted font-semibold text-sm">Event</th>
                <th className="text-left py-3 px-4 text-nx-muted font-semibold text-sm hidden md:table-cell">Category</th>
                <th className="text-left py-3 px-4 text-nx-muted font-semibold text-sm hidden lg:table-cell">Evidence</th>
              </tr>
            </thead>
            <tbody>
              {recentEvents.map((evt) => (
                <tr
                  key={evt.id}
                  onClick={() => navigateTo('timeline')}
                  className="border-b border-nx-border last:border-b-0 hover:bg-nx-bgAlt/40 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 text-nx-muted whitespace-nowrap">{formatDate(evt.date)}</td>
                  <td className="py-3.5 px-4 text-nx-heading font-medium">{evt.title}</td>
                  <td className="py-3.5 px-4 text-nx-dim hidden md:table-cell">{evt.category}</td>
                  <td className="py-3.5 px-4 text-nx-accent hidden lg:table-cell">
                    {evt.evidenceIds.length > 0 ? `${evt.evidenceIds[0]}${evt.evidenceIds.length > 1 ? ` +${evt.evidenceIds.length - 1}` : ''}` : '—'}
                  </td>
                </tr>
              ))}
              {recentEvents.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-nx-dim">No timeline events recorded for this case.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        <div className="pb-6" />
      </div>
    </div>
  );
}
