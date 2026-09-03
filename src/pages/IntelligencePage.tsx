import { useEffect, useMemo, useState } from 'react';
import { useInvestigation } from '@/context/InvestigationContext';
import { getCases, getCaseData } from '@/data';
import { getNexusCrimeStats } from '@/data/nexusLoader';
import { getInvestigationPriority } from '@/lib/computation';
import { formatDate, caseLabel } from '@/lib/meta';
import PageHeader from '@/components/PageHeader';
import PriorityScore from '@/components/PriorityScore';
import { Network as NetworkIcon, ChevronRight, HelpCircle, MapPin, Calendar, Briefcase, ChevronDown, Users, BarChart3, ShieldAlert } from 'lucide-react';

export default function IntelligencePage() {
  const { selectCase, navigateTo, openDrawer } = useInvestigation();

  const cases = useMemo(() => getCases(), []);
  const [pickedCaseId, setPickedCaseId] = useState<string | null>(cases[0]?.id ?? null);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [showWhyFlagged, setShowWhyFlagged] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'network' | 'communities' | 'crimeContext'>('network');
  const [crimeSearch, setCrimeSearch] = useState('');

  const caseData = useMemo(() => (pickedCaseId ? getCaseData(pickedCaseId) : null), [pickedCaseId]);
  const currentCase = caseData?.case ?? null;
  const entities = caseData?.entities ?? [];
  const relationships = caseData?.relationships ?? [];
  const evidenceList = caseData?.evidence ?? [];
  const alertsList = caseData?.alerts ?? [];
  const communities = caseData?.communities ?? [];

  const crimeStats = useMemo(() => getNexusCrimeStats(), []);
  const filteredCrimeStats = useMemo(() => {
    if (!crimeSearch.trim()) return crimeStats.slice(0, 50);
    const q = crimeSearch.toLowerCase();
    return crimeStats.filter(c => c.areaName.toLowerCase().includes(q) || c.subgroup.toLowerCase().includes(q) || String(c.year).includes(q)).slice(0, 100);
  }, [crimeStats, crimeSearch]);

  // All person entities with priority, for the picked case
  const personEntities = entities.filter(e => e.type === 'person');
  const prioritized = personEntities
    .map(e => ({ entity: e, priority: getInvestigationPriority(e.id, entities, relationships, evidenceList, alertsList) }))
    .sort((a, b) => b.priority.totalScore - a.priority.totalScore);

  // Default to the top-priority individual whenever the picked case changes.
  useEffect(() => {
    setSelectedEntityId(prioritized[0]?.entity.id ?? null);
    setShowWhyFlagged(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickedCaseId]);

  // Group by role
  const roleGroups: Record<string, typeof prioritized> = {};
  for (const p of prioritized) {
    const role = p.priority.role;
    if (!roleGroups[role]) roleGroups[role] = [];
    roleGroups[role].push(p);
  }

  const selectedPriority = selectedEntityId
    ? getInvestigationPriority(selectedEntityId, entities, relationships, evidenceList, alertsList)
    : null;
  const selectedEntity = selectedEntityId ? entities.find(e => e.id === selectedEntityId) : null;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <PageHeader
        title="Intelligence & Analytics"
        description="Network role analysis, priority scoring, community detection, and historical crime statistics."
      >
        <div className="relative">
          <button
            onClick={() => setPickerOpen(!pickerOpen)}
            className="flex items-center gap-2 px-3 py-1.5 glass-card rounded-md text-sm text-nx-text hover:border-nx-accent/40 transition-all min-w-[220px] justify-between"
          >
            <span className="truncate">
              {currentCase ? `${caseLabel(currentCase)} — ${currentCase.name}` : 'Select a case'}
            </span>
            <ChevronDown size={13} className={`shrink-0 transition-transform ${pickerOpen ? 'rotate-180' : ''}`} />
          </button>

          {pickerOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setPickerOpen(false)} />
              <div className="absolute right-0 mt-1.5 w-80 glass-card rounded-md py-1.5 z-30 max-h-80 overflow-y-auto">
                {cases.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => { setPickedCaseId(c.id); setPickerOpen(false); }}
                    className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                      c.id === pickedCaseId ? 'bg-nx-accent/10 text-nx-accent' : 'text-nx-text hover:bg-nx-accent/[0.06]'
                    }`}
                  >
                    <span className="text-[12px] text-nx-muted block">{caseLabel(c)}</span>
                    <span className="font-medium truncate block">{c.name}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </PageHeader>

      {/* View Tabs */}
      <div className="px-8 border-b border-nx-border bg-nx-panel/40 flex items-center gap-4">
        <button
          onClick={() => setActiveTab('network')}
          className={`py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all ${
            activeTab === 'network' ? 'border-nx-accent text-nx-accent' : 'border-transparent text-nx-muted hover:text-nx-text'
          }`}
        >
          <NetworkIcon size={15} />
          Network Roles & Priority
        </button>
        <button
          onClick={() => setActiveTab('communities')}
          className={`py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all ${
            activeTab === 'communities' ? 'border-nx-accent text-nx-accent' : 'border-transparent text-nx-muted hover:text-nx-text'
          }`}
        >
          <Users size={15} />
          Communities ({communities.length})
        </button>
        <button
          onClick={() => setActiveTab('crimeContext')}
          className={`py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all ${
            activeTab === 'crimeContext' ? 'border-nx-accent text-nx-accent' : 'border-transparent text-nx-muted hover:text-nx-text'
          }`}
        >
          <BarChart3 size={15} />
          Crime Statistics Context
        </button>
      </div>

      <div className="px-8 py-6 flex-1 overflow-y-auto">
        {activeTab === 'network' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-[1400px]">
            {/* Column 1: Key Entities by Role */}
            <section className="lg:col-span-1">
              <h2 className="text-sm text-nx-muted mb-4">Key Entities by Network Role</h2>

              {prioritized.length === 0 ? (
                <p className="text-sm text-nx-dim py-4">No individuals recorded for this case.</p>
              ) : (
                <div className="space-y-4">
                  {Object.entries(roleGroups).map(([role, members]) => (
                    <div key={role}>
                      <span className="text-[12px] text-nx-dim block mb-1.5">{role.replace('_', ' ')}</span>
                      <div className="space-y-0.5">
                        {members.slice(0, 5).map(({ entity, priority }) => {
                          const isSelected = entity.id === selectedEntityId;
                          const scoreColor =
                            priority.totalScore >= 80 ? 'text-nx-danger' :
                            priority.totalScore >= 60 ? 'text-nx-warning' :
                            'text-nx-accent';

                          return (
                            <button
                              key={entity.id}
                              onClick={() => { setSelectedEntityId(entity.id); setShowWhyFlagged(false); }}
                              className={`w-full flex items-center justify-between py-2 px-2.5 rounded text-sm transition-all ${
                                isSelected
                                  ? 'bg-nx-accent/10 text-nx-accent border border-nx-accent/30'
                                  : 'text-nx-text hover:bg-nx-accent/[0.04] border border-transparent hover:border-nx-accent/15'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="truncate font-medium">{entity.name}</span>
                              </div>
                              <span className={`font-bold text-[13px] ${scoreColor}`}>{priority.totalScore}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Trace Path button */}
              <button
                onClick={() => {
                  if (!pickedCaseId) return;
                  selectCase(pickedCaseId);
                  openDrawer('tracePath');
                }}
                disabled={!pickedCaseId}
                className="w-full mt-5 py-2 bg-nx-accent/10 hover:bg-nx-accent/20 border border-nx-accent/30 rounded text-[13px] text-nx-accent font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Trace Path Analysis
              </button>
            </section>

            {/* Column 2: Priority Breakdown */}
            <section className="lg:col-span-1">
              <h2 className="text-sm text-nx-muted mb-4">Investigation Priority</h2>

              {selectedPriority && selectedEntity ? (
                <div className="space-y-4">
                  {/* Selected entity header */}
                  <div className="flex items-center gap-3 pb-3 border-b border-nx-border/40">
                    <div className="min-w-0">
                      <span className="text-sm text-nx-dim block">{selectedEntity.id}</span>
                      <span className="text-base font-bold text-nx-heading font-display block">{selectedEntity.name}</span>
                      <span className="text-[12px] text-nx-muted">{selectedEntity.type}</span>
                    </div>
                    <button
                      onClick={() => {
                        if (!pickedCaseId) return;
                        selectCase(pickedCaseId);
                        navigateTo('network', { entityId: selectedEntity.id });
                      }}
                      className="ml-auto p-1.5 rounded hover:bg-nx-accent/10 text-nx-dim hover:text-nx-accent border border-transparent hover:border-nx-accent/20 transition-colors"
                      title="View in Network"
                    >
                      <NetworkIcon size={14} />
                    </button>
                  </div>

                  {/* Priority Score */}
                  <PriorityScore
                    totalScore={selectedPriority.totalScore}
                    breakdown={selectedPriority.breakdown}
                    role={selectedPriority.role}
                  />

                  {/* Why Flagged */}
                  <button
                    onClick={() => setShowWhyFlagged(!showWhyFlagged)}
                    className="w-full flex items-center justify-between px-3 py-2 bg-nx-accent/10 hover:bg-nx-accent/15 border border-nx-accent/30 rounded text-sm text-nx-accent transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <HelpCircle size={14} />
                      <span className="font-semibold">Why Flagged?</span>
                    </div>
                    <ChevronRight size={14} className={`transition-transform ${showWhyFlagged ? 'rotate-90' : ''}`} />
                  </button>

                  {showWhyFlagged && (
                    <div className="glass-card border-nx-accent/25 rounded p-3 space-y-2 text-sm">
                      <h4 className="text-[12px] text-nx-accent font-semibold">Explainable Intelligence Breakdown</h4>
                      <ul className="space-y-1.5 list-disc list-inside text-nx-text">
                        {selectedPriority.flags.map((flag, idx) => (
                          <li key={idx}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-nx-dim py-8 text-center">
                  Select an entity from the left to view priority breakdown
                </div>
              )}
            </section>

            {/* Column 3: Case Facts */}
            <section className="lg:col-span-1">
              <h2 className="text-sm text-nx-muted mb-4">Case Overview</h2>

              {currentCase ? (
                <div className="space-y-3">
                  <div className="py-3 px-4 glass-card rounded-md space-y-2">
                    <div className="flex items-center gap-2">
                      <Briefcase size={14} className="text-nx-accent shrink-0" />
                      <span className="text-sm font-semibold text-nx-heading">{currentCase.name}</span>
                    </div>
                    <p className="text-[13px] text-nx-muted leading-relaxed">{currentCase.crimeCategory}</p>
                  </div>

                  <div className="py-3 px-4 glass-card rounded-md space-y-1.5 text-[13px] text-nx-muted">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={12} className="shrink-0" />
                      <span>{currentCase.districtOrCity}, {currentCase.state}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar size={12} className="shrink-0" />
                      <span>
                        {formatDate(currentCase.incidentStart)}
                        {currentCase.incidentEnd && currentCase.incidentEnd !== currentCase.incidentStart ? ` – ${formatDate(currentCase.incidentEnd)}` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="py-3 px-4 glass-card rounded-md space-y-2">
                    <span className="text-[12px] text-nx-dim block">Status</span>
                    <span className="text-sm text-nx-accent font-semibold">{currentCase.status}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="py-2.5 px-2 glass-card rounded-md text-center">
                      <span className="text-[11px] text-nx-dim block">Entities</span>
                      <span className="text-base font-bold text-nx-heading">{entities.filter(e => e.type !== 'case').length}</span>
                    </div>
                    <div className="py-2.5 px-2 glass-card rounded-md text-center">
                      <span className="text-[11px] text-nx-dim block">Links</span>
                      <span className="text-base font-bold text-nx-accent">{relationships.length}</span>
                    </div>
                    <div className="py-2.5 px-2 glass-card rounded-md text-center">
                      <span className="text-[11px] text-nx-dim block">Evidence</span>
                      <span className="text-base font-bold text-nx-warning">{evidenceList.length}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-nx-dim py-4">No case selected.</p>
              )}
            </section>
          </div>
        )}

        {activeTab === 'communities' && (
          <div className="space-y-6 max-w-5xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {communities.map((comm) => (
                <div key={comm.id} className="p-4 glass-card rounded-lg border-l-4 space-y-3" style={{ borderLeftColor: comm.color }}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-nx-heading">{comm.label}</h3>
                    <span className="text-xs px-2 py-0.5 rounded bg-nx-bgAlt border border-nx-border text-nx-muted font-mono">
                      ID: C0{comm.id}
                    </span>
                  </div>
                  <p className="text-sm text-nx-muted leading-relaxed">{comm.description}</p>
                  <div>
                    <span className="text-xs text-nx-dim block mb-1.5 font-semibold">Community Members ({comm.memberIds.length}):</span>
                    <div className="flex flex-wrap gap-1.5">
                      {comm.memberIds.map(memId => {
                        const ent = entities.find(e => e.id === memId);
                        return (
                          <button
                            key={memId}
                            onClick={() => {
                              if (pickedCaseId) {
                                selectCase(pickedCaseId);
                                navigateTo('network', { entityId: memId });
                              }
                            }}
                            className="px-2 py-1 bg-nx-bgAlt hover:bg-nx-panel border border-nx-border hover:border-nx-accent/40 rounded text-xs text-nx-text hover:text-nx-accent transition-colors"
                          >
                            {ent ? ent.name : memId} <span className="text-nx-dim">({memId})</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'crimeContext' && (
          <div className="space-y-6 max-w-6xl">
            {/* Warning banner per Data Relationship Rule 10 */}
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-start gap-3 text-sm text-amber-200">
              <ShieldAlert size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-amber-300">Aggregate Historical Intelligence Notice</h4>
                <p className="text-xs text-amber-200/80 mt-0.5">
                  This data represents aggregate historical crime context (`crime_statistics_context.csv`). It is strictly decoupled from individual suspect evidence and provides macro-level regional background context only.
                </p>
              </div>
            </div>

            {/* Filter / Search Bar */}
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={crimeSearch}
                onChange={(e) => setCrimeSearch(e.target.value)}
                placeholder="Search state, area or year..."
                className="px-3 py-1.5 bg-nx-panel border border-nx-border rounded text-sm text-nx-text focus:border-nx-accent focus:outline-none w-72"
              />
              <span className="text-xs text-nx-muted">
                Showing {filteredCrimeStats.length} aggregate records
              </span>
            </div>

            {/* Crime Context Table */}
            <div className="glass-card rounded-lg overflow-x-auto border border-nx-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-nx-panelAlt/80 border-b border-nx-border text-nx-muted font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Area / State</th>
                    <th className="py-2.5 px-3">Year</th>
                    <th className="py-2.5 px-3">Subgroup</th>
                    <th className="py-2.5 px-3 text-right">Reported Cases</th>
                    <th className="py-2.5 px-3 text-right">Victims Total</th>
                    <th className="py-2.5 px-3 text-right">18-30 Yrs</th>
                    <th className="py-2.5 px-3 text-right">30-50 Yrs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nx-border/40 text-nx-text">
                  {filteredCrimeStats.map((row, idx) => (
                    <tr key={idx} className="hover:bg-nx-bgAlt/50 transition-colors">
                      <td className="py-2 px-3 font-semibold text-nx-heading">{row.areaName}</td>
                      <td className="py-2 px-3 font-mono">{row.year}</td>
                      <td className="py-2 px-3 text-nx-muted">{row.subgroup}</td>
                      <td className="py-2 px-3 text-right font-bold text-nx-accent">{row.reportedCases}</td>
                      <td className="py-2 px-3 text-right font-bold text-nx-text">{row.victimsTotal}</td>
                      <td className="py-2 px-3 text-right text-nx-muted">{row.victims18to30}</td>
                      <td className="py-2 px-3 text-right text-nx-muted">{row.victims30to50}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

