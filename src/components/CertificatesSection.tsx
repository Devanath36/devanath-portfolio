import {ArrowUpRight, FileText, RefreshCw} from 'lucide-react';
import {formatFileSize, formatIssueDate} from '../data/verifiedPortfolio';
import type {CertificateItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface CertificatesSectionProps {
  certificates: CertificateItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onPreviewCertificate: (certificate: CertificateItem) => void;
}

export function CertificatesSection({
  certificates,
  loading,
  error,
  onRetry,
  onPreviewCertificate,
}: CertificatesSectionProps) {
  return (
    <section
      id="certificates"
      className="relative mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32"
    >
      <SectionDivider />

      <Reveal>
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-[#D9A0A7]">Credentials</p>
          <h2 className="mt-3 font-editorial text-4xl font-semibold tracking-[-0.015em] text-[#F1E5DC] md:text-5xl">
            Certificates
          </h2>
          <p className="mt-4 max-w-xl text-[15px] leading-[1.72] text-[#B9A9AF]">
            Verified training and workshop credentials. PDF copies can be previewed and downloaded
            directly once uploaded.
          </p>
        </div>
      </Reveal>

      {error && (
        <div
          role="alert"
          className="mt-8 flex items-center justify-between gap-4 rounded-xl border border-[#8E3B4A]/60 bg-[#2A0B15] px-4 py-3 text-xs text-[#F2CFD4]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 underline hover:text-[#F1E5DC] whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-2xl border border-[#B76E79]/18 bg-[#250814]/45"
            />
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <div className="mt-12 surface-glass rounded-2xl px-6 py-16 text-center">
          <FileText className="mx-auto h-8 w-8 text-[#B76E79]" aria-hidden="true" />
          <h3 className="mt-4 font-editorial text-xl font-semibold text-[#F1E5DC]">
            No certificates published yet
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#B9A9AF]">
            Verified certificate PDFs will appear here once published.
          </p>
        </div>
      ) : (
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((certificate, idx) => {
            const isPending = Boolean(certificate.pendingPdf || !certificate.pdfUrl);
            return (
              <Reveal key={certificate.id} variant="scale" delayMs={idx * 75}>
                <TiltCard className="surface-glass flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7 hover:border-[#D9A0A7]/48">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#B76E79]/30 bg-[#390D20]/65 text-[#E7B8A8] shrink-0">
                        <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#D9A0A7] whitespace-nowrap shrink-0">
                        {formatIssueDate(certificate.issueDate)}
                      </span>
                    </div>

                    <h3 className="mt-6 font-editorial text-2xl font-semibold leading-snug text-[#F1E5DC]">
                      {certificate.title}
                    </h3>

                    <p className="mt-2 text-sm text-[#E7B8A8]">{certificate.issuer}</p>

                    <p className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#B9A9AF]">
                      {isPending ? (
                        <span>PDF pending upload</span>
                      ) : (
                        <>
                          <span className="break-all">{certificate.fileName}</span>
                          <span aria-hidden="true" className="text-[#B76E79]/60">
                            ·
                          </span>
                          <span className="font-mono tabular-nums">
                            {formatFileSize(certificate.fileSizeBytes)}
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#B76E79]/18 pt-4">
                    <button
                      type="button"
                      onClick={() => onPreviewCertificate(certificate)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium tracking-[0.04em] text-[#F1E5DC] hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
                    >
                      {isPending ? 'View Details' : 'Preview PDF'}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    {certificate.credentialId && (
                      <span className="font-mono text-[11px] text-[#D9A0A7] truncate max-w-[130px]">
                        {certificate.credentialId}
                      </span>
                    )}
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
