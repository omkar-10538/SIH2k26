import { Maximize2, Minimize2, Route, Tag, RefreshCw } from 'lucide-react';

interface GraphControlsProps {
  showLabels: boolean;
  onToggleLabels: () => void;
  onFitGraph: () => void;
  onResetGraph: () => void;
  onTracePath: () => void;
  isFullscreen: boolean;
  onExitFullscreen: () => void;
}

export default function GraphControls({
  showLabels,
  onToggleLabels,
  onFitGraph,
  onResetGraph,
  onTracePath,
  isFullscreen,
  onExitFullscreen,
}: GraphControlsProps) {
  return (
    <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-1.5 p-1.5 glass-card rounded-lg shadow-nx-panel text-sm text-nx-text">
      {/* Zoom / Fit Controls */}
      <button
        onClick={onFitGraph}
        title="Fit Graph to Screen"
        className="flex items-center gap-1 px-2.5 py-1.5 bg-nx-bgAlt/80 hover:bg-nx-border rounded text-nx-muted hover:text-nx-text border border-nx-border transition-colors"
      >
        <Maximize2 size={13} />
        <span>Fit</span>
      </button>

      {isFullscreen && (
        <button
          onClick={onExitFullscreen}
          title="Exit Full Screen"
          className="flex items-center gap-1 px-2.5 py-1.5 bg-nx-accent/15 hover:bg-nx-accent/25 rounded text-nx-accent border border-nx-accent/30 transition-colors font-medium"
        >
          <Minimize2 size={13} />
          <span>Exit Full Screen</span>
        </button>
      )}

      <div className="w-[1px] h-4 bg-nx-border mx-0.5" />

      {/* Trace Path */}
      <button
        onClick={onTracePath}
        title="Trace Path Between Entities"
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-nx-bgAlt/80 hover:bg-nx-border rounded text-nx-muted hover:text-nx-text border border-nx-border transition-colors text-[13px]"
      >
        <Route size={13} />
        <span>Trace Path</span>
      </button>

      {/* Label Toggle */}
      <button
        onClick={onToggleLabels}
        title="Toggle Node Labels"
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded transition-all text-[13px] ${
          showLabels
            ? 'bg-nx-accent/15 text-nx-accent border border-nx-accent/30 font-medium'
            : 'bg-nx-bgAlt/80 text-nx-muted hover:text-nx-text border border-nx-border'
        }`}
      >
        <Tag size={13} />
        <span>Labels</span>
      </button>

      <div className="w-[1px] h-4 bg-nx-border mx-0.5" />

      {/* Reset */}
      <button
        onClick={onResetGraph}
        title="Reset Selection & View"
        className="flex items-center gap-1 px-2.5 py-1.5 bg-nx-bgAlt/80 hover:bg-nx-border rounded text-nx-muted hover:text-nx-text border border-nx-border transition-colors"
      >
        <RefreshCw size={13} />
        <span>Reset</span>
      </button>
    </div>
  );
}
