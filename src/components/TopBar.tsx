import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowLeft, X, User as UserIcon, FileText, FolderKanban, Clock as ClockIcon } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { formatDate, caseLabel } from '@/lib/meta';
import type { TimelineEvent } from '@/types';
import Clock from '@/components/Clock';
import SettingsMenu from '@/components/SettingsMenu';
import BookmarksButton from '@/components/BookmarksButton';
import ProfileMenu from '@/components/ProfileMenu';

const MAX_PER_GROUP = 5;

export default function TopBar() {
  const {
    searchQuery, setSearchQuery, goBack, canGoBack, backLabel,
    selectedCaseId, cases, selectCase,
    entities, evidenceList, events,
    navigateTo, handleSelectNode, handleSelectEvidence, handleSelectEvent,
  } = useInvestigation();

  const [isOpen, setIsOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Outside-click dismissal, same pattern as SettingsMenu / ProfileMenu.
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setIsOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const query = searchQuery.trim().toLowerCase();

  // Inside a case: search its entities, evidence, and timeline events.
  // Outside a case: search the case registry itself — the app has no
  // single flat index spanning every case, so this is what "global search"
  // can actually mean without pulling in every case's full dataset.
  const results = useMemo(() => {
    if (!query) return null;

    const matchedCases = !selectedCaseId
      ? cases.filter((c) =>
          c.name.toLowerCase().includes(query) ||
          c.id.toLowerCase().includes(query) ||
          c.crimeCategory.toLowerCase().includes(query) ||
          c.state.toLowerCase().includes(query) ||
          c.districtOrCity.toLowerCase().includes(query)
        ).slice(0, MAX_PER_GROUP)
      : [];

    const matchedEntities = selectedCaseId
      ? entities.filter((e) =>
          e.type !== 'case' && (
            e.name.toLowerCase().includes(query) ||
            e.id.toLowerCase().includes(query) ||
            (!!e.alias && e.alias.toLowerCase().includes(query))
          )
        ).slice(0, MAX_PER_GROUP)
      : [];

    const matchedEvidence = selectedCaseId
      ? evidenceList.filter((ev) =>
          ev.title.toLowerCase().includes(query) ||
          ev.id.toLowerCase().includes(query) ||
          ev.summary.toLowerCase().includes(query)
        ).slice(0, MAX_PER_GROUP)
      : [];

    const matchedEvents = selectedCaseId
      ? events.filter((evt) =>
          evt.title.toLowerCase().includes(query) ||
          evt.description.toLowerCase().includes(query)
        ).slice(0, MAX_PER_GROUP)
      : [];

    return { cases: matchedCases, entities: matchedEntities, evidence: matchedEvidence, events: matchedEvents };
  }, [query, selectedCaseId, cases, entities, evidenceList, events]);

  const totalResults = results
    ? results.cases.length + results.entities.length + results.evidence.length + results.events.length
    : 0;

  const closeAndClear = () => {
    setIsOpen(false);
    setSearchQuery('');
  };

  const goToCase = (id: string) => { selectCase(id); closeAndClear(); };
  const goToEntity = (id: string) => { handleSelectNode(id); navigateTo('entities'); closeAndClear(); };
  const goToEvidence = (id: string) => { handleSelectEvidence(id); navigateTo('evidence', { evidenceId: id }); closeAndClear(); };
  const goToEvent = (evt: TimelineEvent) => { handleSelectEvent(evt); navigateTo('timeline'); closeAndClear(); };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      (e.target as HTMLInputElement).blur();
      return;
    }
    if (e.key !== 'Enter' || !results) return;
    if (results.cases[0]) goToCase(results.cases[0].id);
    else if (results.entities[0]) goToEntity(results.entities[0].id);
    else if (results.evidence[0]) goToEvidence(results.evidence[0].id);
    else if (results.events[0]) goToEvent(results.events[0]);
  };

  const rowHover = (bg: string) => ({
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => { (e.currentTarget as HTMLElement).style.background = bg; },
    onMouseLeave: (e: React.MouseEvent<HTMLElement>) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; },
  });

  return (
    <header className="h-12 glass-topbar px-5 flex items-center gap-3 shrink-0 z-30">
      {/* Back — the app has no browser history to fall back on, so this
          walks the in-app navigation stack instead */}
      <button
        onClick={goBack}
        disabled={!canGoBack}
        title={canGoBack ? `Back to ${backLabel}` : 'Nothing to go back to'}
        aria-label="Go back"
        className="flex items-center gap-1.5 h-9 px-2.5 rounded border border-nx-border text-sm shrink-0 transition-colors enabled:text-nx-text enabled:hover:text-nx-accent enabled:hover:border-nx-accent/40 disabled:text-nx-dim disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ background: 'var(--nx-control-bg)' }}
      >
        <ArrowLeft size={14} className="shrink-0" />
        <span className="hidden sm:inline">Back</span>
      </button>

      {/* Global search — wide again (fills the spare space between Back
          and the button cluster, same as before), and now actually
          functional: it searches the open case's entities/evidence/
          timeline (or the case registry itself when no case is open) and
          jumps straight to whatever you pick. */}
      <div ref={wrapRef} className="relative flex-1 min-w-0">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-nx-muted pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={selectedCaseId ? 'Search entities, evidence...' : 'Search cases...'}
          className="w-full h-9 pl-9 pr-8 bg-nx-inputBg border border-nx-border rounded text-sm text-nx-text placeholder:text-nx-dim font-sans transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => { setSearchQuery(''); setIsOpen(false); }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-nx-dim hover:text-nx-accent transition-colors"
          >
            <X size={14} />
          </button>
        )}

        {isOpen && query && (
          <div
            className="absolute left-0 top-full mt-2 w-[26rem] max-w-[85vw] rounded overflow-hidden z-[999] animate-slide-in-right"
            style={{
              background: 'var(--nx-panel-bg-solid)',
              border: '1px solid var(--nx-border)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
              maxHeight: 'calc(100vh - 5rem)',
              overflowY: 'auto',
            }}
          >
            {totalResults === 0 && (
              <div className="px-3 py-3 text-[13px]" style={{ color: 'var(--nx-muted)' }}>
                No matches for &ldquo;{searchQuery}&rdquo;
              </div>
            )}

            {results && results.cases.length > 0 && (
              <div>
                <div className="px-3 py-1.5 text-[11px] uppercase tracking-wide" style={{ color: 'var(--nx-dim)' }}>Cases</div>
                {results.cases.map((c) => (
                  <button key={c.id} onClick={() => goToCase(c.id)} className="w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors" {...rowHover('var(--nx-accent-12)')}>
                    <FolderKanban size={13} style={{ color: 'var(--nx-dim)' }} className="shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold truncate" style={{ color: 'var(--nx-heading)' }}>{c.name}</span>
                      <span className="block text-[11px] truncate" style={{ color: 'var(--nx-muted)' }}>{caseLabel(c)} · {c.crimeCategory}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {results && results.entities.length > 0 && (
              <div>
                <div className="px-3 py-1.5 text-[11px] uppercase tracking-wide border-t" style={{ color: 'var(--nx-dim)', borderColor: 'var(--nx-border)' }}>Entities</div>
                {results.entities.map((e) => (
                  <button key={e.id} onClick={() => goToEntity(e.id)} className="w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors" {...rowHover('var(--nx-accent-12)')}>
                    <UserIcon size={13} style={{ color: 'var(--nx-dim)' }} className="shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold truncate" style={{ color: 'var(--nx-heading)' }}>{e.name}</span>
                      <span className="block text-[11px] truncate" style={{ color: 'var(--nx-muted)' }}>{e.id}{e.alias ? ` · ${e.alias}` : ''}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {results && results.evidence.length > 0 && (
              <div>
                <div className="px-3 py-1.5 text-[11px] uppercase tracking-wide border-t" style={{ color: 'var(--nx-dim)', borderColor: 'var(--nx-border)' }}>Evidence</div>
                {results.evidence.map((ev) => (
                  <button key={ev.id} onClick={() => goToEvidence(ev.id)} className="w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors" {...rowHover('var(--nx-accent-12)')}>
                    <FileText size={13} style={{ color: 'var(--nx-dim)' }} className="shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold truncate" style={{ color: 'var(--nx-heading)' }}>{ev.title}</span>
                      <span className="block text-[11px] truncate" style={{ color: 'var(--nx-muted)' }}>{ev.id}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {results && results.events.length > 0 && (
              <div>
                <div className="px-3 py-1.5 text-[11px] uppercase tracking-wide border-t" style={{ color: 'var(--nx-dim)', borderColor: 'var(--nx-border)' }}>Timeline</div>
                {results.events.map((evt) => (
                  <button key={evt.id} onClick={() => goToEvent(evt)} className="w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors" {...rowHover('var(--nx-accent-12)')}>
                    <ClockIcon size={13} style={{ color: 'var(--nx-dim)' }} className="shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold truncate" style={{ color: 'var(--nx-heading)' }}>{evt.title}</span>
                      <span className="block text-[11px] truncate" style={{ color: 'var(--nx-muted)' }}>{formatDate(evt.date)}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live clock, then bookmarks, appearance, and account controls. Kept
          as direct children of the header — same gap-3 as every other
          item here — so Clock / Bookmarks / Settings / Profile sit an
          equal distance apart rather than forming a separately-spaced
          cluster. */}
      <Clock />
      <BookmarksButton />
      <SettingsMenu />
      <ProfileMenu />
    </header>
  );
}
