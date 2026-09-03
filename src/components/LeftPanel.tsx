import { useState } from 'react';
import { Search, Filter, ShieldAlert, GitCommit, Upload, RefreshCw, ChevronRight, Layers, Users, Database } from 'lucide-react';
import type { Entity, EntityType, Alert, Community } from '@/types';
import { ENTITY_TYPE_META } from '@/lib/meta';

interface LeftPanelProps {
  allEntities: Entity[];
  allAlerts: Alert[];
  allCommunities: Community[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filterEntityType: EntityType | 'all';
  onFilterEntityTypeChange: (type: EntityType | 'all') => void;
  filterCommunityId: number | 'all';
  onFilterCommunityIdChange: (id: number | 'all') => void;
  onOpenTracePath: () => void;
  onOpenAlerts: () => void;
  onOpenIngest: () => void;
  onSelectEntity: (id: string) => void;
  onResetFilters: () => void;
}

export default function LeftPanel({
  allEntities,
  allAlerts,
  allCommunities,
  searchQuery,
  onSearchChange,
  filterEntityType,
  onFilterEntityTypeChange,
  filterCommunityId,
  onFilterCommunityIdChange,
  onOpenTracePath,
  onOpenAlerts,
  onOpenIngest,
  onSelectEntity,
  onResetFilters,
}: LeftPanelProps) {
  const [collapsed, setCollapsed] = useState<boolean>(false);

  // Search filter results
  const searchResults = searchQuery.trim()
    ? allEntities.filter((e) =>
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.alias && e.alias.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  return (
    <div className="w-80 h-full flex flex-col glass-panel border-r border-nx-border text-nx-text shrink-0 overflow-y-auto">
      {/* Case Header */}
      <div className="p-4 border-b border-nx-border">
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-nx-accent font-bold">CASE / 24-0817</span>
          <span className="px-2 py-0.5 text-[12px] font-bold rounded bg-nx-success/15 text-nx-success border border-nx-success/30">
            ACTIVE
          </span>
        </div>
        <h2 className="text-base font-bold text-nx-heading font-display mt-1">Operation Nightfall</h2>
        <p className="text-[13px] text-nx-muted mt-0.5">Criminal Network Intelligence</p>

        {/* Case Metrics */}
        <div className="grid grid-cols-3 gap-1.5 mt-3 pt-3 border-t border-nx-border/60 text-center">
          <div className="p-1.5 glass-card rounded border-none">
            <span className="text-[11px] text-nx-muted block">Entities</span>
            <span className="text-sm font-bold text-nx-heading">43</span>
          </div>
          <div className="p-1.5 glass-card rounded border-none">
            <span className="text-[11px] text-nx-muted block">Relations</span>
            <span className="text-sm font-bold text-nx-accent">75</span>
          </div>
          <div className="p-1.5 glass-card rounded border-none">
            <span className="text-[11px] text-nx-muted block">Evidence</span>
            <span className="text-sm font-bold text-nx-warning">119</span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {/* Quick Action Tools */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onOpenTracePath}
            className="p-2.5 glass-card hover:border-nx-accent/40 rounded-lg text-sm text-nx-text hover:text-nx-accent transition-all flex items-center justify-center gap-1.5 font-medium"
          >
            <GitCommit size={14} className="text-nx-accent" />
            <span>Trace Path</span>
          </button>

          <button
            onClick={onOpenIngest}
            className="p-2.5 glass-card hover:border-nx-accent/40 rounded-lg text-sm text-nx-text hover:text-nx-accent transition-all flex items-center justify-center gap-1.5 font-medium"
          >
            <Upload size={14} className="text-nx-accent" />
            <span>Ingest Data</span>
          </button>
        </div>

        {/* Global Search Bar */}
        <div className="space-y-1.5">
          <label className="text-[12px] text-nx-muted block">Global Search</label>
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-nx-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search name, phone, plate, location..."
              className="w-full pl-8 pr-3 py-1.5 bg-black/30 border border-nx-border rounded-lg text-sm text-nx-text placeholder:text-nx-dim font-sans transition-all"
            />
          </div>

          {/* Search Dropdown Results */}
          {searchResults.length > 0 && (
            <div className="p-1 glass-card rounded-lg max-h-40 overflow-y-auto space-y-0.5">
              {searchResults.map((e) => {
                const meta = ENTITY_TYPE_META[e.type] || ENTITY_TYPE_META.person;
                return (
                  <div
                    key={e.id}
                    onClick={() => { onSelectEntity(e.id); onSearchChange(''); }}
                    className="p-1.5 hover:bg-nx-panel rounded cursor-pointer transition-colors flex items-center justify-between text-sm"
                  >
                    <span className="font-semibold text-nx-heading truncate">{e.name}</span>
                    <span className="text-[11px] px-1 py-0.2 rounded" style={{ color: meta.color, backgroundColor: `${meta.color}20` }}>
                      {e.type}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Entity Type Filter */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[12px] text-nx-muted flex items-center gap-1">
              <Filter size={12} />
              <span>Entity Types</span>
            </label>
            {filterEntityType !== 'all' && (
              <button onClick={() => onFilterEntityTypeChange('all')} className="text-[12px] text-nx-accent hover:underline">
                Clear
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => onFilterEntityTypeChange('all')}
              className={`p-1.5 rounded text-sm text-left transition-all ${
                filterEntityType === 'all'
                  ? 'bg-nx-accent/20 text-nx-accent border border-nx-accent/40 font-semibold'
                  : 'bg-nx-bgAlt text-nx-muted hover:text-nx-text border border-nx-border'
              }`}
            >
              All Types
            </button>
            {(Object.keys(ENTITY_TYPE_META) as EntityType[]).map((type) => {
              const meta = ENTITY_TYPE_META[type];
              const isSel = filterEntityType === type;
              return (
                <button
                  key={type}
                  onClick={() => onFilterEntityTypeChange(type)}
                  className={`p-1.5 rounded text-sm text-left transition-all truncate ${
                    isSel
                      ? 'bg-nx-accent/20 text-nx-accent border border-nx-accent/40 font-semibold'
                      : 'bg-nx-bgAlt text-nx-muted hover:text-nx-text border border-nx-border'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Community Filter */}
        <div className="space-y-2">
          <label className="text-[12px] text-nx-muted flex items-center gap-1">
            <Users size={12} />
            <span>Communities</span>
          </label>

          <div className="space-y-1">
            <button
              onClick={() => onFilterCommunityIdChange('all')}
              className={`w-full p-2 rounded text-sm text-left transition-all flex items-center justify-between ${
                filterCommunityId === 'all'
                  ? 'bg-nx-accent/20 text-nx-accent border border-nx-accent/40 font-semibold'
                  : 'bg-nx-bgAlt text-nx-muted hover:text-nx-text border border-nx-border'
              }`}
            >
              <span>All Communities</span>
              <span className="text-[12px] text-nx-dim">4 groups</span>
            </button>

            {allCommunities.map((comm) => {
              const isSel = filterCommunityId === comm.id;
              return (
                <button
                  key={comm.id}
                  onClick={() => onFilterCommunityIdChange(comm.id)}
                  className={`w-full p-2 rounded text-sm text-left transition-all flex items-center justify-between ${
                    isSel
                      ? 'bg-nx-accent/20 text-nx-accent border border-nx-accent/40 font-semibold'
                      : 'bg-nx-bgAlt text-nx-muted hover:text-nx-text border border-nx-border'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: comm.color }} />
                    <span className="truncate">{comm.label}</span>
                  </div>
                  <span className="text-[12px] text-nx-dim">{comm.memberIds.length}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Suspicious Alerts Trigger */}
        <div className="pt-2">
          <button
            onClick={onOpenAlerts}
            className="w-full p-3 bg-nx-danger/10 hover:bg-nx-danger/20 border border-nx-danger/40 rounded-lg text-sm text-nx-danger flex items-center justify-between transition-all hover:shadow-[0_0_14px_rgba(244,63,94,0.2)]"
          >
            <div className="flex items-center gap-2">
              <ShieldAlert size={16} />
              <span className="font-bold">Active Alerts ({allAlerts.length})</span>
            </div>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Reset All Filters */}
        <button
          onClick={onResetFilters}
          className="w-full py-2 glass-card hover:border-nx-border text-nx-muted hover:text-nx-text rounded-lg text-sm transition-all flex items-center justify-center gap-1.5"
        >
          <RefreshCw size={12} />
          <span>Reset Workspace Filters</span>
        </button>
      </div>
    </div>
  );
}
