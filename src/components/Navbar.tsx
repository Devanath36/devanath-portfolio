import {Menu, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import type {SiteSettings} from '../types/portfolio';
import {BrandLogo} from './BrandLogo';

export interface NavVisibility {
  hasWhatIDo: boolean;
  hasSkills: boolean;
  hasProjects: boolean;
  hasExperience: boolean;
  hasEducation: boolean;
  hasCertificates: boolean;
  hasAchievements: boolean;
}

interface NavbarProps {
  brandLabel: string;
  settings: SiteSettings;
  visibility: NavVisibility;
  onNavigate?: (path: string) => void;
}

interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  sectionRendered: boolean;
  isRoute?: boolean;
}

export function Navbar({brandLabel, settings, visibility, onNavigate}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('home');

  // 11 inline navigation items (incl. Freelancing route) + prominent Contact Me button
  const navLinks = useMemo<NavLinkItem[]>(
    () => [
      {id: 'home', label: 'Home', href: '#home', sectionRendered: settings.showHero !== false},
      {id: 'about', label: 'About', href: '#about', sectionRendered: settings.showAbout !== false},
      {
        id: 'what-i-do',
        label: 'What I Do',
        href: '#what-i-do',
        sectionRendered: settings.showWhatIDo !== false && visibility.hasWhatIDo,
      },
      {
        id: 'skills',
        label: 'Skills',
        href: '#skills',
        sectionRendered: settings.showSkills && visibility.hasSkills,
      },
      {
        id: 'projects',
        label: 'Projects',
        href: '#projects',
        sectionRendered: settings.showProjects && visibility.hasProjects,
      },
      {
        id: 'experience',
        label: 'Experience',
        href: '#experience',
        sectionRendered: settings.showExperience && visibility.hasExperience,
      },
      {
        id: 'education',
        label: 'Education',
        href: '#education',
        sectionRendered: settings.showEducation && visibility.hasEducation,
      },
      {
        id: 'certificates',
        label: 'Certificates',
        href: '#certificates',
        sectionRendered: settings.showCertificates && visibility.hasCertificates,
      },
      {
        id: 'achievements',
        label: 'Achievements',
        href: '#achievements',
        sectionRendered: settings.showAchievements && visibility.hasAchievements,
      },
      {
        id: 'resume',
        label: 'Resume',
        href: '#resume',
        sectionRendered: settings.showResume !== false,
      },
      {
        id: 'freelancing',
        label: 'Freelancing',
        href: '/freelancing',
        sectionRendered: true,
        isRoute: true,
      },
    ],
    [settings, visibility]
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = [
      ...navLinks.filter((l) => l.sectionRendered && !l.isRoute).map((l) => l.id),
      ...(settings.showContact !== false ? ['contact'] : []),
    ];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {rootMargin: '-22% 0px -58% 0px', threshold: [0.05, 0.2, 0.45]}
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [navLinks]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1280) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-2.5 sm:px-5 md:pt-3 pointer-events-none">
      <div
        className={`pointer-events-auto mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 rounded-full px-4 sm:px-5 xl:px-6 transition-all duration-300 ${
          scrolled || menuOpen
            ? 'bg-[#1D0711]/95 border border-[#D9A0A7]/36 shadow-[0_14px_42px_-12px_rgba(0,0,0,0.72)]'
            : 'bg-[#16060D]/80 border border-[#B76E79]/26'
        }`}
      >
        {/* Zone 1: Custom DN Monogram Brand Identity (compact variant on mobile) */}
        <a
          href="#home"
          aria-label={`${brandLabel} — Home`}
          className="inline-flex items-center rounded-full py-0.5 pr-1 focus-visible:outline-offset-4 whitespace-nowrap shrink-0"
        >
          <span className="hidden sm:inline-flex">
            <BrandLogo label={brandLabel} variant="full" size="md" />
          </span>
          <span className="inline-flex sm:hidden">
            <BrandLogo label={brandLabel} variant="compact" size="sm" />
          </span>
        </a>

        {/* Zone 2: Section links + Freelancing route in one single horizontal row on xl+ desktop */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex min-w-0 flex-1 items-center justify-center gap-2.5 2xl:gap-4"
        >
          {navLinks.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.sectionRendered ? link.href : '#home'}
                onClick={(event) => {
                  if (!link.sectionRendered) {
                    event.preventDefault();
                    return;
                  }
                  if (
                    link.isRoute &&
                    onNavigate &&
                    !event.metaKey &&
                    !event.ctrlKey &&
                    !event.shiftKey &&
                    !event.altKey &&
                    event.button === 0
                  ) {
                    event.preventDefault();
                    onNavigate(link.href);
                  }
                }}
                title={
                  link.sectionRendered
                    ? link.isRoute
                      ? 'Visit D Hub Studios Freelancing Website'
                      : link.label
                    : `${link.label} — hidden until verified records are added`
                }
                aria-current={isActive ? 'true' : undefined}
                aria-disabled={!link.sectionRendered ? 'true' : undefined}
                className={`group relative py-1 text-[13px] 2xl:text-[14px] font-medium tracking-[0.01em] transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#E7B8A8]'
                    : link.sectionRendered
                      ? 'text-[#D4C3C9] hover:text-[#F8EEE7]'
                      : 'cursor-default text-[#CBBAC0]/55 hover:text-[#CBBAC0]/75'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-gradient-to-r from-[#D9A0A7] to-[#E7B8A8] transition-transform duration-200 origin-center ${
                    isActive
                      ? 'scale-x-100'
                      : link.sectionRendered
                        ? 'scale-x-0 group-hover:scale-x-100'
                        : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Prominent Contact Me CTA & Responsive Mobile Menu Trigger (< xl) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {settings.showContact !== false && (
            <a
              href="#contact"
              className="hidden xl:inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-5 py-2 text-[13.5px] 2xl:text-sm font-semibold tracking-[0.015em] text-[#1A060F] shadow-[0_8px_24px_-8px_rgba(183,110,121,0.55)] hover:brightness-105 transition-all duration-200 whitespace-nowrap shrink-0"
            >
              Contact Me
            </a>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#D9A0A7] hover:bg-[#390D20]/60 hover:text-[#F1E5DC] transition-colors xl:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Menu (< 1280px) */}
      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="pointer-events-auto mx-auto mt-2 max-h-[calc(100svh-88px)] max-w-[1440px] overflow-y-auto rounded-2xl border border-[#B76E79]/32 bg-[#1B0610]/96 px-6 py-5 shadow-2xl xl:hidden"
        >
          <div className="flex flex-col gap-0.5 sm:grid sm:grid-cols-2 sm:gap-x-8">
            {navLinks.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.href}
                  href={link.sectionRendered ? link.href : '#home'}
                  onClick={(event) => {
                    if (!link.sectionRendered) {
                      event.preventDefault();
                      return;
                    }
                    setMenuOpen(false);
                    if (
                      link.isRoute &&
                      onNavigate &&
                      !event.metaKey &&
                      !event.ctrlKey &&
                      !event.shiftKey &&
                      !event.altKey &&
                      event.button === 0
                    ) {
                      event.preventDefault();
                      onNavigate(link.href);
                    }
                  }}
                  title={
                    link.sectionRendered
                      ? link.isRoute
                        ? 'Visit D Hub Studios Freelancing Website'
                        : link.label
                      : `${link.label} — hidden until verified records are added`
                  }
                  aria-current={isActive ? 'true' : undefined}
                  aria-disabled={!link.sectionRendered ? 'true' : undefined}
                  className={`flex min-h-[46px] items-center justify-between border-b border-[#B76E79]/14 text-[15px] transition-colors ${
                    isActive
                      ? 'font-medium text-[#E7B8A8]'
                      : link.sectionRendered
                        ? 'text-[#F1E5DC]/94 hover:text-[#E7B8A8]'
                        : 'cursor-default text-[#CBBAC0]/55'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="h-1 w-5 rounded-full bg-[#D9A0A7]" aria-hidden="true" />
                  )}
                </a>
              );
            })}
          </div>
          {settings.showContact !== false && (
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-5 py-2.5 text-[15px] font-semibold text-[#1A060F]"
            >
              Contact Me
            </a>
          )}
        </nav>
      )}
    </header>
  );
}
