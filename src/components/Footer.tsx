import {ArrowUp, ArrowUpRight, Mail, RotateCcw} from 'lucide-react';
import type {ProfileData, SocialLink} from '../types/portfolio';
import {BrandLogo} from './BrandLogo';
import {Reveal} from './MotionPrimitives';

interface FooterProps {
  copyrightLabel: string;
  socialLinks: SocialLink[];
  profile: ProfileData;
  onReplayIntro?: () => void;
}

const FOOTER_NAV_LINKS: Array<{label: string; href: string; isExternal?: boolean}> = [
  {label: 'Home', href: '#home'},
  {label: 'About', href: '#about'},
  {label: 'What I Do', href: '#what-i-do'},
  {label: 'Skills', href: '#skills'},
  {label: 'Projects', href: '#projects'},
  {label: 'Experience', href: '#experience'},
  {label: 'Education', href: '#education'},
  {label: 'Certificates', href: '#certificates'},
  {label: 'Achievements', href: '#achievements'},
  {label: 'Resume', href: '#resume'},
  {label: 'Contact', href: '#contact'},
  {
    label: 'Freelancing Website',
    href: 'https://nexora-labs-creation.vercel.app/',
    isExternal: true,
  },
];

function GithubMark({className = 'h-[18px] w-[18px]'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function LinkedinMark({className = 'h-[18px] w-[18px]'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124ZM7.119 20.452H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
    </svg>
  );
}

function renderSocialIcon(link: SocialLink) {
  const key = `${link.id} ${link.label} ${link.url}`.toLowerCase();
  if (key.includes('github')) return <GithubMark />;
  if (key.includes('linkedin')) return <LinkedinMark />;
  return <ArrowUpRight className="h-[18px] w-[18px]" aria-hidden="true" />;
}

export function Footer({copyrightLabel, socialLinks, profile, onReplayIntro}: FooterProps) {
  const displayName = profile.fullName || copyrightLabel;
  const roleLabel = profile.role || 'Futuristic AI Developer';
  const description =
    profile.tagline ||
    'Building modern web applications, clean interfaces, and AI-powered digital solutions.';
  const publicEmail = (profile.publicEmail ?? '').trim();

  const hasVerifiedSocials = socialLinks.length > 0 || Boolean(publicEmail);

  return (
    <footer className="relative z-10 overflow-hidden border-t border-[#B76E79]/24 bg-gradient-to-b from-[#17060E]/90 via-[#12050B]/95 to-[#0B0408]">
      {/* Metallic rose-gold top hairline accent */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/55 to-transparent"
      />

      {/* Subtle ambient burgundy & rose-gold wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-48 w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(138, 36, 74, 0.34) 0%, rgba(183, 110, 121, 0.14) 44%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6 pt-12 pb-8 md:px-10 md:pt-14 md:pb-9">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* 1. Brand Identity */}
          <div className="md:col-span-2 lg:col-span-5">
            <Reveal variant="up">
              <a
                href="#home"
                aria-label={`${displayName} — Back to top`}
                className="inline-flex w-fit items-center rounded-full focus-visible:outline-offset-4"
              >
                <BrandLogo label={displayName} variant="full" size="lg" />
              </a>
              <p className="mt-3 text-[13.5px] font-medium tracking-[0.09em] text-[#E7B8A8]">
                {roleLabel}
              </p>
              <p className="mt-3 max-w-sm text-[15px] leading-[1.7] text-[#CBBAC0]">
                {description}
              </p>
            </Reveal>
          </div>

          {/* 2. Quick Navigation */}
          <nav
            aria-label="Footer navigation"
            className="lg:col-span-4"
          >
            <Reveal variant="up">
              <div className="flex items-center gap-3">
                <h2 className="text-[13.5px] font-medium tracking-[0.06em] text-[#E7B8A8]">
                  Navigation
                </h2>
                <span aria-hidden="true" className="h-px flex-1 max-w-[52px] bg-[#D9A0A7]/35" />
              </div>
            </Reveal>
            <ul className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2.5 text-[14.5px]">
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target={link.isExternal ? '_blank' : undefined}
                    rel={link.isExternal ? 'noopener noreferrer' : undefined}
                    className="group inline-flex items-center gap-1.5 text-[#CFC0C5] transition-all duration-200 hover:translate-x-0.5 hover:text-[#F4EAE3] whitespace-nowrap"
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-0 bg-[#E7B8A8] transition-all duration-200 group-hover:w-2.5"
                    />
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* 3. Social Connections (strictly verified links present in project data) */}
          <div className="lg:col-span-3">
            <Reveal variant="up" delayMs={80}>
              <div className="flex items-center gap-3">
                <h2 className="text-[13.5px] font-medium tracking-[0.06em] text-[#E7B8A8]">
                  Connect
                </h2>
                <span aria-hidden="true" className="h-px flex-1 max-w-[52px] bg-[#D9A0A7]/35" />
              </div>
            </Reveal>

            {hasVerifiedSocials ? (
              <div className="mt-5 space-y-3">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={`${link.label} — ${link.handle || link.url}`}
                    className="group flex w-fit items-center gap-3.5 text-[#D8C5CB] transition-colors duration-200 hover:text-[#F8EEE7]"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D9A0A7]/30 bg-[#2A0918]/75 text-[#E7B8A8] shadow-[inset_0_1px_0_rgba(241,229,220,0.14)] transition-all duration-250 group-hover:-translate-y-0.5 group-hover:border-[#E7B8A8]/70 group-hover:bg-[#3E0F24]/90 group-hover:text-[#F8EEE7] group-hover:shadow-[0_0_20px_-4px_rgba(231,184,168,0.42)]">
                      {renderSocialIcon(link)}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1 text-[14.5px] font-medium text-[#F4EAE3] transition-colors group-hover:text-[#E7B8A8]">
                        {link.label}
                        <ArrowUpRight
                          className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </span>
                      {link.handle && (
                        <span className="block truncate text-[12.5px] text-[#B9A7AE]">
                          {link.handle}
                        </span>
                      )}
                    </span>
                  </a>
                ))}

                {publicEmail && (
                  <a
                    href={`mailto:${publicEmail}`}
                    aria-label={`Email ${publicEmail}`}
                    className="group flex w-fit items-center gap-3.5 text-[#D8C5CB] transition-colors duration-200 hover:text-[#F8EEE7]"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D9A0A7]/30 bg-[#2A0918]/75 text-[#E7B8A8] shadow-[inset_0_1px_0_rgba(241,229,220,0.14)] transition-all duration-250 group-hover:-translate-y-0.5 group-hover:border-[#E7B8A8]/70 group-hover:bg-[#3E0F24]/90 group-hover:text-[#F8EEE7] group-hover:shadow-[0_0_20px_-4px_rgba(231,184,168,0.42)]">
                      <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14.5px] font-medium text-[#F4EAE3] transition-colors group-hover:text-[#E7B8A8]">
                        Email
                      </span>
                      <span className="block truncate text-[12.5px] text-[#B9A7AE]">
                        {publicEmail}
                      </span>
                    </span>
                  </a>
                )}
              </div>
            ) : (
              <p className="mt-5 text-[14px] text-[#CBBAC0]">
                Public links will appear here once added.
              </p>
            )}
          </div>
        </div>

        {/* 4. Copyright & Bottom Accent Row */}
        <div className="mt-10 flex flex-col gap-3 border-t border-[#B76E79]/20 pt-6 text-[13.5px] text-[#CBBAC0] sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="font-mono tabular-nums text-[#E7B8A8]/95">© 2027</span>{' '}
            {copyrightLabel}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p className="text-[#CBBAC0]">Designed &amp; Built with passion.</p>
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="group inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#D9A0A7] transition-colors duration-200 hover:text-[#F8EEE7] whitespace-nowrap"
              >
                <RotateCcw
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-45"
                  aria-hidden="true"
                />
                <span>Replay Intro</span>
              </button>
            )}
            <a
              href="#home"
              className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-[#E7B8A8] transition-colors duration-200 hover:text-[#F8EEE7] whitespace-nowrap"
            >
              <span>Back to top</span>
              <ArrowUp
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
