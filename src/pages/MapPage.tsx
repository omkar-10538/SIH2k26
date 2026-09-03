import { useMemo, useState } from 'react';
import { MapPin, ArrowRight, AlertTriangle } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { getCaseData } from '@/data';
import PageHeader from '@/components/PageHeader';
import { caseLabel } from '@/lib/meta';
import { INDIA_STATES, INDIA_VIEWBOX } from '@/lib/indiaGeo';
import {
  aggregateByState, heatBand, MAP_METRICS,
  type MapMetric, type CaseGeoInput,
} from '@/lib/geo';

// A single-hue ramp built from the active theme's accent, so the map stays
// monochrome and re-skins with the theme instead of introducing a second
// palette that would fight the entity colours used elsewhere.
//
// Index 0 is "no cases here" — a barely-there neutral tint rather than the
// page colour, so empty states recede into the frosted card instead of
// punching dark holes through it. Bands 1-7 start at the lightest usable
// tint and step down to nearly solid. Steps are spaced wider at the light
// end than a linear ramp, because equal alpha increments are much harder to
// tell apart when everything is pale.
const BAND_ALPHA = [0, 0.10, 0.20, 0.33, 0.48, 0.65, 0.82, 1];
const BANDS = 7;

function bandFill(band: number): string {
  if (band <= 0) return 'var(--nx-map-empty)';
  return `rgba(var(--nx-accent-hex), ${BAND_ALPHA[band]})`;
}

export default function MapPage() {
  const { cases, selectCase } = useInvestigation();
  const [metric, setMetric] = useState<MapMetric>('cases');
  const [activeState, setActiveState] = useState<string | null>(null);
  const [hover, setHover] = useState<{ name: string; x: number; y: number } | null>(null);

  // Case counts are cheap, but entity/evidence totals mean loading each
  // case's data. Memoised on `cases` so adding cases re-runs this once,
  // not on every hover.
  const geoInputs = useMemo<CaseGeoInput[]>(
    () => cases.map((c) => {
      const data = getCaseData(c.id);
      return {
        id: c.id,
        state: c.state,
        // The case hub itself is a node in the graph; subtract it so this
        // matches the "entities" figure shown on the case cards.
        entities: Math.max(0, (data?.entities.length ?? 1) - 1),
        evidence: data?.evidence.length ?? 0,
      };
    }),
    [cases],
  );

  const { byState, max, unresolved } = useMemo(
    () => aggregateByState(geoInputs, metric),
    [geoInputs, metric],
  );

  const ranked = useMemo(
    () => [...byState.values()].sort((a, b) => b[metric] - a[metric] || a.state.localeCompare(b.state)),
    [byState, metric],
  );

  const metricLabel = MAP_METRICS.find((m) => m.id === metric)?.label ?? 'Cases';
  const placed = geoInputs.length - unresolved.length;
  const selected = activeState ? byState.get(activeState) : undefined;
  const selectedCases = selected ? cases.filter((c) => selected.caseIds.includes(c.id)) : [];

  return (
    <div className="flex-1 overflow-y-auto">
      <PageHeader
        title="Case Heatmap"
        description="State-wise concentration of the active caseload across India. Switch the metric to shade by cases, entities or evidence; click any state to list the investigations recorded there."
      >
        <div className="flex items-center gap-1 p-1 glass-card rounded-xl">
          {MAP_METRICS.map((m) => (
            <button
              key={m.id}
              onClick={() => setMetric(m.id)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                metric === m.id
                  ? 'bg-nx-accent text-nx-bg font-semibold'
                  : 'text-nx-muted hover:text-nx-text'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="px-8 py-6 max-w-[1500px]">
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-6 items-stretch">

          {/* ── Map ─────────────────────────────────────────────── */}
          <div className="glass-card rounded-2xl p-6 relative">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <h2 className="text-lg font-bold text-nx-heading font-display">
                  {metricLabel} by state
                </h2>
                <p className="text-[13px] text-nx-muted mt-0.5">
                  {placed} of {geoInputs.length} case{geoInputs.length === 1 ? '' : 's'} placed
                  {byState.size > 0 && <> across {byState.size} state{byState.size === 1 ? '' : 's'}</>}
                </p>
              </div>

              {/* Legend */}
              <div className="shrink-0 text-right">
                <div className="flex items-center gap-1 justify-end">
                  <span className="text-[12px] text-nx-dim mr-1">Low</span>
                  {Array.from({ length: BANDS }, (_, i) => (
                    <span
                      key={i}
                      className="w-6 h-3 rounded-sm border border-nx-border/60"
                      style={{ background: bandFill(i + 1) }}
                    />
                  ))}
                  <span className="text-[12px] text-nx-dim ml-1">High</span>
                </div>
                <p className="text-[12px] text-nx-dim mt-1">
                  {max <= 0
                    ? 'No data yet'
                    : max === 1
                      ? `1 ${metricLabel.toLowerCase().replace(/s$/, '')} per state`
                      : `1 – ${max} ${metricLabel.toLowerCase()}`}
                </p>
              </div>
            </div>

            <div
              className="relative"
              onMouseLeave={() => setHover(null)}
            >
              <svg
                viewBox={INDIA_VIEWBOX}
                className="w-full h-auto max-h-[60vh] mx-auto block"
                role="img"
                aria-label={`Map of India shaded by ${metricLabel.toLowerCase()} per state`}
              >
                {INDIA_STATES.map((s) => {
                  const tally = byState.get(s.name);
                  const value = tally ? tally[metric] : 0;
                  const band = heatBand(value, max, BANDS);
                  const isActive = activeState === s.name;
                  const isHovered = hover?.name === s.name;
                  return (
                    <path
                      key={s.id}
                      d={s.path}
                      fill={bandFill(band)}
                      stroke={isActive ? 'var(--nx-accent)' : 'var(--nx-border)'}
                      strokeWidth={isActive ? 1.6 : 0.5}
                      className="cursor-pointer transition-[fill,stroke] duration-150"
                      style={{ opacity: isHovered && !isActive ? 0.82 : 1 }}
                      onMouseMove={(e) => {
                        const box = (e.currentTarget.ownerSVGElement
                          ?.parentElement as HTMLElement)?.getBoundingClientRect();
                        setHover({
                          name: s.name,
                          x: box ? e.clientX - box.left : 0,
                          y: box ? e.clientY - box.top : 0,
                        });
                      }}
                      onClick={() => setActiveState((cur) => (cur === s.name ? null : s.name))}
                    />
                  );
                })}
              </svg>

              {/* Hover tooltip */}
              {hover && (() => {
                const t = byState.get(hover.name);
                const v = t ? t[metric] : 0;
                return (
                  <div
                    className="pointer-events-none absolute z-20 px-3 py-2 rounded-lg glass-panel border border-nx-border shadow-nx-panel"
                    style={{
                      left: hover.x + 14,
                      top: hover.y + 14,
                      maxWidth: 240,
                    }}
                  >
                    <p className="text-sm font-semibold text-nx-heading">{hover.name}</p>
                    <p className="text-[13px] text-nx-muted">
                      {v > 0
                        ? `${v} ${metricLabel.toLowerCase()}${t && metric !== 'cases' ? ` · ${t.cases} case${t.cases === 1 ? '' : 's'}` : ''}`
                        : 'No cases'}
                    </p>
                  </div>
                );
              })()}
            </div>

            {unresolved.length > 0 && (
              <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-nx-warning/10 border border-nx-warning/30">
                <AlertTriangle size={14} className="text-nx-warning shrink-0 mt-0.5" />
                <div className="text-[13px] text-nx-text">
                  <strong className="text-nx-warning">
                    {unresolved.length} case{unresolved.length === 1 ? '' : 's'} not on the map.
                  </strong>{' '}
                  The state field did not match any Indian state or union territory:{' '}
                  {unresolved.slice(0, 4).map((u) => `${u.id} (“${u.state}”)`).join(', ')}
                  {unresolved.length > 4 && ` and ${unresolved.length - 4} more`}.
                </div>
              </div>
            )}
          </div>

          {/* ── Side panel ──────────────────────────────────────── */}
          {/* A flex column, so the ranking card grows to match the map card
              and both bottom edges land on the same line. Overflow scrolls
              inside the card rather than stretching the row. */}
          <div className="flex flex-col gap-5 min-h-0">
            {/* Ranked states */}
            <div className="glass-card rounded-2xl p-5 flex-1 flex flex-col min-h-0">
              <h3 className="text-base font-bold text-nx-heading font-display mb-3 shrink-0">
                Top states
              </h3>

              {ranked.length === 0 ? (
                <p className="text-sm text-nx-muted">No cases have a recognised state yet.</p>
              ) : (
                <div className="space-y-1 flex-1 min-h-0 overflow-y-auto -mr-1 pr-1">
                  {ranked.slice(0, 10).map((t) => {
                    const isActive = activeState === t.state;
                    const pct = max > 0 ? (t[metric] / max) * 100 : 0;
                    return (
                      <button
                        key={t.state}
                        onClick={() => setActiveState(isActive ? null : t.state)}
                        onMouseEnter={() => setHover(null)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                          isActive ? 'bg-nx-accent/15' : 'hover:bg-nx-accent/8'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className={`text-sm truncate ${isActive ? 'text-nx-accent font-semibold' : 'text-nx-text'}`}>
                            {t.state}
                          </span>
                          <span className="text-sm font-bold text-nx-heading shrink-0">{t[metric]}</span>
                        </div>
                        <div className="mt-1.5 h-1 rounded-full bg-nx-bgAlt overflow-hidden">
                          <div
                            className="h-full rounded-full bg-nx-accent transition-[width] duration-300"
                            style={{ width: `${Math.max(pct, 4)}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                  {ranked.length > 10 && (
                    <p className="text-[12px] text-nx-dim px-3 pt-1">
                      + {ranked.length - 10} more state{ranked.length - 10 === 1 ? '' : 's'}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Cases in the selected state — rendered only once a state is
                picked, so no empty placeholder card sits under the map */}
            {activeState && (
              <div className="glass-card rounded-2xl p-5 shrink-0 flex flex-col min-h-0 max-h-[50%]">
                <h3 className="text-base font-bold text-nx-heading font-display shrink-0">
                  {activeState}
                </h3>
                <p className="text-[13px] text-nx-muted mt-0.5 mb-3 shrink-0">
                  {selectedCases.length} case{selectedCases.length === 1 ? '' : 's'} in this state
                </p>

                {selectedCases.length === 0 && (
                  <p className="text-sm text-nx-muted">No cases recorded here.</p>
                )}

                <div className="space-y-2 min-h-0 overflow-y-auto -mr-1 pr-1">
                  {selectedCases.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => selectCase(c.id)}
                      className="w-full text-left p-3 rounded-xl border border-nx-border hover:border-nx-accent/50 transition-colors group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] text-nx-accent font-bold">{caseLabel(c)}</span>
                        <ArrowRight size={12} className="text-nx-dim group-hover:text-nx-accent transition-colors shrink-0" />
                      </div>
                      <p className="text-sm font-semibold text-nx-heading leading-snug mt-0.5 group-hover:text-nx-accent transition-colors">
                        {c.name}
                      </p>
                      <p className="flex items-center gap-1 text-[12px] text-nx-dim mt-1">
                        <MapPin size={10} className="shrink-0" />
                        <span className="truncate">{c.districtOrCity}</span>
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
