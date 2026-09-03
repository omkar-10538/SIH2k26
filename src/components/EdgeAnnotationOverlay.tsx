import React from 'react';

export interface ActiveAnnotation {
  id: string;
  x: number;
  y: number;
  label: string;
  subText?: string;
  color?: string;
}

interface EdgeAnnotationOverlayProps {
  annotations: ActiveAnnotation[];
}

export default function EdgeAnnotationOverlay({ annotations }: EdgeAnnotationOverlayProps) {
  if (!annotations || annotations.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
      {annotations.map((ann) => (
        <div
          key={ann.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1 bg-[#0d1117]/95 border border-[#30363d] rounded-md shadow-2xl backdrop-blur-sm animate-fade-in text-[11px] font-mono tracking-wide"
          style={{
            left: `${ann.x}px`,
            top: `${ann.y}px`,
            borderColor: ann.color || '#58a6ff',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: ann.color || '#58a6ff' }} />
          <span className="font-bold text-nx-heading">{ann.label}</span>
          {ann.subText && (
            <span className="text-[10px] text-nx-dim px-1 py-0.2 bg-nx-panel/60 rounded border border-nx-border/40">
              {ann.subText}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
