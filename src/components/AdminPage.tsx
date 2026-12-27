import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Database,
  Eye,
  FileBadge2,
  FileText,
  FolderKanban,
  GraduationCap,
  HardDrive,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquareQuote,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  UserCircle2,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useRef, useState, type ComponentType} from 'react';
import type {User} from 'firebase/auth';
import {INITIAL_VERIFIED_SNAPSHOT, VERIFIED_PROFILE, VERIFIED_SETTINGS} from '../data/verifiedPortfolio';
import {FIREBASE_PROJECT_INFO, isVerifiedAdminEmail} from '../lib/firebase';
import type {AdminAuthStatus} from '../services/adminAuthService';
import {importVerifiedInventoryToFirestore} from '../services/firestoreService';
import type {CertificateItem, PortfolioSnapshot} from '../types/portfolio';
import {AdminAuthView} from './admin/AdminAuthView';
import {AdminOverview} from './admin/AdminOverview';
import {CertificateManager} from './admin/CertificateManager';
import {
  AchievementsManager,
  EducationManager,
  ExperienceManager,
  RecommendationsManager,
  SkillsManager,
  SocialLinksManager,
  WhatIDoManager,
} from './admin/CollectionManagers';
import {
  AboutMeManager,
  AccountSecurityManager,
  ContactInfoManager,
  FreelancePopupManager,
  PersonalProfileManager,
  SectionsVisibilityManager,
} from './admin/ProfileAndSettingsManagers';
import {GoogleWorkspaceManager} from './admin/GoogleWorkspaceManager';
import {ProjectManager} from './admin/ProjectManager';
import {ResearchManager} from './admin/ResearchManager';
import {ResumeManager} from './admin/ResumeManager';
import {readableAdminError} from './admin/adminUi';

export type AdminSectionId =
  | 'overview'
  | 'profile'
  | 'about'
  | 'whatIDo'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'certificates'
  | 'research'
  | 'achievements'
  | 'recommendations'
  | 'resume'
  | 'contact'
  | 'social'
  | 'visibility'
  | 'freelancePopup'
  | 'googleWorkspace'
  | 'security';

interface AdminNavEntry {
  id: AdminSectionId;
  label: string;
  icon: ComponentType<{className?: string; 'aria-hidden'?: boolean}>;
  group: 'Workspace' | 'Identity & Craft' | 'Portfolio Records' | 'System & Security';
}

const ADMIN_NAV_ITEMS: AdminNavEntry[] = [
  {id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard, group: 'Workspace'},
  {id: 'profile', label: 'Personal Profile', icon: UserCircle2, group: 'Identity & Craft'},
  {id: 'about', label: 'About Me', icon: UserIcon, group: 'Identity & Craft'},
  {id: 'whatIDo', label: 'What I Do', icon: Sparkles, group: 'Identity & Craft'},
  {id: 'skills', label: 'Skills & Technologies', icon: Code2, group: 'Identity & Craft'},
  {id: 'projects', label: 'Projects', icon: FolderKanban, group: 'Portfolio Records'},
  {id: 'experience', label: 'Experience', icon: Briefcase, group: 'Portfolio Records'},
  {id: 'education', label: 'Education', icon: GraduationCap, group: 'Portfolio Records'},
  {id: 'certificates', label: 'Certificates', icon: FileBadge2, group: 'Portfolio Records'},
  {id: 'research', label: 'Research & Publications', icon: BookOpen, group: 'Portfolio Records'},
  {id: 'achievements', label: 'Achievements', icon: Award, group: 'Portfolio Records'},
  {
    id: 'recommendations',
    label: 'Recommendations',
    icon: MessageSquareQuote,
    group: 'Portfolio Records',
  },
  {id: 'resume', label: 'Resume', icon: FileText, group: 'Portfolio Records'},
  {id: 'contact', label: 'Contact Information', icon: Mail, group: 'System & Security'},
  {id: 'social', label: 'Social Links', icon: Link2, group: 'System & Security'},
  {id: 'visibility', label: 'Sections & Visibility', icon: Eye, group: 'System & Security'},
  {id: 'freelancePopup', label: 'Freelancing Popup', icon: Megaphone, group: 'System & Security'},
  {id: 'googleWorkspace', label: 'Google Sheets & Drive', icon: HardDrive, group: 'System & Security'},
  {id: 'security', label: 'Account & Security', icon: ShieldCheck, group: 'System & Security'},
];

const NAV_GROUPS: AdminNavEntry['group'][] = [
  'Workspace',
  'Identity & Craft',
  'Portfolio Records',
  'System & Security',
];

const SESSION_TIMEOUT_KEY = 'admin_inactivity_timeout_minutes';

function readInitialTimeoutMinutes(): number {
  if (typeof window === 'undefined') return 30;
  const saved = Number(window.localStorage.getItem(SESSION_TIMEOUT_KEY));
  if (Number.isFinite(saved) && saved >= 5 && saved <= 240) {
    return Math.round(saved);
  }
  return 30;
}

interface AdminPageProps {
  authReady: boolean;
  authStatus: AdminAuthStatus | null;
  firebaseUser: User | null;
  adminData: PortfolioSnapshot;
  loading: boolean;
  loadError: string | null;
  onAuthenticated: (status: AdminAuthStatus) => Promise<void> | void;
  onSessionUpdated: (status: AdminAuthStatus) => void;
  onSignOut: () => Promise<void>;
  onRefresh: () => Promise<void>;
  onPublicSourceChanged?: () => Promise<void> | void;
  onPreviewCertificate: (cert: CertificateItem) => void;
  onBackToPortfolio: () => void;
}

export function AdminPage({
  authReady,
  authStatus,
  firebaseUser,
  adminData,
  loading,
  loadError,
  onAuthenticated,
  onSessionUpdated,
  onSignOut,
  onRefresh,
  onPublicSourceChanged,
  onPreviewCertificate,
  onBackToPortfolio,
}: AdminPageProps) {
  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [busyImport, setBusyImport] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dbBannerDismissed, setDbBannerDismissed] = useState(false);
  const [timeoutMinutes, setTimeoutMinutes] = useState<number>(() => readInitialTimeoutMinutes());
  const lastActivityRef = useRef<number>(Date.now());

  const isAuthenticated = Boolean(authStatus?.authenticated && authStatus.userId);

  // Auto-dismiss success banner after 6 seconds
  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 6000);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  // Persist timeout preference
  const handleTimeoutChange = (minutes: number) => {
    const safe = Math.min(240, Math.max(5, Math.round(minutes)));
    setTimeoutMinutes(safe);
    try {
      window.localStorage.setItem(SESSION_TIMEOUT_KEY, String(safe));
    } catch {
      // Ignore storage quota errors
    }
    lastActivityRef.current = Date.now();
  };

  // Inactivity session expiration for signed-in admin
  useEffect(() => {
    if (!isAuthenticated) return;
    lastActivityRef.current = Date.now();

    const bumpActivity = () => {
      lastActivityRef.current = Date.now();
    };
    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'click', 'scroll'];
    events.forEach((evt) => window.addEventListener(evt, bumpActivity, {passive: true}));

    const interval = window.setInterval(() => {
      const idleMs = Date.now() - lastActivityRef.current;
      const serverExpired = Boolean(
        authStatus?.expiresAt && Date.now() >= authStatus.expiresAt
      );
      if (serverExpired || idleMs >= timeoutMinutes * 60 * 1000) {
        window.clearInterval(interval);
        void onSignOut();
      }
    }, 15_000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, bumpActivity));
      window.clearInterval(interval);
    };
  }, [isAuthenticated, authStatus?.expiresAt, timeoutMinutes, onSignOut]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

  const counts = useMemo<Partial<Record<AdminSectionId, number>>>(
    () => ({
      whatIDo: adminData.whatIDo.length,
      skills: adminData.skills.length,
      projects: adminData.projects.length,
      experience: adminData.experience.length,
      education: adminData.education.length,
      certificates: adminData.certificates.length,
      research: adminData.researchPapers.length,
      achievements: adminData.achievements.length,
      recommendations: adminData.recommendations.length,
      resume: adminData.resumes.length,
      social: adminData.socialLinks.length,
    }),
    [adminData]
  );

  if (!authReady || !isAuthenticated || !authStatus) {
    return (
      <AdminAuthView
        authReady={authReady}
        authStatus={authStatus}
        onAuthenticated={onAuthenticated}
        onBackToPortfolio={onBackToPortfolio}
      />
    );
  }

  const handleSuccess = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleError = (err: unknown) => {
    setStatusMessage(null);
    setErrorMessage(readableAdminError(err));
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleNavigate = (section: string) => {
    const match = ADMIN_NAV_ITEMS.find((item) => item.id === section);
    if (match) {
      setActiveSection(match.id);
      setMobileNavOpen(false);
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const handleImportInventory = async () => {
    if (busyImport) return;
    setBusyImport(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const result = await importVerifiedInventoryToFirestore();
      await onRefresh();
      handleSuccess(
        `Verified inventory synced: ${result.created} created, ${result.skipped} existing record(s) preserved untouched.`
      );
    } catch (err) {
      handleError(err);
    } finally {
      setBusyImport(false);
    }
  };

  const dbConnected = Boolean(
    firebaseUser && isVerifiedAdminEmail(firebaseUser.email, firebaseUser.emailVerified)
  );
  const activeNav = ADMIN_NAV_ITEMS.find((item) => item.id === activeSection) ?? ADMIN_NAV_ITEMS[0];
  const resolvedProfile = adminData.profile ?? VERIFIED_PROFILE;
  const resolvedSettings = adminData.settings ?? VERIFIED_SETTINGS;
  const profileKey = adminData.profile
    ? `db-${JSON.stringify({
        fullName: adminData.profile.fullName,
        brandLabel: adminData.profile.brandLabel,
        role: adminData.profile.role,
        location: adminData.profile.location,
        tagline: adminData.profile.tagline,
        intro: adminData.profile.intro,
        publicEmail: adminData.profile.publicEmail,
        portraitUrl: adminData.profile.portraitUrl,
        published: adminData.profile.published,
        aboutCount: adminData.profile.aboutParagraphs?.length ?? 0,
      })}`
    : 'fallback-profile';
  const settingsKey = adminData.settings
    ? `db-${JSON.stringify(adminData.settings)}`
    : 'fallback-settings';

  const renderSidebarNav = () => (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-[#B76E79]/18 px-5 shrink-0">
        <div className="min-w-0">
          <p className="truncate font-editorial text-lg font-semibold text-[#F1E5DC]">
            {resolvedProfile.brandLabel}
          </p>
          <p className="text-[11px] tracking-[0.06em] text-[#D9A0A7]">Admin Portal</p>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close sidebar"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#B9A9AF] hover:bg-[#2A0B18] hover:text-[#F1E5DC] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Grouped 17-section nav */}
      <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => {
          const items = ADMIN_NAV_ITEMS.filter((item) => item.group === group);
          return (
            <div key={group}>
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E8A92]">
                {group}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  const count = counts[item.id];
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleNavigate(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-[#351020] text-[#F1E5DC] border border-[#D9A0A7]/30'
                            : 'border border-transparent text-[#B9A9AF] hover:bg-[#220914] hover:text-[#F1E5DC]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#E7B8A8]' : 'text-[#9E8A92]'}`}
                            aria-hidden={true}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {typeof count === 'number' && (
                          <span
                            className={`font-mono text-[10px] tabular-nums ${
                              isActive ? 'text-[#E7B8A8]' : 'text-[#9E8A92]'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Signed-in footer */}
      <div className="border-t border-[#B76E79]/18 p-3.5 shrink-0">
        <div className="mb-2.5 px-1">
          <p className="truncate text-xs font-medium text-[#F1E5DC]">Administrator</p>
          <p className="truncate font-mono text-[11px] text-[#9E8A92]">{authStatus.userId}</p>
        </div>
        <button
          type="button"
          onClick={() => void onSignOut()}
          className="flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#B76E79]/28 bg-[#1F0812] px-3 py-1.5 text-xs font-medium text-[#E7B8A8] hover:border-[#E7B8A8]/60 hover:bg-[#2D0D1B] transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden={true} />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#100B10] text-[#F1E5DC]">
      {/* Desktop persistent sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#B76E79]/18 bg-[#16060D] lg:block">
        {renderSidebarNav()}
      </aside>

      {/* Mobile drawer sidebar */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] border-r border-[#B76E79]/28 bg-[#16060D] shadow-2xl">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Contextual top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#B76E79]/18 bg-[#14050C]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin navigation"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#B76E79]/25 bg-[#1F0812] text-[#E7B8A8] hover:border-[#E7B8A8]/55 lg:hidden shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="hidden text-[10px] font-medium uppercase tracking-[0.14em] text-[#9E8A92] sm:block">
                {activeNav.group}
              </p>
              <h1 className="truncate font-editorial text-lg font-semibold text-[#F1E5DC] sm:text-xl">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={busyImport || loading}
              onClick={() => void handleImportInventory()}
              title="Safely import verified records without overwriting existing documents"
              className="hidden sm:inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#B76E79]/32 bg-[#220914] px-3 py-1.5 text-xs font-medium text-[#E7B8A8] hover:border-[#E7B8A8]/60 hover:text-[#F1E5DC] disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Database className="h-3.5 w-3.5" aria-hidden={true} />
              {busyImport ? 'Syncing…' : 'Sync Inventory'}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void onRefresh()}
              aria-label="Refresh records from database"
              title="Refresh from Firestore"
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#B76E79]/28 bg-[#1E0711] px-2.5 py-1.5 text-xs font-medium text-[#F1E5DC] hover:border-[#E7B8A8]/55 disabled:opacity-50 transition-colors"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-[#E7B8A8]' : ''}`}
                aria-hidden={true}
              />
              <span className="hidden md:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-3 py-1.5 text-xs font-semibold text-[#1A060F] hover:brightness-105 transition-all whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden={true} />
              <span className="hidden sm:inline">View Live Site</span>
              <span className="sm:hidden">Site</span>
            </button>
          </div>
        </header>

        {/* Active management canvas */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Non-blocking dismissible warning whenever Firestore/Storage write session is not yet connected */}
          {!dbConnected && !dbBannerDismissed && activeSection !== 'security' && (
            <div
              role="alert"
              className="mb-6 flex flex-col gap-3 rounded-xl border border-[#D9A0A7]/45 bg-[#2A0B18] px-4 py-3.5 text-xs leading-[1.6] text-[#F1E5DC] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-semibold text-[#E7B8A8]">
                  Firebase write session not connected ({FIREBASE_PROJECT_INFO.projectId})
                </p>
                <p className="mt-0.5 text-[#D9CAD0]">
                  You can browse all admin panels freely. Saving edits, visibility toggles, and
                  file uploads require a verified Firebase session authorized for{' '}
                  <span className="font-mono text-[#F1E5DC]">{FIREBASE_PROJECT_INFO.projectId}</span>.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavigate('security')}
                  className="inline-flex min-h-[34px] cursor-pointer items-center justify-center rounded-lg bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-3.5 py-1.5 text-xs font-semibold text-[#1A060F] hover:brightness-105 transition-all whitespace-nowrap"
                >
                  Database &amp; Security
                </button>
                <button
                  type="button"
                  onClick={() => setDbBannerDismissed(true)}
                  aria-label="Dismiss Firebase session notice"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#B76E79]/30 text-[#D9CAD0] hover:bg-[#3A1022] hover:text-[#F1E5DC]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden={true} />
                </button>
              </div>
            </div>
          )}

          {/* Global alerts */}
          {(loadError || errorMessage || statusMessage) && (
            <div className="mb-6 space-y-2.5">
              {(loadError || errorMessage) && (
                <div
                  role="alert"
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#9B4154]/60 bg-[#2B0C16] px-4 py-3 text-xs leading-[1.6] text-[#F3CBD2]"
                >
                  <span>{errorMessage || loadError}</span>
                  {errorMessage && (
                    <button
                      type="button"
                      onClick={() => setErrorMessage(null)}
                      aria-label="Dismiss error"
                      className="cursor-pointer text-[#E89BA8] hover:text-[#F1E5DC] shrink-0"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
              {statusMessage && (
                <div
                  role="status"
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#8FD1AE]/40 bg-[#10261C] px-4 py-3 text-xs leading-[1.6] text-[#D7F5E5]"
                >
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8FD1AE]" aria-hidden={true} />
                    <span>{statusMessage}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStatusMessage(null)}
                    aria-label="Dismiss message"
                    className="cursor-pointer text-[#8FD1AE] hover:text-[#F1E5DC] shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Section router */}
          {activeSection === 'overview' && (
            <AdminOverview
              data={adminData}
              busy={busyImport}
              onNavigate={handleNavigate}
              onImportInventory={() => void handleImportInventory()}
            />
          )}

          {activeSection === 'profile' && (
            <PersonalProfileManager
              key={profileKey}
              profile={resolvedProfile}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'about' && (
            <AboutMeManager
              key={`about-${profileKey}`}
              profile={resolvedProfile}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'whatIDo' && (
            <WhatIDoManager
              items={adminData.whatIDo}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'skills' && (
            <SkillsManager
              skills={adminData.skills}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'projects' && (
            <ProjectManager
              projects={adminData.projects}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'experience' && (
            <ExperienceManager
              experience={adminData.experience}
              onRefresh={onRefresh}
              onPreviewPdf={onPreviewCertificate}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'education' && (
            <EducationManager
              education={adminData.education}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'certificates' && (
            <CertificateManager
              certificates={adminData.certificates}
              onRefresh={onRefresh}
              onPreviewCertificate={onPreviewCertificate}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'research' && (
            <ResearchManager
              papers={adminData.researchPapers}
              onRefresh={onRefresh}
              onPreviewPdf={onPreviewCertificate}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'achievements' && (
            <AchievementsManager
              achievements={adminData.achievements}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'recommendations' && (
            <RecommendationsManager
              recommendations={adminData.recommendations}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'resume' && (
            <ResumeManager
              resumes={adminData.resumes}
              settings={resolvedSettings}
              profileResumeUrl={resolvedProfile.resumeUrl}
              onRefresh={onRefresh}
              onPreviewPdf={onPreviewCertificate}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'contact' && (
            <ContactInfoManager
              key={`contact-${profileKey}`}
              profile={resolvedProfile}
              onRefresh={onRefresh}
              onNavigateSocial={() => handleNavigate('social')}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'social' && (
            <SocialLinksManager
              links={adminData.socialLinks}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'visibility' && (
            <SectionsVisibilityManager
              key={settingsKey}
              settings={resolvedSettings}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'freelancePopup' && (
            <FreelancePopupManager
              key={`freelance-${settingsKey}-${String(resolvedSettings.freelanceEnabled)}-${resolvedSettings.freelanceTitle ?? ''}`}
              settings={resolvedSettings}
              onRefresh={onRefresh}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeSection === 'googleWorkspace' && (
            <GoogleWorkspaceManager
              migrationSourceSnapshot={{
                profile: adminData.profile ?? INITIAL_VERIFIED_SNAPSHOT.profile,
                settings: adminData.settings ?? INITIAL_VERIFIED_SNAPSHOT.settings,
                whatIDo:
                  adminData.whatIDo.length > 0
                    ? adminData.whatIDo
                    : INITIAL_VERIFIED_SNAPSHOT.whatIDo,
                socialLinks:
                  adminData.socialLinks.length > 0
                    ? adminData.socialLinks
                    : INITIAL_VERIFIED_SNAPSHOT.socialLinks,
                education:
                  adminData.education.length > 0
                    ? adminData.education
                    : INITIAL_VERIFIED_SNAPSHOT.education,
                skills:
                  adminData.skills.length > 0
                    ? adminData.skills
                    : INITIAL_VERIFIED_SNAPSHOT.skills,
                projects:
                  adminData.projects.length > 0
                    ? adminData.projects
                    : INITIAL_VERIFIED_SNAPSHOT.projects,
                experience:
                  adminData.experience.length > 0
                    ? adminData.experience
                    : INITIAL_VERIFIED_SNAPSHOT.experience,
                certificates:
                  adminData.certificates.length > 0
                    ? adminData.certificates
                    : INITIAL_VERIFIED_SNAPSHOT.certificates,
                achievements:
                  adminData.achievements.length > 0
                    ? adminData.achievements
                    : INITIAL_VERIFIED_SNAPSHOT.achievements,
                researchPapers: adminData.researchPapers,
                resumes: adminData.resumes,
                recommendations: adminData.recommendations,
              }}
              onSuccess={handleSuccess}
              onError={handleError}
              onPublicSourceChanged={onPublicSourceChanged}
            />
          )}

          {activeSection === 'security' && (
            <AccountSecurityManager
              authStatus={authStatus}
              firebaseUser={firebaseUser}
              timeoutMinutes={timeoutMinutes}
              onTimeoutChange={handleTimeoutChange}
              onSignOut={onSignOut}
              onSessionUpdated={onSessionUpdated}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}
        </main>
      </div>
    </div>
  );
}
