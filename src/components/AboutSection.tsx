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
      className="relative overflow-x-clip px-6 py-24 md:px-10 md:py-32"
    >
      {/* Subtle 3D Atmospheric Burgundy + Rose Gold Studio Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute left-[-6%] top-[18%] h-[460px] w-[460px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(100,26,54,0.75) 0%, rgba(57,13,32,0.32) 50%, transparent 74%)',
          }}
        />
        <div
          className="absolute right-[-8%] bottom-[12%] h-[440px] w-[440px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(183,110,121,0.45) 0%, rgba(57,13,32,0.16) 55%, transparent 76%)',
          }}
        />

        {/* Delicate wireframe geometric AI polyhedron accent on right margin */}
        <svg
          viewBox="0 0 320 320"
          fill="none"
          className="absolute right-[2%] top-[14%] hidden h-[300px] w-[300px] text-[#D9A0A7]/[0.11] lg:block"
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

      <div className="mx-auto max-w-6xl">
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
                      <p className="font-editorial text-2xl font-semibold text-[#F1E5DC]">
                        {profile.fullName}
                      </p>
                      <p className="mt-1 text-xs font-medium tracking-[0.08em] text-[#E7B8A8]">
                        {profile.role}
                      </p>
                      {profile.location && (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#D9A0A7]/90">
                          <MapPin className="h-3.5 w-3.5 text-[#B76E79]" aria-hidden="true" />
                          <span>{profile.location}</span>
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#390D20] to-[#100B10] px-6 text-center">
                    <User className="h-10 w-10 text-[#B76E79]" aria-hidden="true" />
                    <p className="mt-4 font-editorial text-lg font-medium text-[#F1E5DC]">
                      {profile.fullName}
                    </p>
                    <p className="mt-1 text-xs text-[#B9A9AF]">
                      Portrait coming soon
                    </p>
                  </div>
                )}
              </TiltCard>

              {/* Database-driven Current Study glass card beneath portrait */}
              {currentStudy && (
                <TiltCard
                  maxTilt={2.5}
                  className="surface-glass mt-6 rounded-2xl p-5 hover:border-[#D9A0A7]/42"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] text-[#D9A0A7]">
                        <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Current Study</span>
                      </p>
                      <p className="mt-2 font-editorial text-xl font-semibold leading-snug text-[#F1E5DC]">
                        {currentStudy.degree}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#E7B8A8]/90">
                        {currentStudy.institution}
                        {currentStudy.period ? ` · ${currentStudy.period}` : ''}
                      </p>
                    </div>
                    <a
                      href="#education"
                      aria-label="Jump to full academic history"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#B76E79]/30 text-[#E7B8A8] transition-colors hover:border-[#E7B8A8] hover:text-[#F1E5DC]"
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
                <p className="text-xs font-medium tracking-[0.18em] text-[#D9A0A7]">About Me</p>
              </div>

              <h2 className="mt-4 font-editorial text-4xl font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-5xl">
                {profile.fullName} —{' '}
                <span className="italic font-medium text-rose-metallic">
                  {profile.role || 'Futuristic AI Developer'}.
                </span>
              </h2>
            </Reveal>

            <div className="mt-8 space-y-5">
              {profile.aboutParagraphs.map((paragraph, index) => (
                <Reveal key={index} variant="soft" delayMs={100 + index * 55}>
                  <p
                    className={
                      index === 0
                        ? 'text-[17px] leading-[1.7] text-[#F1E5DC]/94 sm:text-[18px]'
                        : 'text-[15px] leading-[1.82] text-[#B9A9AF]'
                    }
                  >
                    {paragraph}
                  </p>
                </Reveal>
              ))}
            </div>

            {/* Subtle 3D Career-Focus Highlights paired with live verified counts */}
            <Reveal variant="scale" delayMs={320}>
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TiltCard
                  maxTilt={3}
                  className="surface-glass rounded-2xl p-5 hover:border-[#D9A0A7]/42"
                >
                  <div className="flex items-center gap-2.5 text-[#E7B8A8]">
                    <Code2 className="h-4 w-4 text-[#D9A0A7]" aria-hidden="true" />
                    <p className="text-xs font-medium tracking-[0.1em] text-[#D9A0A7]">
                      Software Engineering
                    </p>
                  </div>
                  <p className="mt-2.5 text-sm leading-[1.68] text-[#F1E5DC]/88">
                    Client management systems, adaptive learning platforms, and modern full-stack
                    web applications.
                  </p>
                </TiltCard>

                <TiltCard
                  maxTilt={3}
                  className="surface-glass rounded-2xl p-5 hover:border-[#D9A0A7]/42"
                >
                  <div className="flex items-center gap-2.5 text-[#E7B8A8]">
                    <BrainCircuit className="h-4 w-4 text-[#D9A0A7]" aria-hidden="true" />
                    <p className="text-xs font-medium tracking-[0.1em] text-[#D9A0A7]">
                      Artificial Intelligence
                    </p>
                  </div>
                  <p className="mt-2.5 text-sm leading-[1.68] text-[#F1E5DC]/88">
                    AI-powered applications, thoughtful user experiences, and emerging tool
                    exploration.
                  </p>
                </TiltCard>
              </div>
            </Reveal>

            {/* Live Verified Portfolio Counts (strictly from connected database arrays) */}
            {hasStats && (
              <Reveal delayMs={380}>
                <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#B76E79]/22 pt-6">
                  {projectCount > 0 && (
                    <div>
                      <p className="font-mono text-2xl font-medium tabular-nums text-[#E7B8A8]">
                        {projectCount}
                      </p>
                      <p className="mt-1 text-xs tracking-[0.04em] text-[#B9A9AF]">
                        Published Projects
                      </p>
                    </div>
                  )}
                  {skillsCount > 0 && (
                    <div>
                      <p className="font-mono text-2xl font-medium tabular-nums text-[#E7B8A8]">
                        {skillsCount}
                      </p>
                      <p className="mt-1 text-xs tracking-[0.04em] text-[#B9A9AF]">
                        Tracked Skills
                      </p>
                    </div>
                  )}
                  {experienceCount > 0 && (
                    <div>
                      <p className="font-mono text-2xl font-medium tabular-nums text-[#E7B8A8]">
                        {experienceCount}
                      </p>
                      <p className="mt-1 text-xs tracking-[0.04em] text-[#B9A9AF]">
                        Experience Records
                      </p>
                    </div>
                  )}
                </div>
              </Reveal>
            )}

            {/* Editorial Areas of Interest row */}
            <Reveal delayMs={420}>
              <div className="mt-8 border-t border-[#B76E79]/22 pt-6">
                <p className="text-xs font-medium tracking-[0.12em] text-[#D9A0A7]">
                  Areas of Interest
                </p>
                <p className="mt-2.5 text-[14px] leading-[1.78] text-[#F1E5DC]/88">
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
