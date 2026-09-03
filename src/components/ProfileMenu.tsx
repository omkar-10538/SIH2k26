import { useState, useRef, useEffect } from 'react';
import { User as UserIcon, LogOut, ShieldCheck, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

function formatStamp(value?: string | null) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// Account menu in the top bar. Holds the signed-in officer's login details
// (from the Supabase session) and the sign-out action — both of which used to
// live at the bottom of the sidebar.
export default function ProfileMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const email = user?.email ?? 'Not signed in';
  // Local-part of the email is the closest thing to a display name we have
  // unless the account carries an explicit full_name in its metadata.
  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.email ? user.email.split('@')[0] : 'Guest');
  const initial = displayName.charAt(0).toUpperCase();

  const details = [
    { icon: ShieldCheck, label: 'Role', value: user?.role || 'authenticated' },
    { icon: Clock, label: 'Last sign-in', value: formatStamp(user?.last_sign_in_at) },
  ];

  return (
    <div ref={ref} className="relative" id="profile-menu">
      <button
        id="profile-toggle-btn"
        onClick={() => setOpen((o) => !o)}
        title="Profile"
        className="flex items-center gap-2 px-2.5 py-1.5 rounded border transition-colors text-sm select-none"
        style={{
          background: 'var(--nx-control-bg)',
          borderColor: 'var(--nx-border)',
          color: 'var(--nx-text)',
        }}
      >
        <UserIcon size={12} />
        <span className="hidden sm:inline">Profile</span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-72 rounded overflow-hidden z-[999] animate-slide-in-right"
          style={{
            background: 'var(--nx-panel-bg-solid)',
            border: '1px solid var(--nx-border)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          }}
        >
          {/* Identity header */}
          <div
            className="flex items-center gap-3 px-3 py-3 border-b"
            style={{ borderColor: 'var(--nx-border)' }}
          >
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: 'var(--nx-accent-12)', color: 'var(--nx-accent)' }}
            >
              {initial}
            </span>
            <span className="min-w-0">
              <span
                className="block text-sm font-semibold truncate"
                style={{ color: 'var(--nx-heading)' }}
                title={displayName}
              >
                {displayName}
              </span>
              <span
                className="block text-[12px] truncate"
                style={{ color: 'var(--nx-muted)' }}
                title={email}
              >
                {email}
              </span>
            </span>
          </div>

          {/* Login details */}
          <div className="px-3 py-2 space-y-2">
            {details.map((d) => (
              <div key={d.label} className="flex items-start gap-2.5">
                <d.icon size={13} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--nx-dim)' }} />
                <span className="min-w-0">
                  <span className="block text-[11px]" style={{ color: 'var(--nx-dim)' }}>
                    {d.label}
                  </span>
                  <span
                    className="block text-[12px] break-all"
                    style={{ color: 'var(--nx-text)' }}
                  >
                    {d.value}
                  </span>
                </span>
              </div>
            ))}
          </div>

          {/* Sign out */}
          <button
            onClick={() => { setOpen(false); void signOut(); }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 border-t transition-colors text-left text-sm"
            style={{ borderColor: 'var(--nx-border)', color: 'var(--nx-danger)' }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'var(--nx-accent-12)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'transparent';
            }}
          >
            <LogOut size={14} className="flex-shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
