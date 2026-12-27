import {Database, Eye, EyeOff, KeyRound, LogOut, Mail, ShieldCheck, Upload} from 'lucide-react';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import type {User} from 'firebase/auth';
import {
  ADMIN_EMAIL,
  FIREBASE_PROJECT_INFO,
  isVerifiedAdminEmail,
  readableAuthError,
  sendAdminPasswordReset,
  signInAdminWithEmail,
} from '../../lib/firebase';
import {
  changeAdminServerPassword,
  type AdminAuthStatus,
} from '../../services/adminAuthService';
import {PORTFOLIO_LIMITS} from '../../lib/validation';
import {
  saveProfile,
  saveSettings,
  uploadProfileAssetToStorage,
} from '../../services/firestoreService';
import type {ProfileData, SiteSettings, VisibilityStatus} from '../../types/portfolio';
import {clearFreelancePopupDismissal} from '../FreelancePopup';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  INPUT_CLS,
  LABEL_CLS,
  splitLines,
  ToggleSwitch,
  UploadProgressBar,
} from './adminUi';

// --- Personal Profile Manager ---
export function PersonalProfileManager({
  profile,
  onRefresh,
  onSuccess,
  onError,
}: {
  profile: ProfileData;
  onRefresh: () => Promise<void>;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}) {
  const [draft, setDraft] = useState<ProfileData>(profile);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const portraitRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleUploadPortrait = async (file: File) => {
    setBusy(true);
    setProgress(0);
    try {
      const uploaded = await uploadProfileAssetToStorage(file, 'portrait', draft.published, setProgress);
      setDraft((prev) => ({...prev, portraitUrl: uploaded.url, portraitStoragePath: uploaded.storagePath}));
      onSuccess('Portrait uploaded. Click "Save Profile" to publish.');
    } catch (err) {
      onError(err);
    } finally {
      setProgress(null);
      setBusy(false);
      if (portraitRef.current) portraitRef.current.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const trimmedUrl = (draft.portraitUrl || '').trim();
    if (trimmedUrl && !trimmedUrl.startsWith('/') && !PORTFOLIO_LIMITS.httpsUrlPattern.test(trimmedUrl)) {
      onError(new Error('Portrait URL must start with https:// or be left as the bundled portrait path.'));
      return;
    }
    setBusy(true);
    try {
      await saveProfile(draft);
      await onRefresh();
      onSuccess('Personal profile saved to Firestore.');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Personal Profile</h2>
        <p className="mt-1 text-sm text-[#B9A9AF]">Core identity, hero headline, professional title, and portrait image.</p>
      </div>
      <UploadProgressBar progress={progress} label="Uploading portrait…" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div><label className={LABEL_CLS}>Full Name *</label><input required maxLength={PORTFOLIO_LIMITS.profile.fullNameMax} className={INPUT_CLS} value={draft.fullName} onChange={(e) => setDraft({...draft, fullName: e.target.value})} /></div>
        <div><label className={LABEL_CLS}>Navbar Brand Label *</label><input required maxLength={PORTFOLIO_LIMITS.profile.brandLabelMax} className={INPUT_CLS} value={draft.brandLabel} onChange={(e) => setDraft({...draft, brandLabel: e.target.value})} /></div>
        <div><label className={LABEL_CLS}>Professional Role *</label><input required maxLength={PORTFOLIO_LIMITS.profile.roleMax} className={INPUT_CLS} value={draft.role} onChange={(e) => setDraft({...draft, role: e.target.value})} /></div>
        <div><label className={LABEL_CLS}>Location</label><input maxLength={PORTFOLIO_LIMITS.profile.locationMax} className={INPUT_CLS} value={draft.location} onChange={(e) => setDraft({...draft, location: e.target.value})} /></div>
      </div>
      <div><label className={LABEL_CLS}>Tagline</label><input maxLength={PORTFOLIO_LIMITS.profile.taglineMax} className={INPUT_CLS} value={draft.tagline} onChange={(e) => setDraft({...draft, tagline: e.target.value})} /></div>
      <div><label className={LABEL_CLS}>Hero Introduction</label><textarea rows={3} maxLength={PORTFOLIO_LIMITS.profile.introMax} className={INPUT_CLS} value={draft.intro} onChange={(e) => setDraft({...draft, intro: e.target.value})} /></div>
      <div>
        <label className={LABEL_CLS}>Portrait Image URL (https://... or bundled /assets/... path)</label>
        <div className="mt-1.5 flex gap-2">
          <input type="text" className="w-full rounded-lg border border-[#B76E79]/28 bg-[#100B10] px-3 py-2 text-sm text-[#F1E5DC]" value={draft.portraitUrl} onChange={(e) => setDraft({...draft, portraitUrl: e.target.value})} placeholder="https://... or leave default" />
          <input ref={portraitRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleUploadPortrait(f);
          }} />
          <button type="button" disabled={busy} onClick={() => portraitRef.current?.click()} className={BTN_SECONDARY}>
            <Upload className="h-3.5 w-3.5" /> Upload
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 pt-2">
        <select aria-label="Profile visibility" className="h-9 rounded-lg border border-[#B76E79]/30 bg-[#100B10] px-3 text-xs text-[#F1E5DC]" value={draft.visibility ?? (draft.published ? 'published' : 'hidden')} onChange={(e) => {
          const v = e.target.value as VisibilityStatus;
          setDraft({...draft, visibility: v, published: v === 'published'});
        }}>
          <option value="published">Published</option>
          <option value="hidden">Hidden</option>
        </select>
        <button type="submit" disabled={busy} className={BTN_PRIMARY}>{busy ? 'Saving…' : 'Save Profile'}</button>
      </div>
    </form>
  );
}

// --- About Me Manager ---
export function AboutMeManager({
  profile,
  onRefresh,
  onSuccess,
  onError,
}: {
  profile: ProfileData;
  onRefresh: () => Promise<void>;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}) {
  const [text, setText] = useState((profile.aboutParagraphs ?? []).join('\n\n'));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setText((profile.aboutParagraphs ?? []).join('\n\n'));
  }, [profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const paragraphs = text
        .split(/\n{2,}|\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.profile.aboutParagraphsMaxItems);
      await saveProfile({...profile, aboutParagraphs: paragraphs});
      await onRefresh();
      onSuccess('About Me narrative updated.');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-5 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">About Me</h2>
        <p className="mt-1 text-sm text-[#B9A9AF]">Edit the paragraphs displayed in your About Me section (up to 8 paragraphs, one per line).</p>
      </div>
      <div>
        <label className={LABEL_CLS}>About Narrative</label>
        <textarea rows={10} className={INPUT_CLS} value={text} onChange={(e) => setText(e.target.value)} />
        <p className="mt-1.5 text-[11px] font-mono tabular-nums text-[#B9A9AF]">
          {splitLines(text).length} / {PORTFOLIO_LIMITS.profile.aboutParagraphsMaxItems} paragraphs
        </p>
      </div>
      <button type="submit" disabled={busy} className={BTN_PRIMARY}>{busy ? 'Saving…' : 'Save About Me'}</button>
    </form>
  );
}

// --- Contact Information Manager ---
export function ContactInfoManager({
  profile,
  onRefresh,
  onNavigateSocial,
  onSuccess,
  onError,
}: {
  profile: ProfileData;
  onRefresh: () => Promise<void>;
  onNavigateSocial: () => void;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}) {
  const [publicEmail, setPublicEmail] = useState(profile.publicEmail || '');
  const [location, setLocation] = useState(profile.location || '');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPublicEmail(profile.publicEmail || '');
    setLocation(profile.location || '');
  }, [profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveProfile({...profile, publicEmail: publicEmail.trim(), location: location.trim()});
      await onRefresh();
      onSuccess('Contact information saved.');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-2xl space-y-5 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Contact Information</h2>
        <p className="mt-1 text-sm text-[#B9A9AF]">Control which email and location appear publicly. Leave Public Email blank to keep your personal address private.</p>
      </div>
      <div>
        <label className={LABEL_CLS}>Public Contact Email</label>
        <input type="email" className={INPUT_CLS} value={publicEmail} onChange={(e) => setPublicEmail(e.target.value)} placeholder="Optional public email address" />
      </div>
      <div>
        <label className={LABEL_CLS}>Public Location</label>
        <input className={INPUT_CLS} value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>
      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" disabled={busy} className={BTN_PRIMARY}>{busy ? 'Saving…' : 'Save Contact Info'}</button>
        <button type="button" onClick={onNavigateSocial} className={BTN_SECONDARY}>Manage Social Links</button>
      </div>
    </form>
  );
}

// --- Website Sections & Visibility Manager ---
export function SectionsVisibilityManager({
  settings,
  onRefresh,
  onSuccess,
  onError,
}: {
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}) {
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [busy, setBusy] = useState(false);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDraft(settings);
    setDirty(false);
  }, [settings]);

  const sectionToggles: {key: keyof SiteSettings; label: string; desc: string}[] = [
    {key: 'showHero', label: 'Home / Hero Section', desc: 'Opening 3D core introduction and hero call-to-action.'},
    {key: 'showAbout', label: 'About Me', desc: 'Two-column biography, portrait, and current academic summary.'},
    {key: 'showWhatIDo', label: 'What I Do', desc: 'Engineering focus areas and capabilities.'},
    {key: 'showSkills', label: 'Skills & Technologies', desc: 'Categorized technical stack showcase.'},
    {key: 'showProjects', label: 'Projects', desc: 'Project showcase and detailed case study modals.'},
    {key: 'showExperience', label: 'Experience', desc: 'Internships, training, and work timeline.'},
    {key: 'showEducation', label: 'Education', desc: 'Academic journey and affiliated institutions.'},
    {key: 'showCertificates', label: 'Certificates', desc: 'Verified certificates with PDF preview and download.'},
    {key: 'showAchievements', label: 'Achievements', desc: 'Hackathons, workshops, and awards.'},
    {key: 'showPublications', label: 'Research & Publications', desc: 'Research papers (also auto-hidden when empty).'},
    {key: 'showRecommendations', label: 'Recommendations', desc: 'Testimonials (also auto-hidden when empty).'},
    {key: 'showResume', label: 'Resume', desc: 'Live resume overview and active PDF download.'},
    {key: 'showContact', label: 'Contact', desc: 'Public email and social links.'},
  ];

  const handleToggleSection = async (key: keyof SiteSettings, label: string, nextValue: boolean) => {
    if (busy) return;
    const previous = draft;
    const updated: SiteSettings = {...draft, [key]: nextValue};
    setDraft(updated);
    setSavingKey(String(key));
    setBusy(true);
    try {
      await saveSettings(updated);
      await onRefresh();
      setDirty(false);
      onSuccess(`${label} is now ${nextValue ? 'visible' : 'hidden'} on the public website.`);
    } catch (err) {
      // Revert visual switch honestly if database write fails
      setDraft(previous);
      onError(err);
    } finally {
      setSavingKey(null);
      setBusy(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await saveSettings(draft);
      await onRefresh();
      setDirty(false);
      onSuccess('Website sections and metadata saved to Firestore.');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Website Sections &amp; Visibility</h2>
        <p className="mt-1 text-sm text-[#B9A9AF]">Toggle any section ON or OFF to save immediately to Firestore, and update site SEO metadata below.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLS}>Browser Site Title *</label>
          <input
            required
            maxLength={PORTFOLIO_LIMITS.settings.siteTitleMax}
            className={INPUT_CLS}
            value={draft.siteTitle}
            onChange={(e) => {
              setDraft({...draft, siteTitle: e.target.value});
              setDirty(true);
            }}
          />
        </div>
        <div>
          <label className={LABEL_CLS}>Footer Copyright Label</label>
          <input
            maxLength={PORTFOLIO_LIMITS.settings.copyrightLabelMax}
            className={INPUT_CLS}
            value={draft.copyrightLabel}
            onChange={(e) => {
              setDraft({...draft, copyrightLabel: e.target.value});
              setDirty(true);
            }}
          />
        </div>
      </div>
      <div>
        <label className={LABEL_CLS}>Meta Description</label>
        <textarea
          rows={2}
          maxLength={PORTFOLIO_LIMITS.settings.metaDescriptionMax}
          className={INPUT_CLS}
          value={draft.metaDescription}
          onChange={(e) => {
            setDraft({...draft, metaDescription: e.target.value});
            setDirty(true);
          }}
        />
      </div>

      <div className="divide-y divide-[#B76E79]/14 rounded-xl border border-[#B76E79]/20 bg-[#14050B]">
        {sectionToggles.map(({key, label, desc}) => {
          const checked = draft[key] !== false;
          const isRowSaving = savingKey === String(key);
          return (
            <div
              key={String(key)}
              className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-[#220914] transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#F1E5DC]">{label}</p>
                <p className="text-[11px] text-[#B9A9AF]">{desc}</p>
              </div>
              <ToggleSwitch
                checked={checked}
                disabled={busy}
                ariaLabel={`Toggle ${label} visibility`}
                onLabel={isRowSaving ? 'Saving…' : 'Visible'}
                offLabel={isRowSaving ? 'Saving…' : 'Hidden'}
                onChange={(next) => void handleToggleSection(key, label, next)}
              />
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={BTN_PRIMARY}>
          {busy ? 'Saving…' : 'Save Section Visibility'}
        </button>
        {dirty && !busy && (
          <span className="text-xs text-[#E7B8A8]">Unsaved metadata changes</span>
        )}
      </div>
    </form>
  );
}

// --- Account & Security Manager ---
export function AccountSecurityManager({
  authStatus,
  firebaseUser,
  timeoutMinutes,
  onTimeoutChange,
  onSignOut,
  onSessionUpdated,
  onSuccess,
  onError,
}: {
  authStatus: AdminAuthStatus;
  firebaseUser: User | null;
  timeoutMinutes: number;
  onTimeoutChange: (minutes: number) => void;
  onSignOut: () => Promise<void>;
  onSessionUpdated: (next: AdminAuthStatus) => void;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [dbEmail, setDbEmail] = useState(ADMIN_EMAIL);
  const [dbPassword, setDbPassword] = useState('');
  const [showDbPassword, setShowDbPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const isEnvManaged = authStatus.source === 'env';
  const dbConnected = Boolean(
    firebaseUser && isVerifiedAdminEmail(firebaseUser.email, firebaseUser.emailVerified)
  );
  const expiresLabel = authStatus.expiresAt
    ? new Date(authStatus.expiresAt).toLocaleString()
    : 'Session active';

  const handleResetEmail = async () => {
    setBusy(true);
    try {
      await sendAdminPasswordReset(dbEmail || ADMIN_EMAIL);
      onSuccess('Verified password-reset email sent to your administrator recovery inbox.');
    } catch (err) {
      onError(new Error(readableAuthError(err)));
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      onError(new Error('New password and confirmation do not match.'));
      return;
    }
    setBusy(true);
    try {
      const updated = await changeAdminServerPassword({currentPassword, newPassword});
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onSessionUpdated({
        ...authStatus,
        userId: updated.userId,
        expiresAt: updated.expiresAt,
      });
      onSuccess('Administrator password updated and other active sessions signed out.');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleConnectDatabase = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await signInAdminWithEmail(dbEmail, dbPassword);
      setDbPassword('');
      onSuccess('Database & Storage Email/Password session connected.');
    } catch (err) {
      onError(new Error(readableAuthError(err)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Account &amp; Security</h2>
        <p className="mt-1 text-sm text-[#B9A9AF]">
          User ID and password authentication controls, HttpOnly session details, and database sync access.
        </p>
      </div>

      <div className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6 space-y-3 text-xs">
        <div className="flex items-center gap-2 text-[#8FD1AE]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span className="font-semibold">Authenticated Administrator Session</span>
        </div>
        <p className="text-[#D9CAD0]">
          <strong className="text-[#E7B8A8]">User ID:</strong>{' '}
          <span className="font-mono">{authStatus.userId}</span>
        </p>
        <p className="text-[#D9CAD0]">
          <strong className="text-[#E7B8A8]">Credential Store:</strong>{' '}
          {isEnvManaged ? 'Server environment secret (ADMIN_PASSWORD)' : 'Salted scrypt password hash'}
        </p>
        <p className="text-[#D9CAD0]">
          <strong className="text-[#E7B8A8]">Session Expires:</strong> {expiresLabel}
        </p>
        <p className="text-[#D9CAD0]">
          <strong className="text-[#E7B8A8]">Database &amp; Storage Sync:</strong>{' '}
          {dbConnected ? 'Connected via Email/Password' : 'Not linked in this browser session'}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button type="button" onClick={() => void onSignOut()} className={BTN_SECONDARY}>
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out Now
          </button>
        </div>
      </div>

      <form onSubmit={handleChangePassword} className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold text-[#F1E5DC]">Change Admin Password</h3>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#D9A0A7] hover:text-[#F1E5DC]"
          >
            {showPasswords ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
            {showPasswords ? 'Hide' : 'Show'}
          </button>
        </div>

        {isEnvManaged && (
          <p className="rounded-lg border border-[#B76E79]/28 bg-[#240915] px-3.5 py-2.5 text-xs leading-[1.6] text-[#D9CAD0]">
            Your password is currently managed by the server <span className="font-mono">ADMIN_PASSWORD</span>{' '}
            secret. Update it in your hosting Secrets panel and restart the server to change it.
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={LABEL_CLS}>Current Password</label>
            <input
              type={showPasswords ? 'text' : 'password'}
              required
              autoComplete="current-password"
              className={INPUT_CLS}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={isEnvManaged}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>New Password</label>
            <input
              type={showPasswords ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              className={INPUT_CLS}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isEnvManaged}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Confirm New Password</label>
            <input
              type={showPasswords ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              className={INPUT_CLS}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isEnvManaged}
            />
          </div>
        </div>
        <button type="submit" disabled={busy || isEnvManaged} className={BTN_PRIMARY}>
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          Update Password
        </button>
      </form>

      <form onSubmit={handleConnectDatabase} className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6 space-y-4">
        <div className="flex items-center gap-2 text-[#E7B8A8]">
          <Database className="h-4 w-4" aria-hidden="true" />
          <h3 className="font-editorial text-lg font-semibold text-[#F1E5DC]">Database &amp; Storage Access</h3>
        </div>
        <p className="text-xs leading-[1.6] text-[#B9A9AF]">
          {dbConnected
            ? 'Your Firestore database and Firebase Storage write session is connected for the project below.'
            : 'Your Admin Portal login uses the server HttpOnly session cookie. Firestore and Storage security rules separately require a verified Firebase Auth token for the project shown below.'}
        </p>
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-[#B76E79]/20 bg-[#14050B] p-3 text-[11px] sm:grid-cols-2">
          <p className="text-[#D9CAD0]">
            <strong className="text-[#E7B8A8]">Project ID:</strong>{' '}
            <span className="font-mono break-all">{FIREBASE_PROJECT_INFO.projectId}</span>
          </p>
          <p className="text-[#D9CAD0]">
            <strong className="text-[#E7B8A8]">Auth Domain:</strong>{' '}
            <span className="font-mono break-all">{FIREBASE_PROJECT_INFO.authDomain}</span>
          </p>
          <p className="text-[#D9CAD0] sm:col-span-2">
            <strong className="text-[#E7B8A8]">Firestore DB:</strong>{' '}
            <span className="font-mono break-all">{FIREBASE_PROJECT_INFO.firestoreDatabaseId}</span>
          </p>
          <p className="text-[#D9CAD0] sm:col-span-2">
            <strong className="text-[#E7B8A8]">Storage Bucket:</strong>{' '}
            <span className="font-mono break-all">{FIREBASE_PROJECT_INFO.storageBucket}</span>
          </p>
        </div>
        {!dbConnected && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Administrator Email</label>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  className={INPUT_CLS}
                  value={dbEmail}
                  onChange={(e) => setDbEmail(e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Password</label>
                <div className="relative">
                  <input
                    type={showDbPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    className={`${INPUT_CLS} pr-10`}
                    value={dbPassword}
                    onChange={(e) => setDbPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowDbPassword((prev) => !prev)}
                    aria-label={showDbPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[#B9A9AF] hover:text-[#E7B8A8]"
                  >
                    {showDbPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={busy} className={BTN_PRIMARY}>
                Connect Database Session
              </button>
              <button type="button" disabled={busy} onClick={() => void handleResetEmail()} className={BTN_SECONDARY}>
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Send Recovery Email
              </button>
            </div>
          </>
        )}
      </form>

      <div className="rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6 space-y-3">
        <h3 className="font-editorial text-lg font-semibold text-[#F1E5DC]">Inactivity Timeout</h3>
        <p className="text-xs leading-[1.6] text-[#B9A9AF]">
          Automatically end your Admin Portal session after a period of inactivity.
        </p>
        <select
          aria-label="Inactivity timeout"
          value={timeoutMinutes}
          onChange={(e) => onTimeoutChange(Number(e.target.value))}
          className="h-9 rounded-lg border border-[#B76E79]/30 bg-[#100B10] px-3 text-xs text-[#F1E5DC]"
        >
          <option value={15}>Sign out after 15 minutes of inactivity</option>
          <option value={30}>Sign out after 30 minutes of inactivity</option>
          <option value={60}>Sign out after 60 minutes of inactivity</option>
        </select>
      </div>
    </div>
  );
}

// --- Freelancing Launch Announcement Popup Manager ---
export function FreelancePopupManager({
  settings,
  onRefresh,
  onSuccess,
  onError,
}: {
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  onSuccess: (msg: string) => void;
  onError: (err: unknown) => void;
}) {
  const [enabled, setEnabled] = useState(settings.freelanceEnabled !== false);
  const [title, setTitle] = useState(
    settings.freelanceTitle ?? "I'm Now Available for Freelance Projects!"
  );
  const [description, setDescription] = useState(
    settings.freelanceDescription ??
      "I'm officially starting my freelancing journey. Explore my services, discover my work and let's build something amazing together."
  );
  const [buttonLabel, setButtonLabel] = useState(
    settings.freelanceButtonLabel ?? 'Visit My Freelancing Website'
  );
  const [url, setUrl] = useState(
    settings.freelanceUrl ?? 'https://nexora-labs-creation.vercel.app/'
  );
  const [busy, setBusy] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedUrl = url.trim();
    if (enabled && trimmedUrl && !/^https:\/\/.+/i.test(trimmedUrl)) {
      onError(new Error('Website URL must start with https://'));
      return;
    }
    setBusy(true);
    try {
      await saveSettings({
        ...settings,
        freelanceEnabled: enabled,
        freelanceTitle: title.trim(),
        freelanceDescription: description.trim(),
        freelanceButtonLabel: buttonLabel.trim(),
        freelanceUrl: trimmedUrl,
      });
      await onRefresh();
      onSuccess('Freelancing announcement popup settings saved.');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleResetDismissal = () => {
    clearFreelancePopupDismissal();
    onSuccess('Popup dismissal cleared for this browser. Visit the live site to preview auto-open.');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <form onSubmit={handleSave} className="space-y-5 rounded-xl border border-[#B76E79]/24 bg-[#19060E] p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">
              Freelancing Launch Popup
            </h2>
            <p className="mt-1 text-sm text-[#B9A9AF]">
              Enable, disable, and customize the announcement popup and reopen badge on your live portfolio.
            </p>
          </div>
          <ToggleSwitch
            checked={enabled}
            disabled={busy}
            ariaLabel="Enable or disable freelancing popup"
            onLabel="Enabled"
            offLabel="Disabled"
            onChange={(next) => setEnabled(next)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Announcement Title *</label>
            <input
              required
              maxLength={PORTFOLIO_LIMITS.settings.freelanceTitleMax}
              className={INPUT_CLS}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Button Label *</label>
            <input
              required
              maxLength={PORTFOLIO_LIMITS.settings.freelanceButtonLabelMax}
              className={INPUT_CLS}
              value={buttonLabel}
              onChange={(e) => setButtonLabel(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLS}>Description *</label>
          <textarea
            required
            rows={3}
            maxLength={PORTFOLIO_LIMITS.settings.freelanceDescriptionMax}
            className={INPUT_CLS}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div>
          <label className={LABEL_CLS}>Freelancing Website URL (https://) *</label>
          <input
            type="url"
            required
            maxLength={PORTFOLIO_LIMITS.settings.freelanceUrlMax}
            placeholder="https://nexora-labs-creation.vercel.app/"
            className={INPUT_CLS}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button type="submit" disabled={busy} className={BTN_PRIMARY}>
            {busy ? 'Saving…' : 'Save Announcement Settings'}
          </button>
          <button type="button" onClick={handleResetDismissal} className={BTN_SECONDARY}>
            Reset Browser Dismissal
          </button>
        </div>
      </form>

      {/* Live Preview Card */}
      <div className="rounded-xl border border-[#B76E79]/24 bg-[#14050B] p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D9A0A7]">
          Live Preview
        </p>
        <div className="mt-4 max-w-lg rounded-3xl border border-[#E7B8A8]/28 bg-gradient-to-br from-[#280917] via-[#17050D] to-[#0E040A] p-6 shadow-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#E7B8A8]">
            Freelancing Launch
          </p>
          <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#F1E5DC]">
            <span className="text-rose-metallic">{title || 'Announcement Title'}</span>
          </h3>
          <p className="mt-2.5 text-sm leading-[1.68] text-[#D9CAD0]">
            {description || 'Announcement description preview.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex min-h-[38px] items-center rounded-xl bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-4 text-xs font-semibold text-[#1A060F]">
              {buttonLabel || 'Visit Website'}
            </span>
            <span className="text-xs text-[#B9A9AF]">Explore Portfolio</span>
          </div>
        </div>
      </div>
    </div>
  );
}
