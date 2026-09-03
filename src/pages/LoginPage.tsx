import { useState, type FormEvent } from 'react';
import { Shield, Mail, Lock, LogIn, UserPlus, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !password.trim()) {
      setError('Enter both an email and a password.');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    if (mode === 'signin') {
      const { error: err } = await signIn(email.trim(), password);
      if (err) setError(err);
    } else {
      const { error: err, needsEmailConfirm } = await signUp(email.trim(), password);
      if (err) {
        setError(err);
      } else if (needsEmailConfirm) {
        setInfo('Account created. Check your email to confirm it, then sign in.');
        setMode('signin');
      }
      // If no confirmation is required, onAuthStateChange fires and the
      // app moves past the login screen automatically.
    }
    setSubmitting(false);
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-nx-bg text-nx-text relative overflow-hidden">
      <div className="relative w-full max-w-sm mx-4">
        <div className="border border-nx-border p-8">
          {/* Branding */}
          <div className="flex flex-col items-center gap-3 mb-7">
            <div className="w-12 h-12 border border-nx-accent/40 flex items-center justify-center text-nx-accent">
              <Shield size={22} />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-nx-heading font-display">
                Nexus
              </h1>
              <p className="text-[12px] text-nx-muted mt-0.5">
                Investigative Intelligence
              </p>
            </div>
          </div>

          {/* Sign in / Sign up tabs */}
          <div className="grid grid-cols-2 gap-1 mb-5 p-1 bg-nx-inputBg border border-nx-border rounded-md">
            <button
              type="button"
              onClick={() => { setMode('signin'); setError(''); setInfo(''); }}
              className={`py-1.5 rounded text-sm transition-colors ${
                mode === 'signin' ? 'bg-nx-accent text-nx-bg font-bold' : 'text-nx-muted hover:text-nx-text'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(''); setInfo(''); }}
              className={`py-1.5 rounded text-sm transition-colors ${
                mode === 'signup' ? 'bg-nx-accent text-nx-bg font-bold' : 'text-nx-muted hover:text-nx-text'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[12px] text-nx-muted block">
                Email
              </label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-nx-muted" />
                <input
                  type="email"
                  autoFocus
                  autoComplete="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="officer@agency.gov"
                  className="w-full pl-9 pr-3 py-2.5 bg-nx-inputBg border border-nx-border rounded-md text-base text-nx-text placeholder:text-nx-dim font-sans focus:border-nx-accent focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[12px] text-nx-muted block">
                Password
              </label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-nx-muted" />
                <input
                  type="password"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                  className="w-full pl-9 pr-3 py-2.5 bg-nx-inputBg border border-nx-border rounded-md text-base text-nx-text placeholder:text-nx-dim font-sans focus:border-nx-accent focus:outline-none transition-colors"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 text-sm text-nx-danger">
                <AlertCircle size={13} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {info && (
              <div className="flex items-start gap-2 text-sm text-nx-success">
                <CheckCircle2 size={13} className="shrink-0 mt-0.5" />
                <span>{info}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 mt-2 bg-nx-accent hover:opacity-90 disabled:opacity-50 text-nx-bg font-bold rounded-md text-sm transition-opacity flex items-center justify-center gap-2"
            >
              {submitting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : mode === 'signin' ? (
                <LogIn size={15} />
              ) : (
                <UserPlus size={15} />
              )}
              <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
            </button>
          </form>

          <p className="text-[12px] text-nx-dim text-center mt-5">
            Access is restricted to authenticated investigators. Your credentials are managed by Supabase Auth.
          </p>
        </div>
      </div>
    </div>
  );
}
