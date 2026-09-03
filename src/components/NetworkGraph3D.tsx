import { forwardRef } from 'react';
import NetworkGraph, { type NetworkGraphHandle } from './NetworkGraph';
import type { Entity, Relationship, EntityType } from '@/types';

export type NetworkGraph3DHandle = NetworkGraphHandle;

interface NetworkGraph3DProps {
  entities: Entity[];
  relationships: Relationship[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  highlightedPathNodes: string[] | null;
  highlightedPathEdges: string[] | null;
  filterEntityType: EntityType | 'all';
  filterCommunityId: number | string | 'all';
  filterConfidence: number;
  searchQuery: string;
  showLabels: boolean;
  showRelationshipTypes: boolean;
  showCommunities: boolean;
  onSelectNode: (id: string | null) => void;
  onSelectEdge: (id: string | null) => void;
}

const NetworkGraph3D = forwardRef<NetworkGraph3DHandle, NetworkGraph3DProps>(function NetworkGraph3D(props, ref) {
  return <NetworkGraph ref={ref} {...props} />;
});

export default NetworkGraph3D;
