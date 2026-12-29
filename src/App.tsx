/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useMemo, useState} from 'react';
import {AboutSection} from './components/AboutSection';
import {AchievementsSection} from './components/AchievementsSection';
import {AmbientBackdrop} from './components/AmbientBackdrop';
import {CertificatesSection} from './components/CertificatesSection';
import {ContactSection} from './components/ContactSection';
import {EducationSection} from './components/EducationSection';
import {ErrorBoundary} from './components/ErrorBoundary';
import {ExperienceSection} from './components/ExperienceSection';
import {Footer} from './components/Footer';
import {FreelancePopup} from './components/FreelancePopup';
import {HeroSection} from './components/HeroSection';
import {Navbar} from './components/Navbar';
import {PdfPreviewModal} from './components/PdfPreviewModal';
import {ProjectDetailModal} from './components/ProjectDetailModal';
import {ProjectsSection} from './components/ProjectsSection';
import {ResumeSection} from './components/ResumeSection';
import {ScrollProgressBar} from './components/ScrollProgressBar';
import {SkillsSection} from './components/SkillsSection';
import {WhatIDoSection} from './components/WhatIDoSection';
import {
  INITIAL_VERIFIED_SNAPSHOT,
  VERIFIED_PROFILE,
  VERIFIED_SETTINGS,
} from './data/verifiedPortfolio';
import {DHubApp} from './freelancing/DHubApp';
import {isFreelancingPath, usePathname} from './lib/router';
import type {CertificateItem, ProjectItem} from './types/portfolio';

export default function App() {
  const {pathname, navigate} = usePathname();
  const isFreelancingRoute = isFreelancingPath(pathname);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [previewCertificate, setPreviewCertificate] = useState<CertificateItem | null>(null);

  const publicData = INITIAL_VERIFIED_SNAPSHOT;
  const activeProfile = publicData.profile ?? VERIFIED_PROFILE;
  const activeSettings = publicData.settings ?? VERIFIED_SETTINGS;

  useEffect(() => {
    if (isFreelancingRoute) return;
    if (activeSettings.siteTitle) {
      document.title = activeSettings.siteTitle;
    }
    if (activeSettings.metaDescription) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', activeSettings.metaDescription);
    }
  }, [isFreelancingRoute, activeSettings.siteTitle, activeSettings.metaDescription]);

  // Support direct hash-route URLs like "#/skills" by scrolling to the matching section anchor
  useEffect(() => {
    const scrollToHashRoute = () => {
      const match = /^#\/?([a-z0-9-]+)$/i.exec(window.location.hash);
      if (!match) return;
      const target = document.getElementById(match[1]);
      if (target) {
        window.requestAnimationFrame(() => {
          target.scrollIntoView({behavior: 'auto', block: 'start'});
        });
      }
    };
    scrollToHashRoute();
    window.addEventListener('hashchange', scrollToHashRoute);
    return () => window.removeEventListener('hashchange', scrollToHashRoute);
  }, []);

  const publishedCertificateCount = useMemo(
    () => publicData.certificates.length,
    [publicData.certificates]
  );

  const navVisibility = useMemo(
    () => ({
      hasWhatIDo: publicData.whatIDo.length > 0,
      hasSkills: publicData.skills.length > 0,
      hasProjects: publicData.projects.length > 0,
      hasExperience: publicData.experience.length > 0,
      hasEducation: publicData.education.length > 0,
      hasCertificates: publicData.certificates.length > 0,
      hasAchievements: publicData.achievements.length > 0,
    }),
    [publicData]
  );

  if (isFreelancingRoute) {
    return (
      <DHubApp
        pathname={pathname}
        onNavigate={navigate}
        socialLinks={publicData.socialLinks}
      />
    );
  }

  return (
    <>
      <div className="relative min-h-screen text-[#F1E5DC]">
        <ScrollProgressBar />
        <ErrorBoundary label="backdrop" fallback={null}>
          <AmbientBackdrop />
        </ErrorBoundary>
        <Navbar
          brandLabel={activeProfile.brandLabel}
          settings={activeSettings}
          visibility={navVisibility}
          onNavigate={navigate}
        />
        <main className="relative z-10">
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
          {activeSettings.showCertificates && publicData.certificates.length > 0 && (
            <CertificatesSection
              certificates={publicData.certificates}
              loading={false}
              error={null}
              onRetry={() => {}}
              onPreviewCertificate={setPreviewCertificate}
            />
          )}
          {/* 9. Achievements */}
          {activeSettings.showAchievements && publicData.achievements.length > 0 && (
            <AchievementsSection achievements={publicData.achievements} />
          )}
          {/* 10. Resume */}
          {activeSettings.showResume !== false && (
            <ResumeSection profile={activeProfile} resumes={publicData.resumes} />
          )}
          {/* 11. Contact */}
          {activeSettings.showContact !== false && (
            <ContactSection profile={activeProfile} socialLinks={publicData.socialLinks} />
          )}
        </main>
        <Footer
          copyrightLabel={activeSettings.copyrightLabel}
          socialLinks={publicData.socialLinks}
          profile={activeProfile}
          onNavigate={navigate}
        />
        <FreelancePopup settings={activeSettings} />
      </div>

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
