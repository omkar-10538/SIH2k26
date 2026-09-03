// ─── Review Queue Store ───────────────────────────────────────────────
// AI extraction output lands here first. Nothing reaches the live graph
// without passing through the review queue (or being manually added).
//
// This is the core human-in-the-loop enforcement: the AI's output is
// treated as a draft, and analysts accept/edit/reject each proposed
// entity and relationship before it touches the live case data.

import type { Entity, Relationship, ReviewItem, ReviewItemStatus } from '@/types';
import { saveIngestedCase, appendToCase, getIngestedCaseData } from './ingestStore';
import type { CaseData } from '@/types';

const REVIEW_KEY = 'nexus_review_queue';

// ─── Read / write ─────────────────────────────────────────────

function readQueue(): ReviewItem[] {
  try {
    const raw = localStorage.getItem(REVIEW_KEY);
    return raw ? (JSON.parse(raw) as ReviewItem[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: ReviewItem[]): boolean {
  try {
    localStorage.setItem(REVIEW_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

// ─── Public API ───────────────────────────────────────────────

/** Get all review items for a specific case. */
export function getReviewQueue(caseId: string): ReviewItem[] {
  return readQueue().filter((item) => item.case_id === caseId && item.status === 'pending');
}

/** Get all pending review items across all cases. */
export function getAllPendingReviews(): ReviewItem[] {
  return readQueue().filter((item) => item.status === 'pending');
}

/** Get total count of pending reviews for a case (for badge display). */
export function getPendingCount(caseId: string): number {
  return getReviewQueue(caseId).length;
}

/** Add proposed items to the review queue (called by the extraction pipeline). */
export function addToReviewQueue(items: ReviewItem[]): boolean {
  const current = readQueue();
  return writeQueue([...current, ...items]);
}

/** Accept a single review item — move its entity/relationship into the live graph. */
export function acceptReviewItem(itemId: string, caseId: string): boolean {
  const all = readQueue();
  const idx = all.findIndex((i) => i.id === itemId);
  if (idx < 0) return false;

  const item = all[idx];
  all[idx] = { ...item, status: 'accepted' as ReviewItemStatus };
  return writeQueue(all);
}

/** Reject a single review item — marks it rejected, doesn't touch the graph. */
export function rejectReviewItem(itemId: string): boolean {
  const all = readQueue();
  const idx = all.findIndex((i) => i.id === itemId);
  if (idx < 0) return false;

  all[idx] = { ...all[idx], status: 'rejected' as ReviewItemStatus };
  return writeQueue(all);
}

/** Edit a review item before accepting — update the proposed entity/relationship. */
export function editReviewItem(itemId: string, updates: {
  entity?: Partial<Entity>;
  relationship?: Partial<Relationship>;
}): boolean {
  const all = readQueue();
  const idx = all.findIndex((i) => i.id === itemId);
  if (idx < 0) return false;

  const item = all[idx];
  if (item.entity && updates.entity) {
    item.entity = { ...item.entity, ...updates.entity };
  }
  if (item.relationship && updates.relationship) {
    item.relationship = { ...item.relationship, ...updates.relationship };
  }
  item.status = 'edited';
  all[idx] = item;
  return writeQueue(all);
}

/** Accept all pending items for a case. */
export function acceptAllForCase(caseId: string): boolean {
  const all = readQueue();
  const updated = all.map((item) =>
    item.case_id === caseId && item.status === 'pending'
      ? { ...item, status: 'accepted' as ReviewItemStatus }
      : item
  );
  return writeQueue(updated);
}

/** Reject all pending items for a case. */
export function rejectAllForCase(caseId: string): boolean {
  const all = readQueue();
  const updated = all.map((item) =>
    item.case_id === caseId && item.status === 'pending'
      ? { ...item, status: 'rejected' as ReviewItemStatus }
      : item
  );
  return writeQueue(updated);
}

/** Accept only high-confidence items (≥ threshold) for a case. */
export function acceptHighConfidence(caseId: string, threshold: number = 0.7): boolean {
  const all = readQueue();
  const updated = all.map((item) => {
    if (item.case_id !== caseId || item.status !== 'pending') return item;
    const conf = item.entity?.confidence ?? item.relationship?.confidence ?? 0;
    if (conf >= threshold) {
      return { ...item, status: 'accepted' as ReviewItemStatus };
    }
    return item;
  });
  return writeQueue(updated);
}

/**
 * Commit all accepted items for a case into the live graph.
 * This is called after the analyst finishes reviewing — accepted entities
 * and relationships are merged into the case's data store.
 */
export function commitAcceptedItems(caseId: string): {
  entities: Entity[];
  relationships: Relationship[];
} {
  const all = readQueue();
  const accepted = all.filter(
    (item) => item.case_id === caseId && (item.status === 'accepted' || item.status === 'edited')
  );

  const entities: Entity[] = [];
  const relationships: Relationship[] = [];

  for (const item of accepted) {
    if (item.kind === 'entity' && item.entity) {
      entities.push({ ...item.entity, verified_by_human: true });
    }
    if (item.kind === 'relationship' && item.relationship) {
      relationships.push({ ...item.relationship, verified_by_human: true });
    }
  }

  // Remove committed items from the queue
  const remaining = all.filter(
    (item) => !(item.case_id === caseId && (item.status === 'accepted' || item.status === 'edited'))
  );
  writeQueue(remaining);

  return { entities, relationships };
}

/** Clear all items (any status) for a case. */
export function clearReviewQueue(caseId: string): boolean {
  const all = readQueue();
  return writeQueue(all.filter((item) => item.case_id !== caseId));
}
