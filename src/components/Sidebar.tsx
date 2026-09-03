import {
  LayoutDashboard, Network, Users, FileText, Clock, FolderKanban, Map,
  Settings, ChevronLeft, ChevronRight, Shield, ArrowLeftCircle, Bot
} from 'lucide-react';
import { useState } from 'react';
import { useInvestigation, type PageId, type TopSection } from '@/context/InvestigationContext';
import { caseLabel } from '@/lib/meta';

// Shown once a case is opened.
const CASE_NAV_ITEMS: { id: PageId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Case Overview', icon: LayoutDashboard },
  { id: 'network', label: 'Network', icon: Network },
  { id: 'entities', label: 'Entities', icon: Users },
  { id: 'evidence', label: 'Evidence', icon: FileText },
  { id: 'timeline', label: 'Timeline', icon: Clock },
];

// Shown before any case is opened.
const TOP_NAV_ITEMS: { id: TopSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'cases', label: 'Cases', icon: FolderKanban },
  { id: 'map', label: 'Heatmap', icon: Map },
  { id: 'assistant', label: 'AI Assistant', icon: Bot },
];

export default function Sidebar() {
  const {
    selectedCaseId, currentCase, currentPage, navigateTo, backToCases,
    topSection, setTopSection, openDrawer,
  } = useInvestigation();
  const [collapsed, setCollapsed] = useState(false);

  const inCase = !!selectedCaseId;

  return (
    <aside
      className={`h-full flex flex-col glass-panel shrink-0 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Branding */}
      <div className="px-4 py-5 border-b border-nx-border/60 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 border border-nx-accent/40 flex items-center justify-center text-nx-accent shrink-0">
            <Shield size={16} />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-nx-heading font-display">Nexus</h1>
              <p className="text-[11px] text-nx-muted truncate">
                Investigative Intelligence
              </p>
            </div>
          )}
        </div>

        {/* Case badge — only while a case is open */}
        {!collapsed && inCase && currentCase && (
          <div className="mt-3 px-2.5 py-2 border border-nx-border">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-nx-accent font-bold">{caseLabel(currentCase)}</span>
              <span className="cyber-badge px-1.5 py-0.5 rounded bg-nx-success/15 text-nx-success border border-nx-success/30 truncate max-w-[70px]" title={currentCase.status}>
                {currentCase.status.split(/[/;]/)[0].trim()}
              </span>
            </div>
            <span className="text-sm font-bold text-nx-heading block mt-0.5 leading-snug">{currentCase.name}</span>
          </div>
        )}

        {/* Back to case list — only while a case is open */}
        {!collapsed && inCase && (
          <button
            onClick={backToCases}
            className="mt-2 w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-[12px] text-nx-muted hover:text-nx-accent hover:bg-nx-accent/[0.06] transition-colors"
          >
            <ArrowLeftCircle size={12} />
            <span>All Cases</span>
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {!collapsed && inCase && (
          <span className="text-[11px] font-semibold tracking-wide text-nx-dim px-2.5 mb-2 block uppercase">
            Investigation
          </span>
        )}

        {inCase ? (
          CASE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-md text-sm font-medium transition-colors relative group ${
                  isActive
                    ? 'text-nx-accent bg-nx-bgAlt/50'
                    : 'text-nx-muted hover:text-nx-text hover:bg-nx-bgAlt/30'
                }`}
                title={collapsed ? item.label : undefined}
              >
                {isActive && <span className="active-nav-item" />}
                <Icon size={16} className={isActive ? 'text-nx-accent' : 'text-nx-dim group-hover:text-nx-muted'} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })
        ) : (
          TOP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = topSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTopSection(item.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-md text-sm font-medium transition-colors relative group ${
                  isActive
                    ? 'text-nx-accent bg-nx-bgAlt/50'
                    : 'text-nx-muted hover:text-nx-text hover:bg-nx-bgAlt/30'
                }`}
                title={collapsed ? item.label : undefined}
              >
                {isActive && <span className="active-nav-item" />}
                <Icon size={16} className={isActive ? 'text-nx-accent' : 'text-nx-dim group-hover:text-nx-muted'} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })
        )}

        {/* Data / Ingest — global-only. It ingests intelligence into
            whichever case is open, but as a workspace-nav item it read as
            a per-case action; keeping it strictly on the top-level (Cases)
            nav makes clear it's a global data tool, not a case setting. */}
        {!inCase && (
          <button
            onClick={() => openDrawer('ingest')}
            className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-md text-sm font-medium text-nx-muted hover:text-nx-accent hover:bg-nx-bgAlt/30 transition-colors relative group"
            title={collapsed ? 'Data / Ingest' : undefined}
          >
            <Settings size={16} className="text-nx-dim group-hover:text-nx-accent" />
            {!collapsed && <span className="truncate">Data / Ingest</span>}
          </button>
        )}
      </nav>

      {/* Bottom section — Review Queue only while a case is open */}
      {selectedCaseId && (
        <div className="border-t border-nx-border/60 px-2 py-3 space-y-0.5 shrink-0">
          <button
            onClick={() => openDrawer('reviewQueue')}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm text-nx-muted hover:text-nx-accent hover:bg-nx-accent/[0.06] border border-transparent hover:border-nx-accent/20 transition-all"
            title={collapsed ? 'Review Queue' : undefined}
          >
            <div className="flex items-center gap-2.5">
              <Shield size={16} className="text-nx-accent" />
              {!collapsed && <span>Review Queue</span>}
            </div>
          </button>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="border-t border-nx-border/60 px-2.5 py-2 flex items-center justify-center text-nx-dim hover:text-nx-accent transition-colors"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  );
}
