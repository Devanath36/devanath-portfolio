import {ArrowUpRight, BookOpen, Download, Eye, FileText, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {AchievementItem, CertificateItem, ResearchPaperItem} from '../types/portfolio';
import {Reveal, SectionDivider} from './MotionPrimitives';

interface PublicationsSectionProps {
  researchPapers?: ResearchPaperItem[];
  publications: AchievementItem[];
  onPreviewPdf?: (certLike: CertificateItem) => void;
}

function paperToPreviewItem(paper: ResearchPaperItem): CertificateItem {
  return {
    id: `paper-${paper.id}`,
    title: paper.title,
    issuer: paper.publicationInfo || paper.category || 'Research Paper',
    issueDate: paper.publicationDate,
    fileName: paper.fileName || `${paper.title.replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`,
    fileSizeBytes: paper.fileSizeBytes || 0,
    pdfUrl: paper.pdfUrl,
    order: paper.order,
    published: paper.published,
    pendingPdf: !paper.pdfUrl,
  };
}

/**
 * Renders verified Research & Publications from both the dedicated
 * `researchPapers` collection and legacy `achievements` records with
 * category === 'Publication'. Strictly hidden when no verified records exist.
 */
export function PublicationsSection({
  researchPapers = [],
  publications,
  onPreviewPdf,
}: PublicationsSectionProps) {
  const [selectedPaper, setSelectedPaper] = useState<ResearchPaperItem | null>(null);

  useEffect(() => {
    if (!selectedPaper) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPaper(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedPaper]);

  if (researchPapers.length === 0 && publications.length === 0) return null;

  return (
    <section
      id="publications"
      className="relative mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32"
    >
      <SectionDivider />

      <Reveal>
        <p className="text-xs font-medium tracking-[0.16em] text-[#D9A0A7]">Scholarship</p>
        <h2 className="mt-3 font-editorial text-4xl font-semibold tracking-[-0.015em] text-[#F1E5DC] md:text-5xl">
          Research &amp; Publications
        </h2>
        <p className="mt-4 max-w-xl text-[15px] leading-[1.72] text-[#B9A9AF]">
          Published papers, technical articles, and documented research studies.
        </p>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {researchPapers.map((paper, idx) => (
          <Reveal key={paper.id} variant="scale" delayMs={idx * 70}>
            <article className="surface-glass flex h-full flex-col justify-between overflow-hidden rounded-2xl hover:border-[#D9A0A7]/46 transition-colors">
              {paper.coverImageUrl && (
                <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#B76E79]/18 bg-[#18060E]">
                  <img
                    src={paper.coverImageUrl}
                    alt={`Cover image for ${paper.title}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-7">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#B76E79]/30 bg-[#390D20]/65 text-[#E7B8A8] shrink-0">
                      <FileText className="h-4.5 w-4.5" aria-hidden={true} />
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#D9A0A7]">{paper.category}</span>
                      {paper.publicationDate && (
                        <>
                          <span aria-hidden="true" className="text-[#B76E79]/45">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-[#E7B8A8]">
                            {paper.publicationDate}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-5 font-editorial text-2xl font-semibold leading-[1.3] text-[#F1E5DC]">
                    {paper.title}
                  </h3>

                  {paper.authors && paper.authors.length > 0 && (
                    <p className="mt-2 text-xs text-[#E7B8A8]/90">{paper.authors.join(', ')}</p>
                  )}

                  {paper.publicationInfo && (
                    <p className="mt-1 text-xs text-[#D9A0A7]">{paper.publicationInfo}</p>
                  )}

                  <p className="mt-3 line-clamp-4 text-sm leading-[1.72] text-[#B9A9AF]">
                    {paper.abstract}
                  </p>

                  {paper.keywords && paper.keywords.length > 0 && (
                    <p className="mt-4 text-[11px] leading-[1.6] text-[#9E8A92]">
                      {paper.keywords.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#B76E79]/18 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedPaper(paper)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#F1E5DC] hover:text-[#E7B8A8] transition-colors whitespace-nowrap"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden={true} />
                    Read Study
                  </button>

                  {paper.pdfUrl && onPreviewPdf && (
                    <button
                      type="button"
                      onClick={() => onPreviewPdf(paperToPreviewItem(paper))}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden={true} />
                      Preview PDF
                    </button>
                  )}

                  {paper.pdfUrl && (
                    <a
                      href={paper.pdfUrl}
                      download={paper.fileName || `${paper.title.replace(/\s+/g, '_')}.pdf`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9A0A7] hover:text-[#F1E5DC] transition-colors whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden={true} />
                      PDF
                    </a>
                  )}

                  {paper.doiOrUrl && (
                    <a
                      href={paper.doiOrUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap"
                    >
                      DOI / Link
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        ))}

        {publications.map((item, idx) => (
          <Reveal key={item.id} variant="scale" delayMs={(researchPapers.length + idx) * 70}>
            <article className="surface-glass flex h-full flex-col justify-between rounded-2xl p-7 hover:border-[#D9A0A7]/46 transition-colors">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#B76E79]/30 bg-[#390D20]/65 text-[#E7B8A8] shrink-0">
                    <BookOpen className="h-4.5 w-4.5" aria-hidden={true} />
                  </span>
                  {item.date && (
                    <span className="font-mono text-xs tabular-nums text-[#E7B8A8]">
                      {item.date}
                    </span>
                  )}
                </div>

                <h3 className="mt-5 font-editorial text-2xl font-semibold leading-[1.3] text-[#F1E5DC]">
                  {item.title}
                </h3>

                {item.organization && (
                  <p className="mt-1.5 text-sm text-[#D9A0A7]">{item.organization}</p>
                )}

                {item.description && (
                  <p className="mt-3 text-sm leading-[1.72] text-[#B9A9AF]">
                    {item.description}
                  </p>
                )}
              </div>

              {(item.proofUrl || item.mediaUrl) && (
                <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#B76E79]/18 pt-4">
                  {item.proofUrl && (
                    <a
                      href={item.proofUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap shrink-0"
                    >
                      Read Publication
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
                    </a>
                  )}
                  {item.mediaUrl && (
                    <a
                      href={item.mediaUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9A0A7] hover:text-[#F1E5DC] transition-colors whitespace-nowrap shrink-0"
                    >
                      View Attachment
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
                    </a>
                  )}
                </div>
              )}
            </article>
          </Reveal>
        ))}
      </div>

      {/* Research paper detail modal */}
      {selectedPaper && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="research-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090306]/88 p-4 sm:p-6"
          onClick={() => setSelectedPaper(null)}
        >
          <div
            className="surface-glass-strong flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#B76E79]/22 px-6 py-4 shrink-0">
              <div className="min-w-0">
                <p className="text-xs text-[#D9A0A7]">
                  {selectedPaper.category}
                  {selectedPaper.publicationDate ? ` · ${selectedPaper.publicationDate}` : ''}
                </p>
                <h3
                  id="research-modal-title"
                  className="mt-1 font-editorial text-2xl font-semibold text-[#F1E5DC]"
                >
                  {selectedPaper.title}
                </h3>
                {selectedPaper.authors.length > 0 && (
                  <p className="mt-1 text-xs text-[#E7B8A8]">
                    {selectedPaper.authors.join(', ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedPaper(null)}
                aria-label="Close research details"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#D9A0A7] hover:bg-[#390D20]/80 hover:text-[#F1E5DC] shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-sm leading-[1.72] text-[#B9A9AF]">
              <div>
                <h4 className="font-editorial text-lg font-semibold text-[#F1E5DC]">Abstract</h4>
                <p className="mt-2 whitespace-pre-line">{selectedPaper.abstract}</p>
              </div>

              {selectedPaper.publicationInfo && (
                <div>
                  <h4 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
                    Publication Details
                  </h4>
                  <p className="mt-1.5">{selectedPaper.publicationInfo}</p>
                </div>
              )}

              {selectedPaper.methodology && (
                <div>
                  <h4 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
                    Methodology
                  </h4>
                  <p className="mt-1.5 whitespace-pre-line">{selectedPaper.methodology}</p>
                </div>
              )}

              {selectedPaper.tableOfContents && selectedPaper.tableOfContents.length > 0 && (
                <div>
                  <h4 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
                    Table of Contents
                  </h4>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs">
                    {selectedPaper.tableOfContents.map((entry, i) => (
                      <li key={`${entry}-${i}`}>{entry}</li>
                    ))}
                  </ol>
                </div>
              )}

              {selectedPaper.chapters && selectedPaper.chapters.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
                    Chapters &amp; Notes
                  </h4>
                  {selectedPaper.chapters.map((chapter, i) => (
                    <div
                      key={`${chapter.title}-${i}`}
                      className="rounded-xl border border-[#B76E79]/18 bg-[#19060E]/80 p-4"
                    >
                      <p className="text-sm font-semibold text-[#F1E5DC]">{chapter.title}</p>
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-[1.7] text-[#B9A9AF]">
                        {chapter.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {selectedPaper.references && selectedPaper.references.length > 0 && (
                <div>
                  <h4 className="font-editorial text-lg font-semibold text-[#F1E5DC]">
                    References
                  </h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                    {selectedPaper.references.map((ref, i) => (
                      <li key={`${ref}-${i}`} className="break-words">
                        {ref}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#B76E79]/22 bg-[#1A060F] px-6 py-3.5 shrink-0">
              {selectedPaper.doiOrUrl && (
                <a
                  href={selectedPaper.doiOrUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#B76E79]/40 px-4 py-1.5 text-xs font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors"
                >
                  Open DOI / Source
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
                </a>
              )}
              {selectedPaper.pdfUrl && onPreviewPdf && (
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedPaper;
                    setSelectedPaper(null);
                    onPreviewPdf(paperToPreviewItem(target));
                  }}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-4 py-1.5 text-xs font-semibold text-[#1A060F] hover:brightness-105 transition-all"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden={true} />
                  Preview PDF
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
