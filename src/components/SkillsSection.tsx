import {ChevronLeft, ChevronRight} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type {SkillCategoryName, SkillItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';
import {TechLogoIcon} from './TechLogoIcon';

interface SkillsSectionProps {
  skills: SkillItem[];
}

const CATEGORY_ORDER: SkillCategoryName[] = [
  'Languages',
  'Frontend',
  'Backend',
  'Databases',
  'AI & ML',
  'Tools',
  'Frameworks',
  'Design',
  'Other',
];

const CATEGORY_LABELS: Record<SkillCategoryName, {full: string; short: string}> = {
  Languages: {full: 'Programming Languages', short: 'Languages'},
  Frontend: {full: 'Frontend Development', short: 'Frontend'},
  Backend: {full: 'Backend Development', short: 'Backend'},
  Databases: {full: 'Database & Storage', short: 'Databases'},
  'AI & ML': {full: 'AI & Emerging Technologies', short: 'AI & Emerging'},
  Tools: {full: 'Tools & Platforms', short: 'Tools'},
  Frameworks: {full: 'Frameworks', short: 'Frameworks'},
  Design: {full: 'Design Systems', short: 'Design'},
  Other: {full: 'Other Technologies', short: 'Other'},
};

export function SkillsSection({skills}: SkillsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategoryName>('All');
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [visibleRange, setVisibleRange] = useState({start: 1, end: 1});
  const [isDragging, setIsDragging] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const carouselContainerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({active: false, startX: 0, startScrollLeft: 0});

  const categories = useMemo(() => {
    const present = new Set<SkillCategoryName>(skills.map((s) => s.category));
    return CATEGORY_ORDER.filter((cat) => present.has(cat));
  }, [skills]);

  const activeCategory =
    selectedCategory === 'All' || categories.includes(selectedCategory) ? selectedCategory : 'All';

  const visibleSkills = useMemo(() => {
    const sorted = [...skills].sort((a, b) => {
      const catDiff = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
      if (catDiff !== 0) return catDiff;
      return a.order - b.order;
    });
    if (activeCategory === 'All') return sorted;
    return sorted.filter((skill) => skill.category === activeCategory);
  }, [skills, activeCategory]);

  const updateScrollMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const current = el.scrollLeft;

    setCanPrev(current > 4);
    setCanNext(current < maxScroll - 4);

    const cardWidth = el.firstElementChild?.getBoundingClientRect().width || 280;
    const gap = 20;
    const step = cardWidth + gap;
    const visibleCards = Math.max(1, Math.floor((el.clientWidth + gap) / step));
    const total = visibleSkills.length;
    const startIdx = Math.min(total, Math.max(1, Math.round(current / step) + 1));
    const endIdx = Math.min(total, startIdx + visibleCards - 1);
    setVisibleRange((prev) =>
      prev.start === startIdx && prev.end === endIdx ? prev : {start: startIdx, end: endIdx}
    );

    const pages = Math.max(1, Math.ceil(Math.max(0, el.scrollWidth - 2) / Math.max(1, el.clientWidth)));
    setPageCount(pages);
    if (maxScroll <= 4 || pages <= 1) {
      setPageIndex(0);
    } else {
      const ratio = current / maxScroll;
      setPageIndex(Math.min(pages - 1, Math.round(ratio * (pages - 1))));
    }
  }, [visibleSkills.length]);

  // Reset carousel scroll when category filter changes
  useEffect(() => {
    const el = trackRef.current;
    if (el) {
      el.scrollTo({left: 0, behavior: 'smooth'});
    }
    const timer = window.setTimeout(updateScrollMetrics, 60);
    return () => window.clearTimeout(timer);
  }, [activeCategory, updateScrollMetrics]);

  useEffect(() => {
    updateScrollMetrics();
    const el = trackRef.current;
    if (!el) return;

    const ro = new ResizeObserver(updateScrollMetrics);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateScrollMetrics]);

  // Trigger staggered card entrance once the carousel scrolls into view
  useEffect(() => {
    const node = carouselContainerRef.current;
    if (!node) return;
    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setHasEntered(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      {threshold: 0.08, rootMargin: '0px 0px -40px 0px'}
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({left: direction * amount, behavior: 'smooth'});
  };

  const scrollToPage = (targetPage: number) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const ratio = pageCount <= 1 ? 0 : targetPage / (pageCount - 1);
    el.scrollTo({left: ratio * maxScroll, behavior: 'smooth'});
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollByStep(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollByStep(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      trackRef.current?.scrollTo({left: 0, behavior: 'smooth'});
    } else if (event.key === 'End') {
      event.preventDefault();
      if (trackRef.current) {
        trackRef.current.scrollTo({left: trackRef.current.scrollWidth, behavior: 'smooth'});
      }
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
    el.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const el = trackRef.current;
    if (!el) return;
    const deltaX = event.clientX - dragStateRef.current.startX;
    el.scrollLeft = dragStateRef.current.startScrollLeft - deltaX;
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    const el = trackRef.current;
    if (el && el.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <section
      id="skills"
      className="relative overflow-x-clip px-6 py-14 md:px-10 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <SectionDivider />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
              <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">
                Capabilities
              </p>
            </div>
            <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
              Skills &amp;{' '}
              <span className="italic font-medium text-rose-metallic">Technologies</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
              Technologies, tools and frameworks I explore and use to build modern applications,
              intelligent solutions and meaningful digital experiences.
            </p>
          </Reveal>

          {/* Desktop / Tablet Carousel Arrow Controls */}
          {visibleSkills.length > 1 && (
            <Reveal variant="soft" delayMs={80} className="flex items-center gap-3 shrink-0">
              <span className="font-mono text-[13px] tabular-nums text-[#CBBAC0] mr-1">
                {visibleRange.start}–{visibleRange.end} / {visibleSkills.length}
              </span>
              <button
                type="button"
                onClick={() => scrollByStep(-1)}
                disabled={!canPrev}
                aria-label="Previous skill cards"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D9A0A7]/34 bg-[#250814]/70 text-[#F1E5DC] transition-all duration-200 hover:border-[#E7B8A8] hover:bg-[#390D20]/90 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#D9A0A7]/34 disabled:hover:bg-[#250814]/70"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollByStep(1)}
                disabled={!canNext}
                aria-label="Next skill cards"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D9A0A7]/34 bg-[#250814]/70 text-[#F1E5DC] transition-all duration-200 hover:border-[#E7B8A8] hover:bg-[#390D20]/90 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#D9A0A7]/34 disabled:hover:bg-[#250814]/70"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </Reveal>
          )}
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 1 && (
          <Reveal variant="soft" delayMs={100} className="mt-7 w-full max-w-full overflow-hidden">
            <div className="-mx-1 overflow-x-auto px-1 pb-1 no-scrollbar touch-pan-x">
              <div
                role="tablist"
                aria-label="Filter skills by category"
                className="inline-flex min-w-max flex-nowrap items-center gap-1.5 rounded-2xl border border-[#B76E79]/28 bg-[#220813]/76 p-1.5"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeCategory === 'All'}
                  onClick={() => setSelectedCategory('All')}
                  className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-xl px-4 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === 'All'
                      ? 'bg-gradient-to-r from-[#D9A0A7] to-[#B76E79] text-[#1A060F] font-semibold'
                      : 'text-[#CBBAC0] hover:bg-[#390D20]/65 hover:text-[#F1E5DC]'
                  }`}
                >
                  All ({skills.length})
                </button>
                {categories.map((cat) => {
                  const isActive = activeCategory === cat;
                  const count = skills.filter((s) => s.category === cat).length;
                  return (
                    <button
                      key={cat}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(cat)}
                      className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-xl px-4 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#D9A0A7] to-[#B76E79] text-[#1A060F] font-semibold'
                          : 'text-[#CBBAC0] hover:bg-[#390D20]/65 hover:text-[#F1E5DC]'
                      }`}
                    >
                      {CATEGORY_LABELS[cat].short} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        )}

        {/* Horizontal Sliding Glass Card Carousel */}
        {visibleSkills.length === 0 ? (
          <div className="mt-10 surface-glass rounded-2xl p-10 text-center">
            <p className="text-[16px] text-[#CBBAC0]">
              No published skills are available right now.
            </p>
          </div>
        ) : (
          <div ref={carouselContainerRef} className="relative mt-9">
            {/* Soft edge fade cues indicating scrollable overflow */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#100b10]/70 to-transparent transition-opacity duration-200 sm:w-12 ${
                canPrev ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#100b10]/70 to-transparent transition-opacity duration-200 sm:w-12 ${
                canNext ? 'opacity-100' : 'opacity-0'
              }`}
            />

            <div
              ref={trackRef}
              role="region"
              aria-roledescription="carousel"
              aria-label="Skills and technologies carousel"
              tabIndex={0}
              onScroll={updateScrollMetrics}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onPointerLeave={endDrag}
              className={`-mx-2 flex gap-5 overflow-x-auto px-2 pb-8 pt-5 no-scrollbar focus-visible:rounded-2xl ${
                isDragging ? 'cursor-grabbing select-none snap-none' : 'cursor-grab snap-x snap-mandatory scroll-smooth'
              }`}
            >
              {visibleSkills.map((skill, index) => {
                const catMeta = CATEGORY_LABELS[skill.category];
                const staggerDelayMs = Math.min(index, 7) * 55;
                return (
                  <div
                    key={`${activeCategory}-${skill.id}`}
                    style={hasEntered ? {animationDelay: `${staggerDelayMs}ms`} : undefined}
                    className={`w-[248px] shrink-0 snap-start sm:w-[268px] lg:w-[276px] ${
                      hasEntered ? 'skill-card-enter' : 'skill-card-pending'
                    }`}
                  >
                    <TiltCard
                      maxTilt={6.2}
                      liftPx={8}
                      scaleHover={1.024}
                      perspective={860}
                      borderGlow
                      disabled={isDragging}
                      className="surface-glass skill-bento-card group h-[222px] rounded-2xl hover:border-[#E7B8A8]/55"
                      innerClassName="justify-between p-6"
                    >
                      {/* Interactive sweeping champagne-rose light sheen */}
                      <span aria-hidden="true" className="skill-card-sheen-sweep" />

                      {/* Top metallic hairline glow */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#F8EEE7]/80 to-transparent opacity-55 transition-opacity duration-300 group-hover:opacity-100"
                      />

                      {/* Subtle interior radial rose highlight drifting with pointer */}
                      <span
                        aria-hidden="true"
                        className="skill-card-orb pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-0"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(231,184,168,0.28) 0%, rgba(183,110,121,0.12) 44%, transparent 72%)',
                        }}
                      />

                      {/* Glowing technology badge + index */}
                      <div className="skill-card-content relative z-20 flex items-start justify-between gap-4">
                        <span className="skill-badge-wrap">
                          <span aria-hidden="true" className="skill-badge-aura" />
                          <span className="skill-badge-box">
                            <span aria-hidden="true" className="skill-badge-sheen" />
                            <TechLogoIcon
                              name={skill.name}
                              category={skill.category}
                              className="skill-badge-icon h-6.5 w-6.5"
                            />
                          </span>
                        </span>
                        <span className="font-mono text-[13px] tabular-nums tracking-[0.08em] text-[#D9A0A7]/70 transition-colors duration-250 group-hover:text-[#F3D9CE]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>

                      {/* Skill name + clean unboxed category */}
                      <div className="skill-card-content relative z-20">
                        <p className="text-[13px] font-medium tracking-[0.03em] text-[#D9A0A7] transition-colors duration-250 group-hover:text-[#E7B8A8]">
                          {catMeta.full}
                        </p>
                        <h3 className="mt-1.5 font-editorial text-[23px] font-semibold leading-[1.15] text-[#F4EAE3] transition-colors duration-250 group-hover:text-[#FFF8F2]">
                          {skill.name}
                        </h3>
                      </div>
                    </TiltCard>
                  </div>
                );
              })}
            </div>

            {/* Pagination Indicators & Swipe Hint */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              {pageCount > 1 ? (
                <div className="flex items-center gap-2" role="group" aria-label="Carousel pagination">
                  {Array.from({length: pageCount}).map((_, idx) => {
                    const active = idx === pageIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => scrollToPage(idx)}
                        aria-label={`Go to skills page ${idx + 1}`}
                        aria-current={active ? 'true' : undefined}
                        className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                          active
                            ? 'w-8 bg-gradient-to-r from-[#D9A0A7] to-[#E7B8A8]'
                            : 'w-2 bg-[#B76E79]/35 hover:bg-[#D9A0A7]/65'
                        }`}
                      />
                    );
                  })}
                </div>
              ) : (
                <span />
              )}

              <p className="text-[13px] text-[#CBBAC0]">
                Drag, swipe, or use arrow keys to explore
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
