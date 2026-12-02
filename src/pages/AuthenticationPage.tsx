import React, { useEffect, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { useAppState } from '../context/AppStateContext';
import { supabase } from '../lib/supabase';

type AuthMode = 'login' | 'signup' | 'reset';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function passwordError(password: string) {
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include an uppercase letter, lowercase letter, and number.';
  }
  return '';
}

function readableAuthError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes('email not confirmed')) return 'Please verify your email before signing in.';
  if (normalized.includes('invalid login credentials')) return 'Incorrect email or password.';
  if (normalized.includes('already registered') || normalized.includes('already exists')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  return message;
}

export function AuthenticationPage() {
  const { navigate, isPasswordRecovery } = useAppState();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isPasswordRecovery) {
      setMode('reset');
      setSuccessMsg('Choose a new password for your account.');
      setErrorMsg('');
    }
  }, [isPasswordRecovery]);

  const clearMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const validateEmail = () => {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }
    return true;
  };

const navigateAfterLogin = () => {
  const allowedRoutes = [
    'dashboard',
    'interview-setup',
    'resume-upload',
    'career-roadmap',
    'preparation-hub',
  ] as const;

  const destination = sessionStorage.getItem(
    'preppilot_auth_redirect'
  );

  sessionStorage.removeItem('preppilot_auth_redirect');

  if (
    destination &&
    allowedRoutes.includes(destination as (typeof allowedRoutes)[number])
  ) {
    navigate(destination as (typeof allowedRoutes)[number]);
    return;
  }

  navigate('dashboard');
};

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateEmail() || !password) {
      if (!password) setErrorMsg('Please enter your password.');
      return;
    }
    clearMessages();
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setSubmitting(false);
    if (error) {
      setErrorMsg(readableAuthError(error.message));
      return;
    }
    navigateAfterLogin();
  };

  const handleSignup = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = fullName.trim();
    if (!cleanName) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!validateEmail()) return;
    const weakPasswordMessage = passwordError(password);
    if (weakPasswordMessage) {
      setErrorMsg(weakPasswordMessage);
      return;
    }
    clearMessages();
    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: cleanName } },
    });
    setSubmitting(false);
    if (error) {
      setErrorMsg(readableAuthError(error.message));
      return;
    }
    if (data.user?.identities?.length === 0) {
      setErrorMsg('An account with this email may already exist. Try signing in or resetting your password.');
      return;
    }
    setPassword('');
    setSuccessMsg('Account created. Check your email to verify your address before signing in.');
  };

  const handleRecoveryRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateEmail()) return;
    clearMessages();
    setSubmitting(true);
    const redirectTo = `${window.location.origin}${window.location.pathname}#/auth`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    setSubmitting(false);
    if (error) {
      setErrorMsg(readableAuthError(error.message));
      return;
    }
    setSuccessMsg('If an account exists for this email, a recovery link has been sent. Check your inbox.');
  };

  const handlePasswordUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    const weakPasswordMessage = passwordError(password);
    if (weakPasswordMessage) {
      setErrorMsg(weakPasswordMessage);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Your new passwords do not match.');
      return;
    }
    clearMessages();
    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);
    if (error) {
      setErrorMsg(readableAuthError(error.message));
      return;
    }
    setPassword('');
    setConfirmPassword('');
    navigate('dashboard');
  };

  const inputClass = 'w-full rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary';
  const buttonClass = 'w-full text-center px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface text-on-surface">
      <aside className="lg:col-span-5 bg-surface-secondary border-b lg:border-b-0 lg:border-r border-outline p-gutter-xl flex flex-col justify-between gap-gutter-xl">
        <button type="button" onClick={() => navigate('landing')} className="flex items-center gap-gutter-sm self-start">
          <BrandLogo size={64} />
          <span className="font-headline text-headline-sm text-on-surface">PrepPilot AI</span>
        </button>

        <div className="flex flex-col gap-gutter-md max-w-md">
          <span className="font-mono text-mono-sm text-secondary">CAREER ENGINEERING WORKSPACE</span>
          <h1 className="font-headline text-headline-lg text-on-surface">Prepare Smarter. Perform Better. Get Hired.</h1>
          <p className="font-body text-body-md text-on-surface-muted">Practice role-calibrated AI interviews, audit your resume for ATS readiness, and track your engineering roadmap in one workspace.</p>
          <ul className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <li className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface-muted"><span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">check_circle</span><span>6-axis technical &amp; behavioral interview scoring</span></li>
            <li className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface-muted"><span className="material-symbols-outlined text-secondary text-title-md" aria-hidden="true">check_circle</span><span>Automated ATS keyword &amp; bullet-impact auditing</span></li>
            <li className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface-muted"><span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">check_circle</span><span>Structured 7-phase developer career roadmaps</span></li>
          </ul>
        </div>

        <p className="font-mono text-mono-sm text-on-surface-muted">CS Engineering Platform · 2026</p>
      </aside>

      <main className="lg:col-span-7 flex items-center justify-center p-gutter-lg lg:p-gutter-xl">
        <div className="w-full max-w-md bg-surface-card border border-outline rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
          {!isPasswordRecovery && (
            <div className="grid grid-cols-3 gap-gutter-xs bg-surface-secondary p-1 rounded border border-outline" role="tablist" aria-label="Authentication Mode">
              {(['login', 'signup', 'reset'] as AuthMode[]).map((nextMode) => (
                <button key={nextMode} type="button" role="tab" aria-selected={mode === nextMode} disabled={submitting} onClick={() => { setMode(nextMode); clearMessages(); }} className={mode === nextMode ? 'py-gutter-xs rounded bg-surface-elevated text-on-surface font-label text-label-md border border-outline' : 'py-gutter-xs rounded text-on-surface-muted hover:text-on-surface font-label text-label-md'}>
                  {nextMode === 'login' ? 'Sign In' : nextMode === 'signup' ? 'Sign Up' : 'Reset'}
                </button>
              ))}
            </div>
          )}

          {errorMsg && <div role="alert" className="bg-error-container border border-error rounded px-gutter-md py-gutter-sm font-body text-body-sm text-on-error-container">{errorMsg}</div>}
          {successMsg && <div role="status" className="bg-success-container border border-success rounded px-gutter-md py-gutter-sm font-body text-body-sm text-on-success-container">{successMsg}</div>}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md">
              <div><h2 className="font-headline text-headline-md text-on-surface">Sign in to your workspace</h2><p className="font-body text-body-sm text-on-surface-muted">Enter your credentials to resume your preparation.</p></div>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-md text-on-surface">Email</span><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} disabled={submitting} /></label>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-md text-on-surface">Password</span><input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className={inputClass} disabled={submitting} /></label>
              <button type="submit" disabled={submitting} className={buttonClass}>{submitting ? 'Signing In…' : 'Sign In'}</button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="flex flex-col gap-gutter-md">
              <div><h2 className="font-headline text-headline-md text-on-surface">Create student account</h2><p className="font-body text-body-sm text-on-surface-muted">Set up your personalized career preparation workspace.</p></div>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-md text-on-surface">Full Name</span><input type="text" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" className={inputClass} disabled={submitting} /></label>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-md text-on-surface">University or Work Email</span><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} disabled={submitting} /></label>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-md text-on-surface">Password</span><input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8+ characters, uppercase, lowercase, number" className={inputClass} disabled={submitting} /></label>
              <button type="submit" disabled={submitting} className={buttonClass}>{submitting ? 'Creating Account…' : 'Create Account'}</button>
            </form>
          )}

          {mode === 'reset' && !isPasswordRecovery && (
            <form onSubmit={handleRecoveryRequest} className="flex flex-col gap-gutter-md">
              <div><h2 className="font-headline text-headline-md text-on-surface">Reset password</h2><p className="font-body text-body-sm text-on-surface-muted">We will send a recovery link to your registered email.</p></div>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-md text-on-surface">Email</span><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} disabled={submitting} /></label>
              <button type="submit" disabled={submitting} className={buttonClass}>{submitting ? 'Sending…' : 'Send Recovery Link'}</button>
            </form>
          )}

          {mode === 'reset' && isPasswordRecovery && (
            <form onSubmit={handlePasswordUpdate} className="flex flex-col gap-gutter-md">
              <div><h2 className="font-headline text-headline-md text-on-surface">Choose a new password</h2><p className="font-body text-body-sm text-on-surface-muted">Use a strong password to secure your workspace.</p></div>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-md text-on-surface">New Password</span><input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} disabled={submitting} /></label>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-md text-on-surface">Confirm New Password</span><input type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputClass} disabled={submitting} /></label>
              <button type="submit" disabled={submitting} className={buttonClass}>{submitting ? 'Updating Password…' : 'Update Password'}</button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
