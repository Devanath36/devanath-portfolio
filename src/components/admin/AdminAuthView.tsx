import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {
  ADMIN_EMAIL,
  readableAuthError,
  sendAdminPasswordReset,
  signInAdminWithEmail,
} from '../../lib/firebase';
import {
  loginAdminWithPassword,
  requestServerPasswordRecovery,
  setupAdminAccount,
  type AdminAuthStatus,
} from '../../services/adminAuthService';
import {INPUT_CLS, LABEL_CLS} from './adminUi';

type AuthMode = 'signin' | 'setup' | 'reset';

const REMEMBERED_USER_ID_KEY = 'admin_remembered_user_id';

function readRememberedUserId(): string {
  try {
    return window.localStorage.getItem(REMEMBERED_USER_ID_KEY) || '';
  } catch {
    return '';
  }
}

function saveRememberedUserId(userId: string | null): void {
  try {
    if (userId) {
      window.localStorage.setItem(REMEMBERED_USER_ID_KEY, userId);
    } else {
      window.localStorage.removeItem(REMEMBERED_USER_ID_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

export function AdminAuthView({
  authReady,
  authStatus,
  onAuthenticated,
  onBackToPortfolio,
}: {
  authReady: boolean;
  authStatus: AdminAuthStatus | null;
  onAuthenticated: (status: AdminAuthStatus) => Promise<void> | void;
  onBackToPortfolio: () => void;
}) {
  const needsSetup = Boolean(authStatus && !authStatus.configured);
  const [mode, setMode] = useState<AuthMode>(() => (needsSetup ? 'setup' : 'signin'));
  const [userId, setUserId] = useState<string>(() => readRememberedUserId());
  const [rememberUserId, setRememberUserId] = useState<boolean>(() => Boolean(readRememberedUserId()));
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [setupSteps, setSetupSteps] = useState<string[]>([]);

  useEffect(() => {
    if (authStatus && !authStatus.configured) {
      setMode('setup');
    } else if (authStatus && authStatus.configured && mode === 'setup') {
      setMode('signin');
    }
  }, [authStatus, mode]);

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#100B10] px-6 text-sm text-[#B9A9AF]">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-[#D9A0A7] animate-pulse"
          />
          <span>Verifying administrator session…</span>
        </div>
      </div>
    );
  }

  const clearFeedback = () => {
    setError(null);
    setNotice(null);
    setSetupSteps([]);
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    clearFeedback();

    const trimmedUserId = userId.trim();
    if (!trimmedUserId) {
      setError('Please enter your User ID.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setBusy(true);
    try {
      const result = await loginAdminWithPassword({
        userId: trimmedUserId,
        password,
      });

      saveRememberedUserId(rememberUserId ? trimmedUserId : null);

      // Quietly attach matching Email/Password database session if configured (never fails login)
      if (trimmedUserId.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        try {
          await signInAdminWithEmail(trimmedUserId, password);
        } catch {
          // Database session can be connected later inside Account & Security if Email/Password is enabled
        }
      }

      setPassword('');
      await onAuthenticated({
        configured: true,
        source: result.source,
        authenticated: true,
        userId: result.userId,
        expiresAt: result.expiresAt,
        recoveryEmailConfigured: Boolean(authStatus?.recoveryEmailConfigured),
        serverMailConfigured: false,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    clearFeedback();

    const trimmedUserId = userId.trim();
    if (trimmedUserId.length < 3) {
      setError('Choose a User ID with at least 3 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Choose a strong password of at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and confirmation do not match.');
      return;
    }

    setBusy(true);
    try {
      const result = await setupAdminAccount({
        userId: trimmedUserId,
        password,
        recoveryEmail: recoveryEmail.trim() || undefined,
      });

      saveRememberedUserId(rememberUserId ? trimmedUserId : null);
      setPassword('');
      setConfirmPassword('');
      await onAuthenticated({
        configured: true,
        source: result.source,
        authenticated: true,
        userId: result.userId,
        expiresAt: result.expiresAt,
        recoveryEmailConfigured: Boolean(recoveryEmail.trim() || trimmedUserId.includes('@')),
        serverMailConfigured: false,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete administrator setup.');
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    clearFeedback();

    const trimmedEmail = recoveryEmail.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid verified recovery email address.');
      return;
    }

    setBusy(true);
    try {
      // Attempt verified email recovery when the address matches the configured admin email
      if (trimmedEmail === ADMIN_EMAIL.toLowerCase()) {
        try {
          await sendAdminPasswordReset(trimmedEmail);
          setNotice(
            'A password-reset link has been sent to your verified recovery email inbox. Follow the link to choose a new password.'
          );
          return;
        } catch (firebaseErr) {
          const code = (firebaseErr as {code?: string})?.code || '';
          if (code === 'auth/too-many-requests') {
            setError(readableAuthError(firebaseErr));
            return;
          }
          // Fall through to honest server recovery status & setup instructions
        }
      }

      const result = await requestServerPasswordRecovery(trimmedEmail);
      setNotice(result.message);
      setSetupSteps(result.setupInstructions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process recovery request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-x-clip bg-[#100B10] px-5 py-12 text-[#F1E5DC] sm:px-6">
      {/* Subtle cinematic Burgundy + Rose Gold ambient background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className="absolute left-[-10%] top-[-8%] h-[460px] w-[460px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(100,26,54,0.72) 0%, rgba(57,13,32,0.28) 52%, transparent 76%)',
          }}
        />
        <div
          className="absolute bottom-[-12%] right-[-8%] h-[440px] w-[440px] rounded-full opacity-28 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(183,110,121,0.42) 0%, rgba(57,13,32,0.14) 56%, transparent 80%)',
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-md">
        <button
          type="button"
          onClick={onBackToPortfolio}
          className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium tracking-[0.04em] text-[#B9A9AF] transition-colors hover:text-[#F1E5DC]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Portfolio
        </button>

        <div className="mt-6 rounded-2xl border border-[#B76E79]/28 bg-[#19060E]/92 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-9">
          <div className="flex items-center gap-2.5 text-[#E7B8A8]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9A0A7]/32 bg-[#2B0C18]">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9A0A7]">
                Private Access
              </p>
              <p className="text-xs text-[#B9A9AF]">Portfolio Administration</p>
            </div>
          </div>

          <h1 className="mt-5 font-editorial text-3xl font-semibold tracking-tight text-[#F1E5DC]">
            {mode === 'signin'
              ? 'Admin Sign In'
              : mode === 'setup'
                ? 'Initial Admin Setup'
                : 'Forgot Password'}
          </h1>
          <p className="mt-2 text-sm leading-[1.62] text-[#B9A9AF]">
            {mode === 'signin'
              ? 'Enter your administrator User ID and password to access the management workspace.'
              : mode === 'setup'
                ? 'No administrator password is configured yet. Create your User ID and strong password once to lock access.'
                : 'Enter your verified recovery email address to check available password recovery options.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-[#9B4154]/65 bg-[#2B0C16] px-3.5 py-2.5 text-xs leading-[1.58] text-[#F3CBD2]"
            >
              {error}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-[#D9A0A7]/38 bg-[#280D1B] px-3.5 py-3 text-xs leading-[1.6] text-[#F1E5DC]"
            >
              <p>{notice}</p>
              {setupSteps.length > 0 && (
                <ol className="mt-2.5 list-decimal space-y-1.5 pl-4 text-[11px] leading-[1.55] text-[#D9CAD0]">
                  {setupSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="admin-user-id" className={LABEL_CLS}>
                  User ID
                </label>
                <input
                  id="admin-user-id"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="Enter your User ID"
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="admin-password" className="text-[11px] font-medium tracking-[0.04em] text-[#D9CAD0]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setRecoveryEmail(userId.includes('@') ? userId : '');
                      setMode('reset');
                    }}
                    className="cursor-pointer text-xs font-medium text-[#D9A0A7] transition-colors hover:text-[#F1E5DC]"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`${INPUT_CLS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[#B9A9AF] transition-colors hover:text-[#E7B8A8]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-0.5 text-xs text-[#D9CAD0]">
                <input
                  type="checkbox"
                  checked={rememberUserId}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setRememberUserId(checked);
                    if (!checked) saveRememberedUserId(null);
                  }}
                  className="h-3.5 w-3.5 rounded accent-[#D9A0A7]"
                />
                <span>Remember User ID</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="mt-2 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-4 py-2.5 text-sm font-semibold text-[#1A060F] shadow-[0_8px_28px_rgba(183,110,121,0.22)] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                {busy ? 'Signing In…' : 'Sign In'}
              </button>
            </form>
          )}

          {mode === 'setup' && (
            <form onSubmit={handleSetup} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="setup-user-id" className={LABEL_CLS}>
                  Create User ID *
                </label>
                <input
                  id="setup-user-id"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="e.g. devanath-admin"
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <label htmlFor="setup-recovery-email" className={LABEL_CLS}>
                  Recovery Email (optional)
                </label>
                <input
                  id="setup-recovery-email"
                  type="email"
                  autoComplete="email"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <label htmlFor="setup-password" className={LABEL_CLS}>
                  Password (min 8 characters) *
                </label>
                <div className="relative">
                  <input
                    id="setup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Choose a strong password"
                    className={`${INPUT_CLS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[#B9A9AF] transition-colors hover:text-[#E7B8A8]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="setup-confirm-password" className={LABEL_CLS}>
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    id="setup-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className={`${INPUT_CLS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                    aria-pressed={showConfirmPassword}
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[#B9A9AF] transition-colors hover:text-[#E7B8A8]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mt-2 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-4 py-2.5 text-sm font-semibold text-[#1A060F] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                {busy ? 'Creating Account…' : 'Create Admin Account'}
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleForgotPassword} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="recovery-email" className={LABEL_CLS}>
                  Verified Recovery Email
                </label>
                <input
                  id="recovery-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="Enter verified recovery email"
                  className={INPUT_CLS}
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-4 py-2.5 text-sm font-semibold text-[#1A060F] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {busy ? 'Checking Recovery…' : 'Request Password Recovery'}
              </button>

              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  setMode('signin');
                }}
                className="w-full cursor-pointer py-1.5 text-xs font-medium text-[#B9A9AF] transition-colors hover:text-[#F1E5DC]"
              >
                Back to Sign In
              </button>
            </form>
          )}

          <div className="mt-6 flex items-start gap-2.5 border-t border-[#B76E79]/18 pt-4 text-[11px] leading-[1.58] text-[#9E8A92]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D9A0A7]" aria-hidden="true" />
            <p>
              Server-verified User ID and password authentication using salted password hashes,
              HttpOnly session cookies, and rate limiting against repeated sign-in attempts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
