import { useMemo, useState } from 'react';
import { FileText, Search, X, Calendar } from 'lucide-react';
import type { Evidence, Entity } from '@/types';
import { getEvidenceVisual, formatDate } from '@/lib/meta';

interface EvidencePanelProps {
  evidenceList: Evidence[];
  allEntities: Entity[];
  selectedEvidenceId?: string | null;
  onClose: () => void;
  onSelectEntity: (id: string) => void;
}

export default function EvidencePanel({
  evidenceList,
  allEntities,
  selectedEvidenceId,
  onClose,
  onSelectEntity,
}: EvidencePanelProps) {
  const [filterType, setFilterType] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  // Evidence "type" is free text from the real dataset, not a fixed enum —
  // only offer filter chips for types this evidence list actually contains.
  const presentTypes = useMemo(
    () => Array.from(new Set(evidenceList.map((e) => e.type))),
    [evidenceList]
  );

  const filtered = evidenceList.filter((ev) => {
    const passType = filterType === 'all' || ev.type === filterType;
    const passSearch =
      !search ||
      ev.id.toLowerCase().includes(search.toLowerCase()) ||
      ev.title.toLowerCase().includes(search.toLowerCase()) ||
      ev.summary.toLowerCase().includes(search.toLowerCase());
    return passType && passSearch;
  });

  return (
    <div className="h-full flex flex-col bg-nx-panel border-l border-nx-border text-nx-text overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-nx-border flex items-center justify-between bg-nx-panelAlt/60 shrink-0">
        <div className="flex items-center gap-2">
          <FileText size={18} className="text-nx-warning" />
          <div>
            <h2 className="text-base font-bold text-nx-heading">Evidence Repository</h2>
            <p className="text-[12px] text-nx-muted">{evidenceList.length} verified records</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-nx-border text-nx-muted hover:text-nx-text">
          <X size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {/* Search & Filters */}
        <div className="space-y-2">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-nx-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by ID, type, keywords..."
              className="w-full pl-8 pr-3 py-1.5 bg-nx-bgAlt border border-nx-border rounded-lg text-sm text-nx-text placeholder:text-nx-dim focus:border-nx-accent focus:outline-none font-sans"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setFilterType('all')}
              className={`px-2 py-1 rounded text-[12px] shrink-0 ${
                filterType === 'all'
                  ? 'bg-nx-accent/20 text-nx-accent border border-nx-accent/40 font-bold'
                  : 'bg-nx-bgAlt text-nx-muted border border-nx-border'
              }`}
            >
              All Types
            </button>
            {presentTypes.map((type) => {
              const visual = getEvidenceVisual(type);
              return (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  title={type}
                  className={`px-2 py-1 rounded text-[12px] shrink-0 max-w-[150px] truncate ${
                    filterType === type
                      ? 'bg-nx-accent/20 text-nx-accent border border-nx-accent/40 font-bold'
                      : 'bg-nx-bgAlt text-nx-muted border border-nx-border'
                  }`}
                >
                  {visual.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Evidence List */}
        <div className="space-y-2.5">
          {filtered.map((ev) => {
            const visual = getEvidenceVisual(ev.type);
            const isSelected = ev.id === selectedEvidenceId;

            return (
              <div
                key={ev.id}
                className={`p-3 rounded-lg border space-y-2 text-sm transition-all ${
                  isSelected
                    ? 'bg-nx-accent/15 border-nx-accent'
                    : 'bg-nx-bgAlt hover:bg-nx-panel border-nx-border hover:border-nx-borderHover'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="px-2 py-0.5 rounded font-bold text-[12px]"
                    style={{ backgroundColor: `${visual.color}20`, color: visual.color, border: `1px solid ${visual.color}40` }}
                  >
                    {ev.id} • {ev.type}
                  </span>
                  <span className="text-[12px] text-nx-muted flex items-center gap-1">
                    <Calendar size={11} />
                    {formatDate(ev.date)}
                  </span>
                </div>

                <h3 className="font-bold text-nx-heading text-sm font-display">{ev.title}</h3>
                <p className="text-[13px] text-nx-text font-sans leading-relaxed">{ev.summary}</p>

                {/* Metadata attributes if any */}
                {ev.metadata && Object.keys(ev.metadata).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[12px]">
                    {Object.entries(ev.metadata).map(([k, v]) => (
                      <span key={k} className="px-1.5 py-0.5 rounded bg-nx-panel border border-nx-border text-nx-muted">
                        {k}: <strong className="text-nx-text">{String(v)}</strong>
                      </span>
                    ))}
                  </div>
                )}

                {/* Linked entities */}
                {ev.entityIds.length > 0 && (
                  <div className="pt-2 border-t border-nx-border/50 flex items-center justify-between text-[12px]">
                    <span className="text-nx-muted">Linked Entities:</span>
                    <div className="flex flex-wrap gap-1">
                      {ev.entityIds.map((eid) => {
                        const ent = allEntities.find((e) => e.id === eid);
                        return (
                          <button
                            key={eid}
                            onClick={() => onSelectEntity(eid)}
                            className="px-1.5 py-0.5 rounded bg-nx-panel hover:bg-nx-border text-nx-accent border border-nx-accent/30"
                          >
                            {ent ? ent.name : eid}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
