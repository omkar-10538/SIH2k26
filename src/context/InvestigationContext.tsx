import { createContext, useContext, useState, useCallback, useMemo, useRef, useEffect, type ReactNode } from 'react';
import type { EntityType, TimelineEvent, Case, Entity, Relationship, Evidence, Community, Alert } from '@/types';
import type { PathResult } from '@/lib/computation';
import { getCases, getCaseData, addCustomCase, type NewCaseInput } from '@/data';
import { caseLabel } from '@/lib/meta';

// Pages inside a case's workspace (shown once a case is selected).
export type PageId = 'overview' | 'network' | 'entities' | 'evidence' | 'timeline';
// Top-level sections shown before any case is selected.
export type TopSection = 'dashboard' | 'cases' | 'map' | 'assistant';
export type RightPanelView = 'none' | 'entity' | 'relationship' | 'tracePath' | 'alerts' | 'evidence' | 'ingest';

// One entry in the in-app navigation history. The app has no router, so
// "where you are" is these three pieces of state together: which case is
// open (if any), which top-level section is showing when none is, and
// which page of the case workspace is showing when one is. Recording them
// as a stack is what makes a Back button possible without adding
// react-router and rewriting every navigation call as a URL.
interface NavState {
  selectedCaseId: string | null;
  topSection: TopSection;
  currentPage: PageId;
}

const MAX_HISTORY = 50;

interface InvestigationContextValue {
  // Case selection
  cases: Case[];
  selectedCaseId: string | null;
  currentCase: Case | null;
  selectCase: (caseId: string) => void;
  backToCases: () => void;
  addCase: (input: NewCaseInput) => Case;
  /** Re-read the case store — call after an ingest writes a case or an addition. */
  refreshCases: () => void;

  // Top-level navigation (Dashboard / Cases / Map / AI Assistant) — only relevant
  // while no case is selected; the case workspace uses currentPage instead.
  topSection: TopSection;
  setTopSection: (s: TopSection) => void;

  // In-app navigation history
  /** Return to the previous case / section / page. No-op at the start of history. */
  goBack: () => void;
  /** False when there is nothing to go back to, so the control can disable itself. */
  canGoBack: boolean;
  /** Human-readable name of the destination, for the control's tooltip. */
  backLabel: string | null;

  // Data (derived from the selected case's real dataset)
  entities: Entity[];
  relationships: Relationship[];
  evidenceList: Evidence[];
  events: TimelineEvent[];
  communities: Community[];
  alertsList: Alert[];

  // Navigation
  currentPage: PageId;
  navigateTo: (page: PageId, opts?: { entityId?: string; evidenceId?: string; edgeId?: string }) => void;

  // Filters & Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterEntityType: EntityType | 'all';
  setFilterEntityType: (t: EntityType | 'all') => void;
  filterCommunityId: number | string | 'all';
  setFilterCommunityId: (id: number | string | 'all') => void;
  /** Lives here (rather than as local state on CaseListPage) so other UI —
   *  the top bar's Bookmarks button — can turn it on and land on an
   *  already-filtered Cases list, instead of just navigating there and
   *  leaving the user to flip the toggle themselves. */
  showBookmarkedOnly: boolean;
  setShowBookmarkedOnly: (v: boolean) => void;

  // Graph Toggles
  showLabels: boolean;
  setShowLabels: (v: boolean) => void;
  showRelationshipTypes: boolean;
  setShowRelationshipTypes: (v: boolean) => void;
  showCommunities: boolean;
  setShowCommunities: (v: boolean) => void;

  // Selection
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  selectedEdgeId: string | null;
  setSelectedEdgeId: (id: string | null) => void;
  selectedEvidenceId: string | null;
  setSelectedEvidenceId: (id: string | null) => void;
  selectedEventId: string | null;
  setSelectedEventId: (id: string | null) => void;

  // Path
  pathResult: PathResult | null;
  setPathResult: (r: PathResult | null) => void;

  // Right Panel
  rightPanelView: RightPanelView;
  setRightPanelView: (v: RightPanelView) => void;

  // Drawer / Modal
  drawerOpen: boolean;
  drawerContent: 'tracePath' | 'ingest' | 'addCase' | 'reviewQueue' | null;
  openDrawer: (content: 'tracePath' | 'ingest' | 'addCase' | 'reviewQueue') => void;
  closeDrawer: () => void;

  // Handlers
  handleSelectNode: (id: string | null) => void;
  handleSelectEdge: (id: string | null) => void;
  handleSelectEvidence: (id: string) => void;
  handleSelectEvent: (event: TimelineEvent) => void;
  handleResetFilters: () => void;
}

const InvestigationContext = createContext<InvestigationContextValue | null>(null);

export function useInvestigation() {
  const ctx = useContext(InvestigationContext);
  if (!ctx) throw new Error('useInvestigation must be used within InvestigationProvider');
  return ctx;
}

export function InvestigationProvider({ children }: { children: ReactNode }) {
  // Case list & selection. casesVersion is bumped whenever a case is added
  // so the memoized list re-reads the (built-in + localStorage-backed
  // custom) case store.
  // casesVersion is an intentional cache-bust trigger — getCases() itself
  // takes no args, so bumping this number is what forces the memo to re-read
  // the case store after addCase() writes a new custom case.
  const [casesVersion, setCasesVersion] = useState(0);
  const cases = useMemo(() => getCases(), [casesVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>('24-0817');
  const [topSection, setTopSectionState] = useState<TopSection>('dashboard');

  // casesVersion is in the deps deliberately: ingesting a document INTO the
  // currently open case writes an addition to the store, and without this
  // the merged data would not appear until the user switched cases.
  const caseData = useMemo(
    () => (selectedCaseId ? getCaseData(selectedCaseId) : null),
    [selectedCaseId, casesVersion], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const currentCase = caseData?.case ?? null;
  const entities = caseData?.entities ?? [];
  const relationships = caseData?.relationships ?? [];
  const evidenceList = caseData?.evidence ?? [];
  const events = caseData?.events ?? [];
  const communities = caseData?.communities ?? [];
  const alertsList = caseData?.alerts ?? [];

  // Navigation
  const [currentPage, setCurrentPage] = useState<PageId>('overview');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEntityType, setFilterEntityType] = useState<EntityType | 'all'>('all');
  const [filterCommunityId, setFilterCommunityId] = useState<number | string | 'all'>('all');
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);

  // Graph Toggles
  const [showLabels, setShowLabels] = useState(true);
  const [showRelationshipTypes, setShowRelationshipTypes] = useState(true);
  const [showCommunities, setShowCommunities] = useState(false);

  // Selection
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Path
  const [pathResult, setPathResult] = useState<PathResult | null>(null);

  // Right Panel
  const [rightPanelView, setRightPanelView] = useState<RightPanelView>('none');

  // Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState<'tracePath' | 'ingest' | 'addCase' | 'reviewQueue' | null>(null);

  // ── Navigation history ───────────────────────────────────────────
  // navRef mirrors the current location so a handler can snapshot where
  // the user is *before* moving, without every navigation callback having
  // to list the three state values in its dependency array.
  const [history, setHistory] = useState<NavState[]>([]);
  const navRef = useRef<NavState>({ selectedCaseId, topSection, currentPage });

  useEffect(() => {
    navRef.current = { selectedCaseId, topSection, currentPage };
  }, [selectedCaseId, topSection, currentPage]);

  const pushHistory = useCallback((next: Partial<NavState>) => {
    const from = navRef.current;
    // Nothing to record if the click does not actually move anywhere.
    const unchanged =
      (next.selectedCaseId === undefined || next.selectedCaseId === from.selectedCaseId) &&
      (next.topSection === undefined || next.topSection === from.topSection) &&
      (next.currentPage === undefined || next.currentPage === from.currentPage);
    if (unchanged) return;
    setHistory((h) => [...h, from].slice(-MAX_HISTORY));
  }, []);

  const resetWorkspaceState = useCallback(() => {
    setCurrentPage('overview');
    setSearchQuery('');
    setFilterEntityType('all');
    setFilterCommunityId('all');
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setSelectedEvidenceId(null);
    setSelectedEventId(null);
    setPathResult(null);
    setRightPanelView('none');
    setDrawerOpen(false);
    setDrawerContent(null);
  }, []);

  const selectCase = useCallback((caseId: string) => {
    pushHistory({ selectedCaseId: caseId });
    setSelectedCaseId(caseId);
    resetWorkspaceState();
  }, [pushHistory, resetWorkspaceState]);

  const backToCases = useCallback(() => {
    pushHistory({ selectedCaseId: null, topSection: 'cases' });
    setSelectedCaseId(null);
    setTopSectionState('cases');
    resetWorkspaceState();
  }, [pushHistory, resetWorkspaceState]);

  const setTopSection = useCallback((s: TopSection) => {
    pushHistory({ topSection: s });
    setTopSectionState(s);
  }, [pushHistory]);

  // Restores a previous location wholesale — deliberately without going
  // through selectCase/navigateTo, since those would record another entry
  // and reset the workspace, turning Back into a loop.
  const goBack = useCallback(() => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    setSelectedCaseId(prev.selectedCaseId);
    setTopSectionState(prev.topSection);
    setCurrentPage(prev.currentPage);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setRightPanelView('none');
    setDrawerOpen(false);
    setDrawerContent(null);
  }, [history]);

  const openDrawer = useCallback((content: 'tracePath' | 'ingest' | 'addCase' | 'reviewQueue') => {
    setDrawerContent(content);
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    setDrawerContent(null);
  }, []);

  const addCase = useCallback((input: NewCaseInput) => {
    const newCase = addCustomCase(input);
    setCasesVersion((v) => v + 1);
    return newCase;
  }, []);

  // Same cache-bust as addCase, but for writes that happen outside this
  // context — the document ingest saves straight to the store, then calls
  // this so the case list and every memo keyed on it re-read.
  const refreshCases = useCallback(() => setCasesVersion((v) => v + 1), []);

  // Navigation with context preservation
  const navigateTo = useCallback((page: PageId, opts?: { entityId?: string; evidenceId?: string; edgeId?: string }) => {
    pushHistory({ currentPage: page });
    if (opts?.entityId) {
      setSelectedNodeId(opts.entityId);
      setSelectedEdgeId(null);
    }
    if (opts?.evidenceId) {
      setSelectedEvidenceId(opts.evidenceId);
    }
    if (opts?.edgeId) {
      setSelectedEdgeId(opts.edgeId);
      setSelectedNodeId(null);
    }
    // When navigating to network with a selected entity, set right panel
    if (page === 'network' && (opts?.entityId || selectedNodeId)) {
      setRightPanelView('entity');
    } else if (page === 'network' && (opts?.edgeId || selectedEdgeId)) {
      setRightPanelView('relationship');
    }
    setCurrentPage(page);
  }, [pushHistory, selectedNodeId, selectedEdgeId]);

  // Handlers
  const handleSelectNode = useCallback((id: string | null) => {
    setSelectedNodeId(id);
    setSelectedEdgeId(null);
    if (id) {
      setRightPanelView('entity');
    } else {
      setRightPanelView('none');
    }
  }, []);

  const handleSelectEdge = useCallback((id: string | null) => {
    setSelectedEdgeId(id);
    setSelectedNodeId(null);
    if (id) {
      setRightPanelView('relationship');
    } else {
      setRightPanelView('none');
    }
  }, []);

  const handleSelectEvidence = useCallback((id: string) => {
    setSelectedEvidenceId(id);
  }, []);

  const handleSelectEvent = useCallback((event: TimelineEvent) => {
    setSelectedEventId(event.id);
    if (event.relationshipId) {
      setSelectedEdgeId(event.relationshipId);
      setSelectedNodeId(null);
      setRightPanelView('relationship');
    } else if (event.entityIds.length > 0) {
      setSelectedNodeId(event.entityIds[0]);
      setSelectedEdgeId(null);
      setRightPanelView('entity');
    }
  }, []);

  // Label for the Back control's tooltip — names where Back will land.
  const SECTION_LABELS: Record<TopSection, string> = {
    dashboard: 'Dashboard',
    cases: 'Cases',
    map: 'Heatmap',
    assistant: 'AI Assistant',
  };
  const PAGE_LABELS: Record<PageId, string> = {
    overview: 'Case Overview',
    network: 'Network',
    entities: 'Entities',
    evidence: 'Evidence',
    timeline: 'Timeline',
  };

  const canGoBack = history.length > 0;
  const backLabel = useMemo(() => {
    const prev = history[history.length - 1];
    if (!prev) return null;
    if (prev.selectedCaseId) {
      const c = cases.find((x) => x.id === prev.selectedCaseId);
      const page = PAGE_LABELS[prev.currentPage] ?? prev.currentPage;
      return c ? `${caseLabel(c)} · ${page}` : page;
    }
    return SECTION_LABELS[prev.topSection] ?? prev.topSection;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, cases]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setFilterEntityType('all');
    setFilterCommunityId('all');
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setPathResult(null);
    setRightPanelView('none');
  }, []);

  return (
    <InvestigationContext.Provider value={{
      cases, selectedCaseId, currentCase, selectCase, backToCases, addCase, refreshCases,
      topSection, setTopSection,
      goBack, canGoBack, backLabel,
      entities, relationships, evidenceList, events, communities, alertsList,
      currentPage, navigateTo,
      searchQuery, setSearchQuery,
      filterEntityType, setFilterEntityType,
      filterCommunityId, setFilterCommunityId,
      showBookmarkedOnly, setShowBookmarkedOnly,
      showLabels, setShowLabels,
      showRelationshipTypes, setShowRelationshipTypes,
      showCommunities, setShowCommunities,
      selectedNodeId, setSelectedNodeId,
      selectedEdgeId, setSelectedEdgeId,
      selectedEvidenceId, setSelectedEvidenceId,
      selectedEventId, setSelectedEventId,
      pathResult, setPathResult,
      rightPanelView, setRightPanelView,
      drawerOpen, drawerContent, openDrawer, closeDrawer,
      handleSelectNode, handleSelectEdge, handleSelectEvidence, handleSelectEvent,
      handleResetFilters,
    }}>
      {children}
    </InvestigationContext.Provider>
  );
}
