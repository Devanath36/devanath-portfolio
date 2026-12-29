import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  Layers,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {type MouseEvent, useMemo, useState} from 'react';
import {
  INQUIRY_STATUS_FLOW,
  STUDIO_PROCESS,
  STUDIO_SERVICES,
  STUDIO_WORK,
  type InquiryStatus,
  type StudioInquiry,
} from './studioData';

interface DHubDashboardProps {
  inquiries: StudioInquiry[];
  onUpdateStatus: (id: string, status: InquiryStatus) => void;
  onDeleteInquiry: (id: string) => void;
  onNavigate: (path: string) => void;
}

type DashboardView = 'overview' | 'inquiries' | 'builds';

function trackSpot(event: MouseEvent<HTMLElement>): void {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--dhub-mx', `${event.clientX - rect.left}px`);
  el.style.setProperty('--dhub-my', `${event.clientY - rect.top}px`);
}

function formatShortDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Recent';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function statusAccent(status: InquiryStatus): string {
  switch (status) {
    case 'New':
      return 'text-[#F0C199]';
    case 'Reviewing':
      return 'text-[#D8CBB8]';
    case 'Proposal':
      return 'text-[#E0A376]';
    case 'Scheduled':
      return 'text-[#F2EFE9]';
  }
}

export function DHubDashboard({
  inquiries,
  onUpdateStatus,
  onDeleteInquiry,
  onNavigate,
}: DHubDashboardProps) {
  const [view, setView] = useState<DashboardView>('overview');
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(STUDIO_SERVICES[0].id);

  const openCount = useMemo(
    () => inquiries.filter((item) => item.status !== 'Scheduled').length,
    [inquiries]
  );

  const scheduledCount = useMemo(
    () => inquiries.filter((item) => item.status === 'Scheduled').length,
    [inquiries]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<InquiryStatus, number> = {
      New: 0,
      Reviewing: 0,
      Proposal: 0,
      Scheduled: 0,
    };
    inquiries.forEach((inq) => {
      counts[inq.status] += 1;
    });
    return counts;
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      const matchesStatus = statusFilter === 'All' || inq.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.company.toLowerCase().includes(q) ||
        inq.service.toLowerCase().includes(q) ||
        inq.message.toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, searchQuery]);

  const activeService = useMemo(
    () => STUDIO_SERVICES.find((s) => s.id === selectedServiceId) ?? STUDIO_SERVICES[0],
    [selectedServiceId]
  );

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    []
  );

  const cycleStatus = (inquiry: StudioInquiry) => {
    const currentIndex = INQUIRY_STATUS_FLOW.indexOf(inquiry.status);
    const nextStatus =
      INQUIRY_STATUS_FLOW[(currentIndex + 1) % INQUIRY_STATUS_FLOW.length];
    onUpdateStatus(inquiry.id, nextStatus);
  };

  return (
    <section className="relative mx-auto max-w-6xl px-6 pb-20 pt-10 md:px-10 md:pt-14">
      {/* Studio Dashboard Header */}
      <div className="dhub-enter flex flex-col gap-6 border-b border-[#F2EFE9]/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[13px] font-medium tracking-[0.04em] text-[#C87D4B]">
            D Hub Studios · {todayLabel}
          </p>
          <h1 className="font-dhub mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#F2EFE9] sm:text-[2.6rem] sm:leading-[1.08]">
            Studio <span className="dhub-copper-text">Dashboard</span>
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-[1.65] text-[#B8B0A4]">
            A focused workspace for reviewing saved client inquiries, managing active service
            tracks, and accessing shipped studio builds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/freelancing"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/freelancing');
            }}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#F2EFE9]/14 bg-[#141418] px-4 text-[13.5px] font-medium text-[#E5DFD6] transition-colors hover:border-[#C87D4B]/50 hover:text-[#F2EFE9]"
          >
            Studio Home
          </a>
          <a
            href="/freelancing/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/freelancing/contact');
            }}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#D99562] via-[#C87D4B] to-[#A45D30] px-4.5 text-[13.5px] font-semibold text-[#0B0B0D] transition-all hover:-translate-y-0.5 hover:brightness-105"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Inquiry</span>
          </a>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Dashboard sections"
          className="inline-flex w-fit items-center gap-1 rounded-xl border border-[#F2EFE9]/10 bg-[#121216] p-1"
        >
          {(
            [
              {id: 'overview', label: 'Overview'},
              {id: 'inquiries', label: `Inquiries (${inquiries.length})`},
              {id: 'builds', label: `Shipped Builds (${STUDIO_WORK.length})`},
            ] as Array<{id: DashboardView; label: string}>
          ).map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(tab.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-[13px] font-medium transition-all ${
                  active
                    ? 'bg-[#1F1B18] text-[#F2EFE9] shadow-[inset_0_1px_0_rgba(224,163,118,0.22)] ring-1 ring-[#C87D4B]/40'
                    : 'text-[#9F978B] hover:text-[#E5DFD6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="text-[12.5px] text-[#8F887E]">
          Inquiries submitted on Contact are stored locally in this browser.
        </p>
      </div>

      {/* Live Metric Strip — computed strictly from real records */}
      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Shipped Builds',
            value: STUDIO_WORK.length,
            note: 'Completed & live',
          },
          {
            label: 'Core Services',
            value: STUDIO_SERVICES.length,
            note: 'Web, UI, APIs, AI',
          },
          {
            label: 'Saved Inquiries',
            value: inquiries.length,
            note: openCount === 1 ? '1 awaiting schedule' : `${openCount} awaiting schedule`,
          },
          {
            label: 'Scheduled Calls',
            value: scheduledCount,
            note: scheduledCount > 0 ? 'Confirmed in list' : 'None scheduled yet',
          },
        ].map((metric, idx) => (
          <div
            key={metric.label}
            onMouseMove={trackSpot}
            className="dhub-card dhub-spot-card dhub-enter rounded-2xl p-5 sm:p-6"
            style={{animationDelay: `${idx * 55}ms`}}
          >
            <p className="text-[12.5px] font-medium text-[#9F978B]">{metric.label}</p>
            <p className="font-mono tabular-nums mt-3 text-3xl font-medium tracking-[-0.03em] text-[#F2EFE9] sm:text-[2.15rem]">
              {String(metric.value).padStart(2, '0')}
            </p>
            <p className="mt-2 text-[12.5px] text-[#C87D4B]">{metric.note}</p>
          </div>
        ))}
      </div>

      {/* OVERVIEW VIEW */}
      {view === 'overview' && (
        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Inquiry Pipeline Breakdown & Recent */}
          <div
            onMouseMove={trackSpot}
            className="dhub-card dhub-spot-card rounded-2xl p-6 lg:col-span-7 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-dhub text-xl font-semibold tracking-[-0.015em] text-[#F2EFE9]">
                  Inquiry Pipeline
                </h2>
                <p className="mt-1 text-[13.5px] text-[#9F978B]">
                  Live breakdown across all saved project briefs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView('inquiries')}
                className="cursor-pointer text-[13px] font-medium text-[#D8925E] transition-colors hover:text-[#F3D2B3]"
              >
                Manage all
              </button>
            </div>

            {/* Stage Distribution Bars */}
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {INQUIRY_STATUS_FLOW.map((stage) => {
                const count = statusCounts[stage];
                const pct =
                  inquiries.length > 0 ? Math.round((count / inquiries.length) * 100) : 0;
                return (
                  <div key={stage} className="space-y-2 border-t border-[#F2EFE9]/10 pt-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[12.5px] text-[#A8A094]">{stage}</span>
                      <span className="font-mono tabular-nums text-[15px] font-medium text-[#F2EFE9]">
                        {count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1E1D22]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#A45D30] to-[#E0A376] transition-all duration-500"
                        style={{width: `${pct}%`}}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recent Inquiries List or Clean Empty State */}
            <div className="mt-7 border-t border-[#F2EFE9]/10 pt-5">
              {inquiries.length === 0 ? (
                <div className="flex flex-col items-start justify-between gap-4 py-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[15px] font-medium text-[#E5DFD6]">
                      No saved inquiries yet
                    </p>
                    <p className="mt-1 text-[13.5px] text-[#9F978B]">
                      Submit a brief through the Contact page to see it tracked here live.
                    </p>
                  </div>
                  <a
                    href="/freelancing/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/freelancing/contact');
                    }}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-[#C87D4B]/45 bg-[#1A1512] px-4 text-[13px] font-medium text-[#E0A376] transition-colors hover:bg-[#241B15] hover:text-[#F3D2B3]"
                  >
                    <span>Open Contact Form</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <ul className="divide-y divide-[#F2EFE9]/8">
                  {inquiries.slice(0, 4).map((inq) => (
                    <li
                      key={inq.id}
                      className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[14.5px] font-medium text-[#F2EFE9]">
                          {inq.name}
                          {inq.company && (
                            <span className="font-normal text-[#9F978B]">
                              {' '}
                              · {inq.company}
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-[#9F978B]">
                          {inq.service} · {formatShortDate(inq.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => cycleStatus(inq)}
                        title="Click to advance stage"
                        className={`w-fit cursor-pointer text-[12.5px] font-medium underline decoration-[#C87D4B]/45 underline-offset-4 transition-colors hover:text-[#F3D2B3] ${statusAccent(
                          inq.status
                        )}`}
                      >
                        {inq.status}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right: Interactive Service Architecture Explorer */}
          <div
            onMouseMove={trackSpot}
            className="dhub-card dhub-spot-card rounded-2xl p-6 lg:col-span-5 sm:p-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-dhub text-xl font-semibold tracking-[-0.015em] text-[#F2EFE9]">
                Service Tracks
              </h2>
              <Layers className="h-4 w-4 text-[#C87D4B]" aria-hidden="true" />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              {STUDIO_SERVICES.map((svc) => {
                const isSelected = svc.id === activeService.id;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setSelectedServiceId(svc.id)}
                    className={`cursor-pointer rounded-lg border px-3 py-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#C87D4B]/55 bg-[#1D1714] text-[#F2EFE9]'
                        : 'border-[#F2EFE9]/10 bg-[#121216]/70 text-[#9F978B] hover:border-[#F2EFE9]/20 hover:text-[#E5DFD6]'
                    }`}
                  >
                    <span className="font-mono text-[11px] text-[#C87D4B]">{svc.index}</span>
                    <span className="mt-0.5 block truncate text-[13px] font-medium">
                      {svc.title.split(' ')[0]} {svc.title.split(' ')[1]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-[#F2EFE9]/10 pt-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-dhub text-lg font-semibold text-[#F2EFE9]">
                  {activeService.title}
                </h3>
                <span className="shrink-0 font-mono text-[12px] text-[#C87D4B]">
                  {activeService.typicalTimeline}
                </span>
              </div>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#B8B0A4]">
                {activeService.summary}
              </p>
              <ul className="mt-4 space-y-2">
                {activeService.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13px] text-[#CFC8BC]"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C87D4B]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href="/freelancing/services"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/freelancing/services');
                }}
                className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#E0A376] transition-colors hover:text-[#F3D2B3]"
              >
                <span>View all services</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Delivery Cadence Strip */}
          <div className="dhub-card rounded-2xl p-6 lg:col-span-12 sm:p-7">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-dhub text-xl font-semibold tracking-[-0.015em] text-[#F2EFE9]">
                  Delivery Cadence
                </h2>
                <p className="mt-1 text-[13.5px] text-[#9F978B]">
                  Standard five-stage workflow from initial alignment to production handoff.
                </p>
              </div>
              <a
                href="/freelancing/process"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/freelancing/process');
                }}
                className="text-[13px] font-medium text-[#D8925E] transition-colors hover:text-[#F3D2B3]"
              >
                Explore full process
              </a>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-5">
              {STUDIO_PROCESS.map((stage) => (
                <div
                  key={stage.step}
                  className="border-t border-[#F2EFE9]/12 pt-4 transition-colors hover:border-[#C87D4B]/55"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[12px] text-[#C87D4B]">
                      {stage.step}
                    </span>
                    <span className="text-[12px] text-[#8F887E]">{stage.duration}</span>
                  </div>
                  <h3 className="mt-2.5 text-[14.5px] font-semibold leading-[1.35] text-[#F2EFE9]">
                    {stage.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[#9F978B]">
                    {stage.artifact}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links to Completed Builds */}
          <div className="lg:col-span-12">
            <div className="flex items-baseline justify-between">
              <h2 className="font-dhub text-xl font-semibold tracking-[-0.015em] text-[#F2EFE9]">
                Featured Shipped Builds
              </h2>
              <button
                type="button"
                onClick={() => setView('builds')}
                className="cursor-pointer text-[13px] font-medium text-[#D8925E] transition-colors hover:text-[#F3D2B3]"
              >
                Inspect all builds
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
              {STUDIO_WORK.map((project) => (
                <article
                  key={project.id}
                  onMouseMove={trackSpot}
                  className="dhub-card dhub-spot-card group flex flex-col overflow-hidden rounded-2xl"
                >
                  <div className="aspect-[16/9] overflow-hidden border-b border-[#F2EFE9]/8 bg-[#0E0E12]">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[12px] text-[#C87D4B]">
                      {project.category} · {project.year}
                    </p>
                    <h3 className="font-dhub mt-1.5 text-[17px] font-semibold leading-[1.3] text-[#F2EFE9]">
                      {project.title}
                    </h3>
                    <div className="mt-auto flex items-center gap-4 pt-4 text-[13px]">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#E0A376] transition-colors hover:text-[#F3D2B3]"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#A8A094] transition-colors hover:text-[#F2EFE9]"
                      >
                        <span>Source</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* INQUIRIES VIEW */}
      {view === 'inquiries' && (
        <div className="mt-7 dhub-card rounded-2xl p-6 sm:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', ...INQUIRY_STATUS_FLOW] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                      active
                        ? 'bg-[#221A15] text-[#F2EFE9] ring-1 ring-[#C87D4B]/45'
                        : 'text-[#9F978B] hover:bg-[#19191F] hover:text-[#E5DFD6]'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F887E]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search inquiries..."
                aria-label="Search inquiries"
                className="h-10 w-full rounded-lg border border-[#F2EFE9]/12 bg-[#0F0F13] pl-9 pr-3 text-[13.5px] text-[#F2EFE9] placeholder:text-[#7D766D] focus:border-[#C87D4B]/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 border-t border-[#F2EFE9]/10">
            {filteredInquiries.length === 0 ? (
              <div className="py-14 text-center">
                <p className="font-dhub text-lg font-medium text-[#E5DFD6]">
                  {inquiries.length === 0
                    ? 'Your inquiry inbox is empty'
                    : 'No inquiries match the current filter'}
                </p>
                <p className="mx-auto mt-2 max-w-md text-[13.5px] text-[#9F978B]">
                  {inquiries.length === 0
                    ? 'Use the Contact page to submit a project brief and test status tracking in this dashboard.'
                    : 'Clear your search query or switch back to All to inspect every saved brief.'}
                </p>
                {inquiries.length === 0 && (
                  <a
                    href="/freelancing/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/freelancing/contact');
                    }}
                    className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#D99562] via-[#C87D4B] to-[#A45D30] px-5 text-[13.5px] font-semibold text-[#0B0B0D]"
                  >
                    <span>Create Project Inquiry</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#F2EFE9]/8">
                {filteredInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="flex flex-col gap-4 py-5 lg:flex-row lg:items-start lg:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <h3 className="text-[15.5px] font-semibold text-[#F2EFE9]">
                          {inq.name}
                        </h3>
                        {inq.company && (
                          <span className="text-[13px] text-[#9F978B]">{inq.company}</span>
                        )}
                        <span className="text-[12.5px] text-[#8F887E]">
                          · {formatShortDate(inq.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[#C87D4B]">
                        {inq.service} · {inq.budget} · {inq.email}
                      </p>
                      <p className="mt-2.5 max-w-2xl text-[14px] leading-[1.6] text-[#C9C3B8]">
                        {inq.message}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <select
                        aria-label={`Update status for ${inq.name}`}
                        value={inq.status}
                        onChange={(e) =>
                          onUpdateStatus(inq.id, e.target.value as InquiryStatus)
                        }
                        className="h-9 cursor-pointer rounded-lg border border-[#C87D4B]/40 bg-[#171412] px-3 text-[13px] font-medium text-[#F2EFE9] focus:border-[#E0A376] focus:outline-none"
                      >
                        {INQUIRY_STATUS_FLOW.map((stage) => (
                          <option key={stage} value={stage}>
                            {stage}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onDeleteInquiry(inq.id)}
                        aria-label={`Delete inquiry from ${inq.name}`}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F2EFE9]/10 text-[#9F978B] transition-colors hover:border-[#C87D4B]/50 hover:text-[#F2EFE9]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* BUILDS VIEW */}
      {view === 'builds' && (
        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {STUDIO_WORK.map((project) => (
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
                <h3 className="font-dhub mt-2 text-xl font-semibold text-[#F2EFE9]">
                  {project.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.6] text-[#B8B0A4]">
                  {project.summary}
                </p>
                <p className="mt-4 text-[12.5px] text-[#9F978B]">
                  {project.stack.join(' · ')}
                </p>
                <div className="mt-auto flex items-center gap-5 border-t border-[#F2EFE9]/8 pt-4 text-[13.5px]">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#E0A376] transition-colors hover:text-[#F3D2B3]"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#A8A094] transition-colors hover:text-[#F2EFE9]"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
