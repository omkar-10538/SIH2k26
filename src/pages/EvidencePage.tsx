import { useState, useMemo, Fragment } from 'react';
import { Search, Network as NetworkIcon, Clock } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { getEvidenceVisual, formatDate } from '@/lib/meta';
import PageHeader from '@/components/PageHeader';

export default function EvidencePage() {
  const {
    entities, relationships, evidenceList, events, selectedNodeId, selectedEvidenceId,
    navigateTo, handleSelectNode, handleSelectEvidence, handleSelectEvent,
  } = useInvestigation();

  const [filterType, setFilterType] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(selectedEvidenceId);

  // Only show type tabs for types actually present in this case's evidence —
  // the dataset's evidence "type" is free text, not a fixed enum.
  const presentTypes = useMemo(
    () => Array.from(new Set(evidenceList.map(e => e.type))),
    [evidenceList]
  );

  // If navigated with a selected entity, offer a filter toggle for it — but
  // start unfiltered so opening the Evidence tab always shows every record
  // first. Auto-applying the filter here used to hide everything the moment
  // an entity with zero directly-linked evidence was selected, which looked
  // like the tab was broken rather than just filtered.
  const entityFilter = selectedNodeId;
  const selectedEntityName = entityFilter ? entities.find(e => e.id === entityFilter)?.name : null;
  const [filterByEntity, setFilterByEntity] = useState(false);

  const filtered = useMemo(() => {
    return evidenceList.filter(ev => {
      const passType = filterType === 'all' || ev.type === filterType;
      const passSearch = !search ||
        ev.id.toLowerCase().includes(search.toLowerCase()) ||
        ev.title.toLowerCase().includes(search.toLowerCase()) ||
        ev.summary.toLowerCase().includes(search.toLowerCase());
      const passEntity = !filterByEntity || !entityFilter || ev.entityIds.includes(entityFilter);
      return passType && passSearch && passEntity;
    });
  }, [evidenceList, filterType, search, filterByEntity, entityFilter]);

  const handleViewInNetwork = (evidenceItem: typeof evidenceList[0]) => {
    // Find a relationship linked to this evidence
    const relatedRel = relationships.find(r => r.evidenceIds.includes(evidenceItem.id));
    if (relatedRel) {
      navigateTo('network', { edgeId: relatedRel.id });
    } else if (evidenceItem.entityIds.length > 0) {
      navigateTo('network', { entityId: evidenceItem.entityIds[0] });
    } else {
      navigateTo('network');
    }
  };

  const handleViewEvent = (eventId: string) => {
    const evt = events.find(e => e.id === eventId);
    if (evt) {
      handleSelectEvent(evt);
      navigateTo('timeline');
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <PageHeader
        title="Evidence"
        description={`${evidenceList.length} evidence records from the case file, linked to investigation entities and relationships`}
      />

      <div className="px-8 py-5 flex-1 overflow-y-auto">
        {/* Filters row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-5">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-nx-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by ID, title, keywords..."
              className="w-full pl-9 pr-3 py-2 bg-nx-inputBg border border-nx-border rounded-md text-sm text-nx-text placeholder:text-nx-dim font-sans transition-all"
            />
          </div>

          {entityFilter && selectedEntityName && (
            <button
              onClick={() => setFilterByEntity(!filterByEntity)}
              className={`px-2.5 py-1.5 rounded text-[13px] transition-all ${
                filterByEntity
                  ? 'bg-nx-accent/15 text-nx-accent font-semibold border border-nx-accent/30'
                  : 'text-nx-muted border border-nx-border hover:bg-nx-bgAlt'
              }`}
            >
              {filterByEntity ? `Filtered: ${selectedEntityName}` : `Show: ${selectedEntityName}`}
            </button>
          )}
        </div>

        {/* Type filter tabs */}
        <div className="flex items-center gap-1 mb-5 overflow-x-auto pb-1">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded text-[13px] shrink-0 transition-all ${
              filterType === 'all'
                ? 'bg-nx-accent/15 text-nx-accent font-semibold border border-nx-accent/30'
                : 'text-nx-muted border border-nx-border hover:bg-nx-bgAlt'
            }`}
          >
            All Types ({evidenceList.length})
          </button>
          {presentTypes.map((type) => {
            const visual = getEvidenceVisual(type);
            const count = evidenceList.filter(e => e.type === type).length;
            return (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                title={type}
                className={`px-3 py-1.5 rounded text-[13px] shrink-0 transition-all max-w-[160px] truncate ${
                  filterType === type
                    ? 'bg-nx-accent/15 text-nx-accent font-semibold border border-nx-accent/30'
                    : 'text-nx-muted border border-nx-border hover:bg-nx-bgAlt'
                }`}
              >
                {type} ({count})
              </button>
            );
          })}
        </div>

        {/* Evidence Table — a real <table> with matching column widths on
            the header and every row, so header labels and cell values are
            guaranteed to line up (table-fixed makes the width of a column
            the same for every row, no matter how long its content is). */}
        <div className="glass-card rounded-md overflow-hidden overflow-x-auto">
          <table className="w-full text-sm table-fixed min-w-[720px]">
            {/* No <colgroup> here on purpose: with table-layout:fixed, column
                widths are taken from this header row's own cells, and a
                hidden <th> collapses its column exactly the same way a
                hidden <td> below it does — so header and body always stay
                in lockstep without a second, easy-to-desync width list. */}
            <thead>
              <tr className="bg-nx-bgAlt/60 border-b border-nx-border/60">
                <th className="text-left py-2.5 px-4 text-nx-muted text-[12px] w-28">Evidence ID</th>
                <th className="text-left py-2.5 px-4 text-nx-muted text-[12px] w-40">Type</th>
                <th className="text-left py-2.5 px-4 text-nx-muted text-[12px]">Title</th>
                <th className="text-left py-2.5 px-4 text-nx-muted text-[12px] hidden md:table-cell md:w-36">Entity</th>
                <th className="text-left py-2.5 px-4 text-nx-muted text-[12px] hidden lg:table-cell lg:w-28">Date</th>
                <th className="text-right py-2.5 px-4 text-nx-muted text-[12px] w-14">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ev) => {
                const visual = getEvidenceVisual(ev.type);
                const isExpanded = expandedId === ev.id;
                const linkedEntities = ev.entityIds
                  .map(eid => entities.find(e => e.id === eid))
                  .filter(Boolean);
                const linkedEvents = ev.eventIds
                  .map(eid => events.find(e => e.id === eid))
                  .filter(Boolean);

                return (
                  <Fragment key={ev.id}>
                    {/* Main row */}
                    <tr
                      onClick={() => { setExpandedId(isExpanded ? null : ev.id); handleSelectEvidence(ev.id); }}
                      className={`cursor-pointer transition-all border-b border-nx-border/30 ${
                        isExpanded ? 'bg-nx-accent/[0.06]' : 'hover:bg-nx-accent/[0.04]'
                      }`}
                    >
                      <td className="py-2.5 px-4">
                        <span className="px-1.5 py-0.5 rounded text-[12px] font-bold whitespace-nowrap" style={{ color: visual.color, backgroundColor: `${visual.color}15` }}>
                          {ev.id}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-nx-dim truncate" title={visual.label}>{visual.label}</td>
                      <td className="py-2.5 px-4 text-nx-heading font-medium truncate" title={ev.title}>{ev.title}</td>
                      <td className="py-2.5 px-4 text-nx-muted hidden md:table-cell truncate">
                        {linkedEntities.length > 0 ? linkedEntities[0]!.name : '—'}
                        {linkedEntities.length > 1 && ` +${linkedEntities.length - 1}`}
                      </td>
                      <td className="py-2.5 px-4 text-nx-dim hidden lg:table-cell whitespace-nowrap">{formatDate(ev.date)}</td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleViewInNetwork(ev); }}
                          className="p-1 rounded hover:bg-nx-accent/10 text-nx-dim hover:text-nx-accent border border-transparent hover:border-nx-accent/20 transition-colors"
                          title="View in Network"
                        >
                          <NetworkIcon size={13} />
                        </button>
                      </td>
                    </tr>

                    {/* Expanded detail — a separate full-width row rather
                        than part of the main row, so it never affects the
                        column widths above it. */}
                    {isExpanded && (
                      <tr className="border-b border-nx-border/30 bg-nx-bgAlt/40">
                        <td colSpan={6} className="px-8 py-4">
                          <div className="space-y-3">
                            <p className="text-sm text-nx-text leading-relaxed max-w-3xl">{ev.summary}</p>

                            {ev.metadata && Object.keys(ev.metadata).length > 0 && (
                              <div className="flex flex-wrap gap-2 text-[12px]">
                                {Object.entries(ev.metadata).map(([k, v]) => (
                                  <span key={k} className="px-1.5 py-0.5 rounded bg-nx-panel border border-nx-border text-nx-muted">
                                    {k}: <strong className="text-nx-text">{String(v)}</strong>
                                  </span>
                                ))}
                              </div>
                            )}

                            {linkedEntities.length > 0 && (
                              <div className="flex items-center gap-2 text-[12px]">
                                <span className="text-nx-muted">Linked Entities:</span>
                                <div className="flex flex-wrap gap-1">
                                  {linkedEntities.map(ent => (
                                    <button
                                      key={ent!.id}
                                      onClick={() => { handleSelectNode(ent!.id); navigateTo('entities'); }}
                                      className="px-1.5 py-0.5 rounded glass-card hover:border-nx-accent/40 text-nx-accent"
                                    >
                                      {ent!.name}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {linkedEvents.length > 0 && (
                              <div className="flex items-center gap-2 text-[12px]">
                                <span className="text-nx-muted flex items-center gap-1"><Clock size={11} /> Linked Event{linkedEvents.length > 1 ? 's' : ''}:</span>
                                <div className="flex flex-wrap gap-1">
                                  {linkedEvents.map(evt => (
                                    <button
                                      key={evt!.id}
                                      onClick={() => handleViewEvent(evt!.id)}
                                      className="px-1.5 py-0.5 rounded glass-card hover:border-nx-accent/40 text-nx-accent"
                                    >
                                      {evt!.title}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Entity/Date only hide on narrow screens above — surface them
                                here too so nothing is actually lost on mobile. */}
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-nx-muted md:hidden">
                              <span>Entity: {linkedEntities.length > 0 ? linkedEntities.map(e => e!.name).join(', ') : '—'}</span>
                              <span>Date: {formatDate(ev.date)}</span>
                            </div>

                            <button
                              onClick={() => handleViewInNetwork(ev)}
                              className="px-3 py-1.5 bg-nx-accent/10 hover:bg-nx-accent/20 border border-nx-accent/30 rounded text-[13px] text-nx-accent font-semibold transition-all flex items-center gap-1.5"
                            >
                              <NetworkIcon size={12} />
                              View in Network
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-nx-dim">No evidence records match the current filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="text-[12px] text-nx-dim mt-3 px-1">
          Showing {filtered.length} of {evidenceList.length} evidence records
        </div>
      </div>
    </div>
  );
}
