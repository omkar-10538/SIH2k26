import { InvestigationProvider, useInvestigation } from '@/context/InvestigationContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { EffectsProvider } from '@/context/EffectsContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';

import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import Drawer from '@/components/Drawer';
import TracePathPanel from '@/components/TracePathPanel';
import IngestPanel from '@/components/IngestPanel';
import AddCaseForm from '@/components/AddCaseForm';
import ReviewQueuePanel from '@/components/ReviewQueuePanel';

import DashboardPage from '@/pages/DashboardPage';
import CaseListPage from '@/pages/CaseListPage';
import MapPage from '@/pages/MapPage';
import AiAssistantPage from '@/pages/AiAssistantPage';
import LoginPage from '@/pages/LoginPage';

import CaseOverviewPage from '@/pages/CaseOverviewPage';
import NetworkPage from '@/pages/NetworkPage';
import EntitiesPage from '@/pages/EntitiesPage';
import EvidencePage from '@/pages/EvidencePage';
import TimelinePage from '@/pages/TimelinePage';

function AppContent() {
  const {
    selectedCaseId, topSection, currentPage,
    entities, relationships, setPathResult,
    drawerOpen, drawerContent, closeDrawer, refreshCases,
    handleSelectNode,
  } = useInvestigation();

  // Before a case is opened: Dashboard / Cases / Map / AI Assistant.
  const renderTopLevelPage = () => {
    switch (topSection) {
      case 'dashboard': return <DashboardPage />;
      case 'cases': return <CaseListPage />;
      case 'map': return <MapPage />;
      case 'assistant': return <AiAssistantPage />;
      default: return <DashboardPage />;
    }
  };

  // Once a case is opened: Overview / Network / Entities / Evidence / Timeline.
  const renderCasePage = () => {
    switch (currentPage) {
      case 'overview': return <CaseOverviewPage />;
      case 'network': return <NetworkPage />;
      case 'entities': return <EntitiesPage />;
      case 'evidence': return <EvidencePage />;
      case 'timeline': return <TimelinePage />;
      default: return <CaseOverviewPage />;
    }
  };

  return (
    <div className="h-screen w-screen flex text-nx-text overflow-hidden font-sans select-none" style={{ isolation: 'isolate' }}>
      {/* NOTE: no `bg-nx-bg` on this wrapper or on <main> below. The body
          paints the base colour and the ambient wash (see index.css); an
          opaque background here would sit on top of that wash, leaving the
          frosted surfaces blurring a flat colour — which looks identical to
          a solid panel. Keep these transparent. */}
      {/* Persistent Sidebar — its contents switch between the top-level
          nav (Dashboard/Cases/Map/AI Assistant) and the case
          workspace nav (Overview/Network/Entities/Evidence/Timeline)
          based on whether a case is currently selected. */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Top Header */}
        <TopBar />

        {/* Page content */}
        <main className="flex-1 flex flex-col min-h-0">
          {selectedCaseId ? renderCasePage() : renderTopLevelPage()}
        </main>
      </div>

      {/* Global Drawer for TracePath / Ingest / Add Case */}
      <Drawer
        open={drawerOpen && drawerContent === 'tracePath'}
        onClose={closeDrawer}
        title="Trace Path Analysis"
      >
        <TracePathPanel
          allEntities={entities}
          relationships={relationships}
          onTraceExecute={(res) => setPathResult(res)}
          onClose={closeDrawer}
          onSelectEntity={handleSelectNode}
        />
      </Drawer>

      <Drawer
        open={drawerOpen && drawerContent === 'ingest'}
        onClose={closeDrawer}
        title="Ingest Intelligence"
        position="center"
        width="w-[680px]"
      >
        <IngestPanel
          onClose={closeDrawer}
          onIngestSuccess={refreshCases}
        />
      </Drawer>

      <Drawer
        open={drawerOpen && drawerContent === 'addCase'}
        onClose={closeDrawer}
        title="New Case"
        width="w-[520px]"
      >
        <AddCaseForm onClose={closeDrawer} />
      </Drawer>

      <Drawer
        open={drawerOpen && drawerContent === 'reviewQueue'}
        onClose={closeDrawer}
        title="Review Queue"
        width="w-[520px]"
      >
        {selectedCaseId && (
          <ReviewQueuePanel
            caseId={selectedCaseId}
            onClose={closeDrawer}
            onCommit={refreshCases}
          />
        )}
      </Drawer>
    </div>
  );
}

function Gate() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-nx-bg text-nx-muted text-base">
        Authenticating…
      </div>
    );
  }

  if (!session) {
    return <LoginPage />;
  }

  return (
    <InvestigationProvider>
      <AppContent />
    </InvestigationProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <EffectsProvider>
        <AuthProvider>
          <Gate />
        </AuthProvider>
      </EffectsProvider>
    </ThemeProvider>
  );
}
