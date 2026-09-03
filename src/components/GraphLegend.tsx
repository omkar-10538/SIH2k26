import { useState } from 'react';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';
import { ENTITY_VISUALS } from '@/lib/graphIcons';

export default function GraphLegend() {
  const [collapsed, setCollapsed] = useState(true);

  const legendItems = [
    { key: 'person', label: 'Person', color: ENTITY_VISUALS.person.color },
    { key: 'phone', label: 'Phone', color: ENTITY_VISUALS.phone.color },
    { key: 'vehicle', label: 'Vehicle', color: ENTITY_VISUALS.vehicle.color },
    { key: 'location', label: 'Location', color: ENTITY_VISUALS.location.color },
    { key: 'account', label: 'Account', color: ENTITY_VISUALS.account.color },
    { key: 'organization', label: 'Organization', color: ENTITY_VISUALS.organization.color },
    { key: 'event', label: 'Event', color: ENTITY_VISUALS.event.color },
  ];

  return (
    <div className="absolute bottom-4 right-4 z-20 bg-[#0d1117]/90 backdrop-blur-md border border-nx-border/80 rounded-xl shadow-xl text-xs text-nx-text max-w-xs overflow-hidden">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full px-3 py-1.5 flex items-center justify-between gap-2 font-semibold text-nx-muted hover:text-nx-text bg-nx-panel/60 transition-colors"
      >
        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
          <Info size={13} className="text-nx-accent" />
          <span>Graph Legend</span>
        </div>
        {collapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>

      {!collapsed && (
        <div className="p-3 space-y-3 border-t border-nx-border/60">
          <div>
            <span className="text-[10px] text-nx-dim block mb-1.5 uppercase font-semibold">Entity Types</span>
            <div className="grid grid-cols-2 gap-1.5">
              {legendItems.map((item) => (
                <div key={item.key} className="flex items-center gap-1.5 text-[11px]">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-nx-muted">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-nx-border/40 pt-2">
            <span className="text-[10px] text-nx-dim block mb-1.5 uppercase font-semibold">Link Styles</span>
            <div className="space-y-1 text-[11px] text-nx-muted">
              <div className="flex items-center gap-2">
                <span className="w-6 h-[2px] bg-nx-accent inline-block" />
                <span>Call / Identity (Solid)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-[2px] border-b border-dashed border-nx-warning inline-block" />
                <span>Transaction (Dashed)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-[2px] border-b border-dotted border-emerald-400 inline-block" />
                <span>Surveillance (Dotted)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
