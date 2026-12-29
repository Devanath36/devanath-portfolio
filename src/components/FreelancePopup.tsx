import {ArrowUpRight, Briefcase, Sparkles, X} from 'lucide-react';
import {useCallback, useEffect, useMemo, useState} from 'react';
import type {SiteSettings} from '../types/portfolio';

const DISMISS_STORAGE_KEY = 'portfolio_freelance_popup_dismissed_v1';

const DEFAULT_TITLE = "I'm Now Available for Freelance Projects!";
const DEFAULT_DESCRIPTION =
  "I'm officially starting my freelancing journey. Explore my services, discover my work and let's build something amazing together.";
const DEFAULT_BUTTON_LABEL = 'Visit My Freelancing Website';
const DEFAULT_URL = 'https://nexora-labs-creation.vercel.app/';

function sanitizeExternalUrl(raw: string | undefined): string {
  const candidate = (raw ?? '').trim();
  if (!candidate) return '';
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function saveDismissed(): void {
  try {
    window.localStorage.setItem(DISMISS_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage quota or privacy-mode restrictions
  }
}

export function clearFreelancePopupDismissal(): void {
  try {
    window.localStorage.removeItem(DISMISS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

interface FreelancePopupProps {
  settings: SiteSettings;
}

export function FreelancePopup({settings}: FreelancePopupProps) {
  const enabled = settings.freelanceEnabled !== false;
  const title = (settings.freelanceTitle ?? '').trim() || DEFAULT_TITLE;
  const description = (settings.freelanceDescription ?? '').trim() || DEFAULT_DESCRIPTION;
  const buttonLabel = (settings.freelanceButtonLabel ?? '').trim() || DEFAULT_BUTTON_LABEL;
  const safeUrl = useMemo(
    () => sanitizeExternalUrl(settings.freelanceUrl ?? DEFAULT_URL),
    [settings.freelanceUrl]
  );

  const [isOpen, setIsOpen] = useState(false);

  // Auto-open on first visit only when enabled and not previously dismissed
  useEffect(() => {
    if (!enabled || !safeUrl) {
      setIsOpen(false);
      return;
    }
    if (readDismissed()) return;

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [enabled, safeUrl]);

  const handleDismiss = useCallback(() => {
    saveDismissed();
    setIsOpen(false);
  }, []);

  // Escape key closes popup smoothly
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleDismiss();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleDismiss]);

  if (!enabled || !safeUrl) return null;

  return (
    <>
      {/* Preserve existing floating badge appearance & position, linking directly to Nexora Labs Creation */}
      {!isOpen && (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit Nexora Labs Creation Freelancing Website"
          className="fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D9A0A7]/38 bg-[#1B0710]/90 px-4 py-2 text-xs font-medium tracking-[0.04em] text-[#F1E5DC] shadow-[0_12px_32px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E7B8A8]/70 hover:bg-[#280B18] hover:shadow-[0_16px_38px_rgba(183,110,121,0.22)]"
        >
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E7B8A8] opacity-65" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D9A0A7]" />
          </span>
          <Briefcase className="h-3.5 w-3.5 text-[#E7B8A8]" aria-hidden="true" />
          <span>Freelancing</span>
        </a>
      )}

      {/* Non-intrusive 3D Glassmorphism Launch Announcement Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="freelance-announcement-title"
          aria-describedby="freelance-announcement-description"
        >
          {/* Soft dimmed backdrop (click anywhere outside to dismiss) */}
          <div
            className="absolute inset-0 bg-[#0B0408]/68 backdrop-blur-[6px] transition-opacity"
            onClick={handleDismiss}
          />

          {/* 3D Sculpted Burgundy & Rose Gold Glass Card */}
          <div className="animate-freelance-enter relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-[#E7B8A8]/30 bg-gradient-to-br from-[#280917]/95 via-[#17050D]/97 to-[#0E040A]/98 p-7 shadow-[0_32px_90px_rgba(0,0,0,0.72),0_0_60px_rgba(183,110,121,0.16),inset_0_1px_0_rgba(241,229,220,0.16)] backdrop-blur-2xl sm:p-9">
            {/* Subtle floating ambient Rose Gold & Burgundy orbs */}
            <div
              aria-hidden="true"
              className="animate-orb-drift pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-45 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(217,160,167,0.52) 0%, rgba(100,26,54,0.22) 55%, transparent 78%)',
              }}
            />
            <div
              aria-hidden="true"
              className="animate-orb-drift-slow pointer-events-none absolute -bottom-14 -left-12 h-40 w-40 rounded-full opacity-35 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(100,26,54,0.78) 0%, rgba(57,13,32,0.28) 56%, transparent 80%)',
              }}
            />

            {/* Subtle sculpted geometric ring accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-6 h-24 w-24 rounded-full border border-[#D9A0A7]/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-10 top-10 h-16 w-16 rounded-full border border-[#E7B8A8]/12"
            />

            {/* Top bar: eyebrow + close control */}
            <div className="relative flex items-start justify-between gap-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D9A0A7]/28 bg-[#310C1C]/75 px-3 py-1">
                <Sparkles className="h-3.5 w-3.5 text-[#E7B8A8]" aria-hidden="true" />
                <span className="text-[12.5px] font-medium tracking-[0.06em] text-[#E7B8A8]">
                  Freelancing Launch
                </span>
              </div>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close freelancing announcement"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#B76E79]/28 bg-[#220914]/80 text-[#D9CAD0] transition-colors hover:border-[#E7B8A8]/65 hover:bg-[#340E1F] hover:text-[#F1E5DC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Announcement Copy */}
            <div className="relative mt-6">
              <h2
                id="freelance-announcement-title"
                className="font-editorial text-3xl font-semibold leading-[1.12] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.15rem]"
              >
                <span className="text-rose-metallic">{title}</span>
              </h2>
              <p
                id="freelance-announcement-description"
                className="mt-4 text-[15px] leading-[1.72] text-[#D9CAD0]/92"
              >
                {description}
              </p>
            </div>

            {/* Decorative hairline divider */}
            <div
              aria-hidden="true"
              className="relative my-6 h-px bg-gradient-to-r from-[#D9A0A7]/35 via-[#B76E79]/22 to-transparent"
            />

            {/* Primary CTA + Secondary Dismiss */}
            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={saveDismissed}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-5 py-2.5 text-sm font-semibold text-[#1A060F] shadow-[0_10px_30px_rgba(183,110,121,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-105"
              >
                <span>{buttonLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleDismiss}
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border border-[#B76E79]/32 bg-[#230915]/70 px-4 py-2.5 text-xs font-medium tracking-[0.03em] text-[#D9CAD0] transition-colors hover:border-[#D9A0A7]/60 hover:bg-[#320E1F] hover:text-[#F1E5DC]"
              >
                Explore Portfolio
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
