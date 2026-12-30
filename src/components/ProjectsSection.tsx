import {ArrowUpRight, FolderGit2, Layers} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {ProjectItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

function ProjectThumbnail({project}: {project: ProjectItem}) {
  const [failed, setFailed] = useState(false);

  if (!project.coverImageUrl || failed) {
    return (
      <div className="flex aspect-[16/9] w-full flex-col items-center justify-center rounded-t-2xl bg-gradient-to-br from-[#390D20] to-[#100B10] px-6 text-center">
        <Layers className="h-8 w-8 text-[#B76E79]" aria-hidden="true" />
        <p className="mt-3 font-editorial text-lg text-[#F1E5DC]">{project.title}</p>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-t-2xl bg-[#14060c]">
      <img
        src={project.coverImageUrl}
        alt={project.coverImageAlt || project.title}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#190710]/80 via-[#190710]/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="project-card-media-glint pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/55 to-transparent opacity-0"
      />
    </div>
  );
}

export function ProjectsSection({projects, onSelectProject}: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [projects]);

  const effectiveCategory = categories.includes(activeCategory) ? activeCategory : 'All';

  const filteredProjects = useMemo(() => {
    if (effectiveCategory === 'All') return projects;
    return projects.filter((project) => project.category === effectiveCategory);
  }, [projects, effectiveCategory]);

  return (
    <section
      id="projects"
      className="relative mx-auto max-w-6xl px-6 py-14 md:px-10 md:py-20"
    >
      <SectionDivider />

      <Reveal>
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
            <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">Featured Work</p>
          </div>
          <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
            Selected Case Studies
          </h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
            Published applications and platforms. Select any case study to explore the problem
            statement, architecture, stack, and gallery.
          </p>
        </div>

        {categories.length > 2 && (
          <div className="mt-7 w-full max-w-full overflow-hidden">
            <div className="-mx-1 overflow-x-auto px-1 pb-1 no-scrollbar touch-pan-x">
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="inline-flex min-w-max flex-nowrap items-center gap-1.5 rounded-2xl border border-[#B76E79]/28 bg-[#220813]/76 p-1.5"
              >
                {categories.map((category) => {
                  const isActive = category === effectiveCategory;
                  return (
                    <button
                      key={category}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      aria-controls="projects-grid-panel"
                      onClick={() => setActiveCategory(category)}
                      className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-xl px-4 text-[13.5px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#D9A0A7] to-[#B76E79] text-[#1A060F] font-semibold'
                          : 'text-[#CBBAC0] hover:bg-[#390D20]/65 hover:text-[#F1E5DC]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Reveal>

      {filteredProjects.length === 0 ? (
        <div
          id="projects-grid-panel"
          role="tabpanel"
          className="mt-12 surface-glass rounded-2xl px-6 py-16 text-center"
        >
          <p className="text-sm text-[#B9A9AF]">
            {projects.length === 0
              ? 'No projects are published right now.'
              : 'No projects found in this category.'}
          </p>
          {projects.length > 0 && effectiveCategory !== 'All' && (
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className="mt-4 text-sm font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors"
            >
              Show all projects
            </button>
          )}
        </div>
      ) : (
        <div
          id="projects-grid-panel"
          role="tabpanel"
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7"
        >
          {filteredProjects.map((project, index) => {
            const shotCount = project.screenshots?.length ?? 0;
            const stack = project.primaryStack ?? [];
            return (
              <Reveal key={project.id} variant="scale" delayMs={index * 80} className="h-full">
                <TiltCard
                  maxTilt={5.8}
                  liftPx={8}
                  scaleHover={1.022}
                  perspective={860}
                  borderGlow
                  onClick={() => onSelectProject(project)}
                  className="surface-glass project-tilt-card group flex h-full cursor-pointer flex-col rounded-2xl hover:border-[#E7B8A8]/55"
                >
                  <span
                    aria-hidden="true"
                    className="project-card-topline pointer-events-none absolute inset-x-8 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#F8EEE7]/65 to-transparent opacity-30"
                  />
                  <span aria-hidden="true" className="project-card-sheen-sweep" />
                  <span
                    aria-hidden="true"
                    className="project-card-orb pointer-events-none absolute -bottom-16 -right-12 z-0 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(231,184,168,0.22)_0%,rgba(183,110,121,0.12)_42%,transparent_72%)] opacity-0 blur-2xl"
                  />

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelectProject(project);
                    }}
                    className="relative z-10 block w-full overflow-hidden rounded-t-2xl text-left focus-visible:outline-offset-[-2px]"
                    aria-label={`View case study for ${project.title}`}
                  >
                    <ProjectThumbnail project={project} />
                  </button>

                  <div className="project-card-content relative z-10 flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 text-[13.5px]">
                      <p className="text-[#D9A0A7] tracking-[0.02em]">
                        <span>{project.category}</span>
                        {project.status && (
                          <>
                            <span aria-hidden="true" className="mx-2 text-[#B76E79]/55">
                              ·
                            </span>
                            <span
                              className={
                                project.status === 'Completed'
                                  ? 'text-[#E7B8A8] font-medium'
                                  : 'text-[#D9A0A7]'
                              }
                            >
                              {project.status}
                            </span>
                          </>
                        )}
                        {project.year && (
                          <>
                            <span aria-hidden="true" className="mx-2 text-[#B76E79]/55">
                              ·
                            </span>
                            <span className="font-mono tabular-nums text-[#E7B8A8]">
                              {project.year}
                            </span>
                          </>
                        )}
                      </p>
                      {shotCount > 0 && (
                        <span className="font-mono text-[13px] tabular-nums text-[#CBBAC0]">
                          {shotCount} {shotCount === 1 ? 'image' : 'images'}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 font-editorial text-[24px] font-semibold leading-tight text-[#F4EAE3] sm:text-[26px]">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectProject(project);
                        }}
                        className="text-left group-hover:text-[#E7B8A8] transition-colors"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="mt-3 text-[16px] leading-[1.68] text-[#CBBAC0] sm:text-[16.5px]">
                      {project.summary}
                    </p>

                    {stack.length > 0 && (
                      <p className="mt-5 text-[13.5px] tracking-[0.02em] text-[#E7B8A8]/90">
                        {stack.join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto pt-5">
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-t border-[#B76E79]/20 pt-4 text-[13.5px]">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(event) => event.stopPropagation()}
                              className="inline-flex items-center gap-1 font-medium text-[#F4EAE3] hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
                            >
                              Live Demo
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                          {project.sourceUrl && (
                            <a
                              href={project.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(event) => event.stopPropagation()}
                              className="inline-flex items-center gap-1 text-[#CBBAC0] hover:text-[#F4EAE3] transition-colors whitespace-nowrap shrink-0"
                            >
                              <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                              GitHub
                            </a>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onSelectProject(project);
                          }}
                          className="cursor-pointer text-[13.5px] font-medium tracking-[0.015em] text-[#E7B8A8] hover:text-[#F8EEE7] transition-colors whitespace-nowrap shrink-0"
                        >
                          Read Case Study
                        </button>
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
