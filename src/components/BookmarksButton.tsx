import { Bookmark } from 'lucide-react';
import { useInvestigation } from '@/context/InvestigationContext';
import { getBookmarkedCaseIds } from '@/lib/bookmarks';

// Top-bar shortcut to bookmarked cases. Sits beside SettingsMenu rather than
// inside ProfileMenu — bookmarks are about case triage, not the account —
// and is actually functional: it flips the shared showBookmarkedOnly flag
// (see InvestigationContext) before navigating, so the Cases list is
// already filtered to bookmarks when it lands, not just pointed at the
// unfiltered list with a toggle the user still has to find and click.
export default function BookmarksButton() {
  const { backToCases, setShowBookmarkedOnly } = useInvestigation();
  const count = getBookmarkedCaseIds().size;

  const handleClick = () => {
    setShowBookmarkedOnly(true);
    backToCases();
  };

  return (
    <button
      onClick={handleClick}
      title="Bookmarked cases"
      className="flex items-center gap-2 px-2.5 py-1.5 rounded border transition-colors text-sm select-none"
      style={{
        background: 'var(--nx-control-bg)',
        borderColor: 'var(--nx-border)',
        color: 'var(--nx-text)',
      }}
    >
      <Bookmark size={12} className={count > 0 ? 'fill-current' : ''} style={{ color: count > 0 ? 'var(--nx-accent)' : undefined }} />
      <span className="hidden sm:inline">Bookmarks</span>
      {count > 0 && (
        <span className="text-[11px]" style={{ color: 'var(--nx-dim)' }}>{count}</span>
      )}
    </button>
  );
}
