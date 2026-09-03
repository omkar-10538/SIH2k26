import { useState, useRef, useEffect, useCallback } from 'react';
import { Crosshair, Shield, Loader2 } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import NetworkGraph, { type NetworkGraphHandle } from '@/components/NetworkGraph';
import GraphControls from '@/components/GraphControls';
import GraphFilterBar, { type DepthLevel, type PriorityFilter, type RelTypeFilter } from '@/components/GraphFilterBar';
import GraphLegend from '@/components/GraphLegend';
import EntityInspector from '@/components/EntityInspector';
import RelationshipInspector from '@/components/RelationshipInspector';
import EmptyState from '@/components/EmptyState';

export default function NetworkPage() {
  const ctx = useInvestigation();
  const {
    entities, relationships, evidenceList, alertsList, events,
    selectedNodeId, selectedEdgeId, pathResult, selectedEventId,
    filterEntityType, setFilterEntityType,
    filterCommunityId, setFilterCommunityId,
    searchQuery,
    showLabels, setShowLabels,
    showRelationshipTypes,
    showCommunities,
    rightPanelView, setRightPanelView,
    handleSelectNode, handleSelectEdge, handleSelectEvidence, handleSelectEvent,
    handleResetFilters, openDrawer, navigateTo,
  } = ctx;

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [filterConfidence, setFilterConfidence] = useState(0);
  const [filterRelType, setFilterRelType] = useState<RelTypeFilter>('all');
  const [filterPriority, setFilterPriority] = useState<PriorityFilter>('all');
  const [focusMode, setFocusMode] = useState<boolean>(true);
  const [connectionDepth, setConnectionDepth] = useState<DepthLevel>(1);
  const [graphStats, setGraphStats] = useState<{ visibleNodes: number; visibleEdges: number; focalName: string | null; isRevealing: boolean }>({
    visibleNodes: entities.length,
    visibleEdges: relationships.length,
    focalName: null,
    isRevealing: false,
  });

  const graphRef = useRef<NetworkGraphHandle>(null);

  const selectedNode = entities.find(e => e.id === selectedNodeId) || null;
  const selectedEdge = relationships.find(r => r.id === selectedEdgeId) || null;
  const selectedEvt = events.find(ev => ev.id === selectedEventId) || null;

  const showInspector = (rightPanelView === 'entity' && selectedNode) ||
                        (rightPanelView === 'relationship' && selectedEdge);

  const eventHighlightedNodes = selectedEvt ? selectedEvt.entityIds : null;
  const activePathNodes = pathResult ? pathResult.nodes : eventHighlightedNodes;

  const handleFit = useCallback(() => {
    graphRef.current?.fitView();
    setIsFullscreen(true);
  }, []);

  const handleExitFullscreen = useCallback(() => {
    setIsFullscreen(false);
  }, []);

  const handleExpandDepth = useCallback(() => {
    setConnectionDepth((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 99));
  }, []);

  const handlePlayReveal = useCallback(() => {
    graphRef.current?.playRevealSequence();
  }, []);

  const handleSkipReveal = useCallback(() => {
    graphRef.current?.skipReveal();
  }, []);

  const handleStatsUpdate = useCallback((stats: { visibleNodes: number; visibleEdges: number; focalName: string | null; isRevealing: boolean }) => {
    setGraphStats(stats);
  }, []);

  // Default to focus mode on node selection
  useEffect(() => {
    if (selectedNodeId) {
      setFocusMode(true);
    }
  }, [selectedNodeId]);

  // Let Escape back out of full screen
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const graphControls = (
    <GraphControls
      showLabels={showLabels}
      onToggleLabels={() => setShowLabels(!showLabels)}
      onFitGraph={handleFit}
      onResetGraph={handleResetFilters}
      onTracePath={() => openDrawer('tracePath')}
      isFullscreen={isFullscreen}
      onExitFullscreen={handleExitFullscreen}
    />
  );

  const filterBar = (
    <GraphFilterBar
      focusMode={focusMode}
      hasFocalEntity={Boolean(selectedNodeId || focusMode)}
      isRevealing={graphStats.isRevealing}
      onToggleFocusMode={() => setFocusMode(!focusMode)}
      connectionDepth={connectionDepth}
      onSelectDepth={setConnectionDepth}
      onExpandDepth={handleExpandDepth}
      onPlayReveal={handlePlayReveal}
      onSkipReveal={handleSkipReveal}
      filterEntityType={filterEntityType}
      onSelectEntityType={setFilterEntityType}
      filterRelType={filterRelType}
      onSelectRelType={setFilterRelType}
      filterPriority={filterPriority}
      onSelectPriority={setFilterPriority}
      filterCommunityId={filterCommunityId}
      onSelectCommunityId={setFilterCommunityId}
    />
  );

  const graphCanvas = (
    <NetworkGraph
      ref={graphRef}
      entities={entities}
      relationships={relationships}
      selectedNodeId={selectedNodeId}
      selectedEdgeId={selectedEdgeId}
      highlightedPathNodes={activePathNodes}
      highlightedPathEdges={pathResult ? pathResult.edges : null}
      filterEntityType={filterEntityType}
      filterCommunityId={filterCommunityId}
      filterRelType={filterRelType}
      filterPriority={filterPriority}
      filterConfidence={filterConfidence}
      connectionDepth={connectionDepth}
      focusMode={focusMode}
      searchQuery={searchQuery}
      showLabels={showLabels}
      showRelationshipTypes={showRelationshipTypes}
      showCommunities={showCommunities}
      onSelectNode={handleSelectNode}
      onSelectEdge={handleSelectEdge}
      onStatsUpdate={handleStatsUpdate}
    />
  );

  const statusBar = (
    <div className="absolute bottom-4 left-4 z-20 flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#0d1117]/90 backdrop-blur-md border border-nx-border/80 text-[11px] text-nx-muted font-mono shadow-lg">
      <div className="flex items-center gap-1 text-nx-accent font-bold">
        {graphStats.isRevealing ? (
          <Loader2 size={12} className="animate-spin text-amber-400" />
        ) : (
          <Shield size={12} />
        )}
        <span>{graphStats.isRevealing ? 'RECONSTRUCTING NETWORK...' : 'NETWORK VIEW'}</span>
      </div>
      <span className="text-nx-border">|</span>
      <span>
        Focus: <strong className={focusMode ? 'text-[#C94B4B]' : 'text-nx-text'}>
          {graphStats.focalName ? graphStats.focalName : focusMode ? 'ACTIVE' : 'ALL'}
        </strong>
      </span>
      <span className="text-nx-border">|</span>
      <span>
        Depth: <strong className="text-nx-accent">{connectionDepth === 99 ? 'ALL' : `${connectionDepth} HOP${connectionDepth > 1 ? 'S' : ''}`}</strong>
      </span>
      <span className="text-nx-border">|</span>
      <span>
        <strong className="text-nx-heading">{graphStats.visibleNodes}</strong> ENTITIES
      </span>
      <span className="text-nx-border">|</span>
      <span>
        <strong className="text-nx-heading">{graphStats.visibleEdges}</strong> RELATIONSHIPS
      </span>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0b0e14] flex flex-col">
        <div className="flex-1 relative min-h-0">
          {filterBar}
          {graphControls}
          {graphCanvas}
          {statusBar}
          <GraphLegend />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex-1 flex min-h-0">
        <div className="flex-1 relative h-full min-w-0 bg-[#0b0e14]">
          {filterBar}
          {graphControls}
          {graphCanvas}
          {statusBar}
          <GraphLegend />
        </div>

        <div className={`h-full shrink-0 border-l border-nx-border/60 transition-all duration-200 ${
          showInspector ? 'w-96' : 'w-72'
        }`}>
          {rightPanelView === 'entity' && selectedNode ? (
            <EntityInspector
              entity={selectedNode}
              allEntities={entities}
              allRelationships={relationships}
              allEvidence={evidenceList}
              allAlerts={alertsList}
              allEvents={events}
              onClose={() => setRightPanelView('none')}
              onSelectEntity={handleSelectNode}
              onSelectRelationship={handleSelectEdge}
              onSelectEvidence={(id) => {
                handleSelectEvidence(id);
                navigateTo('evidence', { evidenceId: id });
              }}
              onSelectEvent={(evt) => {
                handleSelectEvent(evt);
                navigateTo('timeline');
              }}
              onTracePathTo={() => openDrawer('tracePath')}
            />
          ) : rightPanelView === 'relationship' && selectedEdge ? (
            <RelationshipInspector
              relationship={selectedEdge}
              allEntities={entities}
              allEvidence={evidenceList}
              onClose={() => setRightPanelView('none')}
              onSelectEntity={handleSelectNode}
              onSelectEvidence={(id) => {
                handleSelectEvidence(id);
                navigateTo('evidence', { evidenceId: id });
              }}
            />
          ) : (
            <EmptyState
              icon={<Crosshair size={20} />}
              title="Select an Entity"
              description="Click a node or edge in the network map to inspect relationships, evidence, and source citations"
            />
          )}
        </div>
      </div>
    </div>
  );
}
