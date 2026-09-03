interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
}

export default function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-center px-6">
      {icon && (
        <div className="w-12 h-12 rounded-lg bg-nx-bgAlt border border-nx-border flex items-center justify-center text-nx-dim mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-nx-muted font-display">{title}</h3>
      {description && (
        <p className="text-sm text-nx-dim mt-1.5 max-w-xs">{description}</p>
      )}
    </div>
  );
}
