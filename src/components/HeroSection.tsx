import {ArrowDown, ArrowRight} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {ProfileData} from '../types/portfolio';
import {AiCoreCanvas} from './AiCoreCanvas';
import {ErrorBoundary} from './ErrorBoundary';

interface HeroSectionProps {
  profile: ProfileData;
  projectCount: number;
  certificateCount: number;
}

interface CountUpValueProps {
  target: number;
  durationMs?: number;
  delayMs?: number;
}

function CountUpValue({target, durationMs = 1100, delayMs = 0}: CountUpValueProps) {
  const [display, setDisplay] = useState<number>(target);
  const elRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const safeTarget = Math.max(0, Math.round(target));
    if (safeTarget === 0) {
      setDisplay(0);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(safeTarget);
      return;
    }

    let rafId = 0;
    let delayTimer = 0;
    let started = false;

    const runAnimation = () => {
      if (started) return;
      started = true;
      setDisplay(0);
      const startTime = performance.now();

      const tick = (now: number) => {
        const progress = Math.min((now - startTime) / durationMs, 1);
        // Smooth ease-out cubic settle
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextVal = Math.round(eased * safeTarget);
        setDisplay(nextVal);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(safeTarget);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleStart = () => {
      if (delayMs > 0) {
        delayTimer = window.setTimeout(runAnimation, delayMs);
      } else {
        runAnimation();
      }
    };

    const node = elRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      scheduleStart();
      return () => {
        window.clearTimeout(delayTimer);
        window.cancelAnimationFrame(rafId);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          scheduleStart();
        }
      },
      {threshold: 0.25}
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      window.clearTimeout(delayTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [target, durationMs, delayMs]);

  return (
    <span ref={elRef} aria-label={String(target)}>
      {display}
    </span>
  );
}

export function HeroSection({profile, projectCount, certificateCount}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const spotlight = spotlightRef.current;
    if (!section || !spotlight) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (prefersReducedMotion || !isFinePointer) return;

    let rafId = 0;
    let active = false;
    let targetX = 64;
    let targetY = 46;
    let currentX = targetX;
    let currentY = targetY;

    const applySpotlight = () => {
      spotlight.style.background = [
        `radial-gradient(460px circle at ${currentX.toFixed(2)}% ${currentY.toFixed(2)}%, rgba(241, 229, 220, 0.15) 0%, rgba(231, 184, 168, 0.14) 24%, rgba(183, 110, 121, 0.1) 46%, transparent 72%)`,
        `radial-gradient(760px circle at ${currentX.toFixed(2)}% ${currentY.toFixed(2)}%, rgba(126, 32, 68, 0.28) 0%, rgba(76, 18, 42, 0.14) 45%, transparent 75%)`,
      ].join(', ');
    };

    const tick = () => {
      rafId = 0;
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      applySpotlight();

      if (active || Math.abs(targetX - currentX) > 0.06 || Math.abs(targetY - currentY) > 0.06) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const inside =
        event.clientY >= rect.top - 40 &&
        event.clientY <= rect.bottom + 40 &&
        event.clientX >= rect.left &&
        event.clientX <= rect.right;

      if (!inside) {
        if (active) {
          active = false;
          spotlight.style.opacity = '0.55';
        }
        return;
      }

      targetX = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
      targetY = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
      active = true;
      spotlight.style.opacity = '1';
      ensureLoop();
    };

    const handleDocumentLeave = () => {
      active = false;
      targetX = 64;
      targetY = 46;
      spotlight.style.opacity = '0.55';
      ensureLoop();
    };

    applySpotlight();
    spotlight.style.opacity = '0.55';
    window.addEventListener('pointermove', handlePointerMove, {passive: true});
    document.addEventListener('pointerleave', handleDocumentLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handleDocumentLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[calc(100svh-12px)] flex-col justify-between overflow-x-clip px-6 pt-20 pb-7 md:px-10 md:pt-22 md:pb-8 lg:min-h-[min(100svh,880px)] lg:pt-24"
    >
      {/* Subtle focal halo centered directly behind the 3D sculpture to merge it with the full-page ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute right-[4%] top-[12%] h-[420px] w-[420px] rounded-full opacity-50 md:h-[560px] md:w-[560px]"
          style={{
            background:
              'radial-gradient(circle, rgba(118,30,64,0.62) 0%, rgba(57,13,32,0.28) 46%, transparent 72%)',
          }}
        />
        {/* Smooth interactive mouse-move rose-gold & burgundy gradient spotlight */}
        <div
          ref={spotlightRef}
          className="absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-500 ease-out"
        />
      </div>

      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-6 py-4 lg:grid-cols-12 lg:gap-8 lg:py-2">
        {/* Left: Editorial Display Typography & Actions */}
        <div className="relative z-10 lg:col-span-6">
          <p className="animate-hero-enter text-[13.5px] sm:text-sm font-medium tracking-[0.06em] text-[#E7B8A8]">
            {profile.location && <span>{profile.location}</span>}
            {profile.location && profile.role && (
              <span aria-hidden="true" className="mx-2.5 text-[#D9A0A7]/55">
                ·
              </span>
            )}
            <span className="text-[#D9A0A7]">{profile.role || 'Full-Stack Developer & AI Enthusiast'}</span>
          </p>

          <h1 className="animate-hero-enter animate-hero-delay-1 mt-4 font-editorial text-[clamp(3.35rem,6.4vw,5.75rem)] font-semibold leading-[0.96] tracking-[-0.02em] text-rose-metallic">
            {profile.fullName}
          </h1>

          <p className="animate-hero-enter animate-hero-delay-2 mt-5 max-w-xl text-[19px] leading-[1.48] text-[#F4EAE3] sm:text-[22px]">
            {profile.tagline}
          </p>

          <p className="animate-hero-enter animate-hero-delay-2 mt-4 max-w-lg text-[17px] leading-[1.68] text-[#CBBAC0] sm:text-[18px]">
            {profile.intro}
          </p>

          <div className="animate-hero-enter animate-hero-delay-3 mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
            <a
              href="#projects"
              className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-7 sm:px-8 py-3 text-[15px] font-semibold text-[#1A060F] shadow-[0_14px_34px_-10px_rgba(183,110,121,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 whitespace-nowrap shrink-0"
            >
              View Projects
              <ArrowRight
                className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-[50px] items-center justify-center rounded-full border border-[#D9A0A7]/42 bg-[#250814]/58 px-7 sm:px-8 py-3 text-[15px] font-medium text-[#F1E5DC] transition-colors duration-200 hover:border-[#E7B8A8] hover:bg-[#390D20]/75 whitespace-nowrap shrink-0"
            >
              Contact Me
            </a>
            <a
              href={profile.resumeUrl || '#resume'}
              {...(profile.resumeUrl ? {target: '_blank', rel: 'noreferrer noopener'} : {})}
              className="inline-flex min-h-[50px] items-center justify-center px-3 py-3 text-[15px] font-medium text-[#E7B8A8] hover:text-[#F8EEE7] transition-colors whitespace-nowrap shrink-0"
            >
              Resume
            </a>
          </div>
        </div>

        {/* Right: Signature Interactive 3D Metallic Rose Gold AI Core */}
        <div className="relative flex h-[340px] w-full items-center justify-center sm:h-[420px] lg:col-span-6 lg:h-[520px] xl:h-[540px]">
          <ErrorBoundary
            label="ai-core"
            fallback={
              <div
                aria-hidden="true"
                className="relative flex h-64 w-64 items-center justify-center rounded-full border border-[#D9A0A7]/30 bg-[radial-gradient(circle,rgba(183,110,121,0.18)_0%,rgba(57,13,32,0.22)_52%,transparent_75%)] sm:h-80 sm:w-80"
              >
                <div className="h-44 w-44 rounded-full border border-[#E7B8A8]/25 sm:h-56 sm:w-56" />
                <div className="absolute h-20 w-20 rounded-full border border-[#F1E5DC]/30 bg-[#390D20]/60" />
              </div>
            }
          >
            <AiCoreCanvas />
          </ErrorBoundary>
        </div>
      </div>

      {/* Full-width quiet metadata strip + discreet scroll cue below hero split */}
      <div className="relative z-10 mx-auto mt-4 flex w-full max-w-6xl flex-col gap-5 border-t border-[#B76E79]/24 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
          <div>
            <p className="text-[13px] tracking-[0.04em] text-[#CBBAC0]">Location</p>
            <p className="mt-0.5 text-[15.5px] font-medium text-[#F1E5DC]">
              {profile.location || 'Pending'}
            </p>
          </div>
          <div>
            <p className="text-[13px] tracking-[0.04em] text-[#CBBAC0]">Published Projects</p>
            <p className="mt-0.5 font-mono text-[17px] tabular-nums text-[#E7B8A8]">
              <CountUpValue target={projectCount} durationMs={1050} delayMs={160} />
            </p>
          </div>
          <div>
            <p className="text-[13px] tracking-[0.04em] text-[#CBBAC0]">Verified Credentials</p>
            <p className="mt-0.5 font-mono text-[17px] tabular-nums text-[#E7B8A8]">
              <CountUpValue target={certificateCount} durationMs={1350} delayMs={280} />
            </p>
          </div>
        </div>

        <a
          href="#about"
          className="animate-scroll-cue inline-flex items-center gap-2 self-start text-[14px] font-medium tracking-[0.02em] text-[#E7B8A8] hover:text-[#F8EEE7] transition-colors sm:self-auto"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
