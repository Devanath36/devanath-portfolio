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
      className="relative mx-auto max-w-6xl px-6 py-14 md:px-10 md:py-20"
    >
      <SectionDivider />

      <Reveal>
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
            <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">Credentials</p>
          </div>
          <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
            Certificates
          </h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
            Verified training and workshop credentials. PDF copies can be previewed and downloaded
            directly once uploaded.
          </p>
        </div>
      </Reveal>

      {error && (
        <div
          role="alert"
          className="mt-8 flex items-center justify-between gap-4 rounded-xl border border-[#8E3B4A]/60 bg-[#2A0B15] px-4 py-3 text-sm text-[#F2CFD4]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 underline hover:text-[#F1E5DC] whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-2xl border border-[#B76E79]/18 bg-[#250814]/45"
            />
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <div className="mt-10 surface-glass rounded-2xl px-6 py-14 text-center">
          <FileText className="mx-auto h-8 w-8 text-[#B76E79]" aria-hidden="true" />
          <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#F1E5DC]">
            No certificates published yet
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[15.5px] text-[#CBBAC0]">
            Verified certificate PDFs will appear here once published.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((certificate, idx) => {
            const isPending = Boolean(certificate.pendingPdf || !certificate.pdfUrl);
            return (
              <Reveal key={certificate.id} variant="scale" delayMs={idx * 70}>
                <TiltCard className="surface-glass group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-7 hover:border-[#E7B8A8]/50">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/55 to-transparent opacity-45 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9A0A7]/32 bg-[#390D20]/70 text-[#E7B8A8] shrink-0">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[13px] tabular-nums text-[#D9A0A7] whitespace-nowrap shrink-0">
                        {formatIssueDate(certificate.issueDate)}
                      </span>
                    </div>

                    <h3 className="mt-5 font-editorial text-[23px] font-semibold leading-snug text-[#F4EAE3] sm:text-[24px]">
                      {certificate.title}
                    </h3>

                    <p className="mt-2 text-[15.5px] font-medium text-[#E7B8A8]">
                      {certificate.issuer}
                    </p>

                    <p className="mt-3.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13.5px] text-[#CBBAC0]">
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

                  <div className="mt-6 flex items-center justify-between border-t border-[#B76E79]/20 pt-4">
                    <button
                      type="button"
                      onClick={() => onPreviewCertificate(certificate)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-[14px] font-medium tracking-[0.02em] text-[#F4EAE3] hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
                    >
                      {isPending ? 'View Details' : 'Preview PDF'}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {certificate.credentialId && (
                      <span className="font-mono text-[13px] text-[#D9A0A7] truncate max-w-[140px]">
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
