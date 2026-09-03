import { X, ArrowDown, FileText, Calendar, Quote, ShieldCheck, AlertCircle } from 'lucide-react';
import type { Relationship, Entity, Evidence } from '@/types';
import { getRelationshipVisual, getEvidenceVisual, formatDate } from '@/lib/meta';

interface RelationshipInspectorProps {
  relationship: Relationship;
  allEntities: Entity[];
  allEvidence: Evidence[];
  onClose: () => void;
  onSelectEntity: (id: string) => void;
  onSelectEvidence: (id: string) => void;
}

export default function RelationshipInspector({
  relationship,
  allEntities,
  allEvidence,
  onClose,
  onSelectEntity,
  onSelectEvidence,
}: RelationshipInspectorProps) {
  const sourceEnt = allEntities.find((e) => e.id === relationship.source);
  const targetEnt = allEntities.find((e) => e.id === relationship.target);
  const relVisual = getRelationshipVisual(relationship.type);

  const linkedEvidence = allEvidence.filter((ev) => relationship.evidenceIds.includes(ev.id));
  const hasTimestamps = !!(relationship.firstObserved || relationship.lastObserved || relationship.timeframe?.start);

  return (
    <div className="h-full flex flex-col bg-nx-panel border-l border-nx-border text-nx-text overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-nx-border flex items-center justify-between bg-nx-panelAlt/60 shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[12px] text-nx-muted">Relationship Detail</span>
            {relationship.verified_by_human ? (
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold flex items-center gap-1">
                <ShieldCheck size={10} /> Verified
              </span>
            ) : (
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold flex items-center gap-1">
                <AlertCircle size={10} /> Unreviewed
              </span>
            )}
          </div>
          <h2 className="text-base font-bold text-nx-accent">RELATIONSHIP #{relationship.id}</h2>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-nx-border text-nx-muted hover:text-nx-text">
          <X size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {/* Source -> Relation -> Target Flow Box */}
        <div className="bg-nx-bgAlt border border-nx-border rounded-lg p-3 space-y-2">
          {/* Source Entity */}
          {sourceEnt && (
            <div
              onClick={() => onSelectEntity(sourceEnt.id)}
              className="p-2 bg-nx-panel hover:bg-nx-border/40 border border-nx-border rounded-md cursor-pointer transition-colors flex items-center justify-between"
            >
              <div>
                <span className="text-[12px] text-nx-muted">Source Entity</span>
                <p className="text-sm font-bold text-nx-heading">{sourceEnt.name}</p>
              </div>
              <span className="text-[12px] px-1.5 py-0.5 rounded bg-nx-bgAlt text-nx-accent border border-nx-accent/30">
                {sourceEnt.type}
              </span>
            </div>
          )}

          {/* Relationship Badge */}
          <div className="flex flex-col items-center justify-center my-1">
            <ArrowDown size={14} className="text-nx-muted" />
            <span
              className="px-2.5 py-1 rounded text-sm font-bold border my-1"
              style={{ backgroundColor: `${relVisual.color}15`, color: relVisual.color, borderColor: `${relVisual.color}40` }}
            >
              {relVisual.label}
            </span>
            <ArrowDown size={14} className="text-nx-muted" />
          </div>

          {/* Target Entity */}
          {targetEnt && (
            <div
              onClick={() => onSelectEntity(targetEnt.id)}
              className="p-2 bg-nx-panel hover:bg-nx-border/40 border border-nx-border rounded-md cursor-pointer transition-colors flex items-center justify-between"
            >
              <div>
                <span className="text-[12px] text-nx-muted">Target Entity</span>
                <p className="text-sm font-bold text-nx-heading">{targetEnt.name}</p>
              </div>
              <span className="text-[12px] px-1.5 py-0.5 rounded bg-nx-bgAlt text-nx-accent border border-nx-accent/30">
                {targetEnt.type}
              </span>
            </div>
          )}
        </div>

        {/* Relationship Metadata */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="p-2.5 bg-nx-bgAlt rounded border border-nx-border">
            <span className="text-[12px] text-nx-muted block">Confidence</span>
            <span className="text-base font-bold text-nx-accent">{Math.round((relationship.confidence ?? 1) * 100)}%</span>
          </div>

          <div className="p-2.5 bg-nx-bgAlt rounded border border-nx-border">
            <span className="text-[12px] text-nx-muted block">Frequency</span>
            <span className="text-base font-bold text-nx-heading">{relationship.frequency || 1} record{relationship.frequency === 1 ? '' : 's'}</span>
          </div>

          <div className="p-2.5 bg-nx-bgAlt rounded border border-nx-border">
            <span className="text-[12px] text-nx-muted block">Source Type</span>
            <span className="text-sm font-semibold text-nx-text">{relationship.sourceType || 'Unspecified'}</span>
          </div>

          <div className="p-2.5 bg-nx-bgAlt rounded border border-nx-border">
            <span className="text-[12px] text-nx-muted block">Evidence Records</span>
            <span className="text-sm font-semibold text-nx-text">{relationship.evidenceIds.length} files</span>
          </div>
        </div>

        {/* Source References (Grounding Evidence) */}
        {relationship.source_refs && relationship.source_refs.length > 0 && (
          <div className="space-y-2 bg-nx-bgAlt border border-nx-border rounded-lg p-3">
            <h3 className="text-xs text-nx-muted font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Quote size={13} className="text-nx-accent" />
              <span>Source Citations ({relationship.source_refs.length})</span>
            </h3>
            <div className="space-y-2">
              {relationship.source_refs.map((ref, idx) => (
                <div key={idx} className="text-xs space-y-1 pl-2 border-l-2 border-nx-accent">
                  <p className="italic text-nx-text">"{ref.quote}"</p>
                  {ref.location && (
                    <span className="text-[11px] text-nx-dim block">Location: {ref.location}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timestamps */}
        {hasTimestamps && (
          <div className="bg-nx-bgAlt rounded border border-nx-border p-2.5 space-y-1 text-sm">
            {(relationship.timeframe?.start || relationship.firstObserved) && (
              <div className="flex items-center justify-between text-nx-muted">
                <span className="flex items-center gap-1"><Calendar size={12} /> Start / First Observed:</span>
                <span className="text-nx-text">{formatDate(relationship.timeframe?.start || relationship.firstObserved)}</span>
              </div>
            )}
            {(relationship.timeframe?.end || relationship.lastObserved) && (
              <div className="flex items-center justify-between text-nx-muted">
                <span className="flex items-center gap-1"><Calendar size={12} /> End / Last Observed:</span>
                <span className="text-nx-text">{formatDate(relationship.timeframe?.end || relationship.lastObserved)}</span>
              </div>
            )}
          </div>
        )}

        {/* Description */}
        {relationship.description && (
          <div className="bg-nx-bgAlt border border-nx-border rounded-lg p-3 space-y-1">
            <span className="text-[12px] text-nx-muted">Source Note</span>
            <p className="text-sm text-nx-text">{relationship.description}</p>
          </div>
        )}

        {/* Supporting Evidence List */}
        <div className="space-y-2">
          <h3 className="text-sm text-nx-muted flex items-center gap-1.5">
            <FileText size={13} />
            <span>Supporting Evidence ({linkedEvidence.length})</span>
          </h3>

          {linkedEvidence.length > 0 ? (
            <div className="space-y-2">
              {linkedEvidence.map((ev) => {
                const evVisual = getEvidenceVisual(ev.type);
                return (
                  <div
                    key={ev.id}
                    onClick={() => onSelectEvidence(ev.id)}
                    className="p-2.5 bg-nx-bgAlt border border-nx-border hover:border-nx-accent/40 rounded-lg text-sm cursor-pointer transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="px-1.5 py-0.5 rounded font-bold" style={{ backgroundColor: `${evVisual.color}20`, color: evVisual.color }}>
                        {ev.id}
                      </span>
                      <span className="text-nx-muted">{ev.type}</span>
                    </div>
                    <p className="font-semibold text-nx-heading">{ev.title}</p>
                    <p className="text-[13px] text-nx-muted line-clamp-2">{ev.summary}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[13px] text-nx-dim py-1">No evidence records linked to this relationship.</p>
          )}
        </div>
      </div>
    </div>
  );
}
