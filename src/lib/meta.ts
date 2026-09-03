import type { EntityType, EntityRole, ThreatLevel } from '@/types';

export const ENTITY_TYPE_META: Record<
  EntityType,
  { label: string; color: string; shape: string; icon: string; bgClass: string; textClass: string; borderClass: string }
> = {
  case: {
    label: 'Case',
    color: '#EAB308', // Gold — the investigation hub node
    shape: 'star',
    icon: 'Briefcase',
    bgClass: 'bg-yellow-500/10',
    textClass: 'text-yellow-400',
    borderClass: 'border-yellow-500/30',
  },
  person: {
    label: 'Person',
    color: '#38BDF8', // Ice blue / sky
    shape: 'ellipse',
    icon: 'User',
    bgClass: 'bg-sky-500/10',
    textClass: 'text-sky-400',
    borderClass: 'border-sky-500/30',
  },
  location: {
    label: 'Location',
    color: '#34D399', // Emerald
    shape: 'diamond',
    icon: 'MapPin',
    bgClass: 'bg-emerald-500/10',
    textClass: 'text-emerald-400',
    borderClass: 'border-emerald-500/30',
  },
  phone: {
    label: 'Phone',
    color: '#F472B6', // Pink
    shape: 'rectangle',
    icon: 'Phone',
    bgClass: 'bg-pink-500/10',
    textClass: 'text-pink-400',
    borderClass: 'border-pink-500/30',
  },
  vehicle: {
    label: 'Vehicle',
    color: '#A78BFA', // Violet
    shape: 'round-rectangle',
    icon: 'Truck',
    bgClass: 'bg-violet-500/10',
    textClass: 'text-violet-400',
    borderClass: 'border-violet-500/30',
  },
  account: {
    label: 'Account',
    color: '#FBBF24', // Amber
    shape: 'ellipse',
    icon: 'CreditCard',
    bgClass: 'bg-amber-500/10',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-500/30',
  },
  organization: {
    label: 'Organization',
    color: '#FB923C', // Orange
    shape: 'hexagon',
    icon: 'Building2',
    bgClass: 'bg-orange-500/10',
    textClass: 'text-orange-400',
    borderClass: 'border-orange-500/30',
  },
  event: {
    label: 'Event',
    color: '#E879F9', // Fuchsia
    shape: 'diamond',
    icon: 'Calendar',
    bgClass: 'bg-fuchsia-500/10',
    textClass: 'text-fuchsia-400',
    borderClass: 'border-fuchsia-500/30',
  },
  communication: {
    label: 'Communication',
    color: '#2DD4BF', // Teal
    shape: 'round-rectangle',
    icon: 'MessageSquare',
    bgClass: 'bg-teal-500/10',
    textClass: 'text-teal-400',
    borderClass: 'border-teal-500/30',
  },
};

// ─── Role colours for person nodes ─────────────────────────────
// These drive the ring colour around person node sprites in the 3D graph.
export const ROLE_COLORS: Record<EntityRole, string> = {
  suspect:   '#F43F5E', // rose
  witness:   '#38BDF8', // sky
  victim:    '#94A3B8', // slate
  associate: '#FBBF24', // amber
  unknown:   '#6B7280', // gray
};

// ─── Relationship visuals ──────────────────────────────────────
// Real relationship_type values (ACCUSED_IN, INVESTIGATES, ARRESTED_AT,
// HAS_LOCATION, SUPPORTS...) aren't a fixed enum we control — the
// dataset can contain any of ~20 distinct values today and more in a
// future export. Rather than hardcode a lookup table per exact value
// (which would silently mis-style anything new), we bucket by keyword
// into a handful of semantic categories and derive a label from the
// raw type text itself. Nothing here is invented — the displayed label
// is always the real relationship_type, just title-cased.
export interface RelationshipVisual {
  label: string;
  color: string;
  lineStyle: 'solid' | 'dashed' | 'dotted';
}

function titleCase(raw: string): string {
  return raw
    .replace(/_/g, ' ')
    .toLowerCase()
    .split(' ')
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export function getRelationshipVisual(rawType: string): RelationshipVisual {
  const t = (rawType || '').toUpperCase();
  const label = titleCase(rawType || 'Connected To');

  // Legal role of a person/org within the case
  if (/(ACCUSED|VICTIM|SURVIVOR|COMPLAINANT|CONVICTED|CHARGESHEETED|ARRESTED_IN|SUSPECTED_OF)/.test(t)) {
    return { label, color: '#F43F5E', lineStyle: 'solid' }; // rose
  }
  // Investigating body / judicial process
  if (/(INVESTIGAT|LED_SIT|HEARS|HEARD|WITNESSED)/.test(t)) {
    return { label, color: '#38BDF8', lineStyle: 'solid' }; // sky
  }
  // Communication / transaction
  if (/(COMMUNICATED|TRANSACTED|CALLED|TRANSFERRED|MESSAGED)/.test(t)) {
    return { label, color: '#2DD4BF', lineStyle: 'solid' }; // teal — directional
  }
  // Social / organisational ties
  if (/(ASSOCIATE|FAMILY|EMPLOYED|MEMBER|OWNS)/.test(t)) {
    return { label, color: '#A78BFA', lineStyle: 'solid' }; // violet
  }
  // Physical location tie
  if (/(LOCATION|AREA|SCENE|OCCURRED|ARRESTED_AT|PRESENT_AT)/.test(t)) {
    return { label, color: '#34D399', lineStyle: 'dotted' }; // emerald
  }
  // Evidence <-> event linkage
  if (/(SUPPORTS|PART_OF|EXAMINED_IN)/.test(t)) {
    return { label, color: '#FBBF24', lineStyle: 'dashed' }; // amber
  }
  return { label, color: '#94A3B8', lineStyle: 'solid' }; // slate fallback
}

// ─── Case labels ───────────────────────────────────────────────
// Cases come from several sources whose own record keys follow no single
// scheme (24-0817, CASE001, CYB-002, CUSTOM-...). The UI shows one
// sequential label instead, taken from the canonical case order, so the
// list reads 001, 002, 003... and a newly added case simply continues the
// sequence. The underlying `id` is untouched — it is still what every
// entity, relationship and evidence row references.
export function caseLabel(c: { caseNo?: number; id: string }): string {
  return c.caseNo ? `CASE ${String(c.caseNo).padStart(3, '0')}` : c.id;
}

// ─── Evidence visuals ──────────────────────────────────────────
// Same rationale as above: the dataset's evidence "type" is free text
// (e.g. "FSL reports", "DNA profiling", "CCTV footage"). We bucket by
// keyword for a badge colour and a readable bucket name; the full
// original text is always shown as the evidence's title/type.
//
// `label` is what the UI shows. `code` is kept only as a stable key for
// grouping and React keys — three-letter codes like "DIG" or "FIN" mean
// nothing to an officer reading the screen, so they are never rendered.
export interface EvidenceVisual {
  code: string;
  label: string;
  color: string;
}

export function getEvidenceVisual(rawType: string): EvidenceVisual {
  const t = (rawType || '').toLowerCase();

  if (/(dna|forensic|fsl|cfsl|toxicology|skeletal|bone|biological)/.test(t)) {
    return { code: 'FOR', label: 'Forensic', color: '#A78BFA' }; // violet
  }
  if (/(cctv|video|footage)/.test(t)) {
    return { code: 'VID', label: 'Video & CCTV', color: '#34D399' }; // emerald
  }
  if (/(cdr|phone|call|instagram|ip\b|electronic|device|digital|log|server|network|malware|sim\b|laptop|email|whatsapp|chat|social)/.test(t)) {
    return { code: 'DIG', label: 'Digital & communications', color: '#38BDF8' }; // sky
  }
  if (/(witness|statement|identification parade)/.test(t)) {
    return { code: 'TES', label: 'Witness testimony', color: '#FBBF24' }; // amber
  }
  // Financial paper is the single biggest evidence category across the
  // imported bank-fraud cases, so it gets its own bucket instead of being
  // swallowed by DOC and dominating the breakdown chart.
  if (/(financial|transaction|swift|upi|wallet|ledger|bank statement|banking|loan|passbook|audit|account)/.test(t)) {
    return { code: 'FIN', label: 'Financial records', color: '#2DD4BF' }; // teal
  }
  if (/(chargesheet|court|duty roster|property|recovery|subscriber|document|register|declaration|kyc|certificate|undertaking)/.test(t)) {
    return { code: 'DOC', label: 'Documentary', color: '#FB923C' }; // orange
  }
  // Seized/recovered physical items: weapons, vehicles, contraband.
  if (/(weapon|firearm|ammunition|vehicle|narcotic|heroin|drug|contraband|talc|container|physical|remains)/.test(t)) {
    return { code: 'PHY', label: 'Physical & seized items', color: '#E879F9' }; // fuchsia
  }
  return { code: 'EVD', label: 'Other evidence', color: '#94A3B8' }; // slate fallback
}

// ─── Event visuals ──────────────────────────────────────────────
// Real event_type values (e.g. "Complaint/FIR", "SIT formed", "Arrest
// wave", "Conviction") bucketed the same way for the Timeline's icon
// and category-filter chips.
export interface EventVisual {
  icon: 'FileText' | 'Search' | 'Lock' | 'AlertTriangle' | 'Gavel';
  colorClass: string;
}

export function getEventVisual(rawCategory: string): EventVisual {
  const t = (rawCategory || '').toLowerCase();

  if (/(complaint|fir)/.test(t)) {
    return { icon: 'FileText', colorClass: 'text-rose-400 bg-rose-400/10 border-rose-400/30' };
  }
  if (/(sit|chargesheet|investigat|report|cognisance)/.test(t)) {
    return { icon: 'Search', colorClass: 'text-sky-400 bg-sky-400/10 border-sky-400/30' };
  }
  if (/(arrest)/.test(t)) {
    return { icon: 'Lock', colorClass: 'text-amber-400 bg-amber-400/10 border-amber-400/30' };
  }
  if (/(conviction|sentence|trial|court)/.test(t)) {
    return { icon: 'Gavel', colorClass: 'text-violet-400 bg-violet-400/10 border-violet-400/30' };
  }
  return { icon: 'AlertTriangle', colorClass: 'text-orange-400 bg-orange-400/10 border-orange-400/30' };
}

export const THREAT_LEVEL_META: Record<ThreatLevel, { label: string; color: string; bgClass: string; textClass: string; borderClass: string }> = {
  low: { label: 'LOW', color: '#34D399', bgClass: 'bg-emerald-500/10', textClass: 'text-emerald-400', borderClass: 'border-emerald-500/30' },
  medium: { label: 'MEDIUM', color: '#FBBF24', bgClass: 'bg-amber-500/10', textClass: 'text-amber-400', borderClass: 'border-amber-500/30' },
  high: { label: 'HIGH', color: '#FB923C', bgClass: 'bg-orange-500/10', textClass: 'text-orange-400', borderClass: 'border-orange-500/30' },
  critical: { label: 'CRITICAL', color: '#F43F5E', bgClass: 'bg-rose-500/10', textClass: 'text-rose-400', borderClass: 'border-rose-500/30' },
};

// Formats the dataset's mixed-precision date strings without implying
// false precision: "2025-07" (month only) renders as "Jul 2025", a day
// range like "2025-04-07/11" renders as "Apr 7–11, 2025", and a full
// date renders normally. Returns 'N/A' when no date is available.
export function formatDate(dateStr: string): string {
  if (!dateStr) return 'N/A';

  const rangeMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})\/(\d{2})$/);
  if (rangeMatch) {
    const [, y, m, d1, d2] = rangeMatch;
    const start = new Date(`${y}-${m}-${d1}`);
    if (!isNaN(start.getTime())) {
      const monthLabel = start.toLocaleDateString('en-US', { month: 'short' });
      return `${monthLabel} ${parseInt(d1, 10)}–${parseInt(d2, 10)}, ${y}`;
    }
  }

  if (/^\d{4}-\d{2}$/.test(dateStr)) {
    const d = new Date(`${dateStr}-01`);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
  }

  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}
