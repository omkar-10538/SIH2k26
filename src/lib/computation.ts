import type { Entity, Relationship, Evidence, Alert, InvestigationPriority } from '@/types';

// ─── Analytics Engine ──────────────────────────────────────────
// These functions operate on whatever case's data is passed in — they
// hold no static reference to any dataset, so the same logic runs
// identically for every case the investigator opens.

export interface PathResult {
  nodes: string[];
  edges: string[];
  hops: number;
  confidence: number;
  sources: string[];
  relationshipTypes: string[];
  explanation: {
    source: string;
    target: string;
    relationshipType: string;
    sourceType: string;
    evidenceCount: number;
    evidenceIds: string[];
  }[];
}

// Compute degree map
export function getDegreeMap(rels: Relationship[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const r of rels) {
    map.set(r.source, (map.get(r.source) || 0) + 1);
    map.set(r.target, (map.get(r.target) || 0) + 1);
  }
  return map;
}

// Compute betweenness score approximation (cross-community & bridge edges count)
export function getBetweennessMap(ents: Entity[], rels: Relationship[]): Map<string, number> {
  const map = new Map<string, number>();
  const entityCommMap = new Map(ents.map((e) => [e.id, e.communityId]));

  for (const r of rels) {
    const c1 = entityCommMap.get(r.source);
    const c2 = entityCommMap.get(r.target);
    if (c1 !== undefined && c2 !== undefined && c1 !== c2) {
      map.set(r.source, (map.get(r.source) || 0) + 3);
      map.set(r.target, (map.get(r.target) || 0) + 3);
    } else {
      map.set(r.source, (map.get(r.source) || 0) + 1);
      map.set(r.target, (map.get(r.target) || 0) + 1);
    }
  }
  return map;
}

// Compute investigation priority score for an entity within the current case
export function getInvestigationPriority(
  entityId: string,
  entities: Entity[],
  relationships: Relationship[],
  evidence: Evidence[],
  alerts: Alert[]
): InvestigationPriority {
  const targetEntity = entities.find((e) => e.id === entityId);
  const meta = targetEntity?.metadata || {};

  const degreeMap = getDegreeMap(relationships);
  const betweennessMap = getBetweennessMap(entities, relationships);

  const degree = typeof meta.degree === 'number' ? meta.degree : (degreeMap.get(entityId) || 0);
  const maxDegree = Math.max(...Array.from(degreeMap.values()), 1);
  
  const centralityScore = typeof meta.degreeCentrality === 'number'
    ? Math.round(meta.degreeCentrality * 100)
    : Math.min(100, Math.round((degree / maxDegree) * 100));

  const entityEvidence = evidence.filter((ev) => ev.entityIds.includes(entityId));
  const maxEvidence = Math.max(evidence.length, 1);
  const evidenceScore = typeof meta.evidenceStrength === 'number'
    ? Math.round(meta.evidenceStrength * 100)
    : Math.min(100, Math.round((entityEvidence.length / maxEvidence) * 100));

  const entityAlerts = alerts.filter((a) => a.entityIds.includes(entityId));
  let anomalyScore = 0;
  if (typeof meta.anomalyScore === 'number') {
    anomalyScore = Math.round(meta.anomalyScore * 100);
  } else {
    let anomalyRaw = 0;
    for (const a of entityAlerts) {
      if (a.severity === 'critical') anomalyRaw += 40;
      else if (a.severity === 'high') anomalyRaw += 25;
      else anomalyRaw += 15;
    }
    anomalyScore = Math.min(100, anomalyRaw);
  }

  const betweenness = betweennessMap.get(entityId) || 0;
  const crossCommunityScore = typeof meta.crossCommunityScore === 'number'
    ? Math.round(meta.crossCommunityScore * 100)
    : Math.min(100, Math.round((betweenness / 18) * 100));

  const recencyScore = typeof meta.recencyScore === 'number'
    ? Math.round(meta.recencyScore * 100)
    : (entityAlerts.length > 0 ? 90 : 60);

  const totalScore = typeof meta.investigationPriority === 'number'
    ? meta.investigationPriority
    : Math.round(
        centralityScore * 0.3 +
        evidenceScore * 0.25 +
        anomalyScore * 0.20 +
        crossCommunityScore * 0.15 +
        recencyScore * 0.10
      );

  let role: InvestigationPriority['role'] = (meta.networkRole as any) || 'PERIPHERAL';
  if (!meta.networkRole) {
    if (crossCommunityScore > 70 && centralityScore > 60) role = 'INTERMEDIARY';
    else if (centralityScore > 75) role = 'CENTRAL_HUB';
    else if (crossCommunityScore > 65) role = 'BRIDGE';
    else if (degree <= 1) role = 'ISOLATED';
  }

  const flags: string[] = [];
  for (const alt of entityAlerts) {
    flags.push(`[ALERT ${alt.id}] ${alt.reason}`);
  }
  if (centralityScore >= 70) flags.push(`High network degree centrality (${degree} direct connections)`);
  if (crossCommunityScore >= 50) flags.push(`Cross-community intermediary score: ${crossCommunityScore}%`);
  if (anomalyScore >= 60) flags.push(`Behavioral anomaly score: ${anomalyScore}%`);
  if (evidenceScore >= 50) flags.push(`Associated with ${entityEvidence.length} direct evidence records`);
  if (flags.length === 0) flags.push('Baseline synthetic activity observed');

  return {
    entityId,
    totalScore,
    breakdown: {
      centrality: centralityScore,
      evidenceFrequency: evidenceScore,
      anomalyScore,
      crossCommunity: crossCommunityScore,
      recency: recencyScore,
    },
    role,
    flags,
  };
}

// Find shortest path between source & target (BFS with graph weights)
export function tracePath(sourceId: string, targetId: string, relationships: Relationship[]): PathResult | null {
  if (sourceId === targetId) return null;

  // Adjacency map
  const adj = new Map<string, { node: string; edge: Relationship }[]>();
  for (const r of relationships) {
    if (!adj.has(r.source)) adj.set(r.source, []);
    if (!adj.has(r.target)) adj.set(r.target, []);
    adj.get(r.source)!.push({ node: r.target, edge: r });
    adj.get(r.target)!.push({ node: r.source, edge: r });
  }

  // BFS
  const visited = new Set<string>([sourceId]);
  const queue: { current: string; pathNodes: string[]; pathEdges: Relationship[] }[] = [
    { current: sourceId, pathNodes: [sourceId], pathEdges: [] },
  ];

  let found: { pathNodes: string[]; pathEdges: Relationship[] } | null = null;

  while (queue.length > 0) {
    const { current, pathNodes, pathEdges } = queue.shift()!;
    if (current === targetId) {
      found = { pathNodes, pathEdges };
      break;
    }

    const neighbors = adj.get(current) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor.node)) {
        visited.add(neighbor.node);
        queue.push({
          current: neighbor.node,
          pathNodes: [...pathNodes, neighbor.node],
          pathEdges: [...pathEdges, neighbor.edge],
        });
      }
    }
  }

  if (!found) return null;

  const sourcesSet = new Set<string>();
  const typesSet = new Set<string>();
  let totalConfidence = 0;

  const explanation = found.pathEdges.map((edge, idx) => {
    sourcesSet.add(edge.sourceType);
    typesSet.add(edge.type);
    totalConfidence += edge.confidence;
    return {
      source: found!.pathNodes[idx],
      target: found!.pathNodes[idx + 1],
      relationshipType: edge.type,
      sourceType: edge.sourceType,
      evidenceCount: edge.evidenceIds.length,
      evidenceIds: edge.evidenceIds,
    };
  });

  const avgConfidence = Math.round((totalConfidence / Math.max(found.pathEdges.length, 1)) * 100);

  return {
    nodes: found.pathNodes,
    edges: found.pathEdges.map((e) => e.id),
    hops: found.pathEdges.length,
    confidence: avgConfidence,
    sources: Array.from(sourcesSet),
    relationshipTypes: Array.from(typesSet),
    explanation,
  };
}

