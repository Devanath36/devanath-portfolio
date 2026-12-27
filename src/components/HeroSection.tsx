import {ArrowDown, ArrowRight} from 'lucide-react';
import type {ProfileData} from '../types/portfolio';
import {AiCoreCanvas} from './AiCoreCanvas';

interface HeroSectionProps {
  profile: ProfileData;
  projectCount: number;
  certificateCount: number;
}

export function HeroSection({profile, projectCount, certificateCount}: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip px-6 pt-28 pb-10 md:px-10 md:pt-32"
    >
      {/* Atmospheric Burgundy radial studio lighting behind hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute right-[4%] top-[14%] h-[520px] w-[520px] rounded-full opacity-55 blur-3xl md:h-[640px] md:w-[640px]"
          style={{
            background:
              'radial-gradient(circle, rgba(100,26,54,0.85) 0%, rgba(57,13,32,0.42) 48%, transparent 72%)',
          }}
        />
        <div
          className="absolute left-[-8%] bottom-[8%] h-[420px] w-[420px] rounded-full opacity-35 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(183,110,121,0.32) 0%, rgba(57,13,32,0.18) 55%, transparent 75%)',
          }}
        />
      </div>

      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
        {/* Left: Editorial Display Typography & Actions */}
        <div className="relative z-10 lg:col-span-6">
          <p className="animate-hero-enter text-xs font-medium tracking-[0.14em] text-[#D9A0A7]">
            {profile.location && <span>{profile.location}</span>}
            {profile.location && profile.role && (
              <span aria-hidden="true" className="mx-2.5 text-[#B76E79]/60">
                /
              </span>
            )}
            <span>{profile.role || 'Full-Stack Developer & AI Enthusiast'}</span>
          </p>

          <h1 className="animate-hero-enter animate-hero-delay-1 mt-5 font-editorial text-[clamp(3.1rem,7vw,5.6rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-rose-metallic">
            {profile.fullName}
          </h1>

          <p className="animate-hero-enter animate-hero-delay-2 mt-6 max-w-lg text-lg leading-[1.55] text-[#F1E5DC]/92 md:text-xl">
            {profile.tagline}
          </p>

          <p className="animate-hero-enter animate-hero-delay-2 mt-4 max-w-lg text-[15px] leading-[1.72] text-[#B9A9AF]">
            {profile.intro}
          </p>

          <div className="animate-hero-enter animate-hero-delay-3 mt-10 flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="group inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-7 py-3 text-sm font-semibold text-[#1A060F] shadow-[0_12px_32px_-10px_rgba(183,110,121,0.55)] transition-all duration-200 hover:brightness-105 whitespace-nowrap shrink-0"
            >
              View Projects
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#B76E79]/45 bg-[#250814]/55 px-7 py-3 text-sm font-medium text-[#F1E5DC] transition-colors duration-200 hover:border-[#E7B8A8] hover:bg-[#390D20]/70 whitespace-nowrap shrink-0"
            >
              Contact Me
            </a>
            <a
              href={profile.resumeUrl || '#resume'}
              {...(profile.resumeUrl ? {target: '_blank', rel: 'noreferrer noopener'} : {})}
              className="inline-flex min-h-[46px] items-center justify-center px-3 py-3 text-sm font-medium text-[#D9A0A7] hover:text-[#F1E5DC] transition-colors whitespace-nowrap shrink-0"
            >
              Resume
            </a>
          </div>
        </div>

        {/* Right: Signature Interactive 3D Metallic Rose Gold AI Core */}
        <div className="relative flex h-[360px] w-full items-center justify-center sm:h-[440px] lg:col-span-6 lg:h-[540px]">
          <AiCoreCanvas />
        </div>
      </div>

      {/* Full-width quiet metadata strip + discreet scroll cue below hero split */}
      <div className="mx-auto mt-10 flex w-full max-w-6xl flex-col gap-6 border-t border-[#B76E79]/22 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-10 gap-y-4 text-sm">
          <div>
            <p className="text-[11px] tracking-[0.12em] text-[#B9A9AF]">Location</p>
            <p className="mt-1 font-medium text-[#F1E5DC]">{profile.location || 'Pending'}</p>
          </div>
          <div>
            <p className="text-[11px] tracking-[0.12em] text-[#B9A9AF]">Published Projects</p>
            <p className="mt-1 font-mono tabular-nums text-[#E7B8A8]">{projectCount}</p>
          </div>
          <div>
            <p className="text-[11px] tracking-[0.12em] text-[#B9A9AF]">Verified Credentials</p>
            <p className="mt-1 font-mono tabular-nums text-[#E7B8A8]">{certificateCount}</p>
          </div>
        </div>

        <a
          href="#about"
          className="animate-scroll-cue inline-flex items-center gap-2 self-start text-xs tracking-[0.08em] text-[#D9A0A7] hover:text-[#F1E5DC] transition-colors sm:self-auto"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
