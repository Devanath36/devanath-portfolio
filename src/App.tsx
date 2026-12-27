/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {onAuthStateChanged, type User} from 'firebase/auth';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {AboutSection} from './components/AboutSection';
import {AchievementsSection} from './components/AchievementsSection';
import {AdminPage} from './components/AdminPage';
import {CertificatesSection} from './components/CertificatesSection';
import {ContactSection} from './components/ContactSection';
import {EducationSection} from './components/EducationSection';
import {ExperienceSection} from './components/ExperienceSection';
import {Footer} from './components/Footer';
import {FreelancePopup} from './components/FreelancePopup';
import {HeroSection} from './components/HeroSection';
import {Navbar} from './components/Navbar';
import {PdfPreviewModal} from './components/PdfPreviewModal';
import {ProjectDetailModal} from './components/ProjectDetailModal';
import {ProjectsSection} from './components/ProjectsSection';
import {PublicationsSection} from './components/PublicationsSection';
import {RecommendationsSection} from './components/RecommendationsSection';
import {ResumeSection} from './components/ResumeSection';
import {SkillsSection} from './components/SkillsSection';
import {WhatIDoSection} from './components/WhatIDoSection';
import {
  INITIAL_VERIFIED_SNAPSHOT,
  VERIFIED_CERTIFICATES_DISPLAY,
  VERIFIED_PROFILE,
  VERIFIED_SETTINGS,
} from './data/verifiedPortfolio';
import {
  auth,
  isVerifiedAdminEmail,
  signOutAdmin,
  testFirestoreConnection,
} from './lib/firebase';
import {
  fetchAdminAuthStatus,
  logoutAdminSession,
  type AdminAuthStatus,
} from './services/adminAuthService';
import {fetchAdminPortfolio, fetchPublicPortfolio} from './services/firestoreService';
import {fetchPublicGoogleSnapshot} from './services/googleWorkspaceService';
import type {CertificateItem, PortfolioSnapshot, ProjectItem} from './types/portfolio';

type ActiveRoute = 'portfolio' | 'admin';

const EMPTY_ADMIN_SNAPSHOT: PortfolioSnapshot = {
  profile: null,
  settings: null,
  whatIDo: [],
  socialLinks: [],
  education: [],
  skills: [],
  projects: [],
  experience: [],
  certificates: [],
  achievements: [],
  researchPapers: [],
  resumes: [],
  recommendations: [],
};

function resolveRoute(): ActiveRoute {
  if (typeof window === 'undefined') return 'portfolio';
  if (window.location.hash === '#/admin' || window.location.pathname === '/admin') {
    return 'admin';
  }
  return 'portfolio';
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>(() => resolveRoute());
  const [publicData, setPublicData] = useState<PortfolioSnapshot>(INITIAL_VERIFIED_SNAPSHOT);
  const [publicLoading, setPublicLoading] = useState(true);
  const [publicError, setPublicError] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [adminAuthStatus, setAdminAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [adminData, setAdminData] = useState<PortfolioSnapshot>(EMPTY_ADMIN_SNAPSHOT);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [previewCertificate, setPreviewCertificate] = useState<CertificateItem | null>(null);

  useEffect(() => {
    const syncRoute = () => setRoute(resolveRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const refreshServerAuth = useCallback(async () => {
    try {
      const status = await fetchAdminAuthStatus();
      setAdminAuthStatus(status);
    } catch {
      setAdminAuthStatus({
        configured: false,
        source: 'unconfigured',
        authenticated: false,
        userId: null,
        expiresAt: null,
        recoveryEmailConfigured: false,
        serverMailConfigured: false,
      });
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void refreshServerAuth();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsub();
  }, [refreshServerAuth]);

  const loadPublicPortfolio = useCallback(async () => {
    setPublicLoading(true);
    setPublicError(null);
    try {
      // Optional Google Sheets public cache — only active once admin explicitly switches it ON.
      const googlePublic = await fetchPublicGoogleSnapshot().catch(() => ({
        enabled: false,
        updatedAt: null,
        snapshot: null,
      }));
      if (googlePublic.enabled && googlePublic.snapshot) {
        const gs = googlePublic.snapshot;
        const fallbackCovers = new Map(
          INITIAL_VERIFIED_SNAPSHOT.projects.map((p) => [p.id, p.coverImageUrl])
        );
        const fallbackShots = new Map(
          INITIAL_VERIFIED_SNAPSHOT.projects.map((p) => [p.id, p.screenshots])
        );
        setPublicData({
          ...gs,
          profile: gs.profile
            ? {
                ...VERIFIED_PROFILE,
                ...gs.profile,
                portraitUrl: gs.profile.portraitUrl || VERIFIED_PROFILE.portraitUrl,
              }
            : VERIFIED_PROFILE,
          settings: gs.settings ? {...VERIFIED_SETTINGS, ...gs.settings} : VERIFIED_SETTINGS,
          projects: (gs.projects || []).map((p) => ({
            ...p,
            coverImageUrl: p.coverImageUrl || fallbackCovers.get(p.id),
            screenshots:
              p.screenshots && p.screenshots.length > 0
                ? p.screenshots
                : fallbackShots.get(p.id) ?? [],
          })),
        });
        return;
      }

      const snapshot = await fetchPublicPortfolio();
      const hasFirestoreSeed = Boolean(
        snapshot.settings ||
          snapshot.profile ||
          snapshot.whatIDo.length > 0 ||
          snapshot.socialLinks.length > 0 ||
          snapshot.education.length > 0 ||
          snapshot.skills.length > 0 ||
          snapshot.projects.length > 0 ||
          snapshot.experience.length > 0 ||
          snapshot.certificates.length > 0 ||
          snapshot.achievements.length > 0 ||
          snapshot.researchPapers.length > 0 ||
          snapshot.resumes.length > 0 ||
          snapshot.recommendations.length > 0
      );

      if (!hasFirestoreSeed) {
        setPublicData(INITIAL_VERIFIED_SNAPSHOT);
      } else {
        const resolvedProfile = snapshot.profile
          ? {
              ...VERIFIED_PROFILE,
              ...snapshot.profile,
              portraitUrl: snapshot.profile.portraitUrl || VERIFIED_PROFILE.portraitUrl,
            }
          : VERIFIED_PROFILE;

        // Provide local illustrative cover fallback only if a Firestore project has no coverImageUrl yet
        const fallbackCovers = new Map(
          INITIAL_VERIFIED_SNAPSHOT.projects.map((p) => [p.id, p.coverImageUrl])
        );
        const fallbackShots = new Map(
          INITIAL_VERIFIED_SNAPSHOT.projects.map((p) => [p.id, p.screenshots])
        );
        const resolvedProjects = snapshot.projects.map((p) => ({
          ...p,
          coverImageUrl: p.coverImageUrl || fallbackCovers.get(p.id),
          screenshots:
            p.screenshots && p.screenshots.length > 0
              ? p.screenshots
              : fallbackShots.get(p.id) ?? [],
        }));

        const hasFullCollections = Boolean(
          snapshot.profile ||
            snapshot.projects.length > 0 ||
            snapshot.skills.length > 0 ||
            snapshot.education.length > 0 ||
            snapshot.experience.length > 0 ||
            snapshot.whatIDo.length > 0
        );

        const resolvedCertificates =
          snapshot.certificates.length > 0
            ? snapshot.certificates
            : hasFullCollections
              ? []
              : VERIFIED_CERTIFICATES_DISPLAY;

        setPublicData({
          profile: resolvedProfile,
          settings: snapshot.settings
            ? {...VERIFIED_SETTINGS, ...snapshot.settings}
            : VERIFIED_SETTINGS,
          whatIDo: hasFullCollections ? snapshot.whatIDo : INITIAL_VERIFIED_SNAPSHOT.whatIDo,
          socialLinks: hasFullCollections
            ? snapshot.socialLinks
            : INITIAL_VERIFIED_SNAPSHOT.socialLinks,
          education: hasFullCollections ? snapshot.education : INITIAL_VERIFIED_SNAPSHOT.education,
          skills: snapshot.skills,
          projects: resolvedProjects,
          experience: hasFullCollections
            ? snapshot.experience
            : INITIAL_VERIFIED_SNAPSHOT.experience,
          certificates: resolvedCertificates,
          achievements: snapshot.achievements,
          researchPapers: snapshot.researchPapers,
          resumes: snapshot.resumes,
          recommendations: snapshot.recommendations,
        });
      }
    } catch (err) {
      setPublicError(
        err instanceof Error ? err.message : 'Unable to load portfolio data right now.'
      );
      setPublicData(INITIAL_VERIFIED_SNAPSHOT);
    } finally {
      setPublicLoading(false);
    }
  }, []);

  const loadAdminPortfolio = useCallback(async () => {
    if (!adminAuthStatus?.authenticated) return;
    if (!user || !isVerifiedAdminEmail(user.email, user.emailVerified)) {
      setAdminData(EMPTY_ADMIN_SNAPSHOT);
      return;
    }
    setAdminLoading(true);
    setAdminError(null);
    try {
      const snapshot = await fetchAdminPortfolio();
      setAdminData(snapshot);
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Failed to load admin records from Firestore.'
      );
    } finally {
      setAdminLoading(false);
    }
  }, [adminAuthStatus?.authenticated, user]);

  useEffect(() => {
    void loadPublicPortfolio();
  }, [loadPublicPortfolio]);

  useEffect(() => {
    if (route === 'admin' && adminAuthStatus?.authenticated) {
      void loadAdminPortfolio();
    }
  }, [route, adminAuthStatus?.authenticated, loadAdminPortfolio]);

  const handleAdminAuthenticated = useCallback(
    async (status: AdminAuthStatus) => {
      setAdminAuthStatus(status);
      setAuthReady(true);
      await loadAdminPortfolio();
    },
    [loadAdminPortfolio]
  );

  const handleAdminSignOut = useCallback(async () => {
    await logoutAdminSession();
    try {
      await signOutAdmin();
    } catch {
      // Ignore if no Firebase session was linked
    }
    setAdminData(EMPTY_ADMIN_SNAPSHOT);
    setAdminError(null);
    await refreshServerAuth();
  }, [refreshServerAuth]);

  const handleRefreshAll = useCallback(async () => {
    await Promise.all([loadAdminPortfolio(), loadPublicPortfolio()]);
  }, [loadAdminPortfolio, loadPublicPortfolio]);

  const activeProfile = publicData.profile ?? VERIFIED_PROFILE;
  const activeSettings = publicData.settings ?? VERIFIED_SETTINGS;

  useEffect(() => {
    if (activeSettings.siteTitle) {
      document.title = activeSettings.siteTitle;
    }
    if (activeSettings.metaDescription) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', activeSettings.metaDescription);
    }
  }, [activeSettings.siteTitle, activeSettings.metaDescription]);

  const navigateToPortfolio = () => {
    window.history.pushState({}, '', '/');
    setRoute('portfolio');
    window.scrollTo({top: 0, behavior: 'auto'});
  };

  const publishedCertificateCount = useMemo(
    () => publicData.certificates.length,
    [publicData.certificates]
  );

  const nonPublicationAchievements = useMemo(
    () => publicData.achievements.filter((item) => item.category !== 'Publication'),
    [publicData.achievements]
  );

  const publications = useMemo(
    () => publicData.achievements.filter((item) => item.category === 'Publication'),
    [publicData.achievements]
  );

  const navVisibility = useMemo(
    () => ({
      hasWhatIDo: publicData.whatIDo.length > 0,
      hasSkills: publicData.skills.length > 0,
      hasProjects: publicData.projects.length > 0,
      hasExperience: publicData.experience.length > 0,
      hasEducation: publicData.education.length > 0,
      hasCertificates: publicLoading || publicData.certificates.length > 0,
      hasAchievements: nonPublicationAchievements.length > 0,
      hasPublications: publicData.researchPapers.length > 0 || publications.length > 0,
      hasRecommendations: publicData.recommendations.length > 0,
    }),
    [publicData, publicLoading, nonPublicationAchievements.length, publications.length]
  );

  return (
    <>
      {route === 'admin' ? (
        <AdminPage
          authReady={authReady}
          authStatus={adminAuthStatus}
          firebaseUser={user}
          adminData={adminData}
          loading={adminLoading}
          loadError={adminError}
          onAuthenticated={handleAdminAuthenticated}
          onSessionUpdated={setAdminAuthStatus}
          onSignOut={handleAdminSignOut}
          onRefresh={handleRefreshAll}
          onPublicSourceChanged={loadPublicPortfolio}
          onPreviewCertificate={setPreviewCertificate}
          onBackToPortfolio={navigateToPortfolio}
        />
      ) : (
        <div className="min-h-screen text-[#F1E5DC]">
          <Navbar
            brandLabel={activeProfile.brandLabel}
            settings={activeSettings}
            visibility={navVisibility}
          />
          <main>
            {/* 1. Home */}
            {activeSettings.showHero !== false && (
              <HeroSection
                profile={activeProfile}
                projectCount={publicData.projects.length}
                certificateCount={publishedCertificateCount}
              />
            )}
            {/* 2. About Me */}
            {activeSettings.showAbout !== false && (
              <AboutSection
                profile={activeProfile}
                education={publicData.education}
                showEducation={activeSettings.showEducation && publicData.education.length > 0}
                projectCount={publicData.projects.length}
                skillsCount={publicData.skills.length}
                experienceCount={publicData.experience.length}
              />
            )}
            {/* 3. What I Do */}
            {activeSettings.showWhatIDo !== false && publicData.whatIDo.length > 0 && (
              <WhatIDoSection items={publicData.whatIDo} />
            )}
            {/* 4. Skills & Technologies */}
            {activeSettings.showSkills && publicData.skills.length > 0 && (
              <SkillsSection skills={publicData.skills} />
            )}
            {/* 5. Projects */}
            {activeSettings.showProjects && publicData.projects.length > 0 && (
              <ProjectsSection
                projects={publicData.projects}
                onSelectProject={setSelectedProject}
              />
            )}
            {/* 6. Experience */}
            {activeSettings.showExperience && publicData.experience.length > 0 && (
              <ExperienceSection
                experience={publicData.experience}
                certificates={publicData.certificates}
                onPreviewCertificate={setPreviewCertificate}
              />
            )}
            {/* 7. Education */}
            {activeSettings.showEducation && publicData.education.length > 0 && (
              <EducationSection education={publicData.education} />
            )}
            {/* 8. Certificates */}
            {activeSettings.showCertificates &&
              (publicLoading || publicData.certificates.length > 0) && (
                <CertificatesSection
                  certificates={publicData.certificates}
                  loading={publicLoading}
                  error={publicError}
                  onRetry={() => void loadPublicPortfolio()}
                  onPreviewCertificate={setPreviewCertificate}
                />
              )}
            {/* 9. Achievements */}
            {activeSettings.showAchievements && nonPublicationAchievements.length > 0 && (
              <AchievementsSection achievements={nonPublicationAchievements} />
            )}
            {/* 10. Research & Publications (hidden automatically when no verified records exist) */}
            {activeSettings.showPublications !== false &&
              (publicData.researchPapers.length > 0 || publications.length > 0) && (
                <PublicationsSection
                  researchPapers={publicData.researchPapers}
                  publications={publications}
                  onPreviewPdf={setPreviewCertificate}
                />
              )}
            {/* 11. Recommendations (hidden automatically when no verified records exist) */}
            {activeSettings.showRecommendations && publicData.recommendations.length > 0 && (
              <RecommendationsSection recommendations={publicData.recommendations} />
            )}
            {/* 12. Resume */}
            {activeSettings.showResume !== false && (
              <ResumeSection profile={activeProfile} resumes={publicData.resumes} />
            )}
            {/* 13. Contact */}
            {activeSettings.showContact !== false && (
              <ContactSection profile={activeProfile} socialLinks={publicData.socialLinks} />
            )}
          </main>
          <Footer
            copyrightLabel={activeSettings.copyrightLabel}
            socialLinks={publicData.socialLinks}
          />
          <FreelancePopup settings={activeSettings} />
        </div>
      )}

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <PdfPreviewModal
        certificate={previewCertificate}
        onClose={() => setPreviewCertificate(null)}
      />
    </>
  );
}
