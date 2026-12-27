import {Download, ExternalLink, FileText, X} from 'lucide-react';
import {useEffect, useRef} from 'react';
import {formatFileSize, formatIssueDate} from '../data/verifiedPortfolio';
import type {CertificateItem} from '../types/portfolio';

interface PdfPreviewModalProps {
  certificate: CertificateItem | null;
  onClose: () => void;
}

export function PdfPreviewModal({certificate, onClose}: PdfPreviewModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!certificate) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [certificate, onClose]);

  if (!certificate) return null;

  const isPending = Boolean(certificate.pendingPdf || !certificate.pdfUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090306]/88 p-3 sm:p-6 md:p-8"
      onClick={onClose}
    >
      <div
        className="surface-glass-strong flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-2xl animate-fade-in"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#B76E79]/22 px-5 py-4 sm:px-6 shrink-0">
          <div className="min-w-0">
            <h2
              id="pdf-preview-title"
              className="truncate font-editorial text-xl font-semibold text-[#F1E5DC] sm:text-2xl"
            >
              {certificate.title}
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#D9A0A7]">
              <span>{certificate.issuer}</span>
              <span aria-hidden="true" className="text-[#B76E79]/55">
                ·
              </span>
              <span className="font-mono tabular-nums text-[#E7B8A8]">
                {formatIssueDate(certificate.issueDate)}
              </span>
              {!isPending && (
                <>
                  <span aria-hidden="true" className="text-[#B76E79]/55">
                    ·
                  </span>
                  <span className="break-all text-[#B9A9AF]">{certificate.fileName}</span>
                  <span aria-hidden="true" className="text-[#B76E79]/55">
                    ·
                  </span>
                  <span className="font-mono tabular-nums text-[#B9A9AF]">
                    {formatFileSize(certificate.fileSizeBytes)}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isPending && certificate.pdfUrl && (
              <a
                href={certificate.pdfUrl}
                download={certificate.fileName}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#B76E79]/40 px-4 py-1.5 text-xs font-medium text-[#F1E5DC] hover:bg-[#390D20]/70 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Download</span>
              </a>
            )}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close PDF preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#D9A0A7] hover:bg-[#390D20]/80 hover:text-[#F1E5DC] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden bg-[#100B10]">
          {!isPending && certificate.pdfUrl ? (
            <iframe
              src={certificate.pdfUrl}
              title={`PDF preview for ${certificate.title}`}
              className="h-full w-full border-0 bg-[#1D0711]"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="surface-glass w-full max-w-md rounded-2xl p-8 sm:p-10">
                <FileText className="mx-auto h-9 w-9 text-[#E7B8A8]" aria-hidden="true" />
                <p className="mt-5 font-editorial text-2xl font-semibold text-[#F1E5DC]">
                  {certificate.title}
                </p>
                <p className="mt-2 text-sm text-[#D9A0A7]">{certificate.issuer}</p>
                <p className="mt-5 border-t border-[#B76E79]/20 pt-5 text-xs leading-[1.68] text-[#B9A9AF]">
                  This certificate title is verified, and its PDF file, issue date, and credential
                  ID are pending upload.
                </p>
              </div>
            </div>
          )}
        </div>

        {!isPending && certificate.pdfUrl && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#B76E79]/22 bg-[#1A060F] px-5 py-3 text-xs text-[#B9A9AF] sm:px-6 shrink-0">
            <span>Having trouble viewing inline on this device?</span>
            <div className="flex items-center gap-4">
              <a
                href={certificate.pdfUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap shrink-0"
              >
                Open in new tab
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={certificate.pdfUrl}
                download={certificate.fileName}
                className="inline-flex items-center gap-1 text-[#F1E5DC] hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
              >
                Download PDF
                <Download className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
