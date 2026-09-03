import graphJson from './nexus/graph.json';
import caseJson from './nexus/case.json';
import communitiesJson from './nexus/communities.json';
import entitiesCsvRaw from './nexus/entities.csv?raw';
import relationshipsCsvRaw from './nexus/relationships.csv?raw';
import eventsCsvRaw from './nexus/events.csv?raw';
import evidenceCsvRaw from './nexus/evidence.csv?raw';
import alertsCsvRaw from './nexus/alerts.csv?raw';
import networkAnalyticsCsvRaw from './nexus/network_analytics.csv?raw';
import cdrCsvRaw from './nexus/cdr.csv?raw';
import transactionsCsvRaw from './nexus/transactions.csv?raw';
import surveillanceCsvRaw from './nexus/surveillance.csv?raw';
import crimeStatsCsvRaw from './nexus/crime_statistics_context.csv?raw';

import type { Case, CaseData, Entity, EntityType, Relationship, Evidence, TimelineEvent, Community, Alert, ThreatLevel, AlertType } from '@/types';

function parseCSV(csvText: string): Record<string, string>[] {
  if (!csvText) return [];
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(cur.trim());
        cur = '';
      } else {
        cur += char;
      }
    }
    result.push(cur.trim());
    return result;
  };

  const headers = parseLine(lines[0]);
  return lines.slice(1).filter(l => l.trim().length > 0).map(line => {
    const values = parseLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = values[i] ?? '';
    });
    return row;
  });
}

// Color palette for communities
const COMMUNITY_COLORS: Record<string, string> = {
  C01: '#3B82F6', // Blue (Northstar)
  C02: '#10B981', // Emerald (Meridian)
  C03: '#F59E0B', // Amber (East Corridor)
  C04: '#8B5CF6', // Purple (Harbor)
};

export interface CrimeStatRecord {
  areaName: string;
  year: number;
  subgroup: string;
  reportedCases: number;
  victimsTotal: number;
  victimsAbove50: number;
  victims30to50: number;
  victims18to30: number;
  victims14to18: number;
  victims10to14: number;
  victimsUpto10: number;
}

export function getNexusCrimeStats(): CrimeStatRecord[] {
  const rows = parseCSV(crimeStatsCsvRaw);
  return rows.map(r => ({
    areaName: r.Area_Name || 'Unknown',
    year: parseInt(r.Year || '0', 10),
    subgroup: r.Subgroup || '',
    reportedCases: parseInt(r.Rape_Cases_Reported || '0', 10),
    victimsTotal: parseInt(r.Victims_of_Rape_Total || '0', 10),
    victimsAbove50: parseInt(r.Victims_Above_50_Yrs || '0', 10),
    victims30to50: parseInt(r.Victims_Between_30_50_Yrs || r['Victims_Between_30-50_Yrs'] || '0', 10),
    victims18to30: parseInt(r.Victims_Between_18_30_Yrs || r['Victims_Between_18-30_Yrs'] || '0', 10),
    victims14to18: parseInt(r.Victims_Between_14_18_Yrs || r['Victims_Between_14-18_Yrs'] || '0', 10),
    victims10to14: parseInt(r.Victims_Between_10_14_Yrs || r['Victims_Between_10-14_Yrs'] || '0', 10),
    victimsUpto10: parseInt(r.Victims_Upto_10_Yrs || '0', 10),
  }));
}

export function getNexusRawRecords() {
  return {
    cdr: parseCSV(cdrCsvRaw),
    transactions: parseCSV(transactionsCsvRaw),
    surveillance: parseCSV(surveillanceCsvRaw),
  };
}

// Built entirely from statically imported JSON/CSV, so the result can
// never change at runtime — parse it once and hand back the same bundle.
// Without this, every getCaseData() call re-parses the whole dataset
// (graph.json, the CDR/relationship/event CSVs, the record JSONL), which
// the case list and dashboard do once per case on every render.
let nexusCache: CaseData | null = null;

export function getNexusCaseData(): CaseData {
  const base = nexusCache ?? (nexusCache = buildNexusCaseData());
  // Hand out fresh arrays so a caller that sorts or filters in place
  // cannot corrupt the shared cache.
  return {
    ...base,
    entities: [...base.entities],
    relationships: [...base.relationships],
    evidence: [...base.evidence],
    events: [...base.events],
    communities: [...base.communities],
    alerts: [...base.alerts],
  };
}

function buildNexusCaseData(): CaseData {
  const nexusCase: Case = {
    id: caseJson.case_id || '24-0817',
    name: caseJson.title || 'Operation Meridian',
    state: 'Maharashtra',
    districtOrCity: 'Pune / Mumbai Corridor',
    crimeCategory: 'Complex Cross-Community Network Analysis & Synthetic Investigation',
    incidentStart: caseJson.period?.start || '2026-08-18T00:00:00',
    incidentEnd: caseJson.period?.end || '2026-08-28T23:59:59',
    status: caseJson.status || 'ACTIVE',
    description: 'Synthetic investigation dataset for multi-entity relationship intelligence and anomaly detection.',
  };

  const rawEntities = parseCSV(entitiesCsvRaw);
  const rawAnalytics = parseCSV(networkAnalyticsCsvRaw);
  const rawRelationships = parseCSV(relationshipsCsvRaw);
  const rawEvents = parseCSV(eventsCsvRaw);
  const rawEvidence = parseCSV(evidenceCsvRaw);
  const rawAlerts = parseCSV(alertsCsvRaw);

  const analyticsMap = new Map<string, Record<string, string>>();
  for (const a of rawAnalytics) {
    analyticsMap.set(a.entity_id, a);
  }

  // 1. Case Entity itself as hub
  const entities: Entity[] = [
    {
      id: nexusCase.id,
      name: nexusCase.name,
      type: 'case',
      description: nexusCase.crimeCategory,
      metadata: {
        state: nexusCase.state,
        district: nexusCase.districtOrCity,
        status: nexusCase.status,
        incidentStart: nexusCase.incidentStart,
        incidentEnd: nexusCase.incidentEnd,
      },
    },
  ];

  // 2. Entities from entities.csv + network_analytics.csv
  for (const row of rawEntities) {
    const analytics = analyticsMap.get(row.entity_id) || {};
    const eTypeRaw = (row.type || 'person').toLowerCase();
    const type: EntityType = (
      ['person', 'organization', 'location', 'vehicle', 'phone', 'account', 'event', 'communication'].includes(eTypeRaw)
        ? eTypeRaw
        : 'person'
    ) as EntityType;

    const communityId = row.community_id || analytics.community_id || undefined;
    const commNum = communityId ? parseInt(communityId.replace(/\D/g, ''), 10) : undefined;

    const degree = analytics.degree ? parseInt(analytics.degree, 10) : undefined;
    const degreeCentrality = analytics.degree_centrality ? parseFloat(analytics.degree_centrality) : undefined;
    const betweenness = analytics.betweenness ? parseFloat(analytics.betweenness) : undefined;
    const anomalyScore = analytics.anomaly_score ? parseFloat(analytics.anomaly_score) : undefined;
    const evidenceStrength = analytics.evidence_strength ? parseFloat(analytics.evidence_strength) : undefined;
    const crossCommunityScore = analytics.cross_community_score ? parseFloat(analytics.cross_community_score) : undefined;
    const recencyScore = analytics.recency_score ? parseFloat(analytics.recency_score) : undefined;
    const priorityScore = analytics.investigation_priority ? parseInt(analytics.investigation_priority, 10) : undefined;
    const networkRole = analytics.network_role || undefined;

    const metadata: Record<string, string | number> = {};
    if (communityId) metadata.communityId = communityId;
    if (degree !== undefined) metadata.degree = degree;
    if (degreeCentrality !== undefined) metadata.degreeCentrality = degreeCentrality;
    if (betweenness !== undefined) metadata.betweenness = betweenness;
    if (anomalyScore !== undefined) metadata.anomalyScore = anomalyScore;
    if (evidenceStrength !== undefined) metadata.evidenceStrength = evidenceStrength;
    if (crossCommunityScore !== undefined) metadata.crossCommunityScore = crossCommunityScore;
    if (recencyScore !== undefined) metadata.recencyScore = recencyScore;
    if (priorityScore !== undefined) metadata.investigationPriority = priorityScore;
    if (networkRole) metadata.networkRole = networkRole;

    if (row.priority_band) metadata.priorityBand = row.priority_band;
    if (row.city) metadata.city = row.city;
    if (row.latitude) metadata.latitude = parseFloat(row.latitude);
    if (row.longitude) metadata.longitude = parseFloat(row.longitude);
    if (row.bank) metadata.bank = row.bank;
    if (row.carrier) metadata.carrier = row.carrier;
    if (row.vehicle_class) metadata.vehicleClass = row.vehicle_class;
    if (row.sector) metadata.sector = row.sector;

    let roleVal: Entity['role'] = undefined;
    if (type === 'person') {
      if (row.priority_band === 'HIGH' || (priorityScore && priorityScore >= 75)) {
        roleVal = 'suspect';
      } else if (row.priority_band === 'MEDIUM' || (priorityScore && priorityScore >= 40)) {
        roleVal = 'associate';
      } else {
        roleVal = 'witness';
      }
    }

    entities.push({
      id: row.entity_id,
      name: row.name || row.entity_id,
      type,
      communityId: commNum,
      metadata,
      role: roleVal,
      confidence: 0.95,
      verified_by_human: true,
    });
  }

  // 3. Relationships
  const relationships: Relationship[] = rawRelationships.map((r) => {
    const evIds = r.evidence_ids ? r.evidence_ids.split(';').map((s) => s.trim()).filter(Boolean) : [];
    return {
      id: r.relationship_id,
      source: r.source_id,
      target: r.target_id,
      type: r.type,
      frequency: parseInt(r.frequency || '1', 10),
      confidence: parseFloat(r.confidence || '0.9'),
      firstObserved: r.first_observed || '',
      lastObserved: r.last_observed || '',
      sourceType: r.source_system || 'IDENTITY',
      evidenceIds: evIds,
      description: `Source System: ${r.source_system || 'IDENTITY'}`,
      verified_by_human: true,
    };
  });

  // 4. Evidence records
  const evidenceList: Evidence[] = rawEvidence.map((e) => {
    const eEnts = [e.source_entity, e.target_entity, e.location_id].filter(Boolean);
    return {
      id: e.evidence_id,
      type: e.type || 'EVIDENCE',
      title: `${e.type}: ${e.description || e.evidence_id}`,
      summary: e.description || '',
      date: e.timestamp || '',
      entityIds: Array.from(new Set(eEnts)),
      relationshipIds: [],
      eventIds: [],
      severity: parseFloat(e.confidence || '0.8') > 0.9 ? 'high' : 'medium',
      metadata: {
        confidence: e.confidence || '0.9',
        sourceEntity: e.source_entity || '',
        targetEntity: e.target_entity || '',
        locationId: e.location_id || '',
      },
    };
  });

  // 5. Timeline Events
  const events: TimelineEvent[] = rawEvents.map((ev) => {
    const eEnts = [ev.source_entity, ev.target_entity, ev.location_id].filter(Boolean);
    const datePart = ev.timestamp ? ev.timestamp.split('T')[0] : '';
    const timePart = ev.timestamp && ev.timestamp.includes('T') ? ev.timestamp.split('T')[1].slice(0, 5) : '';

    return {
      id: ev.event_id,
      date: datePart,
      time: timePart,
      category: ev.event_type || 'EVENT',
      title: `${ev.event_type} (${ev.source_entity} → ${ev.target_entity || ev.location_id || ''})`,
      description: ev.description || '',
      entityIds: Array.from(new Set(eEnts)),
      evidenceIds: [ev.event_id],
      severity: ev.event_type === 'INCIDENT' ? 'high' : 'medium',
    };
  });

  // 6. Alerts
  const alertsList: Alert[] = rawAlerts.map((a) => {
    const evIds = a.evidence_ids ? a.evidence_ids.split(';').map((s) => s.trim()).filter(Boolean) : [];
    let alertTypeVal: AlertType = 'communication_burst';
    const typeUpper = (a.type || '').toUpperCase();
    if (typeUpper.includes('CROSS_COMMUNITY')) alertTypeVal = 'cross_community';
    else if (typeUpper.includes('CO_LOCATION')) alertTypeVal = 'co_location';
    else if (typeUpper.includes('TRANSACTION')) alertTypeVal = 'transaction_burst';
    else if (typeUpper.includes('SPIKE')) alertTypeVal = 'activity_spike';

    const sevVal = (a.severity || 'high').toLowerCase();
    const severity: ThreatLevel = (['critical', 'high', 'medium', 'low'].includes(sevVal) ? sevVal : 'high') as ThreatLevel;

    return {
      id: a.alert_id,
      type: alertTypeVal,
      severity,
      title: `${a.type.replace(/_/g, ' ')} — Entity ${a.primary_entity}`,
      entityIds: [a.primary_entity],
      observed: a.observed || '',
      baseline: a.baseline || '',
      reason: a.reason || '',
      evidenceIds: evIds,
      timestamp: a.detected_at || '',
    };
  });

  // 7. Communities
  const communities: Community[] = (communitiesJson as any[]).map((c) => {
    const commIdStr = c.community_id || 'C01';
    const numId = parseInt(commIdStr.replace(/\D/g, ''), 10);
    return {
      id: numId,
      label: `${c.community_id} — ${c.name}`,
      description: c.description || '',
      memberIds: c.members || [],
      internalConnections: c.members ? c.members.length * 2 : 5,
      externalBridges: 3,
      color: COMMUNITY_COLORS[commIdStr] || '#3B82F6',
    };
  });

  return {
    case: nexusCase,
    entities,
    relationships,
    evidence: evidenceList,
    events,
    communities,
    alerts: alertsList,
  };
}
