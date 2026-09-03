import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  width?: string;
  /** 'right' (default) pins a full-height panel to the right edge, as
   *  before. 'center' floats a shorter panel in the middle of the screen —
   *  used for drawers that read better as a dialog than a side panel. */
  position?: 'right' | 'center';
}

export default function Drawer({ open, onClose, title, children, width = 'w-[420px]', position = 'right' }: DrawerProps) {
  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const header = title && (
    <div className="px-5 py-4 border-b border-nx-border flex items-center justify-between shrink-0">
      <h2 className="text-base font-bold text-nx-heading font-display">{title}</h2>
      <button
        onClick={onClose}
        className="p-1.5 rounded hover:bg-nx-accent/10 text-nx-muted hover:text-nx-accent border border-transparent hover:border-nx-accent/20 transition-colors"
      >
        <X size={16} />
      </button>
    </div>
  );

  if (position === 'center') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Centered panel */}
        <div
          className={`relative ${width} max-w-[92vw] max-h-[85vh] glass-panel border border-nx-border rounded-xl shadow-nx-panel flex flex-col animate-slide-in-right`}
        >
          {header}
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        className={`relative ${width} h-full glass-panel border-l border-nx-border shadow-nx-panel flex flex-col animate-slide-in-right`}
      >
        {header}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
