// ─── Document → case extraction ───────────────────────────────────────
// Turns an uploaded case document into a complete CaseData bundle, so an
// ingested file behaves exactly like a built-in case: it gets a network
// graph, a timeline, entities, evidence and a place on the map.
//
// Three engines, in priority order:
//   1. Claude (Anthropic API) — the CaseGraph extraction engine, supports
//      multimodal input (images, PDFs) and returns source_refs + confidence.
//   2. The Groq model (llama-3.3-70b-versatile) — text-only fallback.
//   3. A regex fallback for when no API key is configured.

import type {
  Case, CaseData, Entity, EntityType, Relationship, Evidence, TimelineEvent, Community,
  ReviewItem, SourceRef,
} from '@/types';
import { askGroq, GroqError } from './groq';
import { askClaude, AnthropicError } from './anthropic';

export type ExtractEngine = 'claude' | 'model' | 'rules';

export interface ExtractedPerson { name: string; alias?: string; role?: string; status?: string }
export interface ExtractedOrg { name: string; kind?: string }
export interface ExtractedLocation { name: string; city?: string; state?: string }
export interface ExtractedIdentifier { value: string; note?: string }
export interface ExtractedEvent {
  date?: string; title: string; description?: string; category?: string; involves?: string[];
}
export interface ExtractedEvidence {
  type?: string; title: string; summary?: string; date?: string; relatesTo?: string[];
}
export interface ExtractedRelationship { from: string; to: string; type?: string; description?: string }

export interface ExtractedCase {
  name: string;
  state?: string;
  districtOrCity?: string;
  crimeCategory?: string;
  incidentStart?: string;
  incidentEnd?: string;
  status?: string;
  summary?: string;
  people: ExtractedPerson[];
  organizations: ExtractedOrg[];
  locations: ExtractedLocation[];
  vehicles: ExtractedIdentifier[];
  phones: ExtractedIdentifier[];
  accounts: ExtractedIdentifier[];
  events: ExtractedEvent[];
  evidence: ExtractedEvidence[];
  relationships: ExtractedRelationship[];
}

export interface ExtractionResult {
  engine: ExtractEngine;
  data: ExtractedCase;
  /** Anything the caller should show the user before they commit. */
  warnings: string[];
}

// ─── File reading ─────────────────────────────────────────────────────

export const ACCEPTED_EXTENSIONS = ['.docx', '.txt', '.md', '.csv', '.json', '.pdf', '.png', '.jpg', '.jpeg'];
export const MAX_FILE_BYTES = 16 * 1024 * 1024;

export function isAcceptedFile(name: string): boolean {
  return ACCEPTED_EXTENSIONS.some((ext) => name.toLowerCase().endsWith(ext));
}

// ── .docx reader, with no dependencies ───────────────────────────────
// A .docx is a ZIP archive whose `word/document.xml` holds the text. Every
// modern browser can inflate a raw deflate stream via DecompressionStream,
// so the ~90 lines below replace a 150 KB library AND, more importantly,
// remove an `npm install` step — one less thing that can be missing when
// the app is run on another machine.

const SIG_EOCD = 0x06054b50;
const SIG_CENTRAL = 0x02014b50;

interface ZipEntry { name: string; method: number; size: number; offset: number }

function findEocd(view: DataView): number {
  // The end-of-central-directory record sits in the last 64 KB, after a
  // variable-length comment, so it has to be scanned for backwards.
  const min = Math.max(0, view.byteLength - 0x10000 - 22);
  for (let i = view.byteLength - 22; i >= min; i--) {
    if (view.getUint32(i, true) === SIG_EOCD) return i;
  }
  return -1;
}

function readCentralDirectory(buf: ArrayBuffer): ZipEntry[] {
  const view = new DataView(buf);
  const eocd = findEocd(view);
  if (eocd < 0) throw new Error('Not a valid .docx file (no ZIP directory found).');

  const count = view.getUint16(eocd + 10, true);
  let p = view.getUint32(eocd + 16, true);
  if (p === 0xffffffff) throw new Error('ZIP64 .docx files are not supported — re-save the document.');

  const dec = new TextDecoder();
  const out: ZipEntry[] = [];
  for (let i = 0; i < count && p + 46 <= view.byteLength; i++) {
    if (view.getUint32(p, true) !== SIG_CENTRAL) break;
    const method = view.getUint16(p + 10, true);
    const size = view.getUint32(p + 20, true);      // compressed size
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const offset = view.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nameLen));
    out.push({ name, method, size, offset });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

async function readZipEntry(buf: ArrayBuffer, entry: ZipEntry): Promise<Uint8Array> {
  const view = new DataView(buf);
  // Local header: name and extra lengths differ from the central directory's,
  // so they must be re-read here to find where the data actually starts.
  const nameLen = view.getUint16(entry.offset + 26, true);
  const extraLen = view.getUint16(entry.offset + 28, true);
  const start = entry.offset + 30 + nameLen + extraLen;
  const raw = new Uint8Array(buf, start, entry.size);

  if (entry.method === 0) return raw;            // stored
  if (entry.method !== 8) {
    throw new Error(`Unsupported compression in .docx (method ${entry.method}).`);
  }
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser cannot unzip .docx files. Paste the text instead.');
  }
  const stream = new Blob([raw as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** WordprocessingML → plain text, preserving paragraph and line breaks. */
function docxXmlToText(xml: string): string {
  return xml
    .replace(/<w:tab\b[^>]*\/?>/g, '\t')
    .replace(/<w:br\b[^>]*\/?>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function readDocx(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const entries = readCentralDirectory(buf);
  const doc = entries.find((e) => e.name === 'word/document.xml');
  if (!doc) throw new Error(`${file.name} does not look like a Word document.`);
  const bytes = await readZipEntry(buf, doc);
  return docxXmlToText(new TextDecoder().decode(bytes));
}

/**
 * Pull plain text out of an uploaded file, in the browser.
 *
 * .doc (the pre-2007 binary format) is deliberately NOT accepted: it is not
 * a ZIP at all, and failing with a clear message beats returning empty text
 * that looks like a failed extraction.
 */
export async function readFileText(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`${file.name} is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is 8 MB.`);
  }
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.doc') && !lower.endsWith('.docx')) {
    throw new Error('Legacy .doc files are not supported — save as .docx and try again.');
  }

  if (lower.endsWith('.docx')) {
    const text = await readDocx(file);
    if (!text.trim()) throw new Error(`${file.name} contained no readable text.`);
    return text;
  }

  const text = await file.text();
  if (!text.trim()) throw new Error(`${file.name} is empty.`);
  return text;
}

// ─── Model extraction ─────────────────────────────────────────────────

const SCHEMA_PROMPT = `You are an investigative analyst building a case record from a source document.

Return ONLY a JSON object, no prose and no markdown fences, in exactly this shape:

{
  "name": "short case title",
  "state": "Indian state or union territory, or empty string if the document does not say",
  "districtOrCity": "district or city, or empty string",
  "crimeCategory": "e.g. Murder, Bank Fraud, Narcotics Trafficking",
  "incidentStart": "YYYY-MM-DD or YYYY-MM or YYYY, or empty string",
  "incidentEnd": "same format, or empty string",
  "status": "current status in the document's own words",
  "summary": "two or three sentences",
  "people": [{"name":"","alias":"","role":"Accused|Victim|Witness|Investigator|Family|Other","status":"e.g. Arrested, Convicted, Deceased, Wanted"}],
  "organizations": [{"name":"","kind":"Investigating agency|Victim organisation|Company|Other"}],
  "locations": [{"name":"","city":"","state":""}],
  "vehicles": [{"value":"registration number","note":""}],
  "phones": [{"value":"phone number","note":"whose, if stated"}],
  "accounts": [{"value":"account or transaction identifier","note":""}],
  "events": [{"date":"YYYY-MM-DD or YYYY-MM or YYYY","title":"short","description":"","category":"Arrest|FIR registered|Seizure|Recovery|Court proceeding|Conviction|Investigation|Incident|Other","involves":["exact names of people/orgs/locations above"]}],
  "evidence": [{"type":"CCTV / video|Forensic / DNA|Call records|Digital device|Digital communications|Financial records|Documentary|Witness statement|Recovered property|Weapon|Vehicle|Narcotics / contraband|System logs|Physical evidence","title":"short","summary":"","date":"","relatesTo":["exact names of people above, only if the document says the item belongs to or concerns them"]}],
  "relationships": [{"from":"exact name","to":"exact name","type":"e.g. ACCUSED_IN, ASSOCIATE_OF, FAMILY_OF, EMPLOYED_BY, CALLED, TRANSFERRED_TO","description":""}]
}

Rules that matter:
- Extract ONLY what the document states. Do not add real-world knowledge about the case.
- Use "" for anything the document does not state. Never invent a date, a state or a status.
- In "involves", "relatesTo" and "relationships", use names EXACTLY as you wrote them in the people/organizations/locations arrays, so they can be matched.
- Only create a relationship where the document actually connects those two parties.
- Prefer fewer, well-supported entries over many speculative ones.`;

function stripFences(s: string): string {
  return s.replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
}

function firstJsonObject(s: string): string {
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  return start !== -1 && end > start ? s.slice(start, end + 1) : s;
}

function arr<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function normaliseModelOutput(raw: unknown, fallbackName: string): ExtractedCase {
  const o = (raw ?? {}) as Record<string, unknown>;
  const ident = (x: unknown): ExtractedIdentifier | null => {
    const r = (x ?? {}) as Record<string, unknown>;
    const value = str(r.value) || str(r.identifier) || str(r.number);
    return value ? { value, note: str(r.note) } : null;
  };
  return {
    name: str(o.name) || fallbackName,
    state: str(o.state),
    districtOrCity: str(o.districtOrCity),
    crimeCategory: str(o.crimeCategory) || 'Uncategorised',
    incidentStart: str(o.incidentStart),
    incidentEnd: str(o.incidentEnd),
    status: str(o.status) || 'Under investigation',
    summary: str(o.summary),
    people: arr<Record<string, unknown>>(o.people)
      .map((p) => ({ name: str(p.name), alias: str(p.alias), role: str(p.role), status: str(p.status) }))
      .filter((p) => p.name),
    organizations: arr<Record<string, unknown>>(o.organizations)
      .map((x) => ({ name: str(x.name), kind: str(x.kind) })).filter((x) => x.name),
    locations: arr<Record<string, unknown>>(o.locations)
      .map((x) => ({ name: str(x.name), city: str(x.city), state: str(x.state) })).filter((x) => x.name),
    vehicles: arr(o.vehicles).map(ident).filter(Boolean) as ExtractedIdentifier[],
    phones: arr(o.phones).map(ident).filter(Boolean) as ExtractedIdentifier[],
    accounts: arr(o.accounts).map(ident).filter(Boolean) as ExtractedIdentifier[],
    events: arr<Record<string, unknown>>(o.events)
      .map((e) => ({
        date: str(e.date), title: str(e.title) || str(e.description).slice(0, 80),
        description: str(e.description), category: str(e.category),
        involves: arr<string>(e.involves).map(str).filter(Boolean),
      })).filter((e) => e.title),
    evidence: arr<Record<string, unknown>>(o.evidence)
      .map((e) => ({
        type: str(e.type), title: str(e.title) || str(e.summary).slice(0, 80),
        summary: str(e.summary), date: str(e.date),
        relatesTo: arr<string>(e.relatesTo).map(str).filter(Boolean),
      })).filter((e) => e.title),
    relationships: arr<Record<string, unknown>>(o.relationships)
      .map((r) => ({ from: str(r.from), to: str(r.to), type: str(r.type) || 'LINKED_TO', description: str(r.description) }))
      .filter((r) => r.from && r.to && r.from !== r.to),
  };
}

// ─── Rules fallback ───────────────────────────────────────────────────

const RX = {
  vehicle: /\b[A-Z]{2}[-\s]?\d{1,2}[-\s]?[A-Z]{1,3}[-\s]?\d{3,4}\b/g,
  phone: /(?:\+91[-\s]?)?[6-9][\dX]{4}[-\s]?[\dX]{5}\b/g,
  amount: /₹\s?[\d,]+(?:\.\d+)?(?:\s?(?:crore|lakh))?/gi,
  account: /\b(?:A\/c|Account|IFSC)[^\dA-Z]{0,4}([A-Z0-9-]{6,})/gi,
  date: /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{4})\b/g,
  fir: /\bFIR\s*(?:No\.?)?\s*([\w/-]+)/i,
};

const MONTHS: Record<string, string> = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

/**
 * Guess personal names from raw text.
 *
 * This is the fallback engine, so it runs on documents full of section
 * headings ("Convictions Secured", "Basic Information") and institution
 * names ("Muthoot Finance Gold"). A naive "two capitalised words in a row"
 * rule tags all of those as people, which looks broken even though the UI
 * labels the output as rules-derived. So: reject any candidate containing a
 * word that belongs to case-file furniture or to an organisation name, and
 * require the remaining tokens to look like name parts.
 */
const NON_NAME_WORDS = new Set([
  // document furniture
  'case', 'report', 'summary', 'information', 'basic', 'executive', 'overview',
  'timeline', 'evidence', 'relationship', 'graph', 'sources', 'status', 'category',
  'current', 'proceedings', 'analysis', 'investigation', 'investigations', 'flow',
  'victim', 'victims', 'accused', 'suspect', 'suspects', 'persons', 'involved',
  'profile', 'incident', 'crime', 'type', 'date', 'location', 'agency', 'agencies',
  'note', 'notes', 'section', 'annexure', 'convictions', 'conviction', 'arrests',
  'recovery', 'recoveries', 'charge', 'sheet', 'sheets', 'trial', 'court', 'courts',
  // institutions and roles
  'police', 'bank', 'finance', 'limited', 'ltd', 'pvt', 'company', 'corporation',
  'bureau', 'department', 'commission', 'committee', 'cell', 'unit', 'branch',
  'district', 'state', 'nagar', 'city', 'india', 'indian', 'national', 'central',
  'inspector', 'officer', 'constable', 'superintendent', 'commissioner', 'judge',
  // common non-name capitalised words
  'gold', 'cash', 'vehicle', 'phone', 'mobile', 'digital', 'physical', 'forensic',
  'the', 'this', 'that', 'these', 'those', 'multiple', 'other', 'others', 'several',
  // place words — without these, "Tondupally Toll Plaza" and "Bhiwandi
  // Warehouse" get filed as people by the fallback engine
  'plaza', 'toll', 'road', 'street', 'marg', 'highway', 'village', 'colony',
  'chowk', 'market', 'port', 'warehouse', 'station', 'hospital', 'university',
  'college', 'school', 'temple', 'mosque', 'church', 'airport', 'terminal',
  'building', 'tower', 'complex', 'area', 'zone', 'region', 'border', 'forest',
]);

function looksLikeName(candidate: string): boolean {
  const tokens = candidate.split(/\s+/);
  if (tokens.length < 2 || tokens.length > 4) return false;
  return tokens.every((t) => {
    const w = t.replace(/[^A-Za-z]/g, '').toLowerCase();
    return w.length >= 2 && !NON_NAME_WORDS.has(w);
  });
}

function guessNames(text: string): string[] {
  const out = new Set<string>();
  // Work line by line and skip anything that reads as a heading, so
  // "4. Persons Involved" never contributes a "person".
  for (const line of text.split(/\r?\n/)) {
    const l = line.trim();
    if (!l || /^\d+[.)]\s/.test(l) || l.length < 8) continue;
    const re = /\b([A-Z][a-z]{2,})(\s+(?:[A-Z][a-z]{2,}|[A-Z]\.)){1,3}\b/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(l))) {
      const full = m[0].trim();
      if (looksLikeName(full)) out.add(full);
    }
  }
  return [...out].slice(0, 25);
}

function extractWithRules(text: string, fallbackName: string): ExtractedCase {
  const uniq = (re: RegExp) => [...new Set(text.match(re) || [])];
  const dates: string[] = [];
  let d: RegExpExecArray | null;
  const dre = new RegExp(RX.date.source, 'g');
  while ((d = dre.exec(text))) {
    dates.push(`${d[3]}-${MONTHS[d[2].toLowerCase()]}-${d[1].padStart(2, '0')}`);
  }
  dates.sort();
  const fir = text.match(RX.fir);

  return {
    name: fir ? `FIR ${fir[1]}` : fallbackName,
    state: '', districtOrCity: '',
    crimeCategory: 'Uncategorised',
    incidentStart: dates[0] || '',
    incidentEnd: dates.length > 1 ? dates[dates.length - 1] : '',
    status: 'Under investigation',
    summary: text.trim().slice(0, 400),
    people: guessNames(text).map((name) => ({ name, role: 'Other', status: '' })),
    organizations: [],
    locations: [],
    vehicles: uniq(RX.vehicle).map((v) => ({ value: v })),
    phones: uniq(RX.phone).map((v) => ({ value: v })),
    accounts: [...uniq(RX.amount), ...uniq(new RegExp(RX.account.source, 'gi'))].map((v) => ({ value: v })),
    events: dates.slice(0, 12).map((date) => ({ date, title: 'Date referenced in document', description: '', involves: [] })),
    evidence: [],
    relationships: [],
  };
}

// ─── CaseGraph extraction prompt (Section 5 of the brief) ────────────

const CASEGRAPH_PROMPT = `You are an information-extraction engine for a criminal investigation case-management
system. You will be given a document (or a chunk of one) from a case file. Your job is
to extract entities and the relationships between them as strict JSON, grounded ONLY in
what the document actually states.

Rules:
1. Extract entities of these types only: person, organization, location, vehicle,
   phone, account, event, communication. If something doesn't clearly fit, omit it
   rather than forcing a type.
2. For each entity, include any aliases/alternate names given in the text.
3. Extract relationships between entities using these types where they fit:
   associate_of, family_of, communicated_with, transacted_with, present_at, owns,
   employed_by, member_of, witnessed, suspected_of, other (with a free-text label).
4. Every entity and every relationship MUST include a source_refs entry with a short
   direct quote or close paraphrase (under 25 words) from the text that justifies it,
   plus the page/section if available. If you cannot point to specific supporting
   text, do not include the entity or relationship.
5. Assign a confidence score (0.0-1.0) to each entity and relationship based on how
   explicit and unambiguous the source text is. Vague or inferred connections should
   score low (e.g., below 0.5), not be silently upgraded to certain.
6. Never speculate beyond the text. Do not infer guilt, motive, or relationships that
   are not stated or very directly implied. If the text is ambiguous about whether two
   mentions refer to the same person, extract them as separate entities and flag it in
   a "needs_review" note rather than merging them yourself.
7. Also extract a case summary with name, state, crime category, dates, and status if stated.
8. Extract every dated occurrence into "events" (this drives the case timeline) and every
   physical/digital item of proof into "evidence". Use the exact entity "label" values from
   the entities array in "involves" and "relatesTo" so they can be matched back.
9. Output ONLY valid JSON matching this shape, no other text:

{
  "case_name": "string",
  "state": "string or empty",
  "district_or_city": "string or empty",
  "crime_category": "string",
  "incident_start": "string or empty",
  "incident_end": "string or empty",
  "status": "string or empty",
  "summary": "string",
  "entities": [
    {
      "temp_id": "string",
      "type": "person|organization|location|vehicle|phone|account|event|communication",
      "label": "string",
      "aliases": ["string"],
      "attributes": {},
      "role": "suspect|witness|victim|associate|unknown|null",
      "confidence": 0.0,
      "source_refs": [{"quote": "string", "location": "string"}]
    }
  ],
  "relationships": [
    {
      "source_temp_id": "string",
      "target_temp_id": "string",
      "type": "associate_of|family_of|communicated_with|transacted_with|present_at|owns|employed_by|member_of|witnessed|suspected_of|other",
      "label_if_other": "string|null",
      "description": "string",
      "confidence": 0.0,
      "timeframe": {"start": "string|null", "end": "string|null"},
      "source_refs": [{"quote": "string", "location": "string"}]
    }
  ],
  "events": [
    {
      "date": "YYYY-MM-DD or YYYY-MM or YYYY, or empty string if undated",
      "title": "short",
      "description": "string",
      "category": "Arrest|FIR registered|Seizure|Recovery|Court proceeding|Conviction|Investigation|Incident|Other",
      "involves": ["exact entity label from the entities array above"],
      "source_refs": [{"quote": "string", "location": "string"}]
    }
  ],
  "evidence": [
    {
      "type": "CCTV / video|Forensic / DNA|Call records|Digital device|Digital communications|Financial records|Documentary|Witness statement|Recovered property|Weapon|Vehicle|Narcotics / contraband|System logs|Physical evidence",
      "title": "short",
      "summary": "string",
      "date": "YYYY-MM-DD or empty string",
      "relatesTo": ["exact entity label from the entities array above"],
      "source_refs": [{"quote": "string", "location": "string"}]
    }
  ],
  "needs_review": ["string — anything ambiguous a human should double check"]
}`;

// ─── Claude extraction ────────────────────────────────────────────────

interface ClaudeExtractionResult {
  case_name?: string;
  state?: string;
  district_or_city?: string;
  crime_category?: string;
  incident_start?: string;
  incident_end?: string;
  status?: string;
  summary?: string;
  entities: Array<{
    temp_id: string;
    type: string;
    label: string;
    aliases?: string[];
    attributes?: Record<string, unknown>;
    role?: string;
    confidence: number;
    source_refs: Array<{ quote: string; location: string }>;
  }>;
  relationships: Array<{
    source_temp_id: string;
    target_temp_id: string;
    type: string;
    label_if_other?: string;
    description?: string;
    confidence: number;
    timeframe?: { start: string | null; end: string | null };
    source_refs: Array<{ quote: string; location: string }>;
  }>;
  events?: Array<{
    date?: string;
    title?: string;
    description?: string;
    category?: string;
    involves?: string[];
    source_refs?: Array<{ quote: string; location: string }>;
  }>;
  evidence?: Array<{
    type?: string;
    title?: string;
    summary?: string;
    date?: string;
    relatesTo?: string[];
    source_refs?: Array<{ quote: string; location: string }>;
  }>;
  needs_review?: string[];
}

function claudeOutputToExtractedCase(raw: ClaudeExtractionResult, fallbackName: string): ExtractedCase {
  // The model refers to relationship endpoints by temp_id ("e1", "p2"),
  // but buildCaseData() resolves endpoints by NAME against the entities it
  // just created. Without this translation every extracted relationship
  // silently failed to resolve and was dropped from the graph.
  const labelOf = new Map(raw.entities.map((e) => [e.temp_id, e.label]));
  const toLabel = (tempId: string): string => labelOf.get(tempId) || tempId;

  // Events come from the dedicated "events" array. Older/looser model
  // output sometimes puts them in `entities` as type "event" instead, so
  // fall back to those rather than showing an empty timeline.
  const eventsFromArray = (raw.events || [])
    .map((e) => ({
      date: e.date || '',
      title: e.title || (e.description || '').slice(0, 80),
      description: e.description || '',
      category: e.category || '',
      involves: (e.involves || []).filter(Boolean),
    }))
    .filter((e) => e.title);

  const eventsFromEntities = raw.entities
    .filter((e) => e.type === 'event')
    .map((e) => ({ date: '', title: e.label, description: '', category: '', involves: [] as string[] }));

  return {
    name: raw.case_name || fallbackName,
    state: raw.state || '',
    districtOrCity: raw.district_or_city || '',
    crimeCategory: raw.crime_category || 'Uncategorised',
    incidentStart: raw.incident_start || '',
    incidentEnd: raw.incident_end || '',
    status: raw.status || 'Under investigation',
    summary: raw.summary || '',
    people: raw.entities.filter((e) => e.type === 'person').map((e) => ({
      name: e.label,
      alias: e.aliases?.[0] || '',
      role: e.role || 'Other',
      status: '',
    })),
    organizations: raw.entities.filter((e) => e.type === 'organization').map((e) => ({
      name: e.label,
      kind: (e.attributes as any)?.kind || 'Organisation',
    })),
    locations: raw.entities.filter((e) => e.type === 'location').map((e) => ({
      name: e.label,
      city: (e.attributes as any)?.city || '',
      state: (e.attributes as any)?.state || '',
    })),
    vehicles: raw.entities.filter((e) => e.type === 'vehicle').map((e) => ({
      value: e.label,
      note: e.aliases?.[0] || '',
    })),
    phones: raw.entities.filter((e) => e.type === 'phone').map((e) => ({
      value: e.label,
      note: e.aliases?.[0] || '',
    })),
    accounts: raw.entities.filter((e) => e.type === 'account').map((e) => ({
      value: e.label,
      note: e.aliases?.[0] || '',
    })),
    events: eventsFromArray.length ? eventsFromArray : eventsFromEntities,
    evidence: (raw.evidence || [])
      .map((e) => ({
        type: e.type || '',
        title: e.title || (e.summary || '').slice(0, 80),
        summary: e.summary || '',
        date: e.date || '',
        relatesTo: (e.relatesTo || []).filter(Boolean),
      }))
      .filter((e) => e.title),
    relationships: raw.relationships.map((r) => ({
      from: toLabel(r.source_temp_id),
      to: toLabel(r.target_temp_id),
      type: r.type?.toUpperCase().replace(/ /g, '_') || 'LINKED_TO',
      description: r.description || '',
    })),
  };
}

// ─── Public entry point ───────────────────────────────────────────────

export async function extractFromText(text: string, fallbackName: string): Promise<ExtractionResult & { claudeRaw?: ClaudeExtractionResult }> {
  const warnings: string[] = [];
  const trimmed = text.length > 24000 ? text.slice(0, 24000) : text;
  if (text.length > 24000) {
    warnings.push('Document was truncated to the first ~24,000 characters before extraction.');
  }

  let claudeConfigured = true;
  let groqConfigured = true;

  const noteState = (state: string) => {
    if (!state) {
      warnings.push('No state was stated in the document, so this case will show as unplaced on the map until you set one.');
    }
  };

  // Engine priority: Groq first, Claude second, rules last. Both keys live
  // server-side (server/llm-proxy.ts), so there is nothing to check
  // client-side before trying — each step just attempts the call and reads
  // the proxy's response to decide whether to fall through.

  // 1. Groq on the full CaseGraph schema — same prompt Claude gets, so a
  // Groq extraction also carries source quotes, confidence scores,
  // needs_review notes, timeline events and evidence.
  try {
    const reply = await askGroq(
      [
        { role: 'system', content: CASEGRAPH_PROMPT },
        { role: 'user', content: `SOURCE DOCUMENT:\n\n${trimmed}` },
      ],
      { temperature: 0, maxTokens: 8000 },
    );
    const parsed = JSON.parse(firstJsonObject(stripFences(reply))) as ClaudeExtractionResult;
    if (!Array.isArray(parsed.entities)) throw new SyntaxError('no entities array');
    parsed.relationships = Array.isArray(parsed.relationships) ? parsed.relationships : [];
    const data = claudeOutputToExtractedCase(parsed, fallbackName);
    if (parsed.needs_review?.length) {
      warnings.push(...parsed.needs_review.map((n) => `⚠ ${n}`));
    }
    if (!data.people.length && !data.events.length && !data.relationships.length) {
      throw new SyntaxError('empty extraction');
    }
    noteState(data.state || '');
    return { engine: 'model', data, warnings, claudeRaw: parsed };
  } catch (err) {
    if (err instanceof GroqError && err.notConfigured) {
      groqConfigured = false;
    } else {
      const why = err instanceof GroqError ? err.message
        : err instanceof SyntaxError ? `the model did not return usable JSON (${err.message})`
        : (err as Error).message;
      warnings.push(`Groq structured extraction failed (${why}) — retrying on the simpler schema.`);

      // 1b. Same engine, simpler schema. Worth one retry before giving up
      // on AI entirely: it has no citations, but it still beats the regex
      // fallback, and this is the likely path when no Claude key is set.
      try {
        const reply = await askGroq(
          [
            { role: 'system', content: SCHEMA_PROMPT },
            { role: 'user', content: `SOURCE DOCUMENT:\n\n${trimmed}` },
          ],
          { temperature: 0, maxTokens: 4000 },
        );
        const parsed = JSON.parse(firstJsonObject(stripFences(reply)));
        const data = normaliseModelOutput(parsed, fallbackName);
        if (!data.people.length && !data.events.length && !data.evidence.length) {
          warnings.push('The model returned an empty extraction — check the document actually contains case detail.');
        }
        warnings.push('Extracted without source citations — the structured pass failed, so per-item source quotes are unavailable for this document.');
        noteState(data.state || '');
        return { engine: 'model', data, warnings };
      } catch (retryErr) {
        const retryWhy = retryErr instanceof GroqError ? retryErr.message
          : retryErr instanceof SyntaxError ? 'the model did not return valid JSON'
          : (retryErr as Error).message;
        warnings.push(`Groq retry also failed (${retryWhy}) — trying Claude.`);
      }
    }
  }

  // 2. Claude on the same CaseGraph schema.
  try {
    const reply = await askClaude(
      [{ role: 'user', content: `SOURCE DOCUMENT:\n\n${trimmed}` }],
      { systemPrompt: CASEGRAPH_PROMPT, temperature: 0, maxTokens: 4096 },
    );
    const parsed = JSON.parse(firstJsonObject(stripFences(reply))) as ClaudeExtractionResult;
    const data = claudeOutputToExtractedCase(parsed, fallbackName);
    if (parsed.needs_review?.length) {
      warnings.push(...parsed.needs_review.map((n) => `⚠ ${n}`));
    }
    if (!data.people.length && !data.events.length && !data.relationships.length) {
      warnings.push('Claude returned an empty extraction — check the document actually contains case detail.');
    }
    noteState(data.state || '');
    return { engine: 'claude', data, warnings, claudeRaw: parsed };
  } catch (err) {
    if (err instanceof AnthropicError && err.notConfigured) {
      claudeConfigured = false;
    } else {
      const why = err instanceof AnthropicError ? err.message
        : err instanceof SyntaxError ? 'Claude did not return valid JSON'
        : (err as Error).message;
      warnings.push(`Claude extraction failed (${why}) — fell back to the rules engine.`);
    }
  }

  // 3. Regex fallback
  if (!claudeConfigured && !groqConfigured) {
    warnings.push('No AI API key configured on the server. Using rules engine only — add GROQ_API_KEY or ANTHROPIC_API_KEY to .env and restart the dev server for full extraction.');
  }
  return { engine: 'rules', data: extractWithRules(trimmed, fallbackName), warnings };
}

// ─── Extraction → ReviewItems ─────────────────────────────────────────
// Converts Claude's raw extraction output into ReviewItem objects for the
// review queue. This is the bridge between extraction and the live graph.

export function extractionToReviewItems(
  claudeRaw: ClaudeExtractionResult,
  caseId: string,
  documentId?: string,
): ReviewItem[] {
  const items: ReviewItem[] = [];
  const now = new Date().toISOString();

  // Entities
  for (const e of claudeRaw.entities) {
    const sourceRefs: SourceRef[] = (e.source_refs || []).map((sr) => ({
      document_id: documentId,
      location: sr.location || '',
      quote: sr.quote || '',
    }));

    const entity: Entity = {
      id: `${caseId}-RV-${e.temp_id}`,
      name: e.label,
      type: e.type as EntityType,
      alias: e.aliases?.[0],
      aliases: e.aliases || [],
      description: '',
      metadata: e.attributes as Record<string, string | number> || {},
      role: (['suspect', 'witness', 'victim', 'associate', 'unknown'].includes(e.role || '')
        ? e.role as any : 'unknown'),
      confidence: e.confidence ?? 0.5,
      source_refs: sourceRefs,
      verified_by_human: false,
    };

    items.push({
      id: `rv-e-${caseId}-${e.temp_id}`,
      case_id: caseId,
      document_id: documentId,
      kind: 'entity',
      status: 'pending',
      entity,
      needs_review_notes: [],
      created_at: now,
    });
  }

  // Relationships
  for (const r of claudeRaw.relationships) {
    const sourceRefs: SourceRef[] = (r.source_refs || []).map((sr) => ({
      document_id: documentId,
      location: sr.location || '',
      quote: sr.quote || '',
    }));

    // Resolve temp_ids to entity review IDs
    const sourceEntity = claudeRaw.entities.find((e) => e.temp_id === r.source_temp_id);
    const targetEntity = claudeRaw.entities.find((e) => e.temp_id === r.target_temp_id);

    const relationship: Relationship = {
      id: `${caseId}-RV-R-${r.source_temp_id}-${r.target_temp_id}`,
      source: `${caseId}-RV-${r.source_temp_id}`,
      target: `${caseId}-RV-${r.target_temp_id}`,
      type: r.type?.toUpperCase().replace(/ /g, '_') || 'LINKED_TO',
      frequency: 1,
      confidence: r.confidence ?? 0.5,
      firstObserved: r.timeframe?.start || '',
      lastObserved: r.timeframe?.end || '',
      sourceType: 'AI extraction',
      evidenceIds: [],
      description: r.description || `${sourceEntity?.label || r.source_temp_id} → ${targetEntity?.label || r.target_temp_id}`,
      source_refs: sourceRefs,
      timeframe: r.timeframe || undefined,
      verified_by_human: false,
    };

    items.push({
      id: `rv-r-${caseId}-${r.source_temp_id}-${r.target_temp_id}`,
      case_id: caseId,
      document_id: documentId,
      kind: 'relationship',
      status: 'pending',
      relationship,
      needs_review_notes: [],
      created_at: now,
    });
  }

  // Add needs_review flags to all items
  if (claudeRaw.needs_review?.length) {
    for (const item of items) {
      item.needs_review_notes = claudeRaw.needs_review;
    }
  }

  return items;
}

// ─── ExtractedCase → CaseData ─────────────────────────────────────────

const COMMUNITY_COLORS = ['#38BDF8', '#F472B6', '#34D399', '#FB923C'];

function slug(name: string): string {
  return name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 20) || 'CASE';
}

function roleRelType(role: string): string {
  const r = role.toLowerCase();
  if (r.includes('accus') || r.includes('suspect')) return 'ACCUSED_IN';
  if (r.includes('victim')) return 'VICTIM_IN';
  if (r.includes('witness')) return 'WITNESS_IN';
  if (r.includes('investigat') || r.includes('officer')) return 'INVESTIGATES';
  if (r.includes('family')) return 'RELATED_TO';
  return 'LINKED_TO';
}

/**
 * Build the full bundle. Every entity is joined back to the case hub so the
 * graph is never disconnected, and any relationship/event/evidence link the
 * extraction asserted is added on top by name.
 */
export function buildCaseData(x: ExtractedCase, existingIds: string[] = []): CaseData {
  let id = `ING-${slug(x.name)}`;
  let n = 1;
  while (existingIds.includes(id)) id = `ING-${slug(x.name)}-${n++}`;

  const caseObj: Case = {
    id,
    name: x.name,
    state: x.state || '',
    districtOrCity: x.districtOrCity || '',
    crimeCategory: x.crimeCategory || 'Uncategorised',
    incidentStart: x.incidentStart || '',
    incidentEnd: x.incidentEnd || '',
    status: x.status || 'Under investigation',
  };

  const entities: Entity[] = [{
    id, name: x.name, type: 'case', description: x.crimeCategory,
    metadata: {
      state: x.state || 'Not stated in source',
      district: x.districtOrCity || 'Not stated in source',
      status: caseObj.status,
      summary: x.summary || '',
      origin: 'Extracted from an uploaded document',
    },
  }];
  const relationships: Relationship[] = [];
  const byName = new Map<string, string>();

  const addEntity = (name: string, type: EntityType, description: string,
                     metadata: Record<string, string | number>, relType: string) => {
    const key = name.trim().toLowerCase();
    if (!key || byName.has(key)) return;
    const eid = `${id}-${type[0].toUpperCase()}${entities.length}`;
    entities.push({ id: eid, name, type, description, metadata });
    byName.set(key, eid);
    relationships.push({
      id: `${id}-R${relationships.length + 1}`, source: eid, target: id, type: relType,
      frequency: 1, confidence: 1, firstObserved: caseObj.incidentStart, lastObserved: caseObj.incidentEnd,
      sourceType: 'Extracted document', evidenceIds: [], description,
    });
  };

  const accused: string[] = [], victims: string[] = [], agencies: string[] = [];
  for (const p of x.people) {
    addEntity(p.name, 'person', p.role || 'Person of interest',
      { role: p.role || '', status: p.status || '', alias: p.alias || '' }, roleRelType(p.role || ''));
    const eid = byName.get(p.name.trim().toLowerCase());
    if (!eid) continue;
    const r = (p.role || '').toLowerCase();
    if (r.includes('victim')) victims.push(eid);
    else if (r.includes('investigat')) agencies.push(eid);
    else accused.push(eid);
  }
  for (const o of x.organizations) {
    const kind = o.kind || 'Organisation';
    addEntity(o.name, 'organization', kind, { role: kind },
      /agency|police|bureau/i.test(kind) ? 'INVESTIGATES' : 'LINKED_TO');
    const eid = byName.get(o.name.trim().toLowerCase());
    if (eid && /agency|police|bureau/i.test(kind)) agencies.push(eid);
  }
  for (const l of x.locations) {
    addEntity(l.name, 'location', 'Location referenced in the document',
      { city: l.city || '', state: l.state || '' }, 'HAS_LOCATION');
  }
  for (const v of x.vehicles) addEntity(v.value, 'vehicle', v.note || 'Vehicle referenced', {}, 'SEEN_IN');
  for (const p of x.phones) addEntity(p.value, 'phone', p.note || 'Number referenced', {}, 'USED_IN');
  for (const a of x.accounts) addEntity(a.value, 'account', a.note || 'Account or amount referenced', {}, 'INVOLVED_IN');

  const resolve = (name: string): string | undefined => {
    const k = name.trim().toLowerCase();
    if (byName.has(k)) return byName.get(k);
    for (const [key, v] of byName) if (key.includes(k) || k.includes(key)) return v;
    return undefined;
  };

  // Extraction-asserted links between two named parties.
  for (const r of x.relationships) {
    const a = resolve(r.from), b = resolve(r.to);
    if (!a || !b || a === b) continue;
    relationships.push({
      id: `${id}-R${relationships.length + 1}`, source: a, target: b, type: r.type || 'LINKED_TO',
      frequency: 1, confidence: 0.8, firstObserved: caseObj.incidentStart, lastObserved: caseObj.incidentEnd,
      sourceType: 'Extracted document', evidenceIds: [],
      description: r.description || 'Asserted by the source document',
    });
  }

  const evidence: Evidence[] = x.evidence.map((e, i) => ({
    id: `${id}-EV${i + 1}`,
    type: e.type || 'Other evidence',
    title: e.title,
    summary: e.summary || e.title,
    date: e.date || caseObj.incidentStart,
    entityIds: [id, ...(e.relatesTo || []).map(resolve).filter(Boolean) as string[]],
    relationshipIds: [], eventIds: [],
  }));

  const events: TimelineEvent[] = x.events.map((e, i) => ({
    id: `${id}-E${i + 1}`,
    date: e.date || caseObj.incidentStart,
    time: '',
    category: e.category || 'Case event',
    title: e.title,
    description: e.description || e.title,
    entityIds: [id, ...(e.involves || []).map(resolve).filter(Boolean) as string[]],
    evidenceIds: [],
  }));

  const communities: Community[] = [];
  for (const [label, members, description] of [
    ['Accused / persons of interest', accused, 'People the document names as accused, suspected or otherwise involved'],
    ['Victims', victims, 'People the document records as victims'],
    ['Investigating agencies', agencies, 'Agencies and officers recorded as investigating'],
  ] as [string, string[], string][]) {
    if (members.length) {
      communities.push({
        id: communities.length + 1, label, description, memberIds: members,
        internalConnections: 0, externalBridges: members.length,
        color: COMMUNITY_COLORS[communities.length % COMMUNITY_COLORS.length],
      });
    }
  }

  return { case: caseObj, entities, relationships, evidence, events, communities, alerts: [] };
}
