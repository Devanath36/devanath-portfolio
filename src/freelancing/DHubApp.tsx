import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react';
import {type FormEvent, type MouseEvent, useEffect, useMemo, useState} from 'react';
import type {SocialLink} from '../types/portfolio';
import {DHubDashboard} from './DHubDashboard';
import {DHubLogo} from './DHubLogo';
import {
  BUDGET_OPTIONS,
  DHUB_ASSETS,
  DHUB_DASHBOARD_PATH,
  DHUB_NAV_ITEMS,
  STUDIO_PRICING,
  STUDIO_PRINCIPLES,
  STUDIO_PROCESS,
  STUDIO_SERVICES,
  STUDIO_WORK,
  loadStudioInquiries,
  resolveDHubPage,
  saveStudioInquiries,
  type InquiryStatus,
  type StudioInquiry,
} from './studioData';

interface DHubAppProps {
  pathname: string;
  onNavigate: (path: string) => void;
  socialLinks: SocialLink[];
}

function trackSpot(event: MouseEvent<HTMLElement>): void {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--dhub-mx', `${event.clientX - rect.left}px`);
  el.style.setProperty('--dhub-my', `${event.clientY - rect.top}px`);
}

function handleSpaLink(
  event: MouseEvent<HTMLAnchorElement>,
  to: string,
  onNavigate: (path: string) => void
): void {
  if (
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    event.button === 0
  ) {
    event.preventDefault();
    onNavigate(to);
  }
}

export function DHubApp({pathname, onNavigate, socialLinks}: DHubAppProps) {
  const activePage = resolveDHubPage(pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const [inquiries, setInquiries] = useState<StudioInquiry[]>(() =>
    loadStudioInquiries()
  );
  const [workFilter, setWorkFilter] = useState<string>('All');
  const [preselectedService, setPreselectedService] = useState<string>(
    STUDIO_SERVICES[0].title
  );

  // Contact form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formService, setFormService] = useState(STUDIO_SERVICES[0].title);
  const [formBudget, setFormBudget] = useState(BUDGET_OPTIONS[1]);
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    setFormService(preselectedService);
  }, [preselectedService]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const pageTitles: Record<typeof activePage, string> = {
      home: 'D Hub Studios — Independent Web & AI Studio',
      about: 'About — D Hub Studios',
      services: 'Services — D Hub Studios',
      work: 'Our Work — D Hub Studios',
      process: 'Process — D Hub Studios',
      pricing: 'Pricing — D Hub Studios',
      contact: 'Contact — D Hub Studios',
      dashboard: 'Studio Dashboard — D Hub Studios',
    };
    document.title = pageTitles[activePage];
  }, [activePage]);

  const workCategories = useMemo(
    () => ['All', ...Array.from(new Set(STUDIO_WORK.map((item) => item.category)))],
    []
  );

  const filteredWork = useMemo(
    () =>
      workFilter === 'All'
        ? STUDIO_WORK
        : STUDIO_WORK.filter((item) => item.category === workFilter),
    [workFilter]
  );

  const handleUpdateInquiryStatus = (id: string, status: InquiryStatus) => {
    setInquiries((prev) => {
      const next = prev.map((item) => (item.id === id ? {...item, status} : item));
      saveStudioInquiries(next);
      return next;
    });
  };

  const handleDeleteInquiry = (id: string) => {
    setInquiries((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveStudioInquiries(next);
      return next;
    });
  };

  const handleInquirySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = formName.trim();
    const email = formEmail.trim();
    const message = formMessage.trim();

    if (!name || name.length < 2) {
      setFormError('Please enter your name.');
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!message || message.length < 10) {
      setFormError('Please share a brief description of your project (10+ characters).');
      return;
    }

    setFormError(null);
    const created: StudioInquiry = {
      id: `inq-${Date.now()}`,
      name,
      email,
      company: formCompany.trim(),
      service: formService,
      budget: formBudget,
      message,
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    setInquiries((prev) => {
      const next = [created, ...prev];
      saveStudioInquiries(next);
      return next;
    });

    setFormName('');
    setFormEmail('');
    setFormCompany('');
    setFormMessage('');
    setFormSubmitted(true);
  };

  const startProjectWithService = (serviceName: string) => {
    setPreselectedService(serviceName);
    setFormSubmitted(false);
    onNavigate('/freelancing/contact');
  };

  return (
    <div className="dhub-shell relative min-h-screen overflow-x-clip">
      {/* Subtle obsidian architectural grid & warm copper zenith wash */}
      <div
        aria-hidden="true"
        className="dhub-grid-backdrop pointer-events-none fixed inset-0 z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 left-1/2 z-0 h-[420px] w-[min(92vw,960px)] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(200,125,75,0.22) 0%, rgba(120,66,34,0.08) 46%, transparent 72%)',
        }}
      />

      {/* D Hub Studios Header — Separate Obsidian & Copper Identity */}
      <header className="sticky top-0 z-40 border-b border-[#F2EFE9]/8 bg-[#0B0B0D]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 md:px-10">
          <a
            href="/freelancing"
            onClick={(e) => handleSpaLink(e, '/freelancing', onNavigate)}
            aria-label="D Hub Studios — Home"
            className="shrink-0 focus-visible:outline-offset-4"
          >
            <DHubLogo />
          </a>

          <nav
            aria-label="D Hub Studios navigation"
            className="hidden lg:flex items-center gap-6"
          >
            {DHUB_NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.path}
                  onClick={(e) => handleSpaLink(e, item.path, onNavigate)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative py-1 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#E8B48D]'
                      : 'text-[#B8B0A4] hover:text-[#F2EFE9]'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-px origin-center bg-gradient-to-r from-[#C87D4B] to-[#F3D2B3] transition-transform duration-200 ${
                      isActive
                        ? 'scale-x-100'
                        : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={DHUB_DASHBOARD_PATH}
              onClick={(e) => handleSpaLink(e, DHUB_DASHBOARD_PATH, onNavigate)}
              aria-current={activePage === 'dashboard' ? 'page' : undefined}
              className={`hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors whitespace-nowrap ${
                activePage === 'dashboard'
                  ? 'border-[#C87D4B]/60 bg-[#1D1612] text-[#F3D2B3]'
                  : 'border-[#F2EFE9]/12 bg-[#131317] text-[#CFC8BC] hover:border-[#C87D4B]/45 hover:text-[#F2EFE9]'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dashboard</span>
            </a>

            <a
              href="/"
              onClick={(e) => handleSpaLink(e, '/', onNavigate)}
              className="hidden md:inline-flex min-h-[36px] items-center gap-1.5 px-2 text-[13px] text-[#9F978B] transition-colors hover:text-[#F2EFE9] whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Portfolio</span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close studio menu' : 'Open studio menu'}
              aria-expanded={menuOpen}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#F2EFE9]/10 text-[#E5DFD6] hover:border-[#C87D4B]/45 lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <nav
            aria-label="D Hub Studios mobile navigation"
            className="border-t border-[#F2EFE9]/8 bg-[#0E0E12] px-6 py-4 lg:hidden"
          >
            <div className="flex flex-col divide-y divide-[#F2EFE9]/6">
              {DHUB_NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.path}
                    onClick={(e) => handleSpaLink(e, item.path, onNavigate)}
                    className={`flex min-h-[44px] items-center justify-between text-[15px] ${
                      isActive ? 'font-medium text-[#E8B48D]' : 'text-[#CFC8BC]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </a>
                );
              })}
              <a
                href={DHUB_DASHBOARD_PATH}
                onClick={(e) => handleSpaLink(e, DHUB_DASHBOARD_PATH, onNavigate)}
                className={`flex min-h-[44px] items-center justify-between text-[15px] ${
                  activePage === 'dashboard'
                    ? 'font-medium text-[#E8B48D]'
                    : 'text-[#CFC8BC]'
                }`}
              >
                <span>Dashboard</span>
                <LayoutDashboard className="h-4 w-4 opacity-75" aria-hidden="true" />
              </a>
              <a
                href="/"
                onClick={(e) => handleSpaLink(e, '/', onNavigate)}
                className="flex min-h-[44px] items-center gap-2 text-[14.5px] text-[#9F978B]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Personal Portfolio</span>
              </a>
            </div>
          </nav>
        )}
      </header>

      <main className="relative z-10 min-h-[calc(100vh-16rem)]">
        {/* HOME */}
        {activePage === 'home' && (
          <div>
            {/* Editorial Obsidian & Copper Hero */}
            <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 md:px-10 md:pb-24 md:pt-16">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="dhub-enter lg:col-span-6">
                  <p className="text-[13px] font-medium tracking-[0.04em] text-[#C87D4B]">
                    D Hub Studios · Independent Web &amp; AI Engineering
                  </p>
                  <h1 className="font-dhub mt-4 text-[clamp(2.4rem,4.8vw,3.9rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#F2EFE9]">
                    Software built with{' '}
                    <span className="dhub-copper-text">precision and calm</span>
                  </h1>
                  <p className="mt-5 max-w-[54ch] text-[16px] leading-[1.68] text-[#B8B0A4]">
                    D Hub Studios partners with founders, students, and growing teams to
                    design and engineer responsive web applications, structured dashboards,
                    and practical AI-assisted workflows.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href="/freelancing/contact"
                      onClick={(e) => handleSpaLink(e, '/freelancing/contact', onNavigate)}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E0A376] via-[#C87D4B] to-[#A45D30] px-6 text-[14.5px] font-semibold text-[#0B0B0D] transition-all hover:-translate-y-0.5 hover:brightness-105"
                    >
                      <span>Start a Project</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <a
                      href="/freelancing/work"
                      onClick={(e) => handleSpaLink(e, '/freelancing/work', onNavigate)}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-[#F2EFE9]/14 bg-[#141418] px-6 text-[14.5px] font-medium text-[#E5DFD6] transition-colors hover:border-[#C87D4B]/50 hover:text-[#F2EFE9]"
                    >
                      Explore Our Work
                    </a>
                  </div>

                  <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[#F2EFE9]/10 pt-6">
                    <div>
                      <p className="font-mono tabular-nums text-2xl font-medium text-[#F2EFE9]">
                        0{STUDIO_WORK.length}
                      </p>
                      <p className="text-[12.5px] text-[#9F978B]">Shipped builds</p>
                    </div>
                    <div>
                      <p className="font-mono tabular-nums text-2xl font-medium text-[#F2EFE9]">
                        0{STUDIO_SERVICES.length}
                      </p>
                      <p className="text-[12.5px] text-[#9F978B]">Core capabilities</p>
                    </div>
                    <div>
                      <p className="font-mono tabular-nums text-2xl font-medium text-[#F2EFE9]">
                        0{STUDIO_PROCESS.length}
                      </p>
                      <p className="text-[12.5px] text-[#9F978B]">Delivery stages</p>
                    </div>
                  </div>
                </div>

                <div
                  className="dhub-enter lg:col-span-6"
                  style={{animationDelay: '100ms'}}
                >
                  <div className="overflow-hidden rounded-2xl border border-[#C87D4B]/24 bg-[#121216] shadow-[0_32px_72px_-28px_rgba(0,0,0,0.92)]">
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={DHUB_ASSETS.hero}
                        alt="Sculpted matte obsidian and brushed copper architectural forms representing D Hub Studios"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Core Services Preview */}
            <section className="border-t border-[#F2EFE9]/8 bg-[#0D0D10]/70 py-16 md:py-22">
              <div className="mx-auto max-w-6xl px-6 md:px-10">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-[#C87D4B]">Capabilities</p>
                    <h2 className="font-dhub mt-2 text-3xl font-semibold tracking-[-0.02em] text-[#F2EFE9]">
                      Focused studio services
                    </h2>
                  </div>
                  <a
                    href="/freelancing/services"
                    onClick={(e) => handleSpaLink(e, '/freelancing/services', onNavigate)}
                    className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#E0A376] transition-colors hover:text-[#F3D2B3]"
                  >
                    <span>All services &amp; deliverables</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {STUDIO_SERVICES.map((svc) => (
                    <div
                      key={svc.id}
                      onMouseMove={trackSpot}
                      className="dhub-card dhub-spot-card flex flex-col rounded-2xl p-6 sm:p-7"
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-mono text-[12.5px] text-[#C87D4B]">
                          {svc.index}
                        </span>
                        <span className="text-[12.5px] text-[#8F887E]">
                          {svc.typicalTimeline}
                        </span>
                      </div>
                      <h3 className="font-dhub mt-3 text-xl font-semibold text-[#F2EFE9]">
                        {svc.title}
                      </h3>
                      <p className="mt-2 text-[14.5px] leading-[1.65] text-[#B8B0A4]">
                        {svc.summary}
                      </p>
                      <p className="mt-5 border-t border-[#F2EFE9]/8 pt-4 text-[12.5px] text-[#9F978B]">
                        {svc.stack.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Selected Work Preview */}
            <section className="py-16 md:py-22">
              <div className="mx-auto max-w-6xl px-6 md:px-10">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-[#C87D4B]">Our Work</p>
                    <h2 className="font-dhub mt-2 text-3xl font-semibold tracking-[-0.02em] text-[#F2EFE9]">
                      Verified completed builds
                    </h2>
                  </div>
                  <a
                    href="/freelancing/work"
                    onClick={(e) => handleSpaLink(e, '/freelancing/work', onNavigate)}
                    className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#E0A376] transition-colors hover:text-[#F3D2B3]"
                  >
                    <span>View full showcase</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {STUDIO_WORK.map((project) => (
                    <article
                      key={project.id}
                      onMouseMove={trackSpot}
                      className="dhub-card dhub-spot-card group flex flex-col overflow-hidden rounded-2xl"
                    >
                      <div className="aspect-[16/9] overflow-hidden border-b border-[#F2EFE9]/8">
                        <img
                          src={project.image}
                          alt={project.imageAlt}
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <p className="text-[12.5px] text-[#C87D4B]">
                          {project.category} · {project.year}
                        </p>
                        <h3 className="font-dhub mt-2 text-[19px] font-semibold leading-[1.3] text-[#F2EFE9]">
                          {project.title}
                        </h3>
                        <p className="mt-2.5 text-[14px] leading-[1.6] text-[#B8B0A4]">
                          {project.summary}
                        </p>
                        <div className="mt-auto flex items-center gap-5 pt-5 text-[13.5px]">
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[#E0A376] hover:text-[#F3D2B3]"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          <a
                            href={project.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#A8A094] hover:text-[#F2EFE9]"
                          >
                            <span>GitHub</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* Closing CTA Band */}
            <section className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
              <div
                onMouseMove={trackSpot}
                className="dhub-card dhub-spot-card flex flex-col gap-6 rounded-2xl p-8 md:flex-row md:items-center md:justify-between md:p-11"
              >
                <div className="max-w-xl">
                  <h2 className="font-dhub text-2xl font-semibold tracking-[-0.02em] text-[#F2EFE9] sm:text-3xl">
                    Ready to shape your next build?
                  </h2>
                  <p className="mt-3 text-[15px] leading-[1.65] text-[#B8B0A4]">
                    Share your scope and timeline to start a calm, direct conversation about
                    architecture, milestones, and launch.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <a
                    href="/freelancing/contact"
                    onClick={(e) => handleSpaLink(e, '/freelancing/contact', onNavigate)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E0A376] via-[#C87D4B] to-[#A45D30] px-5 text-[14px] font-semibold text-[#0B0B0D] transition-all hover:-translate-y-0.5 hover:brightness-105"
                  >
                    <span>Discuss a Project</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={DHUB_DASHBOARD_PATH}
                    onClick={(e) => handleSpaLink(e, DHUB_DASHBOARD_PATH, onNavigate)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#F2EFE9]/14 bg-[#141418] px-5 text-[14px] font-medium text-[#E5DFD6] transition-colors hover:border-[#C87D4B]/50"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    <span>Studio Dashboard</span>
                  </a>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ABOUT */}
        {activePage === 'about' && (
          <section className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:px-10 md:pt-16">
            <div className="dhub-enter max-w-2xl">
              <p className="text-[13px] font-medium text-[#C87D4B]">About D Hub Studios</p>
              <h1 className="font-dhub mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#F2EFE9] sm:text-5xl">
                Independent craft, directly from engineer to client
              </h1>
              <p className="mt-5 text-[16px] leading-[1.72] text-[#B8B0A4]">
                D Hub Studios is the freelance engineering practice led by Devanath N, a
                Computer Science professional and MCA student based in Chennai. Every
                project is scoped, designed, and built with direct collaboration and clean
                modern web foundations.
              </p>
            </div>

            <div className="mt-12 overflow-hidden rounded-2xl border border-[#C87D4B]/20 bg-[#121216]">
              <div className="aspect-[16/8] w-full overflow-hidden">
                <img
                  src={DHUB_ASSETS.craft}
                  alt="Minimalist dark studio desk with anodized copper caliper and pen representing careful software engineering"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
              {STUDIO_PRINCIPLES.map((principle, idx) => (
                <div
                  key={principle.title}
                  onMouseMove={trackSpot}
                  className="dhub-card dhub-spot-card rounded-2xl p-6 sm:p-7"
                >
                  <span className="font-mono text-[12px] text-[#C87D4B]">
                    0{idx + 1}
                  </span>
                  <h2 className="font-dhub mt-3 text-xl font-semibold text-[#F2EFE9]">
                    {principle.title}
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#B8B0A4]">
                    {principle.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 border-t border-[#F2EFE9]/10 pt-8">
              <a
                href="/"
                onClick={(e) => handleSpaLink(e, '/', onNavigate)}
                className="inline-flex items-center gap-2 text-[14.5px] font-medium text-[#E0A376] transition-colors hover:text-[#F3D2B3]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>View Devanath N&apos;s Personal Portfolio &amp; Credentials</span>
              </a>
            </div>
          </section>
        )}

        {/* SERVICES */}
        {activePage === 'services' && (
          <section className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:px-10 md:pt-16">
            <div className="dhub-enter max-w-2xl">
              <p className="text-[13px] font-medium text-[#C87D4B]">Services</p>
              <h1 className="font-dhub mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#F2EFE9] sm:text-5xl">
                Built for real workflows, not surface polish alone
              </h1>
              <p className="mt-5 text-[16px] leading-[1.68] text-[#B8B0A4]">
                Four focused engineering tracks spanning interface craftsmanship, full-stack
                product builds, backend APIs, and applied AI integration.
              </p>
            </div>

            <div className="mt-12 space-y-6">
              {STUDIO_SERVICES.map((svc) => (
                <article
                  key={svc.id}
                  onMouseMove={trackSpot}
                  className="dhub-card dhub-spot-card grid grid-cols-1 gap-8 rounded-2xl p-7 lg:grid-cols-12 sm:p-9"
                >
                  <div className="lg:col-span-7">
                    <p className="text-[12.5px] text-[#C87D4B]">
                      {svc.index} · Typical duration: {svc.typicalTimeline}
                    </p>
                    <h2 className="font-dhub mt-2 text-2xl font-semibold text-[#F2EFE9] sm:text-[1.75rem]">
                      {svc.title}
                    </h2>
                    <p className="mt-3 text-[15px] leading-[1.7] text-[#B8B0A4]">
                      {svc.description}
                    </p>
                    <p className="mt-5 text-[13px] text-[#9F978B]">
                      {svc.stack.join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-col justify-between border-t border-[#F2EFE9]/10 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div>
                      <h3 className="text-[13px] font-medium text-[#E5DFD6]">
                        Key Deliverables
                      </h3>
                      <ul className="mt-4 space-y-2.5">
                        {svc.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-[14px] text-[#CFC8BC]"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#C87D4B]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => startProjectWithService(svc.title)}
                      className="mt-6 inline-flex min-h-[42px] w-fit cursor-pointer items-center gap-2 rounded-lg border border-[#C87D4B]/45 bg-[#1B1512] px-4 text-[13.5px] font-medium text-[#E8B48D] transition-colors hover:bg-[#261C16] hover:text-[#F3D2B3]"
                    >
                      <span>Inquire about this service</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* OUR WORK */}
        {activePage === 'work' && (
          <section className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:px-10 md:pt-16">
            <div className="dhub-enter flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-[13px] font-medium text-[#C87D4B]">Our Work</p>
                <h1 className="font-dhub mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#F2EFE9] sm:text-5xl">
                  Selected shipped builds
                </h1>
                <p className="mt-4 text-[16px] leading-[1.68] text-[#B8B0A4]">
                  Every project showcased below is a real, completed application with live
                  deployment and source links.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-1.5"
              >
                {workCategories.map((cat) => {
                  const active = workFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setWorkFilter(cat)}
                      className={`cursor-pointer rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors ${
                        active
                          ? 'bg-[#211A15] text-[#F2EFE9] ring-1 ring-[#C87D4B]/45'
                          : 'text-[#9F978B] hover:bg-[#17171D] hover:text-[#E5DFD6]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredWork.map((project) => (
                <article
                  key={project.id}
                  onMouseMove={trackSpot}
                  className="dhub-card dhub-spot-card group flex flex-col overflow-hidden rounded-2xl"
                >
                  <div className="aspect-[16/9] overflow-hidden border-b border-[#F2EFE9]/8 bg-[#0E0E12]">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[12.5px] text-[#C87D4B]">
                      {project.category} · {project.status} · {project.year}
                    </p>
                    <h2 className="font-dhub mt-2 text-xl font-semibold text-[#F2EFE9]">
                      {project.title}
                    </h2>
                    <p className="mt-2.5 text-[14px] leading-[1.65] text-[#B8B0A4]">
                      {project.summary}
                    </p>
                    <p className="mt-3 text-[13px] leading-[1.55] text-[#9F978B]">
                      {project.outcome}
                    </p>
                    <p className="mt-4 text-[12.5px] text-[#8F887E]">
                      {project.stack.join(' · ')}
                    </p>
                    <div className="mt-auto flex items-center gap-5 border-t border-[#F2EFE9]/8 pt-4 text-[13.5px]">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#E0A376] hover:text-[#F3D2B3]"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <a
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#A8A094] hover:text-[#F2EFE9]"
                      >
                        <span>GitHub</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* PROCESS */}
        {activePage === 'process' && (
          <section className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:px-10 md:pt-16">
            <div className="dhub-enter max-w-2xl">
              <p className="text-[13px] font-medium text-[#C87D4B]">Process</p>
              <h1 className="font-dhub mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#F2EFE9] sm:text-5xl">
                Transparent from discovery to launch
              </h1>
              <p className="mt-5 text-[16px] leading-[1.68] text-[#B8B0A4]">
                A steady, predictable five-stage rhythm designed so you always know what is
                being built and what ships next.
              </p>
            </div>

            <div className="mt-12 divide-y divide-[#F2EFE9]/10 border-y border-[#F2EFE9]/10">
              {STUDIO_PROCESS.map((stage) => (
                <div
                  key={stage.step}
                  className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:items-start md:gap-8"
                >
                  <div className="md:col-span-2">
                    <span className="font-mono text-lg text-[#C87D4B]">{stage.step}</span>
                    <p className="mt-1 text-[13px] text-[#8F887E]">{stage.duration}</p>
                  </div>
                  <div className="md:col-span-6">
                    <h2 className="font-dhub text-2xl font-semibold text-[#F2EFE9]">
                      {stage.title}
                    </h2>
                    <p className="mt-2.5 text-[15px] leading-[1.68] text-[#B8B0A4]">
                      {stage.description}
                    </p>
                  </div>
                  <div className="md:col-span-4 md:text-right">
                    <p className="text-[12px] text-[#8F887E]">Deliverable</p>
                    <p className="mt-1 text-[14px] font-medium text-[#E5DFD6]">
                      {stage.artifact}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PRICING */}
        {activePage === 'pricing' && (
          <section className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:px-10 md:pt-16">
            <div className="dhub-enter max-w-2xl">
              <p className="text-[13px] font-medium text-[#C87D4B]">Pricing</p>
              <h1 className="font-dhub mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#F2EFE9] sm:text-5xl">
                Straightforward, scope-based engagements
              </h1>
              <p className="mt-5 text-[16px] leading-[1.68] text-[#B8B0A4]">
                Every build is quoted honestly around actual scope, complexity, and timeline
                after a brief discovery conversation.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {STUDIO_PRICING.map((tier) => (
                <article
                  key={tier.id}
                  onMouseMove={trackSpot}
                  className={`dhub-card dhub-spot-card flex flex-col rounded-2xl p-7 ${
                    tier.recommended ? 'border-[#C87D4B]/45' : ''
                  }`}
                >
                  <p className="text-[12.5px] text-[#C87D4B]">
                    {tier.tag} · {tier.timeline}
                  </p>
                  <h2 className="font-dhub mt-2 text-2xl font-semibold text-[#F2EFE9]">
                    {tier.name}
                  </h2>
                  <p className="mt-3 text-[14.5px] leading-[1.65] text-[#B8B0A4]">
                    {tier.description}
                  </p>

                  <div className="my-6 border-y border-[#F2EFE9]/10 py-4">
                    <p className="font-mono text-[14px] text-[#F2EFE9]">
                      {tier.scopeLabel}
                    </p>
                    <p className="mt-1 text-[12.5px] text-[#8F887E]">
                      Tailored estimate provided after reviewing your brief
                    </p>
                  </div>

                  <ul className="space-y-2.5">
                    {tier.included.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[14px] text-[#CFC8BC]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C87D4B]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-6 text-[13px] leading-[1.55] text-[#9F978B]">
                    {tier.idealFor}
                  </p>

                  <button
                    type="button"
                    onClick={() => startProjectWithService(tier.name)}
                    className={`mt-7 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg text-[14px] font-semibold transition-all ${
                      tier.recommended
                        ? 'bg-gradient-to-r from-[#E0A376] via-[#C87D4B] to-[#A45D30] text-[#0B0B0D] hover:brightness-105'
                        : 'border border-[#F2EFE9]/14 bg-[#16161B] text-[#F2EFE9] hover:border-[#C87D4B]/50'
                    }`}
                  >
                    <span>Request Scope Quote</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* CONTACT */}
        {activePage === 'contact' && (
          <section className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:px-10 md:pt-16">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="dhub-enter lg:col-span-5">
                <p className="text-[13px] font-medium text-[#C87D4B]">Contact</p>
                <h1 className="font-dhub mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#F2EFE9]">
                  Start a project conversation
                </h1>
                <p className="mt-5 text-[15.5px] leading-[1.7] text-[#B8B0A4]">
                  Tell D Hub Studios what you are planning, your ideal timeframe, and what
                  success looks like. Submitted inquiries are immediately tracked inside the
                  Studio Dashboard.
                </p>

                <div className="mt-8 space-y-4 border-t border-[#F2EFE9]/10 pt-6">
                  {socialLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between border-b border-[#F2EFE9]/8 pb-3 text-[14px] text-[#CFC8BC] transition-colors hover:text-[#E8B48D]"
                    >
                      <span>{link.label}</span>
                      <span className="inline-flex items-center gap-1 text-[12.5px] text-[#9F978B]">
                        {link.handle || 'Open'}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  ))}
                  <a
                    href={DHUB_DASHBOARD_PATH}
                    onClick={(e) => handleSpaLink(e, DHUB_DASHBOARD_PATH, onNavigate)}
                    className="inline-flex items-center gap-2 pt-2 text-[14px] font-medium text-[#E0A376] hover:text-[#F3D2B3]"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    <span>Open Studio Dashboard ({inquiries.length} saved)</span>
                  </a>
                </div>
              </div>

              <div className="dhub-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
                {formSubmitted ? (
                  <div className="py-10">
                    <p className="text-[13px] font-medium text-[#C87D4B]">Inquiry Saved</p>
                    <h2 className="font-dhub mt-2 text-2xl font-semibold text-[#F2EFE9]">
                      Your project brief is in the Studio Dashboard
                    </h2>
                    <p className="mt-3 max-w-md text-[14.5px] leading-[1.65] text-[#B8B0A4]">
                      Thank you for reaching out. Your inquiry has been stored locally in
                      this browser and can be reviewed or updated right from the dashboard.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                      <a
                        href={DHUB_DASHBOARD_PATH}
                        onClick={(e) => handleSpaLink(e, DHUB_DASHBOARD_PATH, onNavigate)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#E0A376] via-[#C87D4B] to-[#A45D30] px-5 text-[14px] font-semibold text-[#0B0B0D]"
                      >
                        <span>View in Dashboard</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setFormSubmitted(false)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-[#F2EFE9]/14 px-5 text-[14px] font-medium text-[#E5DFD6] hover:border-[#C87D4B]/50"
                      >
                        Send another brief
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleInquirySubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="dhub-name"
                          className="block text-[13px] font-medium text-[#CFC8BC]"
                        >
                          Your name
                        </label>
                        <input
                          id="dhub-name"
                          type="text"
                          required
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          placeholder="Full name"
                          className="mt-2 h-11 w-full rounded-lg border border-[#F2EFE9]/12 bg-[#0E0E12] px-3.5 text-[14.5px] text-[#F2EFE9] placeholder:text-[#787168] focus:border-[#C87D4B]/65 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="dhub-email"
                          className="block text-[13px] font-medium text-[#CFC8BC]"
                        >
                          Email address
                        </label>
                        <input
                          id="dhub-email"
                          type="email"
                          required
                          value={formEmail}
                          onChange={(e) => setFormEmail(e.target.value)}
                          placeholder="you@company.com"
                          className="mt-2 h-11 w-full rounded-lg border border-[#F2EFE9]/12 bg-[#0E0E12] px-3.5 text-[14.5px] text-[#F2EFE9] placeholder:text-[#787168] focus:border-[#C87D4B]/65 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="dhub-company"
                          className="block text-[13px] font-medium text-[#CFC8BC]"
                        >
                          Organization (optional)
                        </label>
                        <input
                          id="dhub-company"
                          type="text"
                          value={formCompany}
                          onChange={(e) => setFormCompany(e.target.value)}
                          placeholder="Startup, brand, or team"
                          className="mt-2 h-11 w-full rounded-lg border border-[#F2EFE9]/12 bg-[#0E0E12] px-3.5 text-[14.5px] text-[#F2EFE9] placeholder:text-[#787168] focus:border-[#C87D4B]/65 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="dhub-budget"
                          className="block text-[13px] font-medium text-[#CFC8BC]"
                        >
                          Estimated scope
                        </label>
                        <select
                          id="dhub-budget"
                          value={formBudget}
                          onChange={(e) => setFormBudget(e.target.value)}
                          className="mt-2 h-11 w-full cursor-pointer rounded-lg border border-[#F2EFE9]/12 bg-[#0E0E12] px-3.5 text-[14.5px] text-[#F2EFE9] focus:border-[#C87D4B]/65 focus:outline-none"
                        >
                          {BUDGET_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="dhub-service"
                        className="block text-[13px] font-medium text-[#CFC8BC]"
                      >
                        Service or engagement
                      </label>
                      <select
                        id="dhub-service"
                        value={formService}
                        onChange={(e) => setFormService(e.target.value)}
                        className="mt-2 h-11 w-full cursor-pointer rounded-lg border border-[#F2EFE9]/12 bg-[#0E0E12] px-3.5 text-[14.5px] text-[#F2EFE9] focus:border-[#C87D4B]/65 focus:outline-none"
                      >
                        {STUDIO_SERVICES.map((svc) => (
                          <option key={svc.id} value={svc.title}>
                            {svc.title}
                          </option>
                        ))}
                        {STUDIO_PRICING.map((tier) => (
                          <option key={tier.id} value={tier.name}>
                            {tier.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="dhub-message"
                        className="block text-[13px] font-medium text-[#CFC8BC]"
                      >
                        Project brief
                      </label>
                      <textarea
                        id="dhub-message"
                        rows={5}
                        required
                        value={formMessage}
                        onChange={(e) => setFormMessage(e.target.value)}
                        placeholder="Describe what you want to build, key goals, and any target launch window..."
                        className="mt-2 w-full rounded-lg border border-[#F2EFE9]/12 bg-[#0E0E12] px-3.5 py-3 text-[14.5px] leading-[1.6] text-[#F2EFE9] placeholder:text-[#787168] focus:border-[#C87D4B]/65 focus:outline-none"
                      />
                    </div>

                    {formError && (
                      <p role="alert" className="text-[13.5px] text-[#F0A078]">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E0A376] via-[#C87D4B] to-[#A45D30] px-6 text-[14.5px] font-semibold text-[#0B0B0D] transition-all hover:brightness-105 sm:w-auto"
                    >
                      <span>Send Project Inquiry</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        )}

        {/* STUDIO DASHBOARD */}
        {activePage === 'dashboard' && (
          <DHubDashboard
            inquiries={inquiries}
            onUpdateStatus={handleUpdateInquiryStatus}
            onDeleteInquiry={handleDeleteInquiry}
            onNavigate={onNavigate}
          />
        )}
      </main>

      {/* D Hub Studios Footer */}
      <footer className="relative z-10 border-t border-[#F2EFE9]/8 bg-[#08080A]">
        <div className="mx-auto max-w-6xl px-6 py-12 md:px-10">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div>
              <DHubLogo />
              <p className="mt-3 max-w-sm text-[14px] leading-[1.65] text-[#9F978B]">
                Independent web application and AI engineering studio built with clarity,
                modern architecture, and restrained craft.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-7 gap-y-3 text-[13.5px] text-[#B8B0A4]">
              {DHUB_NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.path}
                  onClick={(e) => handleSpaLink(e, item.path, onNavigate)}
                  className="transition-colors hover:text-[#E8B48D]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={DHUB_DASHBOARD_PATH}
                onClick={(e) => handleSpaLink(e, DHUB_DASHBOARD_PATH, onNavigate)}
                className="transition-colors hover:text-[#E8B48D]"
              >
                Dashboard
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-[#F2EFE9]/8 pt-6 text-[13px] text-[#8F887E] sm:flex-row sm:items-center sm:justify-between">
            <p>© 2027 D Hub Studios. All rights reserved.</p>
            <a
              href="/"
              onClick={(e) => handleSpaLink(e, '/', onNavigate)}
              className="inline-flex w-fit items-center gap-1.5 text-[#CFC8BC] transition-colors hover:text-[#E8B48D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Devanath N&apos;s Portfolio</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
