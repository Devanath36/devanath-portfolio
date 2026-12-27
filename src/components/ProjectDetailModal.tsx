import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FolderGit2,
  Layers,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import type {ProjectItem, ProjectScreenshot} from '../types/portfolio';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDetailModal({project, onClose}: ProjectDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const screenshots: ProjectScreenshot[] = useMemo(() => {
    if (!project) return [];
    if (project.screenshots && project.screenshots.length > 0) return project.screenshots;
    if (project.coverImageUrl) {
      return [
        {
          url: project.coverImageUrl,
          caption: project.title,
          alt: project.coverImageAlt || project.title,
        },
      ];
    }
    return [];
  }, [project]);

  useEffect(() => {
    setActiveIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const total = screenshots.length;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && total > 1) {
        setActiveIndex((prev) => (prev + 1) % total);
      } else if (event.key === 'ArrowLeft' && total > 1) {
        setActiveIndex((prev) => (prev - 1 + total) % total);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [project, screenshots.length, onClose]);

  if (!project) return null;

  const currentShot =
    screenshots.length > 0 ? screenshots[Math.min(activeIndex, screenshots.length - 1)] : null;
  const currentFailed = currentShot ? Boolean(failedUrls[currentShot.url]) : true;

  const markFailed = (url: string) => {
    setFailedUrls((prev) => ({...prev, [url]: true}));
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % screenshots.length);
  };

  const techGroups = project.techGroups ?? [];
  const objectives = project.objectives ?? [];
  const features = project.features ?? [];
  const outcomes = project.outcomes ?? [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090306]/88 p-3 sm:p-6 md:p-8"
      onClick={onClose}
    >
      <div
        className="surface-glass-strong relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-2xl animate-fade-in"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#B76E79]/22 px-6 py-4 shrink-0">
          <p className="text-xs text-[#D9A0A7] truncate">
            <span>{project.category}</span>
            {project.year && (
              <>
                <span aria-hidden="true" className="mx-2 text-[#B76E79]/55">
                  ·
                </span>
                <span className="font-mono tabular-nums text-[#E7B8A8]">{project.year}</span>
              </>
            )}
            {project.status && (
              <>
                <span aria-hidden="true" className="mx-2 text-[#B76E79]/55">
                  ·
                </span>
                <span className="text-[#E7B8A8] font-medium">{project.status}</span>
              </>
            )}
            {!project.published && (
              <>
                <span aria-hidden="true" className="mx-2 text-[#B76E79]/55">
                  ·
                </span>
                <span>Draft</span>
              </>
            )}
          </p>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#D9A0A7] hover:bg-[#390D20]/80 hover:text-[#F1E5DC] transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto">
          {screenshots.length > 0 && currentShot && (
            <div className="relative bg-[#100B10] border-b border-[#B76E79]/20">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1D0711]">
                {!currentFailed ? (
                  <img
                    src={currentShot.url}
                    alt={currentShot.alt}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(currentShot.url)}
                    className="h-full w-full object-cover transition-opacity duration-200"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#390D20] to-[#100B10] px-4 text-center">
                    <Layers className="h-8 w-8 text-[#B76E79]" aria-hidden="true" />
                    <p className="mt-3 text-sm text-[#B9A9AF]">{currentShot.caption}</p>
                  </div>
                )}

                {screenshots.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous screenshot"
                      className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D9A0A7]/40 bg-[#18060E]/82 text-[#F1E5DC] hover:bg-[#390D20] transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next screenshot"
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D9A0A7]/40 bg-[#18060E]/82 text-[#F1E5DC] hover:bg-[#390D20] transition-colors"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#B9A9AF]">{currentShot.caption}</p>
                <span className="font-mono text-xs tabular-nums text-[#E7B8A8] shrink-0">
                  {activeIndex + 1} / {screenshots.length}
                </span>
              </div>

              {screenshots.length > 1 && (
                <div
                  aria-label="Supplementary screenshots"
                  className="flex gap-3 overflow-x-auto px-6 pb-4"
                >
                  {screenshots.map((shot, index) => {
                    const isSelected = index === activeIndex;
                    const thumbFailed = Boolean(failedUrls[shot.url]);
                    return (
                      <button
                        key={`${shot.url}-${index}`}
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-label={`View screenshot ${index + 1}: ${shot.caption}`}
                        aria-current={isSelected ? 'true' : undefined}
                        className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition-colors ${
                          isSelected
                            ? 'border-[#E7B8A8]'
                            : 'border-[#B76E79]/25 opacity-60 hover:opacity-100'
                        }`}
                      >
                        {!thumbFailed ? (
                          <img
                            src={shot.url}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={() => markFailed(shot.url)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center bg-[#250814] font-mono text-[10px] text-[#D9A0A7]">
                            {index + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="p-6 md:p-8 space-y-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="max-w-2xl">
                <h2
                  id="project-modal-title"
                  className="font-editorial text-3xl font-semibold tracking-[-0.01em] text-[#F1E5DC] md:text-4xl"
                >
                  {project.title}
                </h2>
                <p className="mt-3 text-[15px] leading-[1.72] text-[#F1E5DC]/85">
                  {project.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-5 py-2 text-xs font-semibold text-[#1A060F] hover:brightness-105 transition-all whitespace-nowrap shrink-0"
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
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#B76E79]/40 px-5 py-2 text-xs font-medium text-[#F1E5DC] hover:border-[#E7B8A8] hover:bg-[#390D20]/60 transition-colors whitespace-nowrap shrink-0"
                  >
                    <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    GitHub
                  </a>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-y border-[#B76E79]/22 py-5 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-[#D9A0A7]">Status</dt>
                <dd className="mt-1 text-sm font-medium text-[#E7B8A8]">
                  {project.status || 'Pending Verification'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#D9A0A7]">Role</dt>
                <dd className="mt-1 text-sm font-medium text-[#F1E5DC]">
                  {project.role || 'Pending Verification'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#D9A0A7]">Timeline</dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-[#F1E5DC]">
                  {project.duration || 'Pending Verification'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#D9A0A7]">Year</dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-[#F1E5DC]">
                  {project.year || 'Pending'}
                </dd>
              </div>
            </dl>

            {(project.challenge || project.solution) && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {project.challenge && (
                  <div>
                    <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
                      Problem Statement
                    </h3>
                    <p className="mt-2.5 text-sm leading-[1.72] text-[#B9A9AF]">
                      {project.challenge}
                    </p>
                  </div>
                )}
                {project.solution && (
                  <div>
                    <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
                      Overview &amp; Implementation
                    </h3>
                    <p className="mt-2.5 text-sm leading-[1.72] text-[#B9A9AF]">
                      {project.solution}
                    </p>
                  </div>
                )}
              </div>
            )}

            {project.architecture && (
              <div className="border-t border-[#B76E79]/20 pt-6">
                <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
                  Architecture &amp; Workflow
                </h3>
                <p className="mt-2.5 text-sm leading-[1.72] text-[#B9A9AF]">
                  {project.architecture}
                </p>
              </div>
            )}

            {objectives.length > 0 && (
              <div className="border-t border-[#B76E79]/20 pt-6">
                <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">Objectives</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-[1.68] text-[#F1E5DC]/85">
                  {objectives.map((item, index) => (
                    <li key={index} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#D9A0A7]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {features.length > 0 && (
              <div className="border-t border-[#B76E79]/20 pt-6">
                <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">Key Features</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-[1.68] text-[#F1E5DC]/85">
                  {features.map((item, index) => (
                    <li key={index} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#B76E79]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {outcomes.length > 0 && (
              <div className="border-t border-[#B76E79]/20 pt-6">
                <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">Key Outcomes</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-[1.68] text-[#F1E5DC]/85">
                  {outcomes.map((outcome, index) => (
                    <li key={index} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#E7B8A8]"
                      />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {techGroups.length > 0 && (
              <div className="border-t border-[#B76E79]/20 pt-6">
                <h3 className="font-editorial text-xl font-semibold text-[#F1E5DC]">
                  Extended Technology Stack
                </h3>
                <div className="mt-4 divide-y divide-[#B76E79]/14">
                  {techGroups.map((group, idx) => (
                    <div
                      key={group.id || `${group.groupLabel}-${idx}`}
                      className="grid grid-cols-1 gap-1.5 py-3 sm:grid-cols-12 sm:gap-4"
                    >
                      <p className="text-xs font-medium text-[#D9A0A7] sm:col-span-3">
                        {group.groupLabel}
                      </p>
                      <p className="text-sm text-[#F1E5DC]/90 sm:col-span-9">
                        {group.items.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
