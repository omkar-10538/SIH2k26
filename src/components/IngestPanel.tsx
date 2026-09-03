import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload, FileText, CheckCircle2, Loader2, Cpu, AlertTriangle,
  Users, Building2, MapPin, Car, Phone, Wallet, Clock, FolderPlus, FilePlus2,
} from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { saveIngestedCase, appendToCase } from '@/data';
import { caseLabel } from '@/lib/meta';
import { GROQ_MODEL } from '@/lib/groq';
import { CLAUDE_MODEL } from '@/lib/anthropic';
import { fetchEngineStatus, type EngineStatus } from '@/lib/engineStatus';
import {
  readFileText, extractFromText, buildCaseData, isAcceptedFile,
  extractionToReviewItems,
  ACCEPTED_EXTENSIONS, type ExtractionResult,
} from '@/lib/extract';
import { addToReviewQueue, getPendingCount } from '@/data/reviewStore';
import type { CaseData } from '@/types';

interface IngestPanelProps {
  onClose: () => void;
  onIngestSuccess: () => void;
}

type Target = 'new' | 'existing';

/**
 * Turn a filename into something readable for the case title, used only
 * when the extractor cannot derive one from the text itself. Strips the
 * extension, a leading case code, an internal product name, and separators
 * — "ROB-002_Muthoot_Finance_Gold_Robbery_CrimeLens.docx" becomes
 * "Muthoot Finance Gold Robbery" rather than appearing verbatim as a title.
 */
function titleFromFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, '')
    .replace(/^[A-Z]{2,4}[-_]?\d{1,3}[-_ ]+/i, '')
    .replace(/[-_]?crimelens/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return base ? base.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Untitled case';
}

const SAMPLES: { label: string; text: string }[] = [
  {
    label: 'FIR / Police Report',
    text: 'FIR No. 2026/412 registered at Bhiwandi Police Station, Thane district, Maharashtra on 14 March 2026. Suspect Rahul Sharma was observed at Bhiwandi Warehouse alongside Deepak Verma. Vehicle MH-04-XY-7821, registered to Deepak Verma, was identified leaving the premises. Complainant Sunita Patil recorded a statement. CCTV footage from the warehouse gate was seized. Investigating officer: Inspector Anil Kadam, Thane Rural Police.',
  },
  {
    label: 'CDR Call Intercept',
    text: 'CDR analysis for the period 19-22 August 2026. Phone +91-98XXX-78213, subscribed to Rahul Sharma, called +91-97XXX-45102, subscribed to Imran Khan, 12 times between 19:42 and 21:42 on 21 August. Tower location places both handsets at Shivaji Nagar, Pune, Maharashtra. Call detail records were obtained from the service provider.',
  },
  {
    label: 'Financial Transaction',
    text: 'Transaction alert dated 3 February 2026. Account HDFC-XXXX4821 held by Nexus Traders Pvt Ltd transferred Rs 5,20,000 to account ICICI-XXXX6178 held by Deepak Verma. The Enforcement Directorate flagged the transfer during a review of the Bhiwandi warehouse case. Bank statements and the transfer advice have been obtained.',
  },
  {
    label: 'Surveillance Report',
    text: 'Surveillance log, 27 September 2026, Shivaji Nagar, Pune, Maharashtra. Co-location event recorded: Rahul Sharma and Imran Khan present simultaneously for 40 minutes. Photographic evidence and the surveillance team log were filed. Vehicle MH-12-AB-1234 was parked at the location throughout.',
  },
];

export default function IngestPanel({ onClose, onIngestSuccess }: IngestPanelProps) {
  const { cases, selectedCaseId, selectCase } = useInvestigation();

  const [inputText, setInputText] = useState('');
  const [fileName, setFileName] = useState('');
  const [reading, setReading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [preview, setPreview] = useState<CaseData | null>(null);
  const [committed, setCommitted] = useState<{ caseId: string; mode: Target } | null>(null);

  const [target, setTarget] = useState<Target>(selectedCaseId ? 'existing' : 'new');
  const [targetCaseId, setTargetCaseId] = useState(selectedCaseId ?? '');
  const [dragging, setDragging] = useState(false);

  // Which engines the server-side proxy has keys for — read once from
  // /api/status. Neither key ever passes through this component; there is
  // nothing left here to paste or store.
  const [engineStatus, setEngineStatus] = useState<EngineStatus | null>(null);
  useEffect(() => {
    fetchEngineStatus().then(setEngineStatus);
  }, []);

  const fileRef = useRef<HTMLInputElement>(null);
  const existingIds = useMemo(() => cases.map((c) => c.id), [cases]);

  const reset = () => { setResult(null); setPreview(null); setCommitted(null); setError(''); };

  async function loadFile(file: File) {
    reset();
    if (!isAcceptedFile(file.name)) {
      setError(`${file.name} is not a supported type. Accepted: ${ACCEPTED_EXTENSIONS.join(', ')}`);
      return;
    }
    setReading(true);
    try {
      const text = await readFileText(file);
      setInputText(text);
      setFileName(file.name);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setReading(false);
    }
  }

  async function handleExtract() {
    if (!inputText.trim()) return;
    setProcessing(true);
    reset();
    try {
      const res = await extractFromText(inputText, fileName ? titleFromFileName(fileName) : 'Untitled case');
      setResult(res);
      setPreview(buildCaseData(res.data, existingIds));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProcessing(false);
    }
  }

  function handleCommit() {
    if (!preview || !result) return;
    const provenance = { file: fileName || 'Pasted text', engine: result.engine };

    if (target === 'new') {
      if (!saveIngestedCase(preview)) {
        setError('Could not save — browser storage is full or unavailable.');
        return;
      }
      setCommitted({ caseId: preview.case.id, mode: 'new' });
    } else {
      if (!targetCaseId) { setError('Pick the case this document belongs to.'); return; }
      if (!appendToCase(targetCaseId, preview, provenance)) {
        setError('Could not save — browser storage is full or unavailable.');
        return;
      }
      setCommitted({ caseId: targetCaseId, mode: 'existing' });
    }
    onIngestSuccess();
  }

  const counts = preview && {
    people: preview.entities.filter((e) => e.type === 'person').length,
    orgs: preview.entities.filter((e) => e.type === 'organization').length,
    places: preview.entities.filter((e) => e.type === 'location').length,
    vehicles: preview.entities.filter((e) => e.type === 'vehicle').length,
    phones: preview.entities.filter((e) => e.type === 'phone').length,
    accounts: preview.entities.filter((e) => e.type === 'account').length,
    links: preview.relationships.length,
    events: preview.events.length,
    evidence: preview.evidence.length,
  };

  return (
    <div className="h-full flex flex-col bg-nx-panel text-nx-text overflow-y-auto">
      {/* The Drawer already renders the title and close button, so this
          header carries only the one-line explanation of what the panel
          does — repeating the title made it appear twice. */}
      <div className="px-4 pt-4 flex items-start gap-2 shrink-0">
        <Upload size={16} className="text-nx-accent mt-0.5 shrink-0" />
        <p className="text-[13px] text-nx-muted">
          Extract a full case from a document — entities, network, timeline and evidence.
        </p>
      </div>

      <div className="p-4 space-y-4 flex-1">

        {/* ── Engine status ─────────────────────────────────────── */}
        {/* Read-only: keys are configured server-side (.env → GROQ_API_KEY /
            ANTHROPIC_API_KEY), never pasted into the browser. This just
            reports what server/llm-proxy.ts told /api/status it has. */}
        {/* Groq is the primary engine, Claude the fallback. */}
        <div className={`p-3 rounded-xl border text-[13px] ${
          engineStatus === null ? 'border-nx-border bg-nx-bgAlt'
            : engineStatus.groq ? 'border-nx-success/40 bg-nx-success/[0.07]'
            : engineStatus.claude ? 'border-nx-accent/40 bg-nx-accent/[0.07]'
            : 'border-nx-warning/40 bg-nx-warning/[0.07]'
        }`}>
          <div className="flex items-center gap-2 font-semibold">
            <Cpu size={14} className={
              engineStatus === null ? 'text-nx-muted'
                : engineStatus.groq ? 'text-nx-success'
                : engineStatus.claude ? 'text-nx-accent'
                : 'text-nx-warning'
            } />
            <span className={
              engineStatus === null ? 'text-nx-muted'
                : engineStatus.groq ? 'text-nx-success'
                : engineStatus.claude ? 'text-nx-accent'
                : 'text-nx-warning'
            }>
              {engineStatus === null
                ? 'Checking AI engine…'
                : engineStatus.groq
                  ? `Groq ready — ${GROQ_MODEL}`
                  : engineStatus.claude
                    ? `Claude ready — ${CLAUDE_MODEL}`
                    : 'No server API key — rules engine only'}
            </span>
          </div>
          {engineStatus?.groq && engineStatus.claude && (
            <p className="text-nx-muted mt-1 text-[12px]">
              Claude ({CLAUDE_MODEL}) is configured as the fallback engine.
            </p>
          )}
          {engineStatus && !engineStatus.claude && !engineStatus.groq && (
            <p className="text-nx-muted mt-1 text-[12px]">
              Add GROQ_API_KEY or ANTHROPIC_API_KEY to <code>.env</code> on this machine and restart{' '}
              <code>npm run dev</code> — keys are never entered here, they stay server-side.
            </p>
          )}
        </div>

        {/* ── File drop ─────────────────────────────────────────── */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault(); setDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) void loadFile(f);
          }}
          onClick={() => fileRef.current?.click()}
          className={`p-5 rounded-xl border border-dashed cursor-pointer text-center transition-colors ${
            dragging ? 'border-nx-accent bg-nx-accent/10' : 'border-nx-border hover:border-nx-accent/50'
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPTED_EXTENSIONS.join(',')}
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void loadFile(f); e.target.value = ''; }}
          />
          {reading ? (
            <span className="flex items-center justify-center gap-2 text-sm text-nx-muted">
              <Loader2 size={15} className="animate-spin" /> Reading {fileName || 'file'}…
            </span>
          ) : fileName ? (
            <span className="flex items-center justify-center gap-2 text-sm text-nx-text">
              <FileText size={15} className="text-nx-accent" />
              <strong>{fileName}</strong>
              <span className="text-nx-dim">· {inputText.length.toLocaleString()} chars</span>
            </span>
          ) : (
            <>
              <FilePlus2 size={20} className="mx-auto text-nx-muted mb-1.5" />
              <p className="text-sm text-nx-text font-medium">Drop a case document, or click to browse</p>
              <p className="text-[12px] text-nx-dim mt-0.5">{ACCEPTED_EXTENSIONS.join('  ·  ')} — up to 8 MB</p>
            </>
          )}
        </div>

        {/* ── Samples ───────────────────────────────────────────── */}
        <div className="space-y-1.5">
          <label className="text-[12px] text-nx-muted block">Or start from a sample</label>
          <div className="grid grid-cols-2 gap-1.5">
            {SAMPLES.map((s) => (
              <button
                key={s.label}
                onClick={() => { reset(); setInputText(s.text); setFileName(''); }}
                className="p-2 bg-nx-bgAlt hover:bg-nx-panelAlt border border-nx-border text-left rounded-lg text-nx-text text-[13px] transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Text ──────────────────────────────────────────────── */}
        <div className="space-y-1.5">
          <label className="text-[12px] text-nx-muted block">Document text</label>
          <textarea
            rows={6}
            value={inputText}
            onChange={(e) => { setInputText(e.target.value); reset(); }}
            className="w-full p-3 bg-nx-inputBg border border-nx-border rounded-xl text-sm text-nx-text focus:border-nx-accent focus:outline-none"
            placeholder="Upload a file above, or paste an FIR narrative, CDR log or surveillance transcript here…"
          />
        </div>

        {/* ── Destination ───────────────────────────────────────── */}
        <div className="space-y-2">
          <label className="text-[12px] text-nx-muted block">Where should this go?</label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setTarget('new')}
              className={`p-2.5 rounded-lg text-sm border transition-colors flex items-center justify-center gap-1.5 ${
                target === 'new'
                  ? 'bg-nx-accent/20 text-nx-accent border-nx-accent/40 font-semibold'
                  : 'bg-nx-bgAlt text-nx-muted border-nx-border hover:text-nx-text'
              }`}
            >
              <FolderPlus size={14} /> New case
            </button>
            <button
              onClick={() => setTarget('existing')}
              className={`p-2.5 rounded-lg text-sm border transition-colors flex items-center justify-center gap-1.5 ${
                target === 'existing'
                  ? 'bg-nx-accent/20 text-nx-accent border-nx-accent/40 font-semibold'
                  : 'bg-nx-bgAlt text-nx-muted border-nx-border hover:text-nx-text'
              }`}
            >
              <FilePlus2 size={14} /> Add to existing
            </button>
          </div>

          {target === 'existing' && (
            <select
              value={targetCaseId}
              onChange={(e) => setTargetCaseId(e.target.value)}
              className="w-full px-3 py-2 bg-nx-inputBg border border-nx-border rounded-lg text-sm text-nx-text"
            >
              <option value="">Select a case…</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>{caseLabel(c)} — {c.name}</option>
              ))}
            </select>
          )}
        </div>

        {/* ── Run ───────────────────────────────────────────────── */}
        <button
          onClick={handleExtract}
          disabled={processing || reading || !inputText.trim()}
          className="w-full py-2.5 bg-nx-accent hover:opacity-90 disabled:opacity-40 text-nx-bg font-bold rounded-xl text-sm transition-opacity flex items-center justify-center gap-2"
        >
          {processing ? (
            <><Loader2 size={16} className="animate-spin" /> Reading the document…</>
          ) : (
            <><Cpu size={16} /> Run Entity &amp; Relationship Extraction</>
          )}
        </button>

        {error && (
          <div className="p-3 rounded-xl bg-nx-danger/10 border border-nx-danger/40 text-[13px] text-nx-text flex gap-2">
            <AlertTriangle size={14} className="text-nx-danger shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* ── Review ────────────────────────────────────────────── */}
        {preview && result && counts && !committed && (
          <div className="p-3.5 rounded-xl bg-nx-bgAlt border border-nx-border space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-nx-heading font-display">Review before saving</span>
              <span className={`cyber-badge px-2 py-0.5 rounded ${
                result.engine === 'claude'
                  ? 'bg-nx-success/15 text-nx-success border border-nx-success/30'
                  : result.engine === 'model'
                  ? 'bg-nx-accent/15 text-nx-accent border border-nx-accent/30'
                  : 'bg-nx-warning/15 text-nx-warning border border-nx-warning/30'
              }`}>
                {result.engine === 'claude' ? 'Claude' : result.engine === 'model' ? 'Groq' : 'rules'}
              </span>
            </div>

            <div>
              <p className="text-[12px] text-nx-muted">Case title</p>
              <p className="font-semibold text-nx-heading">{preview.case.name}</p>
              <p className="text-[13px] text-nx-muted mt-0.5">
                {preview.case.crimeCategory}
                {preview.case.state
                  ? ` · ${[preview.case.districtOrCity, preview.case.state].filter(Boolean).join(', ')}`
                  : ' · no state stated'}
                {preview.case.incidentStart ? ` · ${preview.case.incidentStart}` : ''}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center text-[12px]">
              {([
                [Users, 'People', counts.people],
                [Building2, 'Orgs', counts.orgs],
                [MapPin, 'Places', counts.places],
                [Car, 'Vehicles', counts.vehicles],
                [Phone, 'Phones', counts.phones],
                [Wallet, 'Accounts', counts.accounts],
              ] as const).map(([Icon, label, n]) => (
                <div key={label} className="p-1.5 bg-nx-panel rounded-lg border border-nx-border">
                  <Icon size={12} className="mx-auto text-nx-muted" />
                  <span className="block text-sm font-bold text-nx-heading mt-0.5">{n}</span>
                  <span className="text-nx-muted">{label}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center text-[12px]">
              <div className="p-1.5 bg-nx-panel rounded-lg border border-nx-border">
                <span className="block text-sm font-bold text-nx-accent">{counts.links}</span>
                <span className="text-nx-muted">Links</span>
              </div>
              <div className="p-1.5 bg-nx-panel rounded-lg border border-nx-border">
                <span className="block text-sm font-bold text-nx-heading">{counts.events}</span>
                <span className="text-nx-muted">Timeline</span>
              </div>
              <div className="p-1.5 bg-nx-panel rounded-lg border border-nx-border">
                <span className="block text-sm font-bold text-nx-warning">{counts.evidence}</span>
                <span className="text-nx-muted">Evidence</span>
              </div>
            </div>

            {preview.entities.filter((e) => e.type !== 'case').length > 0 && (
              <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                {preview.entities.filter((e) => e.type !== 'case').map((e) => (
                  <div key={e.id} className="flex items-center justify-between p-1.5 bg-nx-panel rounded-lg text-[13px]">
                    <span className="font-semibold text-nx-heading truncate">{e.name}</span>
                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-nx-accent/15 text-nx-accent border border-nx-accent/25 shrink-0 ml-2">
                      {e.type}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {result.warnings.map((w, i) => (
              <div key={i} className="flex gap-2 text-[12px] text-nx-muted">
                <AlertTriangle size={12} className="text-nx-warning shrink-0 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}

            <button
              onClick={handleCommit}
              className="w-full py-2 bg-nx-accent hover:opacity-90 text-nx-bg font-bold rounded-lg text-sm transition-opacity"
            >
              {target === 'new' ? 'Create this case' : `Add to ${targetCaseId || 'selected case'}`}
            </button>
          </div>
        )}

        {/* ── Done ──────────────────────────────────────────────── */}
        {committed && (
          <div className="p-3.5 rounded-xl bg-nx-success/[0.08] border border-nx-success/40 space-y-3 text-sm">
            <div className="flex items-center gap-2 text-nx-success font-bold">
              <CheckCircle2 size={16} />
              <span>{committed.mode === 'new' ? 'Case created' : 'Added to case'}</span>
            </div>
            <p className="text-[13px] text-nx-muted">
              {committed.mode === 'new'
                ? 'It now appears in Cases, on the map, and has its own network, timeline and evidence.'
                : 'The new entities, links, events and evidence are merged into that case.'}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => { selectCase(committed.caseId); onClose(); }}
                className="flex-1 py-2 bg-nx-accent hover:opacity-90 text-nx-bg font-bold rounded-lg text-sm"
              >
                Open {committed.caseId}
              </button>
              <button
                onClick={() => { reset(); setInputText(''); setFileName(''); }}
                className="px-3 py-2 border border-nx-border hover:border-nx-accent rounded-lg text-sm text-nx-text"
              >
                Ingest another
              </button>
            </div>
          </div>
        )}

        <p className="flex gap-2 text-[12px] text-nx-dim pt-1">
          <Clock size={12} className="shrink-0 mt-0.5" />
          <span>
            Ingested cases and additions are stored in this browser only. They are not written back
            to the source dataset, and clearing site data removes them.
          </span>
        </p>
      </div>
    </div>
  );
}
