import {Download, ExternalLink, FileText} from 'lucide-react';
import {useState} from 'react';
import {formatFileSize} from '../data/verifiedPortfolio';
import type {ProfileData, ResumeVersionItem} from '../types/portfolio';
import {Reveal, SectionDivider} from './MotionPrimitives';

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

export function ResumeSection({profile, resumes = []}: ResumeSectionProps) {
  const [downloading, setDownloading] = useState(false);

  // Dynamically resolve the single active published PDF from Firestore/Storage (never fabricate one)
  const activeResume = resumes.find((r) => r.isActive && r.published && r.pdfUrl?.trim());
  const resolvedResumeUrl = (activeResume?.pdfUrl || profile.resumeUrl || '').trim();
  const isValidPdfUrl = /^https:\/\/.+/i.test(resolvedResumeUrl) || resolvedResumeUrl.startsWith('/');
  const hasResumePdf = Boolean(resolvedResumeUrl && isValidPdfUrl);
  const resolvedFileName = sanitizePdfFilename(activeResume?.fileName, profile.fullName);
  const previewUrl = hasResumePdf ? buildPdfPreviewUrl(resolvedResumeUrl) : '';

  const handleDownloadPdf = async () => {
    if (!hasResumePdf || downloading) return;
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
      // If cross-origin CORS prevents blob reading, fall back to direct browser navigation/download link
      const anchor = document.createElement('a');
      anchor.href = resolvedResumeUrl;
      anchor.download = resolvedFileName;
      anchor.target = '_blank';
      anchor.rel = 'noreferrer noopener';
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
      className="relative overflow-x-clip px-6 py-24 md:px-10 md:py-32"
    >
      {/* Subtle atmospheric Burgundy + Rose Gold glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute right-[-6%] top-[18%] h-[420px] w-[420px] rounded-full opacity-28 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(100,26,54,0.7) 0%, rgba(57,13,32,0.24) 54%, transparent 76%)',
          }}
        />
      </div>

      <div className="mx-auto max-w-6xl">
        <SectionDivider />

        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
              <p className="text-xs font-medium tracking-[0.18em] text-[#D9A0A7]">
                Curriculum Vitae
              </p>
            </div>
            <h2 className="mt-4 font-editorial text-4xl font-semibold tracking-[-0.015em] text-[#F1E5DC] sm:text-5xl">
              Resume
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-[1.74] text-[#B9A9AF]">
              View or download the latest official PDF version of my resume with complete academic,
              project, and internship details.
            </p>
          </div>

          {hasResumePdf && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={resolvedResumeUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#B76E79]/48 bg-[#220914]/65 px-5 py-2 text-xs font-medium text-[#F1E5DC] hover:border-[#E7B8A8] hover:bg-[#390D20]/70 transition-colors whitespace-nowrap shrink-0"
              >
                Open Resume PDF
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => void handleDownloadPdf()}
                disabled={downloading}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-6 py-2 text-xs font-semibold text-[#1A060F] shadow-[0_10px_28px_-10px_rgba(183,110,121,0.55)] hover:brightness-105 disabled:opacity-65 transition-all whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {downloading ? 'Preparing PDF…' : 'Download Resume PDF'}
              </button>
            </div>
          )}
        </Reveal>

        {hasResumePdf ? (
          <Reveal variant="scale" delayMs={90} className="mt-12">
            <div className="mx-auto max-w-5xl surface-glass-strong overflow-hidden rounded-2xl shadow-[0_28px_80px_-24px_rgba(0,0,0,0.82)]">
              {/* Document metadata header bar */}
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
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap shrink-0"
                >
                  Open full screen
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              {/* Generous, readable PDF viewing frame matching real document proportions */}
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
                    rel="noreferrer noopener"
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
        ) : (
          <Reveal variant="scale" delayMs={90} className="mt-12">
            <div className="mx-auto max-w-3xl surface-glass rounded-2xl px-8 py-16 text-center sm:px-12 sm:py-20">
              <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D9A0A7]/30 bg-gradient-to-br from-[#4D142B]/80 to-[#1E0711]/90 text-[#E7B8A8]">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-6 font-editorial text-3xl font-semibold text-[#F1E5DC]">
                Resume currently unavailable.
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-[1.72] text-[#B9A9AF]">
                The official PDF resume has not been published yet. Please check back soon or reach
                out through the Contact section for inquiries.
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
