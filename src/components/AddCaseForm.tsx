import { useState } from 'react';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import type { NewCaseInput } from '@/data';

interface AddCaseFormProps {
  onClose: () => void;
}

type PersonRow = NewCaseInput['people'][number];
type OrgRow = NewCaseInput['organizations'][number];
type LocationRow = NewCaseInput['locations'][number];
type EventRow = NewCaseInput['events'][number];
type EvidenceRow = NewCaseInput['evidence'][number];

const emptyPerson: PersonRow = { name: '', alias: '', role: '', legalStatus: '', identityStatus: '' };
const emptyOrg: OrgRow = { name: '', type: '' };
const emptyLocation: LocationRow = { name: '', city: '', district: '', state: '', notes: '' };
const emptyEvent: EventRow = { type: '', date: '', description: '', personName: '', locationName: '' };
const emptyEvidence: EvidenceRow = { type: '', description: '', personName: '', verification: '' };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <span className="text-[12px] text-nx-muted block">{title}</span>
      {children}
    </div>
  );
}

const inputClass =
  'w-full px-2.5 py-1.5 bg-nx-inputBg border border-nx-border rounded text-sm text-nx-text placeholder:text-nx-dim font-sans focus:border-nx-accent focus:outline-none transition-colors';

export default function AddCaseForm({ onClose }: AddCaseFormProps) {
  const { addCase, selectCase } = useInvestigation();

  // Core case fields
  const [name, setName] = useState('');
  const [state, setState] = useState('');
  const [districtOrCity, setDistrictOrCity] = useState('');
  const [crimeCategory, setCrimeCategory] = useState('');
  const [incidentStart, setIncidentStart] = useState('');
  const [incidentEnd, setIncidentEnd] = useState('');
  const [status, setStatus] = useState('Under Investigation');

  // Dynamic sections
  const [people, setPeople] = useState<PersonRow[]>([{ ...emptyPerson }]);
  const [organizations, setOrganizations] = useState<OrgRow[]>([]);
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [evidence, setEvidence] = useState<EvidenceRow[]>([]);

  const [error, setError] = useState('');
  const [created, setCreated] = useState(false);

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Case name is required.');
      return;
    }
    setError('');

    const newCase = addCase({
      name: name.trim(),
      state: state.trim(),
      districtOrCity: districtOrCity.trim(),
      crimeCategory: crimeCategory.trim(),
      incidentStart: incidentStart.trim(),
      incidentEnd: incidentEnd.trim(),
      status: status.trim(),
      people: people.filter((p) => p.name.trim()),
      organizations: organizations.filter((o) => o.name.trim()),
      locations: locations.filter((l) => l.name.trim()),
      events: events.filter((e) => e.description.trim() || e.type.trim()),
      evidence: evidence.filter((e) => e.description.trim() || e.type.trim()),
    });

    setCreated(true);
    setTimeout(() => {
      selectCase(newCase.id);
      onClose();
    }, 600);
  };

  if (created) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 p-8 text-center">
        <CheckCircle2 size={32} className="text-nx-success" />
        <p className="text-base text-nx-heading font-semibold">Case created</p>
        <p className="text-sm text-nx-muted">Opening the new case workspace…</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-nx-panel text-nx-text overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Core details */}
        <Section title="Case Details">
          <div className="space-y-2">
            <input className={inputClass} placeholder="Case name *" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <input className={inputClass} placeholder="State" value={state} onChange={(e) => setState(e.target.value)} />
              <input className={inputClass} placeholder="District / City" value={districtOrCity} onChange={(e) => setDistrictOrCity(e.target.value)} />
            </div>
            <input className={inputClass} placeholder="Crime category" value={crimeCategory} onChange={(e) => setCrimeCategory(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <input className={inputClass} placeholder="Incident start (YYYY-MM-DD)" value={incidentStart} onChange={(e) => setIncidentStart(e.target.value)} />
              <input className={inputClass} placeholder="Incident end (YYYY-MM-DD)" value={incidentEnd} onChange={(e) => setIncidentEnd(e.target.value)} />
            </div>
            <input className={inputClass} placeholder="Status (e.g. Under Investigation, Chargesheeted)" value={status} onChange={(e) => setStatus(e.target.value)} />
          </div>
        </Section>

        {/* People */}
        <Section title="People">
          <div className="space-y-2">
            {people.map((p, i) => (
              <div key={i} className="p-2.5 border border-nx-border rounded-md space-y-1.5 relative">
                <button onClick={() => setPeople(people.filter((_, idx) => idx !== i))} className="absolute top-1.5 right-1.5 text-nx-dim hover:text-nx-danger">
                  <Trash2 size={12} />
                </button>
                <div className="grid grid-cols-2 gap-1.5 pr-5">
                  <input className={inputClass} placeholder="Name" value={p.name} onChange={(e) => setPeople(people.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))} />
                  <input className={inputClass} placeholder="Alias (optional)" value={p.alias} onChange={(e) => setPeople(people.map((x, idx) => idx === i ? { ...x, alias: e.target.value } : x))} />
                </div>
                <input className={inputClass} placeholder="Role (e.g. Accused, Victim, Witness)" value={p.role} onChange={(e) => setPeople(people.map((x, idx) => idx === i ? { ...x, role: e.target.value } : x))} />
                <div className="grid grid-cols-2 gap-1.5">
                  <input className={inputClass} placeholder="Legal status" value={p.legalStatus} onChange={(e) => setPeople(people.map((x, idx) => idx === i ? { ...x, legalStatus: e.target.value } : x))} />
                  <input className={inputClass} placeholder="Identity status" value={p.identityStatus} onChange={(e) => setPeople(people.map((x, idx) => idx === i ? { ...x, identityStatus: e.target.value } : x))} />
                </div>
              </div>
            ))}
            <button onClick={() => setPeople([...people, { ...emptyPerson }])} className="flex items-center gap-1.5 text-[13px] text-nx-accent hover:underline">
              <Plus size={12} /> Add person
            </button>
          </div>
        </Section>

        {/* Organizations */}
        <Section title="Organizations">
          <div className="space-y-2">
            {organizations.map((o, i) => (
              <div key={i} className="p-2.5 border border-nx-border rounded-md space-y-1.5 relative">
                <button onClick={() => setOrganizations(organizations.filter((_, idx) => idx !== i))} className="absolute top-1.5 right-1.5 text-nx-dim hover:text-nx-danger">
                  <Trash2 size={12} />
                </button>
                <div className="grid grid-cols-2 gap-1.5 pr-5">
                  <input className={inputClass} placeholder="Name" value={o.name} onChange={(e) => setOrganizations(organizations.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))} />
                  <input className={inputClass} placeholder="Type (e.g. Police, NGO)" value={o.type} onChange={(e) => setOrganizations(organizations.map((x, idx) => idx === i ? { ...x, type: e.target.value } : x))} />
                </div>
              </div>
            ))}
            <button onClick={() => setOrganizations([...organizations, { ...emptyOrg }])} className="flex items-center gap-1.5 text-[13px] text-nx-accent hover:underline">
              <Plus size={12} /> Add organization
            </button>
          </div>
        </Section>

        {/* Locations */}
        <Section title="Locations">
          <div className="space-y-2">
            {locations.map((l, i) => (
              <div key={i} className="p-2.5 border border-nx-border rounded-md space-y-1.5 relative">
                <button onClick={() => setLocations(locations.filter((_, idx) => idx !== i))} className="absolute top-1.5 right-1.5 text-nx-dim hover:text-nx-danger">
                  <Trash2 size={12} />
                </button>
                <div className="pr-5">
                  <input className={inputClass} placeholder="Location name" value={l.name} onChange={(e) => setLocations(locations.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))} />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <input className={inputClass} placeholder="City" value={l.city} onChange={(e) => setLocations(locations.map((x, idx) => idx === i ? { ...x, city: e.target.value } : x))} />
                  <input className={inputClass} placeholder="District" value={l.district} onChange={(e) => setLocations(locations.map((x, idx) => idx === i ? { ...x, district: e.target.value } : x))} />
                  <input className={inputClass} placeholder="State" value={l.state} onChange={(e) => setLocations(locations.map((x, idx) => idx === i ? { ...x, state: e.target.value } : x))} />
                </div>
                <input className={inputClass} placeholder="Notes" value={l.notes} onChange={(e) => setLocations(locations.map((x, idx) => idx === i ? { ...x, notes: e.target.value } : x))} />
              </div>
            ))}
            <button onClick={() => setLocations([...locations, { ...emptyLocation }])} className="flex items-center gap-1.5 text-[13px] text-nx-accent hover:underline">
              <Plus size={12} /> Add location
            </button>
          </div>
        </Section>

        {/* Timeline events */}
        <Section title="Timeline Events">
          <div className="space-y-2">
            {events.map((e, i) => (
              <div key={i} className="p-2.5 border border-nx-border rounded-md space-y-1.5 relative">
                <button onClick={() => setEvents(events.filter((_, idx) => idx !== i))} className="absolute top-1.5 right-1.5 text-nx-dim hover:text-nx-danger">
                  <Trash2 size={12} />
                </button>
                <div className="grid grid-cols-2 gap-1.5 pr-5">
                  <input className={inputClass} placeholder="Event type (e.g. Arrest)" value={e.type} onChange={(ev) => setEvents(events.map((x, idx) => idx === i ? { ...x, type: ev.target.value } : x))} />
                  <input className={inputClass} placeholder="Date (YYYY-MM-DD)" value={e.date} onChange={(ev) => setEvents(events.map((x, idx) => idx === i ? { ...x, date: ev.target.value } : x))} />
                </div>
                <input className={inputClass} placeholder="Description" value={e.description} onChange={(ev) => setEvents(events.map((x, idx) => idx === i ? { ...x, description: ev.target.value } : x))} />
                <div className="grid grid-cols-2 gap-1.5">
                  <input className={inputClass} placeholder="Person involved (name)" value={e.personName} onChange={(ev) => setEvents(events.map((x, idx) => idx === i ? { ...x, personName: ev.target.value } : x))} />
                  <input className={inputClass} placeholder="Location (name)" value={e.locationName} onChange={(ev) => setEvents(events.map((x, idx) => idx === i ? { ...x, locationName: ev.target.value } : x))} />
                </div>
              </div>
            ))}
            <button onClick={() => setEvents([...events, { ...emptyEvent }])} className="flex items-center gap-1.5 text-[13px] text-nx-accent hover:underline">
              <Plus size={12} /> Add event
            </button>
          </div>
        </Section>

        {/* Evidence */}
        <Section title="Evidence">
          <div className="space-y-2">
            {evidence.map((ev, i) => (
              <div key={i} className="p-2.5 border border-nx-border rounded-md space-y-1.5 relative">
                <button onClick={() => setEvidence(evidence.filter((_, idx) => idx !== i))} className="absolute top-1.5 right-1.5 text-nx-dim hover:text-nx-danger">
                  <Trash2 size={12} />
                </button>
                <div className="grid grid-cols-2 gap-1.5 pr-5">
                  <input className={inputClass} placeholder="Evidence type (e.g. CCTV footage)" value={ev.type} onChange={(e) => setEvidence(evidence.map((x, idx) => idx === i ? { ...x, type: e.target.value } : x))} />
                  <input className={inputClass} placeholder="Verification (e.g. Verified)" value={ev.verification} onChange={(e) => setEvidence(evidence.map((x, idx) => idx === i ? { ...x, verification: e.target.value } : x))} />
                </div>
                <input className={inputClass} placeholder="Description" value={ev.description} onChange={(e) => setEvidence(evidence.map((x, idx) => idx === i ? { ...x, description: e.target.value } : x))} />
                <input className={inputClass} placeholder="Related person (name)" value={ev.personName} onChange={(e) => setEvidence(evidence.map((x, idx) => idx === i ? { ...x, personName: e.target.value } : x))} />
              </div>
            ))}
            <button onClick={() => setEvidence([...evidence, { ...emptyEvidence }])} className="flex items-center gap-1.5 text-[13px] text-nx-accent hover:underline">
              <Plus size={12} /> Add evidence
            </button>
          </div>
        </Section>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-nx-border shrink-0 space-y-2">
        {error && <p className="text-sm text-nx-danger">{error}</p>}
        <button
          onClick={handleSubmit}
          className="w-full py-2.5 bg-nx-accent hover:opacity-90 text-nx-bg font-bold rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
        >
          Create Case
        </button>
      </div>
    </div>
  );
}
