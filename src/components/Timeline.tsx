import { useMemo, useState } from 'react';
import { Clock, ChevronUp, ChevronDown, FileText, Search, Lock, AlertTriangle, Gavel } from 'lucide-react';
import type { TimelineEvent } from '@/types';
import { getEventVisual, formatDate } from '@/lib/meta';

interface TimelineProps {
  events: TimelineEvent[];
  selectedEventId: string | null;
  onSelectEvent: (event: TimelineEvent) => void;
}

const EVENT_ICONS = { FileText, Search, Lock, AlertTriangle, Gavel };

export default function Timeline({ events, selectedEventId, onSelectEvent }: TimelineProps) {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const presentCategories = useMemo(
    () => Array.from(new Set(events.map(e => e.category))),
    [events]
  );

  const filteredEvents = filterCategory === 'all'
    ? events
    : events.filter((e) => e.category === filterCategory);

  return (
    <div className="w-full bg-nx-panel border-t border-nx-border text-nx-text shrink-0 z-20 transition-all duration-300">
      {/* Header bar */}
      <div className="px-4 py-2 bg-nx-panelAlt flex items-center justify-between border-b border-nx-border/60">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 text-sm font-bold text-nx-heading shrink-0">
            <Clock size={14} className="text-nx-accent" />
            <span>Investigation Timeline ({filteredEvents.length})</span>
          </div>

          {/* Category filter pills */}
          {isOpen && (
            <div className="hidden sm:flex items-center gap-1 ml-4 overflow-x-auto">
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-2 py-0.5 rounded text-[12px] transition-all shrink-0 ${
                  filterCategory === 'all'
                    ? 'bg-nx-accent/20 text-nx-accent border border-nx-accent/40 font-semibold'
                    : 'text-nx-muted hover:text-nx-text hover:bg-nx-bgAlt border border-transparent'
                }`}
              >
                All Events
              </button>
              {presentCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  title={cat}
                  className={`px-2 py-0.5 rounded text-[12px] transition-all shrink-0 max-w-[160px] truncate ${
                    filterCategory === cat
                      ? 'bg-nx-accent/20 text-nx-accent border border-nx-accent/40 font-semibold'
                      : 'text-nx-muted hover:text-nx-text hover:bg-nx-bgAlt border border-transparent'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1 px-2 py-1 rounded bg-nx-bgAlt hover:bg-nx-border text-nx-muted hover:text-nx-text text-sm transition-colors shrink-0"
        >
          <span>{isOpen ? 'Minimize' : 'Expand'}</span>
          {isOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
      </div>

      {/* Events scroll container */}
      {isOpen && (
        <div className="p-3 overflow-x-auto whitespace-nowrap scrollbar-thin">
          {filteredEvents.length === 0 ? (
            <p className="text-[13px] text-nx-dim px-1">No timeline events recorded for this case.</p>
          ) : (
          <div className="inline-flex gap-3 min-w-full pb-1">
            {filteredEvents.map((evt) => {
              const visual = getEventVisual(evt.category);
              const Icon = EVENT_ICONS[visual.icon] || Clock;
              const isSelected = evt.id === selectedEventId;

              const badgeColor =
                evt.severity === 'critical' ? 'border-nx-danger/50 text-nx-danger bg-nx-danger/10' :
                evt.severity === 'high' ? 'border-nx-warning/50 text-nx-warning bg-nx-warning/10' :
                'border-nx-accent/40 text-nx-accent bg-nx-accent/10';

              return (
                <div
                  key={evt.id}
                  onClick={() => onSelectEvent(evt)}
                  className={`w-64 p-3 rounded-lg border cursor-pointer transition-all shrink-0 inline-block text-left whitespace-normal ${
                    isSelected
                      ? 'bg-nx-accent/15 border-nx-accent'
                      : 'bg-nx-bgAlt hover:bg-nx-panel border-nx-border hover:border-nx-borderHover'
                  }`}
                >
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className="text-nx-muted">{formatDate(evt.date)}</span>
                    <span className={`px-1.5 py-0.2 rounded border font-bold text-[11px] max-w-[110px] truncate ${badgeColor}`}>
                      {evt.category}
                    </span>
                  </div>

                  <div className="flex items-start gap-2">
                    <Icon size={14} className="text-nx-accent shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-nx-heading font-display truncate">{evt.title}</h4>
                      <p className="text-[13px] text-nx-muted line-clamp-2 mt-0.5">{evt.description}</p>
                    </div>
                  </div>

                  {(evt.entityIds.length > 0 || evt.evidenceIds.length > 0) && (
                    <div className="mt-2 pt-1.5 border-t border-nx-border/50 flex items-center justify-between text-[12px] text-nx-dim">
                      <span>Linked: {evt.entityIds.length} entities</span>
                      {evt.evidenceIds.length > 0 && (
                        <span className="text-nx-accent">
                          {evt.evidenceIds[0]}{evt.evidenceIds.length > 1 ? ` +${evt.evidenceIds.length - 1}` : ''}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          )}
        </div>
      )}
    </div>
  );
}
