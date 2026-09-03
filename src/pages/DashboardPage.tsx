import { useMemo } from 'react';
import {
  Network, Users, FileText, Clock, Briefcase, Activity, Shield, Database,
  Map as MapIcon, Gauge, Lock, Quote, UserCheck, Gavel,
} from 'lucide-react';
import { useInvestigation, type TopSection } from '@/context/InvestigationContext';
import { getCases, getCaseData } from '@/data';
import DonutChart from '@/components/charts/DonutChart';
import BarChart from '@/components/charts/BarChart';

// ─── Chart palette ────────────────────────────────────────────────
// One hue, ordered light to dark. Categorical colour is reserved in this
// app for things that genuinely encode meaning (entity type, severity,
// relationship kind); a crime head or a state is just a label, so giving
// each one its own hue would imply a distinction that is not there and
// read as decoration. A single-hue ramp keeps the charts legible in all
// three themes and lets magnitude carry the emphasis.
//
// The band is deliberately mid-range at both ends: the lightest step must
// stay visible on the light "paper" theme and the darkest on the two dark
// themes, so neither extreme runs to white or black.
const RAMP = [
  '#a8c0d0', '#9ab4c6', '#8ca8bc', '#7e9cb2', '#7090a8',
  '#62849e', '#547894', '#466c8a', '#385a76', '#24425a',
];

/** Largest value gets the lightest, most prominent step. */
function rampAt(index: number, count: number): string {
  if (count <= 1) return RAMP[3];
  const step = Math.round((index / (count - 1)) * (RAMP.length - 1));
  return RAMP[step];
}

/** Flat fill for single-series charts, where shade carries no meaning. */
const BAR_FILL = '#6c8da6';

// ─── Footer content ───────────────────────────────────────────────
// Static, product-level statements only — deliberately no case, entity or
// evidence figures, so the footer stays stable regardless of what is
// loaded and reads as platform documentation rather than a second
// dashboard.
const CAPABILITIES = [
  { label: 'Entity & relationship graphs', icon: Network },
  { label: 'Auditable evidence register', icon: FileText },
  { label: 'Chronological reconstruction', icon: Clock },
  { label: 'Anomaly & pattern detection', icon: Activity },
  { label: 'Explainable priority scoring', icon: Gauge },
  { label: 'Geospatial distribution', icon: MapIcon },
];

const NAV_LINKS: { label: string; section: TopSection }[] = [
  { label: 'Dashboard', section: 'dashboard' },
  { label: 'Cases', section: 'cases' },
  { label: 'Heatmap', section: 'map' },
  { label: 'AI Assistant', section: 'assistant' },
];

const ASSURANCES = [
  {
    title: 'Traceable to source',
    detail: 'Every extracted entity and relationship cites the passage it came from.',
    icon: Quote,
  },
  {
    title: 'Human review required',
    detail: 'Machine-extracted records enter a review queue before joining a case graph.',
    icon: UserCheck,
  },
  {
    title: 'Access controlled',
    detail: 'Case data is served only to authenticated accounts under row-level security.',
    icon: Database,
  },
];

// ─── Crime type grouping ──────────────────────────────────────────
// Each case carries a free-text `crimeCategory` written for that specific
// investigation ("Cyber Crime — Banking Cyber Heist", "Organized Crime —
// Murder Conspiracy", "Robbery — Gold"). Charting those verbatim would
// produce a bar of height 1 per case and say nothing, so — same approach
// as the status bucketing below — they're grouped into standard offence
// heads by keyword. Order matters: the first match wins, so the more
// specific offence is tested before the broader one it contains
// ("gang rape and robbery" is a sexual offence, not a robbery;
// "Banking Cyber Heist" is cyber crime, not an economic offence).
const CRIME_TYPES: { key: string; label: string; match: RegExp }[] = [
  { key: 'sexual',      label: 'Sexual offences',   match: /rape|sexual/ },
  { key: 'cyber',       label: 'Cyber crime',       match: /cyber|phishing|vishing|hacking|online fraud/ },
  { key: 'narcotics',   label: 'Narcotics',         match: /narcotic|drug|ndps/ },
  { key: 'trafficking', label: 'Human trafficking', match: /traffick/ },
  { key: 'robbery',     label: 'Robbery & theft',   match: /robbery|dacoity|theft|heist|burglar/ },
  { key: 'organized',   label: 'Organized crime',   match: /organi[sz]ed|syndicate|gangster|conspiracy network/ },
  { key: 'kidnapping',  label: 'Kidnapping',        match: /kidnap|abduct/ },
  { key: 'economic',    label: 'Economic & bank',   match: /economic|bank|financial|fraud|scam|money launder/ },
  { key: 'homicide',    label: 'Homicide',          match: /murder|killing|homicide/ },
  { key: 'other',       label: 'Other / mixed',     match: /.*/ },
];

function getCrimeType(category: string) {
  const t = (category || '').toLowerCase();
  return CRIME_TYPES.find((c) => c.match.test(t)) ?? CRIME_TYPES[CRIME_TYPES.length - 1];
}

// The dataset's case `status` field is free text ("SIT investigation /
// judicial scrutiny", "NIA chargesheet filed; court proceedings",
// "Conviction; connected proceedings"...) rather than a fixed enum, so —
// same approach as getEvidenceVisual/getRelationshipVisual elsewhere in
// the app — we bucket it by keyword into a small set of real
// investigative stages for the breakdown chart. The original status text
// is still shown everywhere else in the app; this is purely a display
// grouping, not a reinterpretation of the case record.
type StageKey = 'investigation' | 'court' | 'conviction';
const STAGE_META: Record<StageKey, { label: string; color: string }> = {
  investigation: { label: 'Investigation', color: RAMP[1] },
  court: { label: 'Court / Trial', color: RAMP[5] },
  conviction: { label: 'Conviction', color: RAMP[8] },
};

function getStageKey(status: string): StageKey {
  const t = (status || '').toLowerCase();
  if (/(conviction|convicted|sentenc)/.test(t)) return 'conviction';
  if (/(investigation|\bsit\b)/.test(t)) return 'investigation';
  return 'court';
}

export default function DashboardPage() {
  const { setTopSection } = useInvestigation();

  const cases = useMemo(() => getCases(), []);
  const bundles = useMemo(
    () => cases.map((c) => ({ case: c, data: getCaseData(c.id) })).filter((b) => b.data !== null),
    [cases]
  );

  // ── Aggregate stat tiles ──────────────────────────────────────────
  const totals = useMemo(() => {
    let entities = 0, relationships = 0, evidence = 0, events = 0;
    for (const b of bundles) {
      entities += b.data!.entities.filter((e) => e.type !== 'case').length;
      relationships += b.data!.relationships.length;
      evidence += b.data!.evidence.length;
      events += b.data!.events.length;
    }
    return { cases: cases.length, entities, relationships, evidence, events };
  }, [bundles, cases.length]);

  // ── Crime type distribution ──────────────────────────────────────
  // Bucketed from each case's own crimeCategory text — see CRIME_TYPES
  // above for why grouping is necessary.
  const crimeTypeDonut = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of bundles) {
      const t = getCrimeType(b.case.crimeCategory);
      counts.set(t.key, (counts.get(t.key) || 0) + 1);
    }
    const present = CRIME_TYPES.filter((t) => (counts.get(t.key) || 0) > 0)
      .map((t) => ({ key: t.key, label: t.label, value: counts.get(t.key)! }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
    // Shade by rank, so the ramp reads as magnitude rather than category.
    return present.map((slice, i) => ({ ...slice, color: rampAt(i, present.length) }));
  }, [bundles]);

  // ── Cases per state / UT ─────────────────────────────────────────
  // Read straight off case.state. Cases whose source document never
  // stated a location are grouped as "Not stated" rather than being
  // assigned to a guessed state.
  const stateBars = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of bundles) {
      const s = (b.case.state || '').trim() || 'Not stated';
      counts.set(s, (counts.get(s) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([state, count]) => ({
        label: state,
        sublabel: count === 1 ? 'case' : 'cases',
        values: { cases: count },
      }));
  }, [bundles]);

  // ── Case status, bucketed into investigative stages ──────────────
  const stageBreakdown = useMemo(() => {
    const counts: Record<StageKey, number> = { investigation: 0, court: 0, conviction: 0 };
    for (const b of bundles) counts[getStageKey(b.case.status)] += 1;
    return (Object.keys(STAGE_META) as StageKey[])
      .map((key) => ({ key, ...STAGE_META[key], count: counts[key] }))
      .filter((s) => s.count > 0);
  }, [bundles]);

  // Uniform tiles — the figure is the signal, so the icon badges stay
  // neutral instead of assigning each metric an arbitrary hue.
  const statTiles = [
    { label: 'Cases', value: totals.cases, icon: Briefcase },
    { label: 'Entities', value: totals.entities, icon: Users },
    { label: 'Relationships', value: totals.relationships, icon: Network },
    { label: 'Evidence', value: totals.evidence, icon: FileText },
    { label: 'Timeline Events', value: totals.events, icon: Clock },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Hero banner */}
      <div className="px-8 pt-9 pb-8 border-b border-nx-border/60 bg-nx-accent/[0.04] text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-nx-heading font-display">
          Case Intelligence Dashboard
        </h1>
        <p className="text-base text-nx-muted mt-3 max-w-2xl mx-auto leading-relaxed">
          A single view across every open investigation — the mix of offences under investigation,
          how far each case has moved through the justice process, and where those cases sit
          geographically.
        </p>
      </div>

      <div className="px-8 py-6 space-y-8 max-w-[1400px]">
        {/* Stat tiles — icon-badge cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {statTiles.map((stat) => (
            <div key={stat.label} className="py-5 px-4 glass-card rounded-lg flex flex-col items-center text-center gap-2">
              <div className="w-11 h-11 rounded-full border border-nx-border bg-nx-bgAlt/60 flex items-center justify-center shrink-0">
                <stat.icon size={18} className="text-nx-muted" />
              </div>
              <span className="text-3xl font-bold text-nx-heading tabular-nums">{stat.value}</span>
              <span className="text-[13px] text-nx-muted">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Crime Type Distribution + Case Status Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="glass-card rounded-md p-5">
            <h2 className="text-[13px] font-semibold tracking-[0.1em] uppercase text-nx-muted mb-5 flex items-center gap-2">
              <Gavel size={14} className="text-nx-dim" />
              Crime Type Distribution
            </h2>
            <DonutChart data={crimeTypeDonut} centerLabel="Cases" />
            <p className="text-[12px] text-nx-dim mt-4 leading-relaxed">
              Grouped into standard offence heads from each case's own crime category.
            </p>
          </section>

          <section className="glass-card rounded-md p-5">
            <h2 className="text-[13px] font-semibold tracking-[0.1em] uppercase text-nx-muted mb-5 flex items-center gap-2">
              <Activity size={14} className="text-nx-dim" />
              Case Status Breakdown
            </h2>
            <div className="space-y-4 mt-2">
              {stageBreakdown.map((stage) => {
                const pct = cases.length > 0 ? Math.round((stage.count / cases.length) * 100) : 0;
                return (
                  <div key={stage.key}>
                    <div className="flex items-baseline justify-between mb-1.5 text-sm">
                      <span className="text-nx-text">{stage.label}</span>
                      <span className="text-nx-muted tabular-nums">
                        <strong className="text-nx-heading font-semibold">{stage.count}</strong>
                        <span className="text-nx-dim"> · {pct}%</span>
                      </span>
                    </div>
                    <div className="h-2.5 rounded-sm bg-nx-bgAlt/80 overflow-hidden border border-nx-border/40">
                      <div
                        className="h-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: stage.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* State-wise case distribution */}
        <section className="glass-card rounded-md p-5">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="text-[13px] font-semibold tracking-[0.1em] uppercase text-nx-muted flex items-center gap-2">
              <MapIcon size={14} className="text-nx-dim" />
              Cases by State / UT
            </h2>
            <span className="text-[12px] text-nx-dim shrink-0">
              {stateBars.length} jurisdictions
            </span>
          </div>
          <BarChart
            data={stateBars}
            series={[{ key: 'cases', label: 'Cases', color: BAR_FILL }]}
            hideLegend
          />
        </section>

      </div>

      {/* Footer */}
      <footer className="mt-4 border-t border-nx-border/60 bg-nx-bgAlt/40">
        {/* Thin accent rule — visually closes the page */}
        <div
          className="h-px w-full"
          style={{ background: 'linear-gradient(90deg, var(--nx-accent) 0%, transparent 55%)' }}
        />

        <div className="px-8 py-10 max-w-[1400px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-9">
          {/* Brand + positioning */}
          <div className="lg:col-span-2 max-w-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-nx-accent/10 border border-nx-accent/30 flex items-center justify-center text-nx-accent shrink-0">
                <Shield size={17} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-nx-heading font-display tracking-[0.08em]">NEXUS</h3>
                <p className="text-[12px] text-nx-muted">Investigative Intelligence Platform</p>
              </div>
            </div>

            <p className="text-sm text-nx-muted leading-relaxed">
              A cross-case analysis workspace built for investigators — relationship graphs, an auditable
              evidence register, chronological reconstruction and priority scoring that shows its own
              reasoning instead of returning a single opaque number.
            </p>

            <p className="text-[12px] text-nx-dim leading-relaxed mt-4">
              Analytical output is decision support for a human investigator. It does not establish fact,
              guilt or probable cause, and is not a substitute for due process.
            </p>
          </div>

          {/* Capabilities */}
          <div>
            <h4 className="text-[12px] text-nx-accent font-bold tracking-[0.14em] uppercase mb-4">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-sm">
              {CAPABILITIES.map((cap) => (
                <li key={cap.label} className="flex items-start gap-2.5 text-nx-muted">
                  <cap.icon size={13} className="mt-[3px] text-nx-dim shrink-0" />
                  <span>{cap.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation + method */}
          <div>
            <h4 className="text-[12px] text-nx-accent font-bold tracking-[0.14em] uppercase mb-4">
              Navigate
            </h4>
            <div className="space-y-2">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.label}
                  onClick={() => setTopSection(item.section)}
                  className="block text-sm text-nx-muted hover:text-nx-accent transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <h4 className="text-[12px] text-nx-accent font-bold tracking-[0.14em] uppercase mt-7 mb-3">
              Method
            </h4>
            <p className="text-[12px] text-nx-dim leading-relaxed">
              Priority is scored from five weighted factors — network centrality, evidence frequency,
              anomaly signal, cross-community reach and recency — each shown separately so an analyst can
              audit the result.
            </p>
          </div>
        </div>

        {/* Assurance strip */}
        <div className="px-8 pb-8 max-w-[1400px]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {ASSURANCES.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 px-4 py-3 rounded-md border border-nx-border/60 bg-nx-bgAlt/40"
              >
                <item.icon size={15} className="mt-0.5 text-nx-accent shrink-0" />
                <div className="min-w-0">
                  <span className="block text-[13px] font-semibold text-nx-heading">{item.title}</span>
                  <span className="block text-[12px] text-nx-muted leading-snug mt-0.5">{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Legal bar */}
        <div className="px-8 py-4 border-t border-nx-border/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-nx-dim">
          <span>
            NEXUS Investigative Intelligence · {new Date().getFullYear()} · Built for the Smart India Hackathon
          </span>
          <span className="flex items-center gap-4 shrink-0">
            <span className="flex items-center gap-1.5">
              <Lock size={11} className="shrink-0" />
              Authenticated access
            </span>
            <span className="px-1.5 py-0.5 rounded border border-nx-border text-nx-muted tracking-wider uppercase">
              Official use only
            </span>
          </span>
        </div>
      </footer>
    </div>
  );
}
