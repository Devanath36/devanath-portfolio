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
      <div className="flex aspect-[16/10] w-full flex-col items-center justify-center bg-gradient-to-br from-[#390D20] to-[#100B10] px-6 text-center">
        <Layers className="h-8 w-8 text-[#B76E79]" aria-hidden="true" />
        <p className="mt-3 font-editorial text-lg text-[#F1E5DC]">{project.title}</p>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1D0711]">
      <img
        src={project.coverImageUrl}
        alt={project.coverImageAlt || project.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1D0711]/85 to-transparent"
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
      className="relative mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32"
    >
      <SectionDivider />

      <Reveal>
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-[#D9A0A7]">Featured Work</p>
          <h2 className="mt-3 font-editorial text-4xl font-semibold tracking-[-0.015em] text-[#F1E5DC] md:text-5xl">
            Selected Case Studies
          </h2>
          <p className="mt-4 max-w-xl text-[15px] leading-[1.72] text-[#B9A9AF]">
            Published applications and platforms. Select any case study to explore the problem
            statement, architecture, stack, and gallery.
          </p>
        </div>

        {categories.length > 2 && (
          <div className="mt-8 w-full max-w-full overflow-hidden">
            <div className="-mx-1 overflow-x-auto px-1 pb-1 no-scrollbar touch-pan-x">
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="inline-flex min-w-max flex-nowrap items-center gap-1.5 rounded-2xl border border-[#B76E79]/26 bg-[#250814]/72 p-1.5"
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
                      className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-xl px-4 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#D9A0A7] to-[#B76E79] text-[#1A060F] font-semibold'
                          : 'text-[#B9A9AF] hover:bg-[#390D20]/60 hover:text-[#F1E5DC]'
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
          className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2"
        >
          {filteredProjects.map((project, index) => {
            const shotCount = project.screenshots?.length ?? 0;
            const stack = project.primaryStack ?? [];
            return (
              <Reveal key={project.id} variant="scale" delayMs={index * 80}>
                <TiltCard
                  maxTilt={2.8}
                  onClick={() => onSelectProject(project)}
                  className="surface-glass group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl hover:border-[#D9A0A7]/48"
                >
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelectProject(project);
                    }}
                    className="block w-full text-left focus-visible:outline-offset-[-2px]"
                    aria-label={`View case study for ${project.title}`}
                  >
                    <ProjectThumbnail project={project} />
                  </button>

                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 text-xs">
                      <p className="text-[#D9A0A7] tracking-[0.04em]">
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
                        <span className="font-mono text-[11px] tabular-nums text-[#B9A9AF]">
                          {shotCount} {shotCount === 1 ? 'image' : 'images'}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 font-editorial text-2xl font-semibold leading-tight text-[#F1E5DC] sm:text-[1.75rem]">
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

                    <p className="mt-3 text-sm leading-[1.72] text-[#B9A9AF]">{project.summary}</p>

                    {stack.length > 0 && (
                      <p className="mt-5 text-xs tracking-[0.03em] text-[#D9A0A7]/85">
                        {stack.join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto pt-6">
                      <div className="flex flex-wrap items-center gap-5 border-t border-[#B76E79]/18 pt-4 text-sm">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            onClick={(event) => event.stopPropagation()}
                            className="inline-flex items-center gap-1.5 font-medium text-[#F1E5DC] hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
                          >
                            Live Demo
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        {project.sourceUrl && (
                          <a
                            href={project.sourceUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            onClick={(event) => event.stopPropagation()}
                            className="inline-flex items-center gap-1.5 text-[#B9A9AF] hover:text-[#F1E5DC] transition-colors whitespace-nowrap shrink-0"
                          >
                            <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                            GitHub
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onSelectProject(project);
                          }}
                          className="ml-auto text-xs font-medium tracking-[0.04em] text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap shrink-0"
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
