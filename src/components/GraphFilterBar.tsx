import { useState } from 'react';
import type { EntityType } from '@/types';
import { Target, Layers, Plus, AlertCircle, FastForward, RotateCcw } from 'lucide-react';

export type DepthLevel = 1 | 2 | 3 | 99;
export type PriorityFilter = 'all' | 'high' | 'medium' | 'low';
export type RelTypeFilter = 'all' | 'CALL' | 'TRANSACTION' | 'SURVEILLANCE' | 'CO_LOCATION';

interface GraphFilterBarProps {
  focusMode: boolean;
  hasFocalEntity: boolean;
  isRevealing: boolean;
  onToggleFocusMode: () => void;
  connectionDepth: DepthLevel;
  onSelectDepth: (depth: DepthLevel) => void;
  onExpandDepth: () => void;
  onPlayReveal: () => void;
  onSkipReveal: () => void;
  filterEntityType: EntityType | 'all';
  onSelectEntityType: (type: EntityType | 'all') => void;
  filterRelType: RelTypeFilter;
  onSelectRelType: (type: RelTypeFilter) => void;
  filterPriority: PriorityFilter;
  onSelectPriority: (priority: PriorityFilter) => void;
  filterCommunityId: number | string | 'all';
  onSelectCommunityId: (id: number | string | 'all') => void;
}

export default function GraphFilterBar({
  focusMode,
  hasFocalEntity,
  isRevealing,
  onToggleFocusMode,
  connectionDepth,
  onSelectDepth,
  onExpandDepth,
  onPlayReveal,
  onSkipReveal,
  filterEntityType,
  onSelectEntityType,
  filterRelType,
  onSelectRelType,
  filterPriority,
  onSelectPriority,
  filterCommunityId,
  onSelectCommunityId,
}: GraphFilterBarProps) {
  const [showNoFocalNotice, setShowNoFocalNotice] = useState(false);

  const handleHopClick = (d: DepthLevel) => {
    if (d < 99 && !hasFocalEntity) {
      setShowNoFocalNotice(true);
      setTimeout(() => setShowNoFocalNotice(false), 3500);
    }
    onSelectDepth(d);
  };

  return (
    <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 p-2 bg-[#0d1117]/90 backdrop-blur-md border border-nx-border/80 rounded-xl shadow-2xl text-xs text-nx-text">
      
      {/* Left Group: Focus Mode, Depth Control & Skip/Replay Actions */}
      <div className="flex items-center gap-2 relative">
        {/* Focus Mode Button */}
        <button
          onClick={onToggleFocusMode}
          title="Toggle Focal Entity Isolation"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold transition-all ${
            focusMode
              ? 'bg-[#C94B4B]/20 text-[#C94B4B] border-[#C94B4B]/40 shadow-sm'
              : 'bg-nx-panel/80 text-nx-muted border-nx-border hover:text-nx-text'
          }`}
        >
          <Target size={13} className={focusMode ? 'animate-pulse' : ''} />
          <span>{focusMode ? 'FOCUS MODE' : 'FULL NETWORK'}</span>
        </button>

        {/* Depth Selector */}
        <div className="flex items-center gap-1 bg-nx-panel/80 p-1 rounded-lg border border-nx-border relative">
          <span className="text-[11px] text-nx-muted px-1.5 font-medium flex items-center gap-1">
            <Layers size={11} /> Depth:
          </span>
          {([1, 2, 3, 99] as DepthLevel[]).map((d) => (
            <button
              key={d}
              onClick={() => handleHopClick(d)}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all ${
                connectionDepth === d
                  ? 'bg-nx-accent/20 text-nx-accent border border-nx-accent/40 shadow-sm'
                  : 'text-nx-muted hover:text-nx-text'
              }`}
            >
              {d === 99 ? 'ALL' : `${d} HOP${d > 1 ? 'S' : ''}`}
            </button>
          ))}
          {connectionDepth < 3 && (
            <button
              onClick={() => {
                if (!hasFocalEntity) {
                  setShowNoFocalNotice(true);
                  setTimeout(() => setShowNoFocalNotice(false), 3500);
                }
                onExpandDepth();
              }}
              title="Expand 1 Additional Hop"
              className="px-2 py-0.5 rounded bg-nx-accent/15 hover:bg-nx-accent/30 text-nx-accent text-[11px] font-bold transition-colors flex items-center gap-0.5"
            >
              <Plus size={11} /> EXPAND
            </button>
          )}
        </div>

        {/* Skip or Replay Action */}
        {isRevealing ? (
          <button
            onClick={onSkipReveal}
            title="Skip Automatic Reveal Sequence"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 text-[11px] font-semibold transition-all animate-pulse"
          >
            <FastForward size={12} />
            <span>SKIP REVEAL</span>
          </button>
        ) : (
          <button
            onClick={onPlayReveal}
            title="Replay Automatic Reconstruction Sequence"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold transition-all"
          >
            <RotateCcw size={12} />
            <span>REPLAY REVEAL</span>
          </button>
        )}

        {/* Tooltip when no focal entity selected */}
        {showNoFocalNotice && (
          <div className="absolute left-0 top-full mt-2 z-30 flex items-center gap-2 px-3 py-2 bg-amber-950/90 text-amber-200 border border-amber-500/40 rounded-lg shadow-xl text-xs font-sans animate-fade-in">
            <AlertCircle size={14} className="shrink-0 text-amber-400" />
            <span>Select an entity first to explore its network by connection depth.</span>
          </div>
        )}
      </div>

      {/* Right Group: Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Entity Type Filter */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-nx-dim">Entity:</span>
          <select
            value={filterEntityType}
            onChange={(e) => onSelectEntityType(e.target.value as any)}
            className="bg-nx-panel border border-nx-border rounded px-2 py-1 text-[11px] text-nx-text focus:border-nx-accent focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="person">People</option>
            <option value="phone">Phones</option>
            <option value="vehicle">Vehicles</option>
            <option value="location">Locations</option>
            <option value="account">Accounts</option>
            <option value="organization">Organizations</option>
          </select>
        </div>

        {/* Relationship Filter */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-nx-dim">Rel:</span>
          <select
            value={filterRelType}
            onChange={(e) => onSelectRelType(e.target.value as any)}
            className="bg-nx-panel border border-nx-border rounded px-2 py-1 text-[11px] text-nx-text focus:border-nx-accent focus:outline-none"
          >
            <option value="all">All Links</option>
            <option value="CALL">Calls</option>
            <option value="TRANSACTION">Transactions</option>
            <option value="SURVEILLANCE">Surveillance</option>
            <option value="CO_LOCATION">Co-location</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-nx-dim">Priority:</span>
          <select
            value={filterPriority}
            onChange={(e) => onSelectPriority(e.target.value as any)}
            className="bg-nx-panel border border-nx-border rounded px-2 py-1 text-[11px] text-nx-text focus:border-nx-accent focus:outline-none"
          >
            <option value="all">All Priority</option>
            <option value="high">High (≥75)</option>
            <option value="medium">Medium (40-74)</option>
            <option value="low">Low (&lt;40)</option>
          </select>
        </div>

        {/* Community Filter */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-nx-dim">Community:</span>
          <select
            value={String(filterCommunityId)}
            onChange={(e) => onSelectCommunityId(e.target.value === 'all' ? 'all' : e.target.value)}
            className="bg-nx-panel border border-nx-border rounded px-2 py-1 text-[11px] text-nx-text focus:border-nx-accent focus:outline-none"
          >
            <option value="all">All Clusters</option>
            <option value="1">C01 Northstar</option>
            <option value="2">C02 Meridian</option>
            <option value="3">C03 East Corridor</option>
            <option value="4">C04 Harbor</option>
          </select>
        </div>
      </div>
    </div>
  );
}
