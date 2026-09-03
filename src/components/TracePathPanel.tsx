import { useEffect, useState } from 'react';
import { GitCommit, ArrowRight, HelpCircle, X } from 'lucide-react';
import type { Entity, Relationship } from '@/types';
import { tracePath, type PathResult } from '@/lib/computation';
import { ENTITY_TYPE_META } from '@/lib/meta';

interface TracePathPanelProps {
  allEntities: Entity[];
  relationships: Relationship[];
  onTraceExecute: (pathResult: PathResult | null) => void;
  onClose: () => void;
  onSelectEntity: (id: string) => void;
}

export default function TracePathPanel({
  allEntities,
  relationships,
  onTraceExecute,
  onClose,
  onSelectEntity,
}: TracePathPanelProps) {
  // The case hub node isn't a real investigative entity to trace between —
  // offer only person/org/location/etc. entities in the selectors.
  const selectableEntities = allEntities.filter((e) => e.type !== 'case');

  const [sourceId, setSourceId] = useState<string>(selectableEntities[0]?.id ?? '');
  const [targetId, setTargetId] = useState<string>(selectableEntities[1]?.id ?? selectableEntities[0]?.id ?? '');
  const [pathResult, setPathResult] = useState<PathResult | null>(null);
  const [hasTraced, setHasTraced] = useState<boolean>(false);
  const [showWhyPath, setShowWhyPath] = useState<boolean>(false);

  // Reset selectors whenever the active case (and therefore its entity set)
  // changes, so the panel never points at a stale entity from another case.
  useEffect(() => {
    setSourceId(selectableEntities[0]?.id ?? '');
    setTargetId(selectableEntities[1]?.id ?? selectableEntities[0]?.id ?? '');
    setPathResult(null);
    setHasTraced(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allEntities]);

  const handleTrace = () => {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const res = tracePath(sourceId, targetId, relationships);
    setPathResult(res);
    setHasTraced(true);
    onTraceExecute(res);
  };

  const handleClear = () => {
    setPathResult(null);
    setHasTraced(false);
    onTraceExecute(null);
  };

  return (
    <div className="h-full flex flex-col bg-nx-panel border-l border-nx-border text-nx-text overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-nx-border flex items-center justify-between bg-nx-panelAlt/60 shrink-0">
        <div className="flex items-center gap-2">
          <GitCommit size={18} className="text-nx-accent" />
          <div>
            <h2 className="text-base font-bold text-nx-heading">Trace Path Analysis</h2>
            <p className="text-[12px] text-nx-muted">Investigative graph path-finding</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-nx-border text-nx-muted hover:text-nx-text">
          <X size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {selectableEntities.length < 2 ? (
          <div className="p-4 bg-nx-bgAlt border border-nx-warning/30 rounded-lg text-sm text-nx-warning text-center">
            This case doesn't have enough entities recorded to trace a path between.
          </div>
        ) : (
        <>
        {/* Source & Target Selectors */}
        <div className="space-y-3 bg-nx-bgAlt border border-nx-border rounded-lg p-3">
          <div className="space-y-1">
            <label className="text-[12px] text-nx-muted block">Source Entity</label>
            <select
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="w-full bg-nx-panel border border-nx-border rounded px-2.5 py-1.5 text-sm text-nx-text focus:border-nx-accent focus:outline-none font-sans"
            >
              {selectableEntities.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.type} - {e.id})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-center">
            <ArrowRight size={14} className="text-nx-accent rotate-90" />
          </div>

          <div className="space-y-1">
            <label className="text-[12px] text-nx-muted block">Target Entity</label>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full bg-nx-panel border border-nx-border rounded px-2.5 py-1.5 text-sm text-nx-text focus:border-nx-accent focus:outline-none font-sans"
            >
              {selectableEntities.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.type} - {e.id})
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleTrace}
              disabled={sourceId === targetId}
              className="flex-1 py-2 bg-nx-accent hover:opacity-90 disabled:opacity-50 text-nx-bg font-bold rounded-lg text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <GitCommit size={14} />
              <span>[TRACE PATH]</span>
            </button>
            {hasTraced && (
              <button
                onClick={handleClear}
                className="px-3 py-2 bg-nx-panel hover:bg-nx-border text-nx-muted hover:text-nx-text border border-nx-border rounded-lg text-sm"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Results Display */}
        {hasTraced && (
          <>
            {pathResult ? (
              <div className="space-y-4">
                {/* Summary Metrics */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-nx-bgAlt border border-nx-border rounded-lg">
                    <span className="text-[11px] text-nx-muted block">Hops</span>
                    <span className="text-base font-bold text-nx-accent">{pathResult.hops}</span>
                  </div>
                  <div className="p-2 bg-nx-bgAlt border border-nx-border rounded-lg">
                    <span className="text-[11px] text-nx-muted block">Confidence</span>
                    <span className="text-base font-bold text-nx-success">{pathResult.confidence}%</span>
                  </div>
                  <div className="p-2 bg-nx-bgAlt border border-nx-border rounded-lg">
                    <span className="text-[11px] text-nx-muted block">Sources</span>
                    <span className="text-base font-bold text-nx-heading">{pathResult.sources.length}</span>
                  </div>
                </div>

                {/* Path Nodes Breakdown */}
                <div className="space-y-2">
                  <h3 className="text-sm text-nx-muted">Identified Path Chain</h3>
                  <div className="space-y-1.5">
                    {pathResult.nodes.map((nodeId, idx) => {
                      const ent = allEntities.find((e) => e.id === nodeId);
                      if (!ent) return null;
                      const meta = ENTITY_TYPE_META[ent.type] || ENTITY_TYPE_META.person;
                      const exp = pathResult.explanation[idx];

                      return (
                        <div key={nodeId} className="space-y-1.5">
                          <div
                            onClick={() => onSelectEntity(ent.id)}
                            className="p-2.5 bg-nx-bgAlt hover:bg-nx-panel border border-nx-accent/30 hover:border-nx-accent rounded-lg text-sm flex items-center justify-between cursor-pointer transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <div>
                                <span className="font-bold text-nx-heading block">{ent.name}</span>
                                <span className="text-[12px] text-nx-muted">ID: {ent.id} • {meta.label}</span>
                              </div>
                            </div>
                            <span className="text-[12px] px-1.5 py-0.5 rounded bg-nx-panel border border-nx-border text-nx-accent">
                              Step {idx + 1}
                            </span>
                          </div>

                          {/* Edge connector label between steps */}
                          {exp && (
                            <div className="flex items-center justify-center gap-1.5 text-[12px] text-nx-muted my-1">
                              <ArrowRight size={12} className="text-nx-accent rotate-90" />
                              <span className="px-2 py-0.5 rounded bg-nx-panel border border-nx-border text-nx-accent font-semibold">
                                {exp.relationshipType} ({exp.sourceType || 'unspecified'})
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Why This Path Section */}
                <div className="space-y-2">
                  <button
                    onClick={() => setShowWhyPath(!showWhyPath)}
                    className="w-full flex items-center justify-between p-2.5 bg-nx-bgAlt border border-nx-border hover:border-nx-borderHover rounded-lg text-sm text-nx-accent"
                  >
                    <div className="flex items-center gap-2">
                      <HelpCircle size={14} />
                      <span className="font-semibold">Why This Path?</span>
                    </div>
                    <span className="text-[12px] text-nx-muted">{showWhyPath ? 'Hide' : 'Show Details'}</span>
                  </button>

                  {showWhyPath && (
                    <div className="p-3 bg-nx-bgAlt border border-nx-border rounded-lg space-y-2 text-sm">
                      <h4 className="text-[12px] text-nx-muted font-semibold">Supporting Evidence & Relationships</h4>
                      <div className="space-y-2">
                        {pathResult.explanation.map((exp, i) => (
                          <div key={i} className="p-2 bg-nx-panel rounded border border-nx-border text-[13px] space-y-1">
                            <div className="flex items-center justify-between text-nx-text">
                              <span className="font-semibold">{exp.source} → {exp.target}</span>
                              <span className="text-nx-accent font-bold">{exp.relationshipType}</span>
                            </div>
                            <p className="text-nx-muted font-sans text-[12px]">
                              Source system: <span className="text-nx-text font-semibold">{exp.sourceType || 'unspecified'}</span> • {exp.evidenceCount} evidence record{exp.evidenceCount === 1 ? '' : 's'}
                            </p>
                            {exp.evidenceIds && exp.evidenceIds.length > 0 && (
                              <div className="text-[11px] text-nx-accent font-mono pt-0.5">
                                Evidence IDs: {exp.evidenceIds.join(', ')}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-nx-bgAlt border border-nx-warning/30 rounded-lg text-sm text-nx-warning text-center">
                No direct or multi-hop path found between selected entities in current graph.
              </div>
            )}
          </>
        )}
        </>
        )}
      </div>
    </div>
  );
}
