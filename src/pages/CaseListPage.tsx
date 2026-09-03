import { useMemo, useState } from 'react';
import { MapPin, Calendar, Trash2, AlertTriangle, Bookmark } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { getCaseData, isDeletableCase, deleteCase } from '@/data';
import { formatDate, caseLabel } from '@/lib/meta';
import { getBookmarkedCaseIds, toggleCaseBookmark } from '@/lib/bookmarks';
import PageHeader from '@/components/PageHeader';

export default function CaseListPage() {
  const {
    cases, selectCase, selectedCaseId, backToCases, refreshCases,
    showBookmarkedOnly, setShowBookmarkedOnly,
  } = useInvestigation();

  // Which card is currently asking "are you sure?". Deleting is a two-step
  // action rather than a native confirm() dialog: a browser dialog blocks
  // the whole page, and an inline prompt keeps the case name visible so
  // there is no doubt about which case is about to go.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  // Bookmarks themselves are a client-only convenience (localStorage), so
  // the id set lives in local component state — bumping bookmarkVersion
  // just forces a re-read of storage after a toggle, the same cache-bust
  // pattern the case store itself uses. The show-bookmarked-only *filter*
  // lives in context instead (see InvestigationContext), so the top bar's
  // Bookmarks button can turn it on before landing here.
  const [bookmarkVersion, setBookmarkVersion] = useState(0);
  const bookmarkedIds = useMemo(() => getBookmarkedCaseIds(), [bookmarkVersion]);

  // State / crime-type filters — options are derived from whatever cases
  // actually exist, so the dropdowns never offer a value with zero results.
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [crimeTypeFilter, setCrimeTypeFilter] = useState<string>('all');

  const stateOptions = useMemo(
    () => Array.from(new Set(cases.map((c) => c.state).filter(Boolean))).sort(),
    [cases],
  );
  const crimeTypeOptions = useMemo(
    () => Array.from(new Set(cases.map((c) => c.crimeCategory).filter(Boolean))).sort(),
    [cases],
  );

  const handleToggleBookmark = (e: React.MouseEvent, caseId: string) => {
    e.stopPropagation();
    toggleCaseBookmark(caseId);
    setBookmarkVersion((v) => v + 1);
  };

  const handleDelete = (caseId: string) => {
    const removed = deleteCase(caseId);
    setConfirmingId(null);
    if (!removed) return;
    // Drop the selection if the open case is the one that just went away,
    // otherwise the workspace would be pointing at a case that no longer
    // resolves.
    if (selectedCaseId === caseId) backToCases();
    refreshCases();
  };

  // Bookmarked cases surface first; within each group, original order is
  // preserved so this never fights with however `cases` is already sorted.
  const orderedCases = useMemo(() => {
    let list = showBookmarkedOnly ? cases.filter((c) => bookmarkedIds.has(c.id)) : cases;
    if (stateFilter !== 'all') list = list.filter((c) => c.state === stateFilter);
    if (crimeTypeFilter !== 'all') list = list.filter((c) => c.crimeCategory === crimeTypeFilter);
    return [...list].sort((a, b) => {
      const aB = bookmarkedIds.has(a.id) ? 1 : 0;
      const bB = bookmarkedIds.has(b.id) ? 1 : 0;
      return bB - aB;
    });
  }, [cases, bookmarkedIds, showBookmarkedOnly, stateFilter, crimeTypeFilter]);

  const filtersActive = stateFilter !== 'all' || crimeTypeFilter !== 'all';

  return (
    <div className="flex-1 overflow-y-auto">
      <PageHeader
        title="Cases"
        description="Select a case to open its investigation workspace — network graph, entities, evidence, and timeline, built from the SIH Crime Graph Dataset of real, publicly reported cases."
      >
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          aria-label="Filter by state"
          className="h-[34px] px-2.5 rounded-lg text-[13px] font-medium border border-nx-border bg-nx-bgAlt/60 text-nx-text hover:border-nx-accent/30 transition-colors focus:outline-none focus:border-nx-accent/50"
        >
          <option value="all">All states</option>
          {stateOptions.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={crimeTypeFilter}
          onChange={(e) => setCrimeTypeFilter(e.target.value)}
          aria-label="Filter by crime type"
          className="h-[34px] px-2.5 rounded-lg text-[13px] font-medium border border-nx-border bg-nx-bgAlt/60 text-nx-text hover:border-nx-accent/30 transition-colors focus:outline-none focus:border-nx-accent/50"
        >
          <option value="all">All crime types</option>
          {crimeTypeOptions.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <button
          onClick={() => setShowBookmarkedOnly((v) => !v)}
          aria-pressed={showBookmarkedOnly}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-semibold border transition-all ${
            showBookmarkedOnly
              ? 'bg-nx-accent/15 text-nx-accent border-nx-accent/40'
              : 'text-nx-muted border-nx-border hover:text-nx-text hover:border-nx-accent/30'
          }`}
        >
          <Bookmark size={14} className={showBookmarkedOnly ? 'fill-current' : ''} />
          <span>{showBookmarkedOnly ? 'Bookmarked' : 'All cases'}</span>
        </button>
      </PageHeader>

      <div className="px-8 py-6 max-w-[1400px]">
        {orderedCases.length === 0 && (
          <div className="glass-card rounded-lg p-8 text-center text-sm text-nx-muted">
            {showBookmarkedOnly
              ? 'No bookmarked cases yet. Tap the bookmark icon on a case to pin it here.'
              : filtersActive
                ? 'No cases match the selected filters.'
                : 'No cases found.'}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {orderedCases.map((c) => {
            const data = getCaseData(c.id);
            const deletable = isDeletableCase(c.id);
            const isConfirming = confirmingId === c.id;
            const bookmarked = bookmarkedIds.has(c.id);

            return (
              // A div rather than a button: the delete control is itself a
              // button, and nesting one button inside another is invalid.
              <div
                key={c.id}
                role="button"
                tabIndex={0}
                onClick={() => { if (!isConfirming) selectCase(c.id); }}
                onKeyDown={(e) => {
                  if (isConfirming) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectCase(c.id);
                  }
                }}
                className="text-left glass-card rounded-lg p-5 hover:border-nx-accent/40 transition-all group flex flex-col gap-3.5 cursor-pointer focus:outline-none focus-visible:border-nx-accent/60"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[12px] text-nx-accent font-bold tracking-wide">{caseLabel(c)}</span>
                    <h2 className="text-[17px] font-bold text-nx-heading font-display mt-1 leading-snug group-hover:text-nx-accent transition-colors">
                      {c.name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={(e) => handleToggleBookmark(e, c.id)}
                      title={bookmarked ? 'Remove bookmark' : 'Bookmark this case'}
                      aria-label={bookmarked ? `Remove bookmark from ${c.name}` : `Bookmark ${c.name}`}
                      aria-pressed={bookmarked}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${
                        bookmarked
                          ? 'text-nx-accent border-nx-accent/40 bg-nx-accent/10'
                          : 'text-nx-dim border-nx-border/60 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-nx-accent hover:border-nx-accent/40'
                      }`}
                    >
                      <Bookmark size={14} className={bookmarked ? 'fill-current' : ''} />
                    </button>
                    {/* Only user-created and ingested cases can be removed —
                        the static dataset cases have no delete control at all. */}
                    {deletable && !isConfirming && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setConfirmingId(c.id); }}
                        title="Delete this case"
                        aria-label={`Delete ${c.name}`}
                        className="w-8 h-8 rounded-lg border border-nx-border/60 flex items-center justify-center text-nx-dim opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-nx-danger hover:border-nx-danger/50 hover:bg-nx-danger/10 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline delete confirmation */}
                {isConfirming && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="p-3 rounded-lg bg-nx-danger/[0.08] border border-nx-danger/40 space-y-2.5"
                  >
                    <div className="flex gap-2">
                      <AlertTriangle size={14} className="text-nx-danger shrink-0 mt-0.5" />
                      <p className="text-[13px] text-nx-text leading-snug">
                        Delete <strong className="text-nx-heading">{c.name}</strong> and all
                        {' '}{(data?.entities.length ?? 1) - 1} entities, {data?.events.length ?? 0} events
                        {' '}and {data?.evidence.length ?? 0} evidence records? This cannot be undone.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="flex-1 py-1.5 rounded-lg bg-nx-danger text-white text-[13px] font-bold hover:opacity-90 transition-opacity"
                      >
                        Delete case
                      </button>
                      <button
                        onClick={() => setConfirmingId(null)}
                        className="px-3 py-1.5 rounded-lg border border-nx-border text-nx-text text-[13px] hover:border-nx-accent/50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Crime category */}
                <p className="text-[14px] text-nx-muted leading-relaxed">{c.crimeCategory}</p>

                {/* Meta row */}
                <div className="space-y-2 text-[13px] text-nx-dim">
                  <div className="flex items-center gap-2">
                    <MapPin size={12} className="shrink-0 text-nx-muted" />
                    <span className="truncate">{c.districtOrCity}, {c.state}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={12} className="shrink-0 text-nx-muted" />
                    <span className="truncate">
                      {formatDate(c.incidentStart)}
                      {c.incidentEnd && c.incidentEnd !== c.incidentStart ? ` – ${formatDate(c.incidentEnd)}` : ''}
                    </span>
                  </div>
                </div>

                {/* Status badge */}
                <div className="px-2.5 py-1.5 rounded-md bg-nx-bgAlt/60 border border-nx-border/60 text-[13px] font-medium text-nx-text">
                  {c.status}
                </div>

                {/* Record counts — the whole card is the open action */}
                <div className="pt-3 border-t border-nx-border/40 mt-auto">
                  <div className="flex items-center gap-4 text-[12px] text-nx-dim">
                    <span><strong className="text-nx-text font-semibold">{(data?.entities.length ?? 1) - 1}</strong> entities</span>
                    <span><strong className="text-nx-text font-semibold">{data?.events.length ?? 0}</strong> events</span>
                    <span><strong className="text-nx-text font-semibold">{data?.evidence.length ?? 0}</strong> evidence</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
