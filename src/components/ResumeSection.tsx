import {Download, ExternalLink, FileText, FolderOpen} from 'lucide-react';
import {useState} from 'react';
import {formatFileSize} from '../data/verifiedPortfolio';
import type {ProfileData, ResumeVersionItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface ResumeSectionProps {
  profile: ProfileData;
  resumes?: ResumeVersionItem[];
}

function buildPdfPreviewUrl(rawUrl: string): string {
  const hashIndex = rawUrl.indexOf('#');
  const base = hashIndex >= 0 ? rawUrl.slice(0, hashIndex) : rawUrl;
  return `${base}#toolbar=1&navpanes=0&view=FitH`;
}

function sanitizePdfFilename(rawName: string | undefined, fullName: string): string {
  const fallback = `${fullName.trim().replace(/\s+/g, '_') || 'Devanath_N'}_Resume.pdf`;
  const trimmed = (rawName || '').trim();
  if (!trimmed) return fallback;
  const cleaned = trimmed.replace(/[^a-zA-Z0-9._-]/g, '_');
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

function isDriveFolderUrl(url: string): boolean {
  return /^https:\/\/drive\.google\.com\/drive\/folders\//i.test(url);
}

export function ResumeSection({profile, resumes = []}: ResumeSectionProps) {
  const [downloading, setDownloading] = useState(false);

  const activeResume = resumes.find((r) => r.isActive && r.published && r.pdfUrl?.trim());
  const resolvedResumeUrl = (activeResume?.pdfUrl || profile.resumeUrl || '').trim();
  const isSafeUrl = /^https:\/\/.+/i.test(resolvedResumeUrl) || resolvedResumeUrl.startsWith('/');
  const hasResumeUrl = Boolean(resolvedResumeUrl && isSafeUrl);
  const isFolderLink = hasResumeUrl && isDriveFolderUrl(resolvedResumeUrl);
  const hasDirectPdf = hasResumeUrl && !isFolderLink;
  const resolvedFileName = sanitizePdfFilename(activeResume?.fileName, profile.fullName);
  const previewUrl = hasDirectPdf ? buildPdfPreviewUrl(resolvedResumeUrl) : '';

  const handleDownloadPdf = async () => {
    if (!hasDirectPdf || downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(resolvedResumeUrl);
      if (!response.ok) throw new Error('Unable to fetch PDF');
      const blob = await response.blob();
      const head = await blob.slice(0, 5).text();
      if (head !== '%PDF-') {
        throw new Error('File is not a valid PDF document');
      }
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = resolvedFileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
    } catch {
      const anchor = document.createElement('a');
      anchor.href = resolvedResumeUrl;
      anchor.download = resolvedFileName;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      id="resume"
      className="relative overflow-x-clip px-6 py-14 md:px-10 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <SectionDivider />

        <Reveal>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
            <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">
              Curriculum Vitae
            </p>
          </div>
          <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
            My Resume
          </h2>
        </Reveal>

        {/* Prominent Resume Glass Card */}
        <Reveal variant="scale" delayMs={70} className="mt-10">
          <TiltCard
            maxTilt={1.8}
            liftPx={4}
            scaleHover={1.004}
            borderGlow
            className="rounded-2xl"
          >
            <div className="surface-glass-strong group relative overflow-hidden rounded-2xl p-7 sm:p-10 lg:p-12 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.82)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/65 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#B76E79]/14 blur-3xl transition-opacity duration-500 opacity-75 group-hover:opacity-100"
              />

              <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-[#D9A0A7]/38 bg-gradient-to-br from-[#4D142B]/85 to-[#1E0711]/92 text-[#E7B8A8] shadow-[inset_0_1px_0_rgba(241,229,220,0.16)] transition-transform duration-300 group-hover:scale-105 group-hover:border-[#E7B8A8]/65">
                      <FileText className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-editorial text-[1.75rem] font-semibold leading-[1.15] text-[#F4EAE3] sm:text-[2.15rem]">
                        Devanath N
                      </h3>
                      <p className="mt-1 text-[15.5px] font-medium tracking-[0.02em] text-rose-metallic sm:text-[16.5px]">
                        Aspiring Software Developer
                      </p>
                    </div>
                  </div>

                  <p className="mt-6 text-[17px] leading-[1.72] text-[#F1E5DC]/92 sm:text-[18px]">
                    I&apos;m an MCA student and aspiring software developer passionate about
                    building modern web applications, full-stack solutions, and AI-powered products.
                  </p>

                  <div className="mt-4 space-y-2 text-[15.5px] leading-[1.7] text-[#CBBAC0] sm:text-[16px]">
                    <p>
                      My resume highlights my educational background, technical skills, internship
                      experiences, projects, certifications, and achievements.
                    </p>
                    <p>Explore my professional journey and the work I&apos;ve done so far.</p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 shrink-0 sm:flex-row lg:flex-col xl:flex-row">
                  {hasResumeUrl ? (
                    <a
                      href={resolvedResumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/btn inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-7 py-3 text-[15px] font-semibold text-[#1A060F] shadow-[0_12px_30px_-10px_rgba(183,110,121,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 whitespace-nowrap"
                    >
                      {isFolderLink ? (
                        <FolderOpen className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <FileText className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>Open Resume</span>
                      <ExternalLink
                        className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="inline-flex min-h-[50px] cursor-not-allowed items-center justify-center gap-2 rounded-full border border-[#D9A0A7]/28 bg-[#2E0B1A]/55 px-7 py-3 text-[15px] font-medium text-[#E7B8A8]/60 whitespace-nowrap"
                    >
                      Open Resume
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  {hasDirectPdf && (
                    <button
                      type="button"
                      onClick={() => void handleDownloadPdf()}
                      disabled={downloading}
                      className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D9A0A7]/46 bg-[#220914]/65 px-6 py-3 text-[14.5px] font-medium text-[#F1E5DC] transition-colors hover:border-[#E7B8A8] hover:bg-[#390D20]/75 disabled:opacity-65 whitespace-nowrap"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {downloading ? 'Preparing PDF…' : 'Download Resume'}
                    </button>
                  )}
                </div>
              </div>

              <div className="relative mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[#B76E79]/18 pt-4 text-[13.5px] leading-[1.6] text-[#CBBAC0]/90">
                <FolderOpen className="h-4 w-4 shrink-0 text-[#D9A0A7]" aria-hidden="true" />
                {isFolderLink ? (
                  <span>
                    Opens my public Google Drive resume folder in a new tab so you can browse the
                    latest available resume version.
                  </span>
                ) : hasDirectPdf ? (
                  <span>Official PDF resume ready to open or download.</span>
                ) : (
                  <span>Official resume link is pending publication.</span>
                )}
              </div>
            </div>
          </TiltCard>
        </Reveal>

        {hasDirectPdf && (
          <Reveal variant="scale" delayMs={110} className="mt-10">
            <div className="mx-auto max-w-5xl surface-glass-strong overflow-hidden rounded-2xl shadow-[0_28px_80px_-24px_rgba(0,0,0,0.82)]">
              <div className="flex flex-col gap-3 border-b border-[#B76E79]/24 bg-[#19060E]/90 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D9A0A7]/30 bg-[#2E0B1A] text-[#E7B8A8]">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F1E5DC]">
                      {resolvedFileName}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#D9A0A7]">
                      <span>{activeResume?.label || 'Official Resume'}</span>
                      {activeResume?.fileSizeBytes ? (
                        <>
                          <span aria-hidden="true" className="text-[#B76E79]/55">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-[#B9A9AF]">
                            {formatFileSize(activeResume.fileSizeBytes)}
                          </span>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>

                <a
                  href={resolvedResumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap shrink-0"
                >
                  Open full screen
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="bg-[#16060D] p-2 sm:p-4">
                <iframe
                  src={previewUrl}
                  title={`${profile.fullName} Official Resume PDF`}
                  className="h-[68svh] min-h-[460px] w-full rounded-xl border border-[#B76E79]/18 bg-[#1D0711] sm:h-[78svh] sm:min-h-[720px] lg:min-h-[860px] lg:max-h-[1080px]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#B76E79]/20 bg-[#19060E]/85 px-5 py-3 text-xs text-[#B9A9AF] sm:px-6">
                <span>Having trouble previewing inline on mobile?</span>
                <div className="flex items-center gap-4">
                  <a
                    href={resolvedResumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap"
                  >
                    Open PDF
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleDownloadPdf()}
                    className="inline-flex cursor-pointer items-center gap-1 text-[#F1E5DC] hover:text-[#E7B8A8] transition-colors whitespace-nowrap"
                  >
                    Download PDF
                    <Download className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
