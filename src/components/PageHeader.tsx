interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

export default function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="px-8 pt-7 pb-5 border-b-2 border-nx-border shrink-0">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-nx-heading font-display tracking-tight">{title}</h1>
          {description && (
            <p className="text-sm text-nx-muted mt-1.5 max-w-2xl leading-relaxed">{description}</p>
          )}
        </div>
        {children && (
          <div className="flex items-center gap-2 shrink-0">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
