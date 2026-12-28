import {ArrowDownRight, BrainCircuit, Code2, GraduationCap, MapPin, User} from 'lucide-react';
import {useEffect, useState} from 'react';
import {VERIFIED_AREAS_OF_INTEREST} from '../data/verifiedPortfolio';
import type {EducationItem, ProfileData} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface AboutSectionProps {
  profile: ProfileData;
  education: EducationItem[];
  showEducation: boolean;
  projectCount?: number;
  skillsCount?: number;
  experienceCount?: number;
}

export function AboutSection({
  profile,
  education,
  showEducation,
  projectCount = 0,
  skillsCount = 0,
  experienceCount = 0,
}: AboutSectionProps) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [profile.portraitUrl]);

  const showImage = Boolean(profile.portraitUrl) && !imageError;
  const currentStudy = showEducation && education.length > 0 ? education[0] : null;
  const hasStats = projectCount > 0 || skillsCount > 0 || experienceCount > 0;

  return (
    <section
      id="about"
      className="relative overflow-x-clip px-6 py-14 md:px-10 md:py-20"
    >
      {/* Delicate wireframe geometric accent harmonizing with global ambient canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 320 320"
          fill="none"
          className="absolute right-[2%] top-[10%] hidden h-[280px] w-[280px] text-[#D9A0A7]/[0.09] lg:block"
        >
          <polygon points="160,24 278,92 278,228 160,296 42,228 42,92" stroke="currentColor" strokeWidth="1" />
          <polygon points="160,64 242,112 242,208 160,256 78,208 78,112" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 6" />
          <line x1="160" y1="24" x2="160" y2="296" stroke="currentColor" strokeWidth="0.6" />
          <line x1="42" y1="92" x2="278" y2="228" stroke="currentColor" strokeWidth="0.6" />
          <line x1="278" y1="92" x2="42" y2="228" stroke="currentColor" strokeWidth="0.6" />
          <circle cx="160" cy="24" r="3" fill="currentColor" />
          <circle cx="278" cy="92" r="2.5" fill="currentColor" />
          <circle cx="278" cy="228" r="2.5" fill="currentColor" />
          <circle cx="160" cy="296" r="3" fill="currentColor" />
          <circle cx="42" cy="228" r="2.5" fill="currentColor" />
          <circle cx="42" cy="92" r="2.5" fill="currentColor" />
          <circle cx="160" cy="160" r="3.5" fill="currentColor" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <SectionDivider />

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: 3D Layered Portrait Card + Current Study Panel */}
          <Reveal variant="left" className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Slow subtle orbital hairline ring peeking from top-left */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 -top-8 hidden h-28 w-28 rounded-full border border-dashed border-[#D9A0A7]/22 motion-safe:animate-[spin_42s_linear_infinite] sm:block"
              />

              {/* Offset architectural back plate for tangible 3D depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 translate-x-3 translate-y-3 rounded-[24px] border border-[#B76E79]/24 bg-gradient-to-br from-[#390D20]/45 to-[#16050C]/30"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 rounded-[28px] border border-[#B76E79]/16"
              />

              <TiltCard
                maxTilt={4}
                className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#D9A0A7]/34 bg-[#250814] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85)]"
              >
                {showImage ? (
                  <>
                    <img
                      src={profile.portraitUrl}
                      alt={`Portrait of ${profile.fullName}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="h-full w-full scale-[1.06] object-cover object-top transition-transform duration-700 hover:scale-[1.09]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#19060E]/96 via-[#19060E]/68 to-transparent"
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#19060E]/35 to-transparent" />

                    {/* Subtle architectural corner marks */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-4 h-4 w-4 border-l border-t border-[#E7B8A8]/55"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-4 h-4 w-4 border-r border-t border-[#E7B8A8]/55"
                    />

                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <p className="font-editorial text-[26px] font-semibold text-[#F1E5DC]">
                        {profile.fullName}
                      </p>
                      <p className="mt-1 text-[14px] font-medium tracking-[0.04em] text-[#E7B8A8]">
                        {profile.role}
                      </p>
                      {profile.location && (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] text-[#E5CDD1]">
                          <MapPin className="h-4 w-4 text-[#D9A0A7]" aria-hidden="true" />
                          <span>{profile.location}</span>
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#390D20] to-[#100B10] px-6 text-center">
                    <User className="h-10 w-10 text-[#B76E79]" aria-hidden="true" />
                    <p className="mt-4 font-editorial text-xl font-medium text-[#F1E5DC]">
                      {profile.fullName}
                    </p>
                    <p className="mt-1 text-sm text-[#CBBAC0]">
                      Portrait coming soon
                    </p>
                  </div>
                )}
              </TiltCard>

              {/* Current Study glass card beneath portrait */}
              {currentStudy && (
                <TiltCard
                  maxTilt={2.5}
                  className="surface-glass mt-6 rounded-2xl p-6 hover:border-[#D9A0A7]/46"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[0.06em] text-[#E7B8A8]">
                        <GraduationCap className="h-4 w-4" aria-hidden="true" />
                        <span>Current Study</span>
                      </p>
                      <p className="mt-2 font-editorial text-[22px] font-semibold leading-snug text-[#F1E5DC]">
                        {currentStudy.degree}
                      </p>
                      <p className="mt-1 text-[14px] leading-relaxed text-[#D8C5CB]">
                        {currentStudy.institution}
                        {currentStudy.period ? ` · ${currentStudy.period}` : ''}
                      </p>
                    </div>
                    <a
                      href="#education"
                      aria-label="Jump to full academic history"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B76E79]/34 text-[#E7B8A8] transition-colors hover:border-[#E7B8A8] hover:text-[#F1E5DC]"
                    >
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </TiltCard>
              )}
            </div>
          </Reveal>

          {/* Right Column: Cinematic Editorial Narrative & Verified Career Highlights */}
          <div className="lg:col-span-7 lg:pl-4">
            <Reveal variant="right" delayMs={60}>
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
                <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">About Me</p>
              </div>

              <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.4rem]">
                {profile.fullName} —{' '}
                <span className="italic font-medium text-rose-metallic">
                  {profile.role || 'Futuristic AI Developer'}.
                </span>
              </h2>
            </Reveal>

            <div className="mt-6 space-y-4">
              {profile.aboutParagraphs.map((paragraph, index) => (
                <Reveal key={index} variant="soft" delayMs={80 + index * 45}>
                  <p
                    className={
                      index === 0
                        ? 'text-[18px] leading-[1.68] text-[#F4EAE3] sm:text-[19px]'
                        : 'text-[16.5px] leading-[1.74] text-[#CBBAC0] sm:text-[17px]'
                    }
                  >
                    {paragraph}
                  </p>
                </Reveal>
              ))}
            </div>

            {/* Subtle 3D Career-Focus Highlights paired with live verified counts */}
            <Reveal variant="scale" delayMs={240}>
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TiltCard
                  maxTilt={3}
                  className="surface-glass rounded-2xl p-6 hover:border-[#D9A0A7]/46"
                >
                  <div className="flex items-center gap-2.5 text-[#E7B8A8]">
                    <Code2 className="h-4.5 w-4.5 text-[#E7B8A8]" aria-hidden="true" />
                    <p className="text-[13.5px] font-medium tracking-[0.06em] text-[#E7B8A8]">
                      Software Engineering
                    </p>
                  </div>
                  <p className="mt-2.5 text-[15.5px] leading-[1.66] text-[#F1E5DC]/90">
                    Client management systems, adaptive learning platforms, and modern full-stack
                    web applications.
                  </p>
                </TiltCard>

                <TiltCard
                  maxTilt={3}
                  className="surface-glass rounded-2xl p-6 hover:border-[#D9A0A7]/46"
                >
                  <div className="flex items-center gap-2.5 text-[#E7B8A8]">
                    <BrainCircuit className="h-4.5 w-4.5 text-[#E7B8A8]" aria-hidden="true" />
                    <p className="text-[13.5px] font-medium tracking-[0.06em] text-[#E7B8A8]">
                      Artificial Intelligence
                    </p>
                  </div>
                  <p className="mt-2.5 text-[15.5px] leading-[1.66] text-[#F1E5DC]/90">
                    AI-powered applications, thoughtful user experiences, and emerging tool
                    exploration.
                  </p>
                </TiltCard>
              </div>
            </Reveal>

            {/* Live Verified Portfolio Counts */}
            {hasStats && (
              <Reveal delayMs={280}>
                <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#B76E79]/24 pt-5">
                  {projectCount > 0 && (
                    <div>
                      <p className="font-mono text-[26px] font-medium tabular-nums text-[#E7B8A8]">
                        {projectCount}
                      </p>
                      <p className="mt-1 text-[13px] tracking-[0.02em] text-[#CBBAC0]">
                        Published Projects
                      </p>
                    </div>
                  )}
                  {skillsCount > 0 && (
                    <div>
                      <p className="font-mono text-[26px] font-medium tabular-nums text-[#E7B8A8]">
                        {skillsCount}
                      </p>
                      <p className="mt-1 text-[13px] tracking-[0.02em] text-[#CBBAC0]">
                        Tracked Skills
                      </p>
                    </div>
                  )}
                  {experienceCount > 0 && (
                    <div>
                      <p className="font-mono text-[26px] font-medium tabular-nums text-[#E7B8A8]">
                        {experienceCount}
                      </p>
                      <p className="mt-1 text-[13px] tracking-[0.02em] text-[#CBBAC0]">
                        Experience Records
                      </p>
                    </div>
                  )}
                </div>
              </Reveal>
            )}

            {/* Editorial Areas of Interest row */}
            <Reveal delayMs={320}>
              <div className="mt-6 border-t border-[#B76E79]/24 pt-5">
                <p className="text-[13px] font-medium tracking-[0.08em] text-[#E7B8A8]">
                  Areas of Interest
                </p>
                <p className="mt-2 text-[15.5px] leading-[1.72] text-[#F1E5DC]/90">
                  {VERIFIED_AREAS_OF_INTEREST.join(' · ')}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
