import { useEffect, useRef, forwardRef, useImperativeHandle, useMemo, useState } from 'react';
import cytoscape, { Core, NodeSingular, EdgeSingular } from 'cytoscape';
import { useTheme } from '@/context/ThemeContext';
import type { Entity, Relationship, EntityType } from '@/types';
import { getEntityVisual } from '@/lib/graphIcons';
import { getDegreeMap } from '@/lib/computation';
import type { DepthLevel, PriorityFilter, RelTypeFilter } from './GraphFilterBar';
import EdgeAnnotationOverlay, { type ActiveAnnotation } from './EdgeAnnotationOverlay';

// Centralized Reveal Timing Constants (ms)
export const REVEAL_CONFIG = {
  initialDelay: 400,
  edgeDrawDuration: 350,
  messageDuration: 400,
  nodeRevealDuration: 300,
  betweenRelationships: 250,
  betweenHops: 600,
};

interface NetworkGraphProps {
  entities: Entity[];
  relationships: Relationship[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  highlightedPathNodes: string[] | null;
  highlightedPathEdges: string[] | null;
  filterEntityType: EntityType | 'all';
  filterCommunityId: number | string | 'all';
  filterRelType?: RelTypeFilter;
  filterPriority?: PriorityFilter;
  filterConfidence?: number;
  connectionDepth?: DepthLevel;
  focusMode?: boolean;
  searchQuery: string;
  showLabels: boolean;
  showRelationshipTypes: boolean;
  showCommunities: boolean;
  onSelectNode: (id: string | null) => void;
  onSelectEdge: (id: string | null) => void;
  onStatsUpdate?: (stats: { visibleNodes: number; visibleEdges: number; focalName: string | null; isRevealing: boolean }) => void;
}

export interface NetworkGraphHandle {
  fitView: () => void;
  centerNode: (nodeId: string) => void;
  playRevealSequence: () => void;
  skipReveal: () => void;
}

interface CyThemeColors {
  label: string;
  edgeLabel: string;
  nodeBorder: string;
  accent: string;
  heading: string;
  warning: string;
  bg: string;
}

function readCyThemeColors(): CyThemeColors {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    label:      v('--nx-text', '#c9d1d9'),
    edgeLabel:  v('--nx-muted', '#8b949e'),
    nodeBorder: v('--nx-border', '#30363d'),
    accent:     v('--nx-accent', '#58a6ff'),
    heading:    v('--nx-heading', '#ffffff'),
    warning:    v('--nx-warning', '#f0883e'),
    bg:         v('--nx-bg', '#0b0e14'),
  };
}

const COMMUNITY_HULL_COLORS: Record<string, string> = {
  C01: 'rgba(56, 139, 253, 0.08)',
  C02: 'rgba(46, 160, 67, 0.08)',
  C03: 'rgba(210, 153, 34, 0.08)',
  C04: 'rgba(163, 113, 247, 0.08)',
  1: 'rgba(56, 139, 253, 0.08)',
  2: 'rgba(46, 160, 67, 0.08)',
  3: 'rgba(210, 153, 34, 0.08)',
  4: 'rgba(163, 113, 247, 0.08)',
};

const COMMUNITY_BORDER_COLORS: Record<string, string> = {
  C01: 'rgba(56, 139, 253, 0.25)',
  C02: 'rgba(46, 160, 67, 0.25)',
  C03: 'rgba(210, 153, 34, 0.25)',
  C04: 'rgba(163, 113, 247, 0.25)',
  1: 'rgba(56, 139, 253, 0.25)',
  2: 'rgba(46, 160, 67, 0.25)',
  3: 'rgba(210, 153, 34, 0.25)',
  4: 'rgba(163, 113, 247, 0.25)',
};

function getAnnotationForEdge(type: string, freq: number, sourceType?: string): { label: string; subText?: string } {
  const relUpper = type.toUpperCase();
  if (relUpper.includes('CALL')) {
    return { label: `CALL · ${freq}×`, subText: sourceType || 'CDR' };
  }
  if (relUpper.includes('TRANSACTION') || relUpper.includes('TRANSFER')) {
    return { label: `TRANSFER · ${freq}×`, subText: sourceType || 'BANK' };
  }
  if (relUpper.includes('SURVEILLANCE') || relUpper.includes('VISITED')) {
    return { label: `VISITED · ${freq}×`, subText: sourceType || 'SURVEILLANCE' };
  }
  if (relUpper.includes('CO_LOCATION') || relUpper.includes('LOCATED')) {
    return { label: `CO-LOCATION · ${freq}×`, subText: 'LOCATION' };
  }
  if (relUpper.includes('PHONE')) {
    return { label: 'USES PHONE', subText: 'IDENTITY' };
  }
  if (relUpper.includes('VEHICLE')) {
    return { label: 'USES VEHICLE', subText: 'REGISTRATION' };
  }
  return { label: `${type} · ${freq}×`, subText: 'EVIDENCE' };
}

function buildCyStyle(c: CyThemeColors): any[] {
  return [
    {
      selector: 'node',
      style: {
        'label': 'data(displayLabel)',
        'color': c.label,
        'font-family': 'Inter, system-ui, -apple-system, sans-serif',
        'font-size': '11px',
        'font-weight': 600,
        'text-valign': 'bottom',
        'text-margin-y': 6,
        'background-color': 'data(bgColor)',
        'background-image': 'data(iconUri)',
        'background-fit': 'contain',
        'background-clip': 'none',
        'background-width': '55%',
        'background-height': '55%',
        'background-position-x': '50%',
        'background-position-y': '50%',
        'shape': 'data(shape)',
        'width': 'data(size)',
        'height': 'data(size)',
        'border-width': 'data(borderWidth)',
        'border-color': 'data(borderColor)',
        'overlay-padding': '2px',
        'transition-property': 'opacity, border-color, border-width, width, height, overlay-opacity',
        'transition-duration': 0.2,
      },
    },
    {
      selector: 'edge',
      style: {
        'label': 'data(displayLabel)',
        'color': c.edgeLabel,
        'font-family': 'Inter, system-ui, -apple-system, sans-serif',
        'font-size': '10px',
        'font-weight': 500,
        'width': 'data(width)',
        'line-color': 'data(color)',
        'line-style': 'data(lineStyle)',
        'curve-style': 'bezier',
        'target-arrow-shape': 'triangle',
        'target-arrow-color': 'data(color)',
        'arrow-scale': 0.7,
        'opacity': 'data(opacity)',
        'overlay-padding': '1px',
        'transition-property': 'opacity, line-color, width, overlay-opacity',
        'transition-duration': 0.2,
      },
    },
    {
      selector: 'node:hover',
      style: {
        'border-width': 3,
        'border-color': c.accent,
        'cursor': 'pointer',
      },
    },
    {
      selector: 'node:selected, node.selected-highlight',
      style: {
        'border-width': 4,
        'border-color': 'data(borderColor)',
        'overlay-color': 'data(borderColor)',
        'overlay-opacity': 0.22,
        'overlay-padding': '8px',
        'opacity': 1,
        'z-index': 99,
      },
    },
    {
      selector: 'edge.focal-edge',
      style: {
        'opacity': 1,
        'width': 3.2,
        'line-color': 'data(color)',
        'target-arrow-color': 'data(color)',
        'overlay-color': 'data(color)',
        'overlay-opacity': 0.25,
        'overlay-padding': '4px',
        'z-index': 90,
      },
    },
    { selector: 'node.neighbor-highlight', style: { 'opacity': 1, 'border-width': 3, 'border-color': c.heading } },
    { selector: 'node.path-highlight', style: { 'opacity': 1, 'border-width': 4, 'border-color': c.accent, 'color': c.accent, 'overlay-color': c.accent, 'overlay-opacity': 0.3, 'overlay-padding': '8px' } },
    { selector: 'edge.path-highlight', style: { 'opacity': 1, 'line-color': c.accent, 'target-arrow-color': c.accent, 'width': 3.5, 'overlay-color': c.accent, 'overlay-opacity': 0.3, 'overlay-padding': '4px' } },
    { selector: 'edge:hover', style: { 'opacity': 1, 'width': 3, 'label': 'data(fullLabel)' } },
    { selector: 'edge.selected-highlight', style: { 'opacity': 1, 'line-color': c.warning, 'target-arrow-color': c.warning, 'width': 3.5, 'label': 'data(fullLabel)' } },
    { selector: 'node.dimmed', style: { 'opacity': 0.12 } },
    { selector: 'edge.dimmed', style: { 'opacity': 0.05 } },
  ];
}

function getNodesWithinHops(startNodeId: string, maxHops: number, adjacency: Map<string, Set<string>>): Set<string> {
  const visited = new Map<string, number>();
  const queue: { id: string; dist: number }[] = [{ id: startNodeId, dist: 0 }];
  visited.set(startNodeId, 0);

  while (queue.length > 0) {
    const { id, dist } = queue.shift()!;
    if (dist >= maxHops) continue;

    const neighbors = adjacency.get(id);
    if (neighbors) {
      for (const nbr of neighbors) {
        if (!visited.has(nbr)) {
          visited.set(nbr, dist + 1);
          queue.push({ id: nbr, dist: dist + 1 });
        }
      }
    }
  }

  return new Set(visited.keys());
}

const NetworkGraph = forwardRef<NetworkGraphHandle, NetworkGraphProps>(function NetworkGraph({
  entities,
  relationships,
  selectedNodeId,
  selectedEdgeId,
  highlightedPathNodes,
  highlightedPathEdges,
  filterEntityType,
  filterCommunityId,
  filterRelType = 'all',
  filterPriority = 'all',
  filterConfidence = 0,
  connectionDepth = 99,
  focusMode = false,
  searchQuery,
  showLabels,
  showRelationshipTypes,
  showCommunities,
  onSelectNode,
  onSelectEdge,
  onStatsUpdate,
}, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const posMapRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const [activeAnnotations, setActiveAnnotations] = useState<ActiveAnnotation[]>([]);

  // Sequential Reveal Engine State
  const revealedNodeIdsRef = useRef<Set<string>>(new Set());
  const revealedEdgeIdsRef = useRef<Set<string>>(new Set());
  const activeTimersRef = useRef<NodeJS.Timeout[]>([]);
  const isRevealingRef = useRef<boolean>(false);
  const prevFocalIdRef = useRef<string | null>(null);

  const { theme } = useTheme();

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const clearAllTimers = () => {
    activeTimersRef.current.forEach(t => clearTimeout(t));
    activeTimersRef.current = [];
  };

  const addTimer = (t: NodeJS.Timeout) => {
    activeTimersRef.current.push(t);
  };

  const adjacencyMap = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const r of relationships) {
      if (!map.has(r.source)) map.set(r.source, new Set());
      if (!map.has(r.target)) map.set(r.target, new Set());
      map.get(r.source)!.add(r.target);
      map.get(r.target)!.add(r.source);
    }
    return map;
  }, [relationships]);

  // Execute Full Hop Scope Immediately (Skip Action or Reduced Motion)
  const skipToFullScope = (focalId: string, maxHops: number) => {
    clearAllTimers();
    isRevealingRef.current = false;
    const hopNodes = getNodesWithinHops(focalId, maxHops, adjacencyMap);
    revealedNodeIdsRef.current = hopNodes;
    const hopEdges = new Set<string>();
    relationships.forEach(r => {
      if (hopNodes.has(r.source) && hopNodes.has(r.target)) {
        hopEdges.add(r.id);
      }
    });
    revealedEdgeIdsRef.current = hopEdges;
    setActiveAnnotations([]);
    triggerRenderUpdate();
  };

  // Automatic Time-Based Reconstruction Reveal Queue Engine
  const runAutomaticReveal = (focalId: string, maxHops: number) => {
    const cy = cyRef.current;
    if (!cy) return;

    clearAllTimers();

    if (prefersReducedMotion) {
      skipToFullScope(focalId, maxHops);
      return;
    }

    isRevealingRef.current = true;

    // Phase 1: Start with ONLY Focal Entity Visible
    revealedNodeIdsRef.current = new Set([focalId]);
    revealedEdgeIdsRef.current = new Set();
    setActiveAnnotations([]);
    triggerRenderUpdate();

    // Find candidate relationships connected to focal node
    const candidateRels = relationships.filter(r => r.source === focalId || r.target === focalId);
    
    // Sort candidate relationships by investigative importance: confidence DESC, frequency DESC
    candidateRels.sort((a, b) => {
      const confDiff = (b.confidence || 0.8) - (a.confidence || 0.8);
      if (Math.abs(confDiff) > 0.05) return confDiff;
      return (b.frequency || 1) - (a.frequency || 1);
    });

    let stepIndex = 0;
    const maxSteps = Math.min(candidateRels.length, 6);

    const stepTimer = () => {
      if (stepIndex >= maxSteps) {
        // Reveal remaining N-hop nodes after 1-hop sequence finishes
        const hopNodes = getNodesWithinHops(focalId, maxHops, adjacencyMap);
        revealedNodeIdsRef.current = hopNodes;
        const hopEdges = new Set<string>();
        relationships.forEach(r => {
          if (hopNodes.has(r.source) && hopNodes.has(r.target)) {
            hopEdges.add(r.id);
          }
        });
        revealedEdgeIdsRef.current = hopEdges;
        isRevealingRef.current = false;
        setActiveAnnotations([]);
        triggerRenderUpdate();
        return;
      }

      const rel = candidateRels[stepIndex];
      const targetId = rel.source === focalId ? rel.target : rel.source;

      // Reveal relationship edge and target node
      revealedEdgeIdsRef.current.add(rel.id);
      revealedNodeIdsRef.current.add(targetId);
      triggerRenderUpdate();

      // Create edge annotation badge near edge midpoint
      const edgeElem = cy.getElementById(rel.id);
      if (edgeElem.nonempty()) {
        const midpoint = edgeElem.renderedMidpoint();
        const annMeta = getAnnotationForEdge(rel.type, rel.frequency || 1, rel.sourceType);
        const visConfig = getEntityVisual(rel.type as any);

        setActiveAnnotations([{
          id: rel.id,
          x: midpoint.x,
          y: midpoint.y - 12,
          label: annMeta.label,
          subText: annMeta.subText,
          color: visConfig.color,
        }]);
      }

      stepIndex++;
      const nextDelay = REVEAL_CONFIG.edgeDrawDuration + REVEAL_CONFIG.betweenRelationships;
      const t = setTimeout(stepTimer, nextDelay);
      addTimer(t);
    };

    const initialT = setTimeout(stepTimer, REVEAL_CONFIG.initialDelay);
    addTimer(initialT);
  };

  // Helper to force Cytoscape render pipeline re-evaluation
  const triggerRenderUpdate = () => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.trigger('batch-render-update');
  };

  useImperativeHandle(ref, () => ({
    fitView: () => {
      const cy = cyRef.current;
      if (!cy) return;
      cy.animate({ fit: { eles: cy.elements(':visible'), padding: 50 }, duration: prefersReducedMotion ? 0 : REVEAL_CONFIG.edgeDrawDuration });
    },
    centerNode: (nodeId: string) => {
      const cy = cyRef.current;
      if (!cy) return;
      const node = cy.getElementById(nodeId);
      if (node.nonempty() && node.visible()) {
        cy.animate({
          center: { eles: node },
          zoom: 1.1,
          duration: prefersReducedMotion ? 0 : REVEAL_CONFIG.edgeDrawDuration,
        });
      }
    },
    playRevealSequence: () => {
      const focalId = selectedNodeId || entities.find(e => e.type === 'person')?.id;
      if (focalId) {
        runAutomaticReveal(focalId, connectionDepth);
      }
    },
    skipReveal: () => {
      const focalId = selectedNodeId || entities.find(e => e.type === 'person')?.id;
      if (focalId) {
        skipToFullScope(focalId, connectionDepth);
      }
    },
  }), [selectedNodeId, entities, connectionDepth, prefersReducedMotion]);

  // Initialize Cytoscape core
  useEffect(() => {
    if (!containerRef.current) return;

    const cy = cytoscape({
      container: containerRef.current,
      style: buildCyStyle(readCyThemeColors()),
      layout: { name: 'preset' },
      userZoomingEnabled: true,
      userPanningEnabled: true,
      boxSelectionEnabled: false,
      wheelSensitivity: 0.25,
      minZoom: 0.2,
      maxZoom: 3.0,
    });

    cyRef.current = cy;

    // Canvas background rendering for Community Hulls
    cy.on('render', () => {
      if (!showCommunities) return;
      const canvas = containerRef.current?.querySelector('canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const commNodesMap = new Map<string, { x: number; y: number }[]>();
      cy.nodes(':visible').forEach((node) => {
        const commId = node.data('communityId') || node.data('rawCommunityId');
        if (!commId) return;
        const key = String(commId);
        const pos = node.renderedPosition();
        if (!commNodesMap.has(key)) commNodesMap.set(key, []);
        commNodesMap.get(key)!.push(pos);
      });

      ctx.save();
      commNodesMap.forEach((positions, commId) => {
        if (positions.length === 0) return;

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const p of positions) {
          if (p.x < minX) minX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.x > maxX) maxX = p.x;
          if (p.y > maxY) maxY = p.y;
        }

        const padding = 35;
        const width = maxX - minX + padding * 2;
        const height = maxY - minY + padding * 2;
        const rx = minX - padding;
        const ry = minY - padding;

        const fillColor = COMMUNITY_HULL_COLORS[commId] || 'rgba(88, 166, 255, 0.06)';
        const borderColor = COMMUNITY_BORDER_COLORS[commId] || 'rgba(88, 166, 255, 0.2)';

        ctx.fillStyle = fillColor;
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);

        ctx.beginPath();
        ctx.roundRect(rx, ry, width, height, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = borderColor.replace('0.25', '0.8');
        ctx.font = '600 11px Inter, sans-serif';
        const labelText = `COMMUNITY C0${commId}`;
        ctx.fillText(labelText, rx + 12, ry + 18);
      });
      ctx.restore();
    });

    // Node click
    cy.on('tap', 'node', (evt) => {
      const node = evt.target as NodeSingular;
      onSelectNode(node.id());
    });

    // Edge click
    cy.on('tap', 'edge', (evt) => {
      const edge = evt.target as EdgeSingular;
      onSelectEdge(edge.id());
    });

    // Canvas click (deselect)
    cy.on('tap', (evt) => {
      if (evt.target === cy) {
        onSelectNode(null);
        onSelectEdge(null);
      }
    });

    // Zoom-adaptive label display
    cy.on('zoom', () => {
      const zoom = cy.zoom();
      cy.batch(() => {
        cy.nodes().forEach((n) => {
          const isSelected = n.id() === selectedNodeId;
          const isHub = n.data('type') === 'case';
          const priority = n.data('priority') || 0;

          if (!showLabels) {
            n.data('displayLabel', '');
          } else if (zoom < 0.55) {
            n.data('displayLabel', isSelected || isHub || priority >= 75 ? n.data('name') : '');
          } else if (zoom < 0.9) {
            n.data('displayLabel', isSelected || isHub || priority >= 40 ? n.data('name') : '');
          } else {
            n.data('displayLabel', n.data('name'));
          }
        });
      });
    });

    return () => {
      clearAllTimers();
      cy.destroy();
    };
  }, []);

  // Theme update
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.style(buildCyStyle(readCyThemeColors()) as any);
  }, [theme]);

  // Load canonical dataset elements into Cytoscape once
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    const degreeMap = getDegreeMap(relationships);

    const cyNodes = entities.map((e) => {
      const vis = getEntityVisual(e.type);
      const deg = degreeMap.get(e.id) || 1;
      const priority = Number(e.metadata?.investigationPriority) || 30;

      let size = 30;
      if (e.type === 'case') {
        size = 48;
      } else if (e.type === 'person') {
        size = 32 + Math.min(Math.round((priority / 100) * 12), 12);
      } else {
        size = 28 + Math.min(deg, 8);
      }

      const isHighPriority = priority >= 75;
      const borderColor = isHighPriority ? '#D9963A' : vis.borderColor;
      const borderWidth = isHighPriority ? 3 : 2;

      return {
        data: {
          id: e.id,
          name: e.name,
          displayLabel: showLabels ? e.name : '',
          type: e.type,
          communityId: e.communityId || e.metadata?.communityId,
          rawCommunityId: e.metadata?.communityId || e.communityId,
          borderColor,
          borderWidth,
          bgColor: vis.bgColor,
          iconUri: vis.dataUri,
          shape: vis.shape,
          size,
          priority,
        },
      };
    });

    const aggregatedEdgeMap = new Map<string, {
      id: string;
      source: string;
      target: string;
      type: string;
      typesSet: Set<string>;
      totalFrequency: number;
      maxConfidence: number;
      sourceType?: string;
    }>();

    for (const r of relationships) {
      const pairKey = [r.source, r.target].sort().join(':::');
      if (!aggregatedEdgeMap.has(pairKey)) {
        aggregatedEdgeMap.set(pairKey, {
          id: r.id,
          source: r.source,
          target: r.target,
          type: r.type,
          typesSet: new Set([r.type]),
          totalFrequency: r.frequency || 1,
          maxConfidence: r.confidence || 0.8,
          sourceType: r.sourceType,
        });
      } else {
        const existing = aggregatedEdgeMap.get(pairKey)!;
        existing.typesSet.add(r.type);
        existing.totalFrequency += (r.frequency || 1);
        existing.maxConfidence = Math.max(existing.maxConfidence, r.confidence || 0.8);
      }
    }

    const cyEdges = Array.from(aggregatedEdgeMap.values()).map((agg) => {
      const mainType = Array.from(agg.typesSet)[0];
      const relTypeUpper = mainType.toUpperCase();

      let lineStyle: 'solid' | 'dashed' | 'dotted' = 'solid';
      if (relTypeUpper.includes('TRANSACTION') || relTypeUpper.includes('TRANSFER')) {
        lineStyle = 'dashed';
      } else if (relTypeUpper.includes('SURVEILLANCE') || relTypeUpper.includes('OBSERVED')) {
        lineStyle = 'dotted';
      }

      const color = agg.typesSet.has('CALL') ? '#D9963A' :
                    agg.typesSet.has('TRANSACTION') ? '#B89B4A' :
                    agg.typesSet.has('SURVEILLANCE') ? '#4F9B78' : '#58a6ff';

      const opacity = Math.max(0.35, Math.min(agg.maxConfidence, 0.85));
      const width = Math.max(1.5, Math.min(agg.totalFrequency / 4 + 1.2, 3.5));
      const typesStr = Array.from(agg.typesSet).join(' / ');
      const fullLabel = `${typesStr}${agg.totalFrequency > 1 ? ` (${agg.totalFrequency} interactions)` : ''}`;

      return {
        data: {
          id: agg.id,
          source: agg.source,
          target: agg.target,
          type: mainType,
          label: typesStr,
          fullLabel,
          displayLabel: showRelationshipTypes ? typesStr : '',
          color,
          lineStyle,
          width,
          opacity,
          confidence: agg.maxConfidence,
          sourceType: agg.sourceType,
        },
      };
    });

    cy.json({ elements: { nodes: cyNodes, edges: cyEdges } });

    const layout = cy.layout({
      name: 'cose',
      animate: false,
      randomize: false,
      componentSpacing: 110,
      nodeRepulsion: () => 10000,
      idealEdgeLength: () => 120,
      edgeElasticity: () => 100,
      gravity: 0.25,
      numIter: 1000,
    });

    layout.on('layoutstop', () => {
      cy.nodes().forEach((n) => {
        posMapRef.current.set(n.id(), n.position());
      });
    });

    layout.run();

    // Trigger initial automatic reveal on dataset load
    const initialFocalId = selectedNodeId || entities.find(e => e.type === 'person')?.id || 'P001';
    runAutomaticReveal(initialFocalId, connectionDepth);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entities, relationships]);

  // Focal Entity Change Trigger for Automatic Reconstruction
  useEffect(() => {
    const focalId = selectedNodeId || (focusMode ? entities.find(e => e.type === 'person')?.id : null);
    if (focalId && focalId !== prevFocalIdRef.current) {
      prevFocalIdRef.current = focalId;
      runAutomaticReveal(focalId, connectionDepth);
    }
  }, [selectedNodeId, focusMode, connectionDepth, entities]);

  // Master Filtering & Visual Presentation Pipeline
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    const isTraceActive = highlightedPathNodes && highlightedPathNodes.length > 0;
    const pathNodeSet = new Set(highlightedPathNodes || []);
    const pathEdgeSet = new Set(highlightedPathEdges || []);

    const focalId = selectedNodeId || (focusMode ? entities.find(e => e.type === 'person')?.id : null);
    const focalEntity = focalId ? entities.find(e => e.id === focalId) : null;

    let visibleByHopsNodeIds: Set<string> | null = null;
    if (focalId && connectionDepth < 99 && !isTraceActive) {
      visibleByHopsNodeIds = getNodesWithinHops(focalId, connectionDepth, adjacencyMap);
    }

    let renderedNodeCount = 0;
    let renderedEdgeCount = 0;
    const visibleNodeIds = new Set<string>();

    cy.batch(() => {
      // 1. Filter Nodes
      cy.nodes().forEach((n) => {
        const id = n.id();
        const type = n.data('type');
        const commId = String(n.data('communityId') || n.data('rawCommunityId') || '');
        const priority = n.data('priority') || 0;
        const name = n.data('name').toLowerCase();

        const passType = filterEntityType === 'all' || type === filterEntityType;
        const passComm = filterCommunityId === 'all' || commId === String(filterCommunityId) || commId.includes(String(filterCommunityId));
        const passSearch = !searchQuery || name.includes(searchQuery.toLowerCase());

        let passPriority = true;
        if (filterPriority === 'high') passPriority = priority >= 75;
        else if (filterPriority === 'medium') passPriority = priority >= 40 && priority < 75;
        else if (filterPriority === 'low') passPriority = priority < 40;

        let passHops = true;
        if (isTraceActive) {
          passHops = pathNodeSet.has(id);
        } else if (visibleByHopsNodeIds !== null) {
          passHops = visibleByHopsNodeIds.has(id);
        }

        // Automatic Reveal Filter Check: Node must be in revealedNodeIdsRef if reveal is in progress
        let passRevealNode = true;
        if (focalId && revealedNodeIdsRef.current.size > 0 && !isTraceActive && connectionDepth < 99) {
          passRevealNode = revealedNodeIdsRef.current.has(id);
        }

        const isVisible = passType && passComm && passSearch && passPriority && passHops && passRevealNode;

        if (isVisible) {
          n.style('display', 'element');
          visibleNodeIds.add(id);
          renderedNodeCount++;
        } else {
          n.style('display', 'none');
        }

        n.data('displayLabel', showLabels ? n.data('name') : '');
      });

      // 2. Filter Edges
      cy.edges().forEach((e) => {
        const srcId = e.source().id();
        const tgtId = e.target().id();
        const conf = e.data('confidence') || 1;
        const type = e.data('type').toUpperCase();

        const passEndpoints = visibleNodeIds.has(srcId) && visibleNodeIds.has(tgtId);
        const passConf = filterConfidence === 0 || conf >= filterConfidence;
        const passRel = filterRelType === 'all' || type.includes(filterRelType);

        let passTraceEdge = true;
        if (isTraceActive) {
          passTraceEdge = pathEdgeSet.has(e.id());
        }

        let passRevealEdge = true;
        if (focalId && revealedEdgeIdsRef.current.size > 0 && !isTraceActive && connectionDepth < 99) {
          passRevealEdge = revealedEdgeIdsRef.current.has(e.id());
        }

        const isEdgeVisible = passEndpoints && passConf && passRel && passTraceEdge && passRevealEdge;

        if (isEdgeVisible) {
          e.style('display', 'element');
          renderedEdgeCount++;
        } else {
          e.style('display', 'none');
        }

        e.data('displayLabel', showRelationshipTypes ? e.data('label') : '');
      });

      // 3. Highlight Classes & Node Lift Effect
      cy.elements().removeClass('selected-highlight neighbor-highlight dimmed path-highlight focal-edge');

      if (isTraceActive) {
        cy.nodes(':visible').forEach((n) => {
          if (pathNodeSet.has(n.id())) n.addClass('path-highlight');
          else n.addClass('dimmed');
        });
        cy.edges(':visible').forEach((e) => {
          if (pathEdgeSet.has(e.id())) e.addClass('path-highlight');
          else e.addClass('dimmed');
        });
      } else if (selectedNodeId) {
        const selNode = cy.getElementById(selectedNodeId);
        if (selNode.nonempty() && selNode.visible()) {
          selNode.addClass('selected-highlight');
          const neighborhood = selNode.neighborhood(':visible');
          neighborhood.nodes().addClass('neighbor-highlight');
          neighborhood.edges().addClass('focal-edge');
        }
      } else if (selectedEdgeId) {
        const selEdge = cy.getElementById(selectedEdgeId);
        if (selEdge.nonempty() && selEdge.visible()) {
          selEdge.addClass('selected-highlight');
          selEdge.source().addClass('neighbor-highlight');
          selEdge.target().addClass('neighbor-highlight');
        }
      }
    });

    // 4. Dynamic Stats Update Callback
    if (onStatsUpdate) {
      onStatsUpdate({
        visibleNodes: renderedNodeCount,
        visibleEdges: renderedEdgeCount,
        focalName: focalEntity ? focalEntity.name : null,
        isRevealing: isRevealingRef.current,
      });
    }

    // 5. Smooth Center on Focal Node
    if (selectedNodeId) {
      const node = cy.getElementById(selectedNodeId);
      if (node.nonempty() && node.visible()) {
        cy.animate({
          center: { eles: node },
          zoom: 1.1,
          duration: prefersReducedMotion ? 0 : REVEAL_CONFIG.edgeDrawDuration,
        });
      }
    }
  }, [
    entities, relationships, selectedNodeId, selectedEdgeId, highlightedPathNodes, highlightedPathEdges,
    filterEntityType, filterCommunityId, filterRelType, filterPriority, filterConfidence, connectionDepth,
    focusMode, searchQuery, showLabels, showRelationshipTypes, adjacencyMap, onStatsUpdate, prefersReducedMotion
  ]);

  // Resize listener
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    const raf = requestAnimationFrame(() => cy.resize());
    return () => cancelAnimationFrame(raf);
  });

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#0b0e14]">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div ref={containerRef} className="w-full h-full" />
      <EdgeAnnotationOverlay annotations={activeAnnotations} />
    </div>
  );
});

export default NetworkGraph;
