// ─────────────────────────────────────────────────────────────────
// Local, offline case assistant.
//
// This is NOT a call to an external LLM — it needs no API key and
// works instantly in any deployment. It answers questions about the
// currently open case by searching and summarizing the case's own
// data (entities, relationships, evidence, timeline) that's already
// loaded in the browser. It uses keyword/intent matching rather than
// free-form generation, so every answer is grounded directly in the
// case's real records.
// ─────────────────────────────────────────────────────────────────
import type { Case, Entity, Relationship, Evidence, TimelineEvent } from '@/types';
import { formatDate } from '@/lib/meta';

export interface CaseBundle {
  case: Case | null;
  entities: Entity[];
  relationships: Relationship[];
  evidence: Evidence[];
  events: TimelineEvent[];
}

function norm(s: string): string {
  return (s || '').toLowerCase();
}

function personsByRole(entities: Entity[], keywords: RegExp): Entity[] {
  return entities.filter(
    (e) => e.type === 'person' && (keywords.test(norm(e.description || '')) || keywords.test(norm(String(e.metadata?.role || ''))))
  );
}

function relatedEntitiesFor(entityId: string, relationships: Relationship[], entities: Entity[]): Entity[] {
  const ids = new Set<string>();
  relationships.forEach((r) => {
    if (r.source === entityId) ids.add(r.target);
    if (r.target === entityId) ids.add(r.source);
  });
  return entities.filter((e) => ids.has(e.id));
}

function findEntityMentioned(question: string, entities: Entity[]): Entity | null {
  const q = norm(question);
  // Prefer longer name matches first to avoid partial-name false positives.
  const candidates = entities
    .filter((e) => e.type !== 'case' && e.name && q.includes(norm(e.name)))
    .sort((a, b) => b.name.length - a.name.length);
  if (candidates.length > 0) return candidates[0];

  const aliasCandidates = entities
    .filter((e) => e.alias && q.includes(norm(e.alias)))
    .sort((a, b) => (b.alias?.length || 0) - (a.alias?.length || 0));
  return aliasCandidates[0] ?? null;
}

// Builds a compact, plain-text briefing of a case's own recorded data,
// used as grounding context for the Groq-powered AI Assistant page so its
// answers are based on real case records rather than invented facts.
export function buildCaseContext(bundle: CaseBundle): string {
  const { case: c, entities, relationships, evidence, events } = bundle;
  if (!c) return 'No case is currently selected.';

  const people = entities.filter((e) => e.type === 'person');
  const orgs = entities.filter((e) => e.type === 'organization');
  const locations = entities.filter((e) => e.type === 'location');

  const lines: string[] = [];
  lines.push(`CASE: ${c.name} (${c.id})`);
  lines.push(`Crime category: ${c.crimeCategory || 'Not specified'}`);
  lines.push(`Location: ${c.districtOrCity}, ${c.state}`);
  lines.push(`Incident window: ${c.incidentStart}${c.incidentEnd && c.incidentEnd !== c.incidentStart ? ` to ${c.incidentEnd}` : ''}`);
  lines.push(`Status: ${c.status || 'Unknown'}`);

  if (people.length > 0) {
    lines.push('\nPEOPLE:');
    people.forEach((p) => {
      lines.push(`- ${p.name}${p.alias ? ` (alias: ${p.alias})` : ''}: ${p.description || 'role unspecified'}${p.metadata ? `; ${Object.entries(p.metadata).map(([k, v]) => `${k}: ${v}`).join(', ')}` : ''}`);
    });
  }

  if (orgs.length > 0) {
    lines.push('\nORGANIZATIONS:');
    orgs.forEach((o) => lines.push(`- ${o.name}: ${o.description || 'type unspecified'}`));
  }

  if (locations.length > 0) {
    lines.push('\nLOCATIONS:');
    locations.forEach((l) => lines.push(`- ${l.name}${l.metadata?.city ? ` (${l.metadata.city})` : ''}${l.metadata?.roleInCase ? ` — ${l.metadata.roleInCase}` : ''}`));
  }

  if (relationships.length > 0) {
    lines.push('\nRELATIONSHIPS:');
    relationships.slice(0, 30).forEach((r) => {
      const src = entities.find((e) => e.id === r.source)?.name || r.source;
      const tgt = entities.find((e) => e.id === r.target)?.name || r.target;
      lines.push(`- ${src} -> ${r.type.replace(/_/g, ' ').toLowerCase()} -> ${tgt}${r.description ? ` (${r.description})` : ''}`);
    });
  }

  if (evidence.length > 0) {
    lines.push('\nEVIDENCE:');
    evidence.slice(0, 30).forEach((e) => lines.push(`- [${e.type}] ${e.summary}`));
  }

  if (events.length > 0) {
    lines.push('\nTIMELINE:');
    [...events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 30).forEach((e) => {
      lines.push(`- ${e.date || 'undated'}: ${e.title} — ${e.description}`);
    });
  }

  return lines.join('\n');
}

export function answerCaseQuestion(question: string, bundle: CaseBundle): string {
  const q = norm(question.trim());
  const { case: c, entities, relationships, evidence, events } = bundle;

  if (!q) return "Ask me anything about this case — the people involved, evidence, timeline, or status.";

  if (!c) return "I don't have a case loaded to answer questions about.";

  // Greetings
  if (/^(hi|hello|hey)\b/.test(q)) {
    return `Hi! I'm the case assistant for ${c.name}. Ask me about the people involved, evidence, timeline, locations, or overall status.`;
  }

  // Specific entity lookup — check this first so "who is X" style questions
  // get a focused answer instead of the generic people list.
  const mentioned = findEntityMentioned(question, entities);
  if (mentioned && /\b(who is|tell me about|what about|details on|info on|information on)\b/.test(q)) {
    return describeEntity(mentioned, bundle);
  }
  if (mentioned && !/\b(evidence|timeline|event|location|status)\b/.test(q)) {
    return describeEntity(mentioned, bundle);
  }

  // Case status / summary
  if (/\b(status|summary|overview|about this case|what is this case)\b/.test(q)) {
    return [
      `${c.name} (${c.id})`,
      `Category: ${c.crimeCategory || 'Not specified'}`,
      `Location: ${c.districtOrCity}, ${c.state}`,
      `Incident window: ${formatDate(c.incidentStart)}${c.incidentEnd && c.incidentEnd !== c.incidentStart ? ` – ${formatDate(c.incidentEnd)}` : ''}`,
      `Status: ${c.status || 'Unknown'}`,
      `This case has ${entities.filter((e) => e.type !== 'case').length} recorded entities, ${relationships.length} relationships, ${evidence.length} pieces of evidence, and ${events.length} timeline events.`,
    ].join('\n');
  }

  // Accused / suspects
  if (/\b(accused|suspect|perpetrator|arrested)\b/.test(q)) {
    const people = personsByRole(entities, /(accused|suspect|arrest|convict|chargesheet)/);
    if (people.length === 0) return 'No individuals are recorded with an accused/suspect role in this case.';
    return `Accused / suspects recorded in this case:\n` + people.map((p) => `• ${p.name}${p.alias ? ` (alias: ${p.alias})` : ''} — ${String(p.metadata?.legalStatus || p.description || 'role: accused')}`).join('\n');
  }

  // Victims
  if (/\b(victim|survivor|complainant)\b/.test(q)) {
    const people = personsByRole(entities, /(victim|survivor|complainant)/);
    if (people.length === 0) return 'No individuals are recorded with a victim/survivor/complainant role in this case.';
    return `Victims / complainants recorded in this case:\n` + people.map((p) => `• ${p.name}${p.alias ? ` (alias: ${p.alias})` : ''}`).join('\n');
  }

  // People in general
  if (/\b(people|persons|individuals|who is involved|who was involved)\b/.test(q)) {
    const people = entities.filter((e) => e.type === 'person');
    if (people.length === 0) return 'No people are recorded for this case.';
    return `People recorded in this case (${people.length}):\n` + people.map((p) => `• ${p.name}${p.alias ? ` (alias: ${p.alias})` : ''} — ${p.description || 'role unspecified'}`).join('\n');
  }

  // Organizations
  if (/\b(organi[sz]ation|agency|agencies|police|ngo|department)\b/.test(q)) {
    const orgs = entities.filter((e) => e.type === 'organization');
    if (orgs.length === 0) return 'No organizations are recorded for this case.';
    return `Organizations involved in this case:\n` + orgs.map((o) => `• ${o.name} — ${o.description || 'type unspecified'}`).join('\n');
  }

  // Locations
  if (/\b(location|place|where|city|address)\b/.test(q)) {
    const locs = entities.filter((e) => e.type === 'location');
    if (locs.length === 0) return 'No specific locations are recorded for this case beyond the district/state on file.';
    return `Locations linked to this case:\n` + locs.map((l) => `• ${l.name}${l.metadata?.city ? ` (${l.metadata.city})` : ''}${l.metadata?.roleInCase ? ` — ${l.metadata.roleInCase}` : ''}`).join('\n');
  }

  // Evidence
  if (/\b(evidence|proof|exhibit|forensic|fsl|cctv|witness statement)\b/.test(q)) {
    if (evidence.length === 0) return 'No evidence has been recorded for this case yet.';
    return `Evidence recorded in this case (${evidence.length} items):\n` + evidence.slice(0, 12).map((e) => `• [${e.type}] ${e.summary}`).join('\n') + (evidence.length > 12 ? `\n…and ${evidence.length - 12} more. Open the Evidence tab for the full list.` : '');
  }

  // Timeline / events
  if (/\b(timeline|events?|what happened|when did|history|chronology)\b/.test(q)) {
    if (events.length === 0) return 'No timeline events have been recorded for this case yet.';
    const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
    return `Timeline of this case (${events.length} events):\n` + sorted.slice(0, 12).map((e) => `• ${formatDate(e.date)} — ${e.title}: ${e.description}`).join('\n') + (events.length > 12 ? `\n…and ${events.length - 12} more. Open the Timeline tab for the full list.` : '');
  }

  // Relationships / network
  if (/\b(relationship|connected|connection|network|link between)\b/.test(q)) {
    if (relationships.length === 0) return 'No relationships have been recorded between entities in this case yet.';
    return `This case's network has ${relationships.length} recorded relationships. Notable ones:\n` +
      relationships.slice(0, 10).map((r) => {
        const src = entities.find((e) => e.id === r.source)?.name || r.source;
        const tgt = entities.find((e) => e.id === r.target)?.name || r.target;
        return `• ${src} → ${r.type.replace(/_/g, ' ').toLowerCase()} → ${tgt}`;
      }).join('\n');
  }

  // Counts
  if (/\bhow many\b/.test(q)) {
    if (/\bperson|people|suspect|accused|victim/.test(q)) return `There are ${entities.filter((e) => e.type === 'person').length} people recorded in this case.`;
    if (/\bevidence\b/.test(q)) return `There are ${evidence.length} pieces of evidence recorded in this case.`;
    if (/\bevent|timeline\b/.test(q)) return `There are ${events.length} timeline events recorded in this case.`;
    if (/\brelationship|connection\b/.test(q)) return `There are ${relationships.length} relationships recorded in this case.`;
    if (/\borganization|agency\b/.test(q)) return `There are ${entities.filter((e) => e.type === 'organization').length} organizations recorded in this case.`;
    if (/\blocation\b/.test(q)) return `There are ${entities.filter((e) => e.type === 'location').length} locations recorded in this case.`;
  }

  if (mentioned) return describeEntity(mentioned, bundle);

  // Fallback: free-text search across everything
  const terms = q.split(/\s+/).filter((t) => t.length > 3);
  const hits: string[] = [];
  if (terms.length > 0) {
    entities.forEach((e) => {
      const haystack = norm(`${e.name} ${e.description || ''} ${Object.values(e.metadata || {}).join(' ')}`);
      if (terms.some((t) => haystack.includes(t))) hits.push(`• ${e.name} (${e.type}) — ${e.description || 'no description'}`);
    });
    evidence.forEach((e) => {
      if (terms.some((t) => norm(`${e.type} ${e.summary}`).includes(t))) hits.push(`• Evidence [${e.type}]: ${e.summary}`);
    });
    events.forEach((e) => {
      if (terms.some((t) => norm(`${e.title} ${e.description}`).includes(t))) hits.push(`• Event (${formatDate(e.date)}): ${e.title} — ${e.description}`);
    });
  }

  if (hits.length > 0) {
    return `Here's what I found related to your question:\n` + hits.slice(0, 10).join('\n');
  }

  return `I couldn't find anything specific about that in ${c.name}. Try asking about the people involved, evidence, timeline, locations, or overall case status.`;
}

function describeEntity(entity: Entity, bundle: CaseBundle): string {
  const { relationships, evidence, entities } = bundle;
  const lines: string[] = [];
  lines.push(`${entity.name}${entity.alias ? ` (alias: ${entity.alias})` : ''} — ${entity.type}`);
  if (entity.description) lines.push(entity.description);
  if (entity.metadata) {
    Object.entries(entity.metadata).forEach(([k, v]) => {
      lines.push(`${k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}: ${v}`);
    });
  }

  const related = relatedEntitiesFor(entity.id, relationships, entities);
  if (related.length > 0) {
    lines.push(`Connected to: ${related.map((r) => r.name).join(', ')}`);
  }

  const relatedEvidence = evidence.filter((e) => e.entityIds.includes(entity.id));
  if (relatedEvidence.length > 0) {
    lines.push(`Related evidence: ${relatedEvidence.map((e) => e.type).join(', ')}`);
  }

  return lines.join('\n');
}
