import { useState, type FormEvent } from 'react';
import { Shield, Mail, Lock, Phone, LogIn, UserPlus, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const GENDER_OPTIONS = [
  { value: '', label: 'Select gender' },
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export default function LoginPage() {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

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
    if (mode === 'signup' && !gender) {
      setError('Please select a gender.');
      return;
    }

    setSubmitting(true);
    if (mode === 'signin') {
      const { error: err } = await signIn(email.trim(), password);
      if (err) setError(err);
    } else {
      const { error: err, needsEmailConfirm } = await signUp(email.trim(), password, gender, phone);
      if (err) {
        setError(err);
      } else if (needsEmailConfirm) {
        setInfo('Account created. Check your email to confirm it, then sign in.');
        setMode('signin');
      } else {
        setInfo('Account created. You can sign in now.');
        setMode('signin');
      }
    }
    setSubmitting(false);
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfo('');
    setGoogleSubmitting(true);
    const { error: err } = await signInWithGoogle();
    if (err) setError(err);
    setGoogleSubmitting(false);
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-nx-bg text-nx-text relative overflow-hidden">
      <div className="relative w-full max-w-sm mx-4">
        <div className="border border-nx-border p-8 bg-nx-bg shadow-sm rounded-lg">
          {/* Branding */}
          <div className="flex flex-col items-center gap-3 mb-7">
            <div className="w-12 h-12 border border-nx-accent/40 flex items-center justify-center text-nx-accent rounded-xl bg-nx-accent/5">
              <Shield size={22} />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-nx-heading font-display">
                Nexus
              </h1>
              <p className="text-[13px] text-nx-muted mt-1">
                {mode === 'signin' ? 'Sign in to your account' : 'Create a new account'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-nx-heading block">
                Email
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-nx-muted" />
                <input
                  type="email"
                  autoFocus
                  autoComplete="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-nx-inputBg border border-nx-border rounded-md text-sm text-nx-text placeholder:text-nx-dim font-sans focus:border-nx-accent focus:outline-none focus:ring-1 focus:ring-nx-accent transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-nx-heading block">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-nx-muted" />
                <input
                  type="password"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                  className="w-full pl-9 pr-3 py-2.5 bg-nx-inputBg border border-nx-border rounded-md text-sm text-nx-text placeholder:text-nx-dim font-sans focus:border-nx-accent focus:outline-none focus:ring-1 focus:ring-nx-accent transition-all"
                />
              </div>
            </div>

            {mode === 'signup' && (
              <>
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium text-nx-heading block">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => { setGender(e.target.value); setError(''); }}
                    className="w-full px-3 py-2.5 bg-nx-inputBg border border-nx-border rounded-md text-sm text-nx-text font-sans focus:border-nx-accent focus:outline-none focus:ring-1 focus:ring-nx-accent transition-all"
                  >
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium text-nx-heading block">
                    Phone number <span className="text-nx-muted font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-nx-muted" />
                    <input
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => { setPhone(e.target.value); setError(''); }}
                      placeholder="Optional"
                      className="w-full pl-9 pr-3 py-2.5 bg-nx-inputBg border border-nx-border rounded-md text-sm text-nx-text placeholder:text-nx-dim font-sans focus:border-nx-accent focus:outline-none focus:ring-1 focus:ring-nx-accent transition-all"
                    />
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="flex items-start gap-2 text-sm text-nx-danger bg-nx-danger/10 p-2.5 rounded-md border border-nx-danger/20">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {info && (
              <div className="flex items-start gap-2 text-sm text-nx-success bg-nx-success/10 p-2.5 rounded-md border border-nx-success/20">
                <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                <span>{info}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || googleSubmitting}
              className="w-full py-2.5 mt-2 bg-nx-accent hover:bg-nx-accent/90 disabled:opacity-50 text-nx-bg font-medium rounded-md text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : mode === 'signin' ? (
                <LogIn size={16} />
              ) : (
                <UserPlus size={16} />
              )}
              <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-nx-border"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 bg-nx-bg text-nx-muted text-[12px]">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={submitting || googleSubmitting}
              className="mt-5 w-full flex items-center justify-center gap-2.5 py-2.5 border border-nx-border bg-nx-inputBg hover:bg-nx-border/50 rounded-md text-sm font-medium text-nx-heading transition-colors disabled:opacity-50 shadow-sm"
            >
              {googleSubmitting ? (
                <Loader2 size={16} className="animate-spin text-nx-muted" />
              ) : (
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
              )}
              Google
            </button>
          </div>

          <div className="mt-6 text-center text-[13.5px] text-nx-muted">
            {mode === 'signin' ? (
              <>
                Don't have an account?{' '}
                <button
                  onClick={() => { setMode('signup'); setError(''); setInfo(''); setPassword(''); }}
                  className="text-nx-accent hover:underline font-medium transition-colors"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  onClick={() => { setMode('signin'); setError(''); setInfo(''); setPassword(''); setGender(''); setPhone(''); }}
                  className="text-nx-accent hover:underline font-medium transition-colors"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
