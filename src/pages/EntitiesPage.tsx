import { useMemo, useState } from 'react';
import { Search, Network as NetworkIcon, FileText } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { getInvestigationPriority } from '@/lib/computation';
import { ENTITY_TYPE_META } from '@/lib/meta';
import PageHeader from '@/components/PageHeader';
import Drawer from '@/components/Drawer';
import EntityInspector from '@/components/EntityInspector';
import type { EntityType, Entity } from '@/types';

export default function EntitiesPage() {
  const {
    entities, relationships, evidenceList, alertsList, events,
    navigateTo, handleSelectNode, handleSelectEdge, handleSelectEvidence, handleSelectEvent,
    openDrawer, selectedNodeId,
  } = useInvestigation();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<EntityType | 'all'>('all');
  const [inspectedEntity, setInspectedEntity] = useState<Entity | null>(null);

  // The case itself is the graph "hub" node, not a browsable entity —
  // exclude it from the registry the same way Case Overview does.
  const browsableEntities = useMemo(() => entities.filter(e => e.type !== 'case'), [entities]);

  // Only show type filter chips for types actually present in this case's
  // data — the dataset never has all 6 types in every case.
  const presentTypes = useMemo(
    () => Array.from(new Set(browsableEntities.map(e => e.type))) as EntityType[],
    [browsableEntities]
  );

  const filtered = browsableEntities.filter(e => {
    const passType = typeFilter === 'all' || e.type === typeFilter;
    const passSearch = !search ||
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.id.toLowerCase().includes(search.toLowerCase()) ||
      (e.alias && e.alias.toLowerCase().includes(search.toLowerCase()));
    return passType && passSearch;
  });

  // Sort by priority score descending
  const sorted = filtered
    .map(e => ({ entity: e, priority: getInvestigationPriority(e.id, entities, relationships, evidenceList, alertsList) }))
    .sort((a, b) => b.priority.totalScore - a.priority.totalScore);

  const handleInspect = (entity: Entity) => {
    setInspectedEntity(entity);
    handleSelectNode(entity.id);
  };

  const handleViewInNetwork = (entityId: string) => {
    setInspectedEntity(null);
    navigateTo('network', { entityId });
  };

  // Jumps to the Evidence tab pre-filtered to this entity — mirrors how
  // navigating there with an entityId already pre-selects it (see
  // EvidencePage's entityFilter / filterByEntity, driven off selectedNodeId).
  const handleViewEvidence = (entityId: string) => {
    setInspectedEntity(null);
    navigateTo('evidence', { entityId });
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <PageHeader
        title="Entities"
        description={`${browsableEntities.length} entities across ${presentTypes.length} types — search, filter, and inspect`}
      />

      <div className="px-8 py-5 flex-1 overflow-y-auto">
        {/* Search + Filters */}
        <div className="flex items-center gap-4 mb-5">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-nx-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, or alias..."
              className="w-full pl-9 pr-3 py-2 bg-nx-inputBg border border-nx-border rounded-md text-sm text-nx-text placeholder:text-nx-dim font-sans transition-all"
            />
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-2.5 py-1.5 rounded text-[13px] transition-all ${
                typeFilter === 'all'
                  ? 'bg-nx-accent/15 text-nx-accent font-semibold border border-nx-accent/30'
                  : 'text-nx-muted hover:text-nx-text border border-transparent hover:bg-nx-bgAlt'
              }`}
            >
              All
            </button>
            {presentTypes.map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-2.5 py-1.5 rounded text-[13px] transition-all ${
                  typeFilter === type
                    ? 'bg-nx-accent/15 text-nx-accent font-semibold border border-nx-accent/30'
                    : 'text-nx-muted hover:text-nx-text border border-transparent hover:bg-nx-bgAlt'
                }`}
              >
                {ENTITY_TYPE_META[type].label}
              </button>
            ))}
          </div>
        </div>

        {/* Entity Table */}
        <div className="glass-card rounded-md overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-nx-bgAlt/60 border-b border-nx-border/60">
                <th className="text-left py-3 px-4 text-nx-muted text-[12px] font-semibold tracking-wide uppercase w-28 whitespace-nowrap">ID</th>
                <th className="text-left py-3 px-4 text-nx-muted text-[12px] font-semibold tracking-wide uppercase">Name</th>
                <th className="text-left py-3 px-4 text-nx-muted text-[12px] font-semibold tracking-wide uppercase">Type</th>
                <th className="text-left py-3 px-4 text-nx-muted text-[12px] font-semibold tracking-wide uppercase hidden md:table-cell">Priority</th>
                <th className="text-left py-3 px-4 text-nx-muted text-[12px] font-semibold tracking-wide uppercase hidden lg:table-cell">Connections</th>
                <th className="text-right py-3 px-4 text-nx-muted text-[12px] font-semibold tracking-wide uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(({ entity, priority }) => {
                const meta = ENTITY_TYPE_META[entity.type];
                const connections = relationships.filter(r => r.source === entity.id || r.target === entity.id).length;

                const scoreColor =
                  priority.totalScore >= 80 ? 'text-nx-danger' :
                  priority.totalScore >= 60 ? 'text-nx-warning' :
                  priority.totalScore >= 40 ? 'text-nx-accent' : 'text-nx-dim';

                return (
                  <tr
                    key={entity.id}
                    className="border-b border-nx-border/30 hover:bg-nx-accent/[0.04] cursor-pointer transition-all"
                    onClick={() => handleInspect(entity)}
                  >
                    <td className="py-3 px-4 text-nx-dim whitespace-nowrap">{entity.id}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-nx-heading font-semibold">{entity.name}</span>
                        {entity.alias && <span className="text-nx-dim text-[12px]">({entity.alias})</span>}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[12px] font-medium px-1.5 py-0.5 rounded" style={{ color: meta.color, backgroundColor: `${meta.color}15` }}>
                        {meta.label}
                      </span>
                    </td>
                    <td className={`py-3 px-4 font-bold hidden md:table-cell ${scoreColor}`}>
                      {priority.totalScore}
                    </td>
                    <td className="py-3 px-4 text-nx-muted hidden lg:table-cell">{connections}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleViewEvidence(entity.id); }}
                          className="p-1 rounded hover:bg-nx-accent/10 text-nx-dim hover:text-nx-accent border border-transparent hover:border-nx-accent/20 transition-colors"
                          title="View evidence for this entity"
                        >
                          <FileText size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-nx-dim">No entities match the current filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="text-[12px] text-nx-dim mt-3 px-1">
          Showing {sorted.length} of {browsableEntities.length} entities
        </div>
      </div>

      {/* Entity Inspector Drawer */}
      <Drawer
        open={!!inspectedEntity}
        onClose={() => setInspectedEntity(null)}
        title="Entity Inspector"
        position="center"
        width="w-[680px]"
      >
        {inspectedEntity && (
          <div className="flex flex-col h-full">
            <EntityInspector
              entity={inspectedEntity}
              allEntities={entities}
              allRelationships={relationships}
              allEvidence={evidenceList}
              allAlerts={alertsList}
              allEvents={events}
              onClose={() => setInspectedEntity(null)}
              onSelectEntity={(id) => {
                const ent = entities.find(e => e.id === id);
                if (ent) setInspectedEntity(ent);
              }}
              onSelectRelationship={handleSelectEdge}
              onSelectEvidence={(id) => {
                handleSelectEvidence(id);
                navigateTo('evidence', { evidenceId: id });
              }}
              onSelectEvent={(evt) => {
                setInspectedEntity(null);
                handleSelectEvent(evt);
                navigateTo('timeline');
              }}
              onTracePathTo={() => {
                setInspectedEntity(null);
                openDrawer('tracePath');
              }}
            />
            <div className="p-3 border-t border-nx-border shrink-0">
              <button
                onClick={() => handleViewInNetwork(inspectedEntity.id)}
                className="w-full py-2 bg-nx-accent/10 hover:bg-nx-accent/20 border border-nx-accent/30 rounded text-sm text-nx-accent font-semibold transition-all flex items-center justify-center gap-2"
              >
                <NetworkIcon size={14} />
                View in Network
              </button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
