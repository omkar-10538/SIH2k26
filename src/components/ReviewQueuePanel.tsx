// ─── Review Queue Panel ───────────────────────────────────────────────
// Shows all proposed nodes/edges from AI extraction, each with its
// confidence score, source quote, and accept/edit/reject actions.
// Nothing reaches the live graph without passing through this panel.

import { useState, useMemo } from 'react';
import {
  CheckCircle2, XCircle, Edit3, AlertTriangle, ChevronDown, ChevronRight,
  Users, Building2, MapPin, Car, Phone, Wallet, Calendar, MessageSquare,
  Briefcase, Zap, Filter, CheckCheck, XOctagon, Shield,
} from 'lucide-react';
import type { ReviewItem, EntityType, Entity, Relationship } from '@/types';
import { ENTITY_TYPE_META, ROLE_COLORS, getRelationshipVisual } from '@/lib/meta';
import {
  getReviewQueue, acceptReviewItem, rejectReviewItem,
  editReviewItem, acceptAllForCase, rejectAllForCase,
  acceptHighConfidence, commitAcceptedItems, clearReviewQueue,
} from '@/data/reviewStore';

const TYPE_ICONS: Record<string, typeof Users> = {
  person: Users,
  organization: Building2,
  location: MapPin,
  vehicle: Car,
  phone: Phone,
  account: Wallet,
  event: Calendar,
  communication: MessageSquare,
  case: Briefcase,
};

interface ReviewQueuePanelProps {
  caseId: string;
  onClose: () => void;
  /** Called after items are committed to the live graph so the parent refreshes. */
  onCommit: () => void;
}

function ConfidenceBadge({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = value >= 0.8 ? 'text-nx-success' : value >= 0.5 ? 'text-nx-warning' : 'text-nx-danger';
  const bg = value >= 0.8 ? 'bg-nx-success/10 border-nx-success/30' : value >= 0.5 ? 'bg-nx-warning/10 border-nx-warning/30' : 'bg-nx-danger/10 border-nx-danger/30';
  return (
    <span className={`text-[11px] px-1.5 py-0.5 rounded border font-bold ${color} ${bg}`}>
      {pct}%
    </span>
  );
}

function SourceQuote({ quote, location }: { quote: string; location: string }) {
  return (
    <div className="flex gap-2 text-[12px] text-nx-muted mt-1 pl-2 border-l-2 border-nx-accent/30">
      <span className="italic">"{quote}"</span>
      {location && <span className="text-nx-dim shrink-0">— {location}</span>}
    </div>
  );
}

export default function ReviewQueuePanel({ caseId, onClose, onCommit }: ReviewQueuePanelProps) {
  const [version, setVersion] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');

  const queue = useMemo(() => getReviewQueue(caseId), [caseId, version]);

  const entityItems = queue.filter((i) => i.kind === 'entity');
  const relItems = queue.filter((i) => i.kind === 'relationship');

  const refresh = () => setVersion((v) => v + 1);

  const handleAccept = (id: string) => {
    acceptReviewItem(id, caseId);
    refresh();
  };

  const handleReject = (id: string) => {
    rejectReviewItem(id);
    refresh();
  };

  const handleEdit = (item: ReviewItem) => {
    setEditingId(item.id);
    setEditLabel(item.entity?.name || item.relationship?.description || '');
  };

  const handleSaveEdit = (item: ReviewItem) => {
    if (item.kind === 'entity') {
      editReviewItem(item.id, { entity: { name: editLabel } });
    } else {
      editReviewItem(item.id, { relationship: { description: editLabel } });
    }
    // After editing, auto-accept
    acceptReviewItem(item.id, caseId);
    setEditingId(null);
    refresh();
  };

  const handleAcceptAll = () => {
    acceptAllForCase(caseId);
    refresh();
  };

  const handleRejectAll = () => {
    rejectAllForCase(caseId);
    refresh();
  };

  const handleAcceptHighConf = () => {
    acceptHighConfidence(caseId, 0.7);
    refresh();
  };

  const handleCommit = () => {
    commitAcceptedItems(caseId);
    onCommit();
    refresh();
  };

  const renderItem = (item: ReviewItem) => {
    const isEntity = item.kind === 'entity';
    const entity = item.entity;
    const rel = item.relationship;
    const confidence = entity?.confidence ?? rel?.confidence ?? 0;
    const sourceRefs = entity?.source_refs ?? rel?.source_refs ?? [];
    const isExpanded = expandedId === item.id;
    const isEditing = editingId === item.id;

    const TypeIcon = isEntity
      ? TYPE_ICONS[entity?.type || 'person'] || Users
      : Zap;
    const meta = isEntity ? ENTITY_TYPE_META[entity?.type as EntityType] || ENTITY_TYPE_META.person : null;

    return (
      <div
        key={item.id}
        className="bg-nx-bgAlt border border-nx-border rounded-xl overflow-hidden transition-all"
      >
        {/* Header row */}
        <div
          className="flex items-center gap-2 p-2.5 cursor-pointer hover:bg-nx-panelAlt/40 transition-colors"
          onClick={() => setExpandedId(isExpanded ? null : item.id)}
        >
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${meta ? `${meta.bgClass} ${meta.textClass}` : 'bg-nx-accent/10 text-nx-accent'}`}>
            <TypeIcon size={14} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-nx-heading text-sm truncate">
                {isEntity ? entity?.name : `${rel?.type || 'Link'}`}
              </span>
              {isEntity && entity?.role && (
                <span
                  className="text-[10px] px-1 py-0.5 rounded font-bold"
                  style={{ color: ROLE_COLORS[entity.role], backgroundColor: `${ROLE_COLORS[entity.role]}15` }}
                >
                  {entity.role}
                </span>
              )}
            </div>
            {!isEntity && rel && (
              <span className="text-[12px] text-nx-muted truncate block">
                {rel.description || `${rel.source} → ${rel.target}`}
              </span>
            )}
          </div>

          <ConfidenceBadge value={confidence} />

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={(e) => { e.stopPropagation(); handleAccept(item.id); }}
              title="Accept"
              className="p-1.5 rounded-lg hover:bg-nx-success/20 text-nx-success transition-colors"
            >
              <CheckCircle2 size={15} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleEdit(item); }}
              title="Edit"
              className="p-1.5 rounded-lg hover:bg-nx-accent/20 text-nx-accent transition-colors"
            >
              <Edit3 size={15} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleReject(item.id); }}
              title="Reject"
              className="p-1.5 rounded-lg hover:bg-nx-danger/20 text-nx-danger transition-colors"
            >
              <XCircle size={15} />
            </button>
          </div>

          {isExpanded ? <ChevronDown size={14} className="text-nx-muted" /> : <ChevronRight size={14} className="text-nx-muted" />}
        </div>

        {/* Expanded details */}
        {isExpanded && (
          <div className="px-3 pb-3 space-y-2 border-t border-nx-border/50">
            {/* Entity details */}
            {isEntity && entity && (
              <div className="space-y-1 pt-2">
                <div className="grid grid-cols-2 gap-1 text-[12px]">
                  <div className="text-nx-muted">Type: <span className="text-nx-text font-medium">{entity.type}</span></div>
                  {entity.alias && <div className="text-nx-muted">Alias: <span className="text-nx-text">{entity.alias}</span></div>}
                </div>
                {entity.aliases && entity.aliases.length > 0 && (
                  <div className="text-[12px] text-nx-muted">
                    Aliases: {entity.aliases.join(', ')}
                  </div>
                )}
              </div>
            )}

            {/* Relationship details */}
            {!isEntity && rel && (
              <div className="space-y-1 pt-2">
                <div className="text-[12px] text-nx-muted">
                  <span className="text-nx-text font-semibold">{rel.source}</span>
                  {' → '}
                  <span className="font-medium" style={{ color: getRelationshipVisual(rel.type).color }}>
                    {rel.type}
                  </span>
                  {' → '}
                  <span className="text-nx-text font-semibold">{rel.target}</span>
                </div>
                {rel.description && (
                  <p className="text-[12px] text-nx-muted">{rel.description}</p>
                )}
              </div>
            )}

            {/* Source references */}
            {sourceRefs.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] text-nx-dim font-semibold uppercase tracking-wider">Source Evidence</span>
                {sourceRefs.map((sr, i) => (
                  <SourceQuote key={i} quote={sr.quote} location={sr.location} />
                ))}
              </div>
            )}

            {/* Needs review notes */}
            {item.needs_review_notes && item.needs_review_notes.length > 0 && (
              <div className="flex gap-2 text-[12px] p-2 rounded-lg bg-nx-warning/[0.08] border border-nx-warning/30">
                <AlertTriangle size={13} className="text-nx-warning shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  {item.needs_review_notes.map((note, i) => (
                    <p key={i} className="text-nx-text">{note}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Inline edit */}
            {isEditing && (
              <div className="flex gap-2 pt-1">
                <input
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  className="flex-1 px-2 py-1.5 bg-nx-inputBg border border-nx-border rounded-lg text-sm text-nx-text"
                  autoFocus
                />
                <button
                  onClick={() => handleSaveEdit(item)}
                  className="px-3 py-1.5 bg-nx-accent text-nx-bg text-sm font-bold rounded-lg"
                >
                  Save & Accept
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-nx-panel text-nx-text overflow-y-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <Shield size={16} className="text-nx-accent" />
          <span className="text-[13px] text-nx-muted">
            AI extraction output — review before adding to the live graph.
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-1.5 text-center text-[12px] mb-3">
          <div className="p-1.5 bg-nx-bgAlt rounded-lg border border-nx-border">
            <span className="block text-sm font-bold text-nx-heading">{entityItems.length}</span>
            <span className="text-nx-muted">Entities</span>
          </div>
          <div className="p-1.5 bg-nx-bgAlt rounded-lg border border-nx-border">
            <span className="block text-sm font-bold text-nx-accent">{relItems.length}</span>
            <span className="text-nx-muted">Relationships</span>
          </div>
          <div className="p-1.5 bg-nx-bgAlt rounded-lg border border-nx-border">
            <span className="block text-sm font-bold text-nx-warning">{queue.length}</span>
            <span className="text-nx-muted">Total</span>
          </div>
        </div>

        {/* Bulk actions */}
        {queue.length > 0 && (
          <div className="flex gap-1.5 mb-3">
            <button
              onClick={handleAcceptAll}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-nx-success/15 border border-nx-success/30 text-nx-success text-sm font-semibold hover:bg-nx-success/25 transition-colors"
            >
              <CheckCheck size={14} /> Accept All
            </button>
            <button
              onClick={handleAcceptHighConf}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-nx-accent/15 border border-nx-accent/30 text-nx-accent text-sm font-semibold hover:bg-nx-accent/25 transition-colors"
            >
              <Filter size={14} /> ≥70%
            </button>
            <button
              onClick={handleRejectAll}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-nx-danger/15 border border-nx-danger/30 text-nx-danger text-sm font-semibold hover:bg-nx-danger/25 transition-colors"
            >
              <XOctagon size={14} /> Reject All
            </button>
          </div>
        )}
      </div>

      {/* Items list */}
      <div className="p-4 pt-0 space-y-2 flex-1 overflow-y-auto">
        {queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <CheckCircle2 size={32} className="text-nx-success/50 mb-3" />
            <p className="text-sm font-semibold text-nx-heading">Review queue is empty</p>
            <p className="text-[13px] text-nx-muted mt-1">
              Upload a document to extract entities and relationships.
            </p>
          </div>
        ) : (
          <>
            {/* Entities */}
            {entityItems.length > 0 && (
              <div className="space-y-1.5">
                <h3 className="text-[11px] text-nx-dim font-semibold uppercase tracking-wider px-1">
                  Proposed Entities ({entityItems.length})
                </h3>
                {entityItems.map(renderItem)}
              </div>
            )}

            {/* Relationships */}
            {relItems.length > 0 && (
              <div className="space-y-1.5 mt-3">
                <h3 className="text-[11px] text-nx-dim font-semibold uppercase tracking-wider px-1">
                  Proposed Relationships ({relItems.length})
                </h3>
                {relItems.map(renderItem)}
              </div>
            )}
          </>
        )}
      </div>

      {/* Commit button */}
      {queue.length > 0 && (
        <div className="px-4 py-3 border-t border-nx-border shrink-0">
          <button
            onClick={handleCommit}
            className="w-full py-2.5 bg-nx-accent hover:opacity-90 text-nx-bg font-bold rounded-xl text-sm transition-opacity"
          >
            Commit Accepted Items to Live Graph
          </button>
        </div>
      )}
    </div>
  );
}
