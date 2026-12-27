import {
  Blocks,
  Braces,
  Brain,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  Flame,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Layout,
  Network,
  Palette,
  Server,
  Sparkles,
  Terminal,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react';
import {useMemo, useState, type ComponentType} from 'react';
import type {SkillCategoryName, SkillItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface SkillsSectionProps {
  skills: SkillItem[];
}

type IconComponent = ComponentType<{className?: string; 'aria-hidden'?: boolean}>;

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

const CATEGORY_DISPLAY: Record<
  SkillCategoryName,
  {label: string; shortLabel: string; subtitle: string; icon: IconComponent}
> = {
  Languages: {
    label: 'Programming Languages',
    shortLabel: 'Languages',
    subtitle: 'Core languages used across scripts, web interfaces, and server runtimes.',
    icon: Code2,
  },
  Frontend: {
    label: 'Frontend Development',
    shortLabel: 'Frontend',
    subtitle: 'Responsive UI engineering, component architecture, and fast build tooling.',
    icon: Layout,
  },
  Backend: {
    label: 'Backend Development',
    shortLabel: 'Backend',
    subtitle: 'API layers, full-stack server frameworks, and interactive Python web apps.',
    icon: Server,
  },
  Databases: {
    label: 'Databases & ORM',
    shortLabel: 'Databases',
    subtitle: 'Relational, document, embedded, and cloud data persistence systems.',
    icon: Database,
  },
  'AI & ML': {
    label: 'Artificial Intelligence & Emerging Technologies',
    shortLabel: 'AI & Emerging',
    subtitle: 'Generative AI integration, retrieval pipelines, and emerging agent standards.',
    icon: Brain,
  },
  Tools: {
    label: 'Developer Tools & Platforms',
    shortLabel: 'Tools',
    subtitle: 'Version control, editors, prototyping platforms, and cloud deployment.',
    icon: Wrench,
  },
  Frameworks: {
    label: 'Additional Frameworks',
    shortLabel: 'Frameworks',
    subtitle: 'Full-stack routing and application architecture frameworks.',
    icon: Layers,
  },
  Design: {
    label: 'Design Systems',
    shortLabel: 'Design',
    subtitle: 'Visual polish and interface system design.',
    icon: Palette,
  },
  Other: {
    label: 'Other Technologies',
    shortLabel: 'Other',
    subtitle: 'Supporting tools and platforms.',
    icon: Cpu,
  },
};

function getSkillIcon(name: string, fallback: IconComponent): IconComponent {
  const n = name.toLowerCase();
  if (n.includes('python') || n.includes('django') || n.includes('streamlit')) return Terminal;
  if (n.includes('javascript') || n.includes('typescript')) return Braces;
  if (n.includes('html') || n.includes('css')) return FileCode2;
  if (n.includes('react') || n.includes('tanstack')) return Blocks;
  if (n.includes('vite')) return Zap;
  if (n.includes('tailwind')) return Palette;
  if (n.includes('node') || n.includes('express')) return Server;
  if (n.includes('firebase')) return Flame;
  if (n.includes('sqlite') || n.includes('sql') || n.includes('postgres')) return HardDrive;
  if (n.includes('mongo') || n.includes('supabase') || n.includes('prisma')) return Database;
  if (n.includes('rag') || n.includes('retrieval')) return Network;
  if (n.includes('protocol') || n.includes('mcp')) return Workflow;
  if (n.includes('ai') || n.includes('gemini') || n.includes('generative')) return Sparkles;
  if (n.includes('git')) return GitBranch;
  if (n.includes('vercel') || n.includes('studio') || n.includes('antigravity')) return Cloud;
  if (n.includes('code')) return Code2;
  if (n.includes('web')) return Globe;
  return fallback;
}

export function SkillsSection({skills}: SkillsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategoryName>('All');

  const grouped = useMemo(() => {
    const map = new Map<SkillCategoryName, SkillItem[]>();
    for (const skill of skills) {
      const existing = map.get(skill.category) ?? [];
      existing.push(skill);
      map.set(skill.category, existing);
    }
    return CATEGORY_ORDER.filter((category) => map.has(category)).map((category) => ({
      category,
      meta: CATEGORY_DISPLAY[category],
      items: (map.get(category) ?? []).sort((a, b) => a.order - b.order),
    }));
  }, [skills]);

  const activeCategory =
    selectedCategory === 'All' || grouped.some((g) => g.category === selectedCategory)
      ? selectedCategory
      : 'All';

  const visibleGroups =
    activeCategory === 'All'
      ? grouped
      : grouped.filter((group) => group.category === activeCategory);

  return (
    <section
      id="skills"
      className="relative overflow-x-clip px-6 py-24 md:px-10 md:py-32"
    >
      {/* Subtle 3D Atmospheric Burgundy + Rose Gold backdrop glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute left-[12%] top-[16%] h-[420px] w-[420px] rounded-full opacity-30 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(100,26,54,0.75) 0%, rgba(57,13,32,0.28) 54%, transparent 76%)',
          }}
        />
        <div
          className="absolute right-[6%] bottom-[12%] h-[380px] w-[380px] rounded-full opacity-22 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(183,110,121,0.42) 0%, rgba(57,13,32,0.14) 55%, transparent 76%)',
          }}
        />
      </div>

      <div className="mx-auto max-w-6xl">
        <SectionDivider />

        <div>
          <Reveal>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
              <p className="text-xs font-medium tracking-[0.18em] text-[#D9A0A7]">Capabilities</p>
            </div>
            <h2 className="mt-4 font-editorial text-4xl font-semibold leading-[1.08] tracking-[-0.015em] text-[#F1E5DC] sm:text-5xl">
              Skills &amp;{' '}
              <span className="italic font-medium text-rose-metallic">Technologies</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-[1.74] text-[#B9A9AF]">
              Technologies, tools and frameworks I explore and use to build modern applications,
              intelligent solutions and meaningful digital experiences.
            </p>
          </Reveal>

          {grouped.length > 2 && (
            <Reveal variant="soft" delayMs={80} className="mt-8 w-full max-w-full overflow-hidden">
              <div className="-mx-1 overflow-x-auto px-1 pb-1 no-scrollbar touch-pan-x">
                <div
                  role="tablist"
                  aria-label="Filter skills by category"
                  className="inline-flex min-w-max flex-nowrap items-center gap-1.5 rounded-2xl border border-[#B76E79]/26 bg-[#250814]/72 p-1.5"
                >
                  <button
                    role="tab"
                    type="button"
                    aria-selected={activeCategory === 'All'}
                    onClick={() => setSelectedCategory('All')}
                    className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-xl px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeCategory === 'All'
                        ? 'bg-gradient-to-r from-[#D9A0A7] to-[#B76E79] text-[#1A060F] font-semibold'
                        : 'text-[#B9A9AF] hover:bg-[#390D20]/60 hover:text-[#F1E5DC]'
                    }`}
                  >
                    All
                  </button>
                  {grouped.map((group) => {
                    const isActive = activeCategory === group.category;
                    return (
                      <button
                        key={group.category}
                        role="tab"
                        type="button"
                        aria-selected={isActive}
                        onClick={() => setSelectedCategory(group.category)}
                        className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-xl px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-gradient-to-r from-[#D9A0A7] to-[#B76E79] text-[#1A060F] font-semibold'
                            : 'text-[#B9A9AF] hover:bg-[#390D20]/60 hover:text-[#F1E5DC]'
                        }`}
                      >
                        {group.meta.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          )}
        </div>

        {visibleGroups.length === 0 ? (
          <div className="mt-12 surface-glass rounded-2xl p-10 text-center">
            <p className="text-sm text-[#B9A9AF]">
              No published skills are available right now.
            </p>
          </div>
        ) : (
          <div
            className={`mt-14 grid grid-cols-1 gap-6 ${
              visibleGroups.length === 1
                ? 'lg:grid-cols-1'
                : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {visibleGroups.map((group, index) => {
              const CategoryIcon = group.meta.icon;
              const isWide =
                visibleGroups.length > 1 &&
                (group.category === 'AI & ML' || group.items.length >= 6);

              return (
                <Reveal
                  key={group.category}
                  variant="scale"
                  delayMs={index * 65}
                  className={isWide ? 'md:col-span-2 lg:col-span-2' : ''}
                >
                  <TiltCard
                    maxTilt={2.6}
                    className="surface-glass group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 sm:p-7 hover:border-[#D9A0A7]/48"
                  >
                    {/* Subtle metallic top accent line */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/55 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                    />

                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D9A0A7]/34 bg-gradient-to-br from-[#641A36]/75 to-[#250814]/85 text-[#E7B8A8] shadow-[inset_0_1px_0_rgba(241,229,220,0.18)]">
                          <CategoryIcon className="h-5 w-5" aria-hidden={true} />
                        </span>
                        <div>
                          <h3 className="font-editorial text-2xl font-semibold leading-snug text-[#F1E5DC]">
                            {group.meta.label}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#B9A9AF]">
                            {group.meta.subtitle}
                          </p>
                        </div>
                      </div>

                      <span className="font-mono text-xs tabular-nums tracking-[0.12em] text-[#D9A0A7]/70 shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Clean icon-backed technology grid (no progress bars, no fake percentages) */}
                    <ul
                      className={`mt-7 grid gap-2.5 border-t border-[#B76E79]/18 pt-5 ${
                        isWide || visibleGroups.length === 1
                          ? 'grid-cols-1 sm:grid-cols-2'
                          : 'grid-cols-1'
                      }`}
                    >
                      {group.items.map((skill) => {
                        const ItemIcon = getSkillIcon(skill.name, CategoryIcon);
                        return (
                          <li
                            key={skill.id}
                            className="flex items-center gap-3 rounded-xl border border-[#B76E79]/16 bg-[#1C060F]/65 px-3.5 py-2.5 transition-colors duration-200 hover:border-[#D9A0A7]/40 hover:bg-[#390D20]/45"
                          >
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#B76E79]/24 bg-[#2D0A18]/80 text-[#E7B8A8]">
                              <ItemIcon className="h-3.5 w-3.5" aria-hidden={true} />
                            </span>
                            <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-[#F1E5DC]/94">
                              {skill.name}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
