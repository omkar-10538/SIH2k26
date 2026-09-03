import { useState, useRef } from 'react';
import {
  User, MapPin, Phone, Truck, CreditCard, Building2, Briefcase, HelpCircle, ArrowRight,
  ShieldAlert, FileText, Clock, ChevronRight, X, ImagePlus, ShieldCheck, Quote, AlertCircle
} from 'lucide-react';
import type { Entity, Relationship, Evidence, Alert, TimelineEvent } from '@/types';
import { ENTITY_TYPE_META, ROLE_COLORS, getRelationshipVisual, getEvidenceVisual, formatDate } from '@/lib/meta';
import { getInvestigationPriority } from '@/lib/computation';
import { dateSortKey } from '@/data';
import PriorityScore from './PriorityScore';

interface EntityInspectorProps {
  entity: Entity;
  allEntities: Entity[];
  allRelationships: Relationship[];
  allEvidence: Evidence[];
  allAlerts: Alert[];
  allEvents: TimelineEvent[];
  onClose: () => void;
  onSelectEntity: (id: string) => void;
  onSelectRelationship: (id: string) => void;
  onSelectEvidence: (id: string) => void;
  onSelectEvent: (event: TimelineEvent) => void;
  onTracePathTo: (targetId: string) => void;
}

const ICON_MAP = {
  case: Briefcase,
  person: User,
  location: MapPin,
  phone: Phone,
  vehicle: Truck,
  account: CreditCard,
  organization: Building2,
  event: Clock,
  communication: Phone,
};

export default function EntityInspector({
  entity,
  allEntities,
  allRelationships,
  allEvidence,
  allAlerts,
  allEvents,
  onClose,
  onSelectEntity,
  onSelectRelationship,
  onSelectEvidence,
  onSelectEvent,
  onTracePathTo,
}: EntityInspectorProps) {
  const [showWhyFlagged, setShowWhyFlagged] = useState(false);
  const [customImage, setCustomImage] = useState<string | null>(entity.image_url || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const meta = ENTITY_TYPE_META[entity.type] || ENTITY_TYPE_META.person;
  const Icon = ICON_MAP[entity.type] || User;

  // Connected relationships
  const connectedRels = allRelationships.filter(
    (r) => r.source === entity.id || r.target === entity.id
  );

  // Connected evidence
  const relatedEvidence = allEvidence.filter((ev) => ev.entityIds.includes(entity.id));

  // Connected alerts
  const relatedAlerts = allAlerts.filter((a) => a.entityIds.includes(entity.id));

  // Connected timeline events, chronologically ordered
  const relatedEvents = allEvents
    .filter((evt) => evt.entityIds.includes(entity.id))
    .sort((a, b) => dateSortKey(a.date).localeCompare(dateSortKey(b.date)));

  // Analytics score
  const priority = getInvestigationPriority(entity.id, allEntities, allRelationships, allEvidence, allAlerts);

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setCustomImage(dataUrl);
        entity.image_url = dataUrl; // attach locally to current entity object
      };
      reader.readAsDataURL(file);
    }
  };

  const displayImage = customImage || entity.image_url;

  return (
    <div className="h-full flex flex-col bg-nx-panel border-l border-nx-border text-nx-text overflow-y-auto">
      {/* Top Header */}
      <div className="p-4 border-b border-nx-border flex items-start justify-between bg-nx-panelAlt/60 shrink-0">
        <div className="flex items-start gap-3">
          {/* Node Icon or Reference Photo */}
          <div className="relative group shrink-0">
            {displayImage ? (
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-nx-accent shadow-md bg-nx-bgAlt">
                <img src={displayImage} alt={entity.name} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}>
                <Icon size={24} />
              </div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Attach / Change Reference Photo"
              className="absolute -bottom-1 -right-1 p-1 bg-nx-accent text-nx-bg rounded-full shadow hover:scale-110 transition-transform"
            >
              <ImagePlus size={12} />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              className="hidden"
            />
          </div>

          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs px-1.5 py-0.5 rounded bg-nx-bgAlt border border-nx-border text-nx-muted font-medium">
                {meta.label}
              </span>

              {entity.role && (
                <span
                  className="text-xs px-1.5 py-0.5 rounded font-bold capitalize"
                  style={{
                    color: ROLE_COLORS[entity.role] || ROLE_COLORS.unknown,
                    backgroundColor: `${ROLE_COLORS[entity.role] || ROLE_COLORS.unknown}15`,
                    borderColor: `${ROLE_COLORS[entity.role] || ROLE_COLORS.unknown}40`
                  }}
                >
                  {entity.role}
                </span>
              )}

              {entity.verified_by_human ? (
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold flex items-center gap-1">
                  <ShieldCheck size={11} /> Verified
                </span>
              ) : (
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold flex items-center gap-1">
                  <AlertCircle size={11} /> Unreviewed
                </span>
              )}
            </div>

            <h2 className="text-base font-bold text-nx-heading font-display mt-1">{entity.name}</h2>
            {entity.alias && <p className="text-xs text-nx-muted">Alias: "{entity.alias}"</p>}
            <p className="text-[11px] text-nx-dim mt-0.5">ID: {entity.id}</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-nx-border text-nx-muted hover:text-nx-text transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {/* Confidence Rating Bar if present */}
        {typeof entity.confidence === 'number' && (
          <div className="bg-nx-bgAlt border border-nx-border rounded-lg p-2.5 space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-nx-muted font-medium">AI Extraction Confidence</span>
              <span className="font-bold text-nx-accent">{Math.round(entity.confidence * 100)}%</span>
            </div>
            <div className="w-full h-1.5 bg-nx-border rounded-full overflow-hidden">
              <div
                className="h-full bg-nx-accent rounded-full transition-all duration-300"
                style={{ width: `${Math.round(entity.confidence * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Source References (Grounding Evidence) */}
        {entity.source_refs && entity.source_refs.length > 0 && (
          <div className="space-y-2 bg-nx-bgAlt border border-nx-border rounded-lg p-3">
            <h3 className="text-xs text-nx-muted font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Quote size={13} className="text-nx-accent" />
              <span>Source Citations ({entity.source_refs.length})</span>
            </h3>
            <div className="space-y-2">
              {entity.source_refs.map((ref, idx) => (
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

        {/* Priority Score Card */}
        <PriorityScore
          totalScore={priority.totalScore}
          breakdown={priority.breakdown}
          role={priority.role}
        />

        {/* Network & Graph Metrics Panel */}
        <div className="bg-nx-bgAlt/90 border border-nx-border rounded-lg p-3 space-y-2">
          <h3 className="text-xs text-nx-muted font-semibold uppercase tracking-wider">
            Graph & Network Metrics
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-nx-panel rounded border border-nx-border">
              <span className="text-nx-muted block">Community</span>
              <span className="text-nx-accent font-bold">
                {entity.metadata?.communityId || entity.communityId ? `C0${entity.communityId || entity.metadata?.communityId} (${
                  (entity.metadata?.communityId || entity.communityId) == 1 ? 'Northstar' :
                  (entity.metadata?.communityId || entity.communityId) == 2 ? 'Meridian' :
                  (entity.metadata?.communityId || entity.communityId) == 3 ? 'East Corridor' :
                  (entity.metadata?.communityId || entity.communityId) == 4 ? 'Harbor' : 'Cluster'
                })` : 'Unassigned'}
              </span>
            </div>

            <div className="p-2 bg-nx-panel rounded border border-nx-border">
              <span className="text-nx-muted block">Network Role</span>
              <span className="text-nx-heading font-bold">{priority.role}</span>
            </div>

            <div className="p-2 bg-nx-panel rounded border border-nx-border">
              <span className="text-nx-muted block">Degree</span>
              <span className="text-nx-text font-semibold">{entity.metadata?.degree ?? connectedRels.length} connections</span>
            </div>

            <div className="p-2 bg-nx-panel rounded border border-nx-border">
              <span className="text-nx-muted block">Degree Centrality</span>
              <span className="text-nx-text font-semibold">{entity.metadata?.degreeCentrality ?? (priority.breakdown.centrality / 100).toFixed(3)}</span>
            </div>

            <div className="p-2 bg-nx-panel rounded border border-nx-border">
              <span className="text-nx-muted block">Betweenness</span>
              <span className="text-nx-text font-semibold">{entity.metadata?.betweenness ?? (priority.breakdown.crossCommunity / 100).toFixed(2)}</span>
            </div>

            <div className="p-2 bg-nx-panel rounded border border-nx-border">
              <span className="text-nx-muted block">Anomaly Score</span>
              <span className="text-nx-danger font-semibold">{entity.metadata?.anomalyScore ? `${Math.round(Number(entity.metadata.anomalyScore) * 100)}%` : `${priority.breakdown.anomalyScore}%`}</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-2 bg-nx-panel rounded border border-nx-border text-xs">
            <span className="text-nx-muted">Evidence Records Count:</span>
            <span className="font-bold text-nx-accent">{relatedEvidence.length} records</span>
          </div>
        </div>

        {/* Why Flagged Button */}
        <button
          onClick={() => setShowWhyFlagged(!showWhyFlagged)}
          className="w-full flex items-center justify-between px-3 py-2 bg-nx-accent/10 hover:bg-nx-accent/20 border border-nx-accent/30 rounded-lg text-sm text-nx-accent transition-colors"
        >
          <div className="flex items-center gap-2">
            <HelpCircle size={14} />
            <span className="font-semibold">Why Flagged?</span>
          </div>
          <ChevronRight size={14} className={`transform transition-transform ${showWhyFlagged ? 'rotate-90' : ''}`} />
        </button>

        {/* Why Flagged Explanation Drawer */}
        {showWhyFlagged && (
          <div className="bg-nx-bgAlt border border-nx-accent/30 rounded-lg p-3 space-y-2 text-sm">
            <h4 className="text-[13px] text-nx-accent font-semibold">Explainable Intelligence Breakdown</h4>
            <ul className="space-y-1.5 list-disc list-inside text-nx-text font-sans">
              {priority.flags.map((flag, idx) => (
                <li key={idx} className="text-nx-text">{flag}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Active Anomaly Alerts */}
        {relatedAlerts.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm text-nx-muted flex items-center gap-1.5">
              <ShieldAlert size={14} className="text-nx-danger" />
              <span>Active Alerts ({relatedAlerts.length})</span>
            </h3>
            <div className="space-y-1.5">
              {relatedAlerts.map((alt) => (
                <div
                  key={alt.id}
                  className={`p-2.5 rounded-lg border text-sm space-y-1 ${
                    alt.severity === 'critical' ? 'bg-nx-danger/10 border-nx-danger/40 text-nx-danger' :
                    alt.severity === 'high' ? 'bg-nx-warning/10 border-nx-warning/40 text-nx-warning' :
                    'bg-nx-panel border-nx-border text-nx-text'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>{alt.title}</span>
                    <span className="text-[11px] px-1 py-0.2 rounded bg-nx-bgAlt/70 border border-nx-border/40">{alt.severity}</span>
                  </div>
                  <p className="text-[13px] text-nx-text font-sans">{alt.reason}</p>
                  {alt.evidenceIds.length > 0 && (
                    <div className="text-[11px] text-nx-muted flex items-center gap-1 pt-1">
                      <FileText size={10} />
                      <span>Evidence IDs: {alt.evidenceIds.join(', ')}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Entity Metadata */}
        {entity.metadata && Object.keys(entity.metadata).length > 0 && (
          <div className="space-y-1.5">
            <h3 className="text-sm text-nx-muted">Attributes</h3>
            <div className="grid grid-cols-2 gap-1.5 text-sm">
              {Object.entries(entity.metadata)
                .filter(([k]) => !['degree', 'degreeCentrality', 'betweenness', 'anomalyScore', 'evidenceStrength', 'crossCommunityScore', 'recencyScore', 'investigationPriority', 'networkRole'].includes(k))
                .map(([key, val]) => (
                <div key={key} className="p-2 bg-nx-bgAlt rounded border border-nx-border">
                  <span className="text-[12px] text-nx-muted block">{key}</span>
                  <span className="text-nx-text font-medium">{String(val)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Connected Entities */}
        <div className="space-y-2">
          <h3 className="text-sm text-nx-muted">
            Direct Connections ({connectedRels.length})
          </h3>
          <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
            {connectedRels.map((rel) => {
              const otherId = rel.source === entity.id ? rel.target : rel.source;
              const otherEnt = allEntities.find((e) => e.id === otherId);
              if (!otherEnt) return null;
              const relVisual = getRelationshipVisual(rel.type);

              return (
                <div
                  key={rel.id}
                  className="flex items-center justify-between p-2 bg-nx-bgAlt/60 hover:bg-nx-bgAlt border border-nx-border hover:border-nx-borderHover rounded-lg text-sm transition-colors group cursor-pointer"
                  onClick={() => onSelectRelationship(rel.id)}
                >
                  <div className="flex items-center gap-2 min-w-0" onClick={(e) => { e.stopPropagation(); onSelectEntity(otherEnt.id); }}>
                    <span className="font-semibold text-nx-text group-hover:text-nx-accent truncate">{otherEnt.name}</span>
                    <span className="text-[12px] text-nx-muted">({otherEnt.type})</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-[12px]">
                    <span className="px-1.5 py-0.5 rounded bg-nx-panel border border-nx-border" style={{ color: relVisual.color }}>
                      {relVisual.label}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); onTracePathTo(otherEnt.id); }}
                      title="Trace Path"
                      className="p-1 hover:bg-nx-accent/20 rounded text-nx-muted hover:text-nx-accent"
                    >
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
            {connectedRels.length === 0 && (
              <p className="text-[13px] text-nx-dim py-2">No direct relationships recorded for this entity.</p>
            )}
          </div>
        </div>

        {/* Timeline Events */}
        <div className="space-y-2">
          <h3 className="text-sm text-nx-muted flex items-center gap-1">
            <Clock size={13} />
            <span>Timeline Events ({relatedEvents.length})</span>
          </h3>
          {relatedEvents.length > 0 ? (
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {relatedEvents.map((evt) => (
                <div
                  key={evt.id}
                  onClick={() => onSelectEvent(evt)}
                  className="p-2 bg-nx-bgAlt border border-nx-border hover:border-nx-accent/40 rounded-lg text-sm cursor-pointer transition-colors space-y-0.5"
                >
                  <div className="flex items-center justify-between text-[12px] text-nx-muted">
                    <span>{formatDate(evt.date)}</span>
                    <span>{evt.category}</span>
                  </div>
                  <p className="font-semibold text-nx-text text-sm leading-tight">{evt.title}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[13px] text-nx-dim py-2">No timeline events recorded for this entity.</p>
          )}
        </div>

        {/* Linked Evidence Files */}
        {relatedEvidence.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm text-nx-muted flex items-center gap-1">
              <FileText size={13} />
              <span>Evidence Records ({relatedEvidence.length})</span>
            </h3>
            <div className="space-y-1.5">
              {relatedEvidence.slice(0, 4).map((ev) => {
                const evVisual = getEvidenceVisual(ev.type);
                return (
                  <div
                    key={ev.id}
                    onClick={() => onSelectEvidence(ev.id)}
                    className="p-2 bg-nx-bgAlt border border-nx-border hover:border-nx-accent/40 rounded-lg text-sm cursor-pointer transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="px-1.5 py-0.5 rounded font-bold" style={{ backgroundColor: `${evVisual.color}20`, color: evVisual.color }}>
                        {ev.id}
                      </span>
                      <span className="text-nx-muted">{ev.type}</span>
                    </div>
                    <p className="font-semibold text-nx-text text-sm leading-tight">{ev.title}</p>
                    <p className="text-[13px] text-nx-muted line-clamp-2">{ev.summary}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
