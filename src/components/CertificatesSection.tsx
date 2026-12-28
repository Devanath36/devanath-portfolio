import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  RefreshCw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {formatFileSize, formatIssueDate} from '../data/verifiedPortfolio';
import type {CertificateCategory, CertificateItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface CertificatesSectionProps {
  certificates: CertificateItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onPreviewCertificate: (certificate: CertificateItem) => void;
}

type CategoryFilter = 'all' | CertificateCategory;

const CATEGORY_ORDER: CertificateCategory[] = [
  'Internship Experience',
  'Technical Certifications',
  'Workshops & Learning Programs',
  'Competitions & Achievements',
];

function getCategoryIcon(category?: CertificateCategory) {
  switch (category) {
    case 'Internship Experience':
      return Briefcase;
    case 'Technical Certifications':
      return Award;
    case 'Workshops & Learning Programs':
      return Sparkles;
    case 'Competitions & Achievements':
      return Trophy;
    default:
      return FileText;
  }
}

export function CertificatesSection({
  certificates,
  loading,
  error,
  onRetry,
  onPreviewCertificate,
}: CertificatesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

  const categoryCounts = useMemo(() => {
    const counts = new Map<CertificateCategory, number>();
    for (const cat of CATEGORY_ORDER) counts.set(cat, 0);
    for (const cert of certificates) {
      const cat = cert.category ?? 'Technical Certifications';
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return counts;
  }, [certificates]);

  const visibleCertificates = useMemo(() => {
    if (activeCategory === 'all') return certificates;
    return certificates.filter(
      (cert) => (cert.category ?? 'Technical Certifications') === activeCategory
    );
  }, [certificates, activeCategory]);

  const filterTabs = useMemo(
    () => [
      {id: 'all' as const, label: 'All', count: certificates.length},
      ...CATEGORY_ORDER.map((category) => ({
        id: category,
        label: category,
        count: categoryCounts.get(category) ?? 0,
      })),
    ],
    [certificates.length, categoryCounts]
  );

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
            <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">
              Credentials &amp; Recognition
            </p>
          </div>
          <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
            Certificates &amp; Achievements
          </h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
            A collection of my professional certifications, technical workshops, internship
            credentials, and competitive programming achievements.
          </p>
        </div>
      </Reveal>

      {/* Four category filters + All */}
      {!loading && certificates.length > 0 && (
        <Reveal variant="soft" delayMs={60} className="mt-9">
          <div
            role="tablist"
            aria-label="Filter certificates and achievements by category"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-b border-[#B76E79]/24 pb-2.5 text-[14px] font-medium"
          >
            {filterTabs.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`relative -mb-[11px] inline-flex cursor-pointer items-center gap-1.5 pb-2.5 transition-colors whitespace-nowrap ${
                    active ? 'text-[#E7B8A8]' : 'text-[#B9A9AF] hover:text-[#F1E5DC]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[12px] tabular-nums ${
                      active ? 'text-[#E7B8A8]/90' : 'text-[#B76E79]/75'
                    }`}
                  >
                    ({tab.count})
                  </span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#D9A0A7] to-[#E7B8A8] transition-transform duration-200 origin-left ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </Reveal>
      )}

      {error && (
        <div
          role="alert"
          className="mt-8 flex items-center justify-between gap-4 rounded-xl border border-[#8E3B4A]/60 bg-[#2A0B15] px-4 py-3 text-sm text-[#F2CFD4]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex cursor-pointer items-center gap-1.5 underline hover:text-[#F1E5DC] whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-2xl border border-[#B76E79]/18 bg-[#250814]/45"
            />
          ))}
        </div>
      ) : visibleCertificates.length === 0 ? (
        <div className="mt-10 surface-glass rounded-2xl px-6 py-14 text-center">
          <FileText className="mx-auto h-8 w-8 text-[#B76E79]" aria-hidden="true" />
          <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#F1E5DC]">
            No entries in this category yet
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[15.5px] text-[#CBBAC0]">
            Verified credentials will appear here once added.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleCertificates.map((certificate, idx) => {
            const Icon = getCategoryIcon(certificate.category);
            const hasPdf = Boolean(certificate.pdfUrl?.trim());
            const hasImage = Boolean(certificate.imageUrl?.trim());
            const hasProofLink = Boolean(certificate.proofUrl?.trim());
            const hasRank = Boolean(certificate.rank?.trim());
            const hasDate = Boolean(certificate.issueDate?.trim());
            const isFeaturedRankCard = hasRank && hasImage;
            const spanClass = isFeaturedRankCard
              ? visibleCertificates.length === 1
                ? 'md:col-span-2 lg:col-span-3'
                : 'md:col-span-2 lg:col-span-2'
              : '';
            const certActionHref = certificate.proofUrl?.trim() || certificate.imageUrl?.trim() || '';

            return (
              <Reveal
                key={certificate.id}
                variant="scale"
                delayMs={Math.min(idx * 55, 360)}
                className={spanClass}
              >
                <TiltCard
                  maxTilt={isFeaturedRankCard ? 2.1 : 2.8}
                  liftPx={4}
                  scaleHover={1.008}
                  borderGlow
                  className="h-full rounded-2xl"
                  innerClassName="h-full"
                >
                  <article className="surface-glass group relative flex h-full min-h-[258px] flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-7 transition-colors duration-300 hover:border-[#E7B8A8]/48">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/55 to-transparent opacity-50 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#B76E79]/10 blur-3xl opacity-55 transition-opacity duration-500 group-hover:opacity-100"
                    />

                    {isFeaturedRankCard ? (
                      <div className="relative grid h-full grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
                        <div className="flex h-full flex-col justify-between md:col-span-7">
                          <div>
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="flex items-center gap-3">
                                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E7B8A8]/38 bg-[#3D0F22]/85 text-[#E7B8A8]">
                                  <Icon className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <div>
                                  <p className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    {certificate.category}
                                  </p>
                                  {hasDate && (
                                    <p className="mt-0.5 font-mono text-[12.5px] tabular-nums text-[#E7B8A8]">
                                      {formatIssueDate(certificate.issueDate)}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="text-left sm:text-right">
                                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#D9A0A7]">
                                  Secured
                                </p>
                                <p className="mt-0.5 font-editorial text-[2rem] font-semibold leading-none tracking-[-0.02em] text-rose-metallic sm:text-[2.25rem]">
                                  Rank {certificate.rank}
                                </p>
                              </div>
                            </div>

                            <h3 className="mt-5 font-editorial text-[23px] font-semibold leading-[1.22] text-[#F4EAE3] sm:text-[25px]">
                              {certificate.title}
                            </h3>

                            <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[15px] font-medium text-[#E7B8A8]">
                              <span>{certificate.issuer}</span>
                              {certificate.level && (
                                <>
                                  <span aria-hidden="true" className="text-[#B76E79]/55">
                                    ·
                                  </span>
                                  <span className="font-normal text-[#CBBAC0]">
                                    {certificate.level}
                                  </span>
                                </>
                              )}
                            </p>

                            {certificate.description && (
                              <p className="mt-3 text-[14.5px] leading-[1.68] text-[#CBBAC0]">
                                {certificate.description}
                              </p>
                            )}
                          </div>

                          {certActionHref && (
                            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#B76E79]/20 pt-4">
                              <a
                                href={certActionHref}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-5 py-2 text-[13.5px] font-semibold text-[#1A060F] shadow-[0_10px_24px_-10px_rgba(183,110,121,0.55)] transition-all hover:brightness-105 whitespace-nowrap"
                              >
                                View Certificate
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            </div>
                          )}
                        </div>

                        {certificate.imageUrl && (
                          <div className="md:col-span-5">
                            <a
                              href={certActionHref || certificate.imageUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              aria-label={`Open certificate image for ${certificate.title}`}
                              className="group/img block overflow-hidden rounded-xl border border-[#D9A0A7]/30 bg-[#12040A]/90 p-2 transition-colors duration-300 hover:border-[#E7B8A8]/65"
                            >
                              <div className="relative aspect-[1.41/1] w-full overflow-hidden rounded-lg bg-[#0D0308]">
                                <img
                                  src={certificate.imageUrl}
                                  alt={`${certificate.issuer} — ${certificate.title}`}
                                  referrerPolicy="no-referrer"
                                  loading="lazy"
                                  className="h-full w-full object-contain transition-transform duration-500 group-hover/img:scale-[1.02]"
                                />
                              </div>
                            </a>
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="relative">
                          <div className="flex items-start justify-between gap-3">
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D9A0A7]/32 bg-[#390D20]/70 text-[#E7B8A8] transition-colors duration-300 group-hover:border-[#E7B8A8]/55">
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            {hasDate && (
                              <span className="pt-1 font-mono text-[12.5px] tabular-nums text-[#D9A0A7] text-right">
                                {formatIssueDate(certificate.issueDate)}
                              </span>
                            )}
                          </div>

                          {certificate.category && (
                            <p className="mt-4 text-[12px] font-medium tracking-[0.05em] text-[#D9A0A7]/90">
                              {certificate.category}
                            </p>
                          )}

                          <h3 className="mt-1.5 font-editorial text-[21.5px] font-semibold leading-[1.26] text-[#F4EAE3] sm:text-[22.5px]">
                            {certificate.title}
                          </h3>

                          <p className="mt-2 text-[15px] font-medium text-[#E7B8A8]">
                            {certificate.issuer}
                          </p>

                          {(certificate.certificateProvider ||
                            certificate.internshipType ||
                            certificate.credentialId) && (
                            <dl className="mt-3.5 space-y-1.5 text-[13px] leading-[1.55] text-[#CBBAC0]">
                              {certificate.certificateProvider && (
                                <div className="flex flex-wrap gap-x-1.5">
                                  <dt className="text-[#D9A0A7]">Provider:</dt>
                                  <dd className="text-[#F1E5DC]/90">
                                    {certificate.certificateProvider}
                                  </dd>
                                </div>
                              )}
                              {certificate.internshipType && (
                                <div className="flex flex-wrap gap-x-1.5">
                                  <dt className="text-[#D9A0A7]">Type:</dt>
                                  <dd className="text-[#F1E5DC]/90">{certificate.internshipType}</dd>
                                </div>
                              )}
                              {certificate.credentialId && (
                                <div className="flex flex-wrap gap-x-1.5">
                                  <dt className="text-[#D9A0A7]">ID:</dt>
                                  <dd className="font-mono text-[12.5px] tabular-nums text-[#F1E5DC]/90 break-all">
                                    {certificate.credentialId}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          )}
                        </div>

                        <div className="relative mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#B76E79]/20 pt-4 text-[13px]">
                          {hasPdf ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onPreviewCertificate(certificate)}
                                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 font-medium text-[#F4EAE3] transition-colors hover:text-[#E7B8A8] whitespace-nowrap"
                              >
                                Preview PDF
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              {certificate.fileSizeBytes > 0 && (
                                <span className="font-mono text-[12px] tabular-nums text-[#CBBAC0]">
                                  {formatFileSize(certificate.fileSizeBytes)}
                                </span>
                              )}
                            </>
                          ) : hasProofLink || hasImage ? (
                            <a
                              href={certActionHref}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-[#E7B8A8] transition-colors hover:text-[#F4EAE3] whitespace-nowrap"
                            >
                              View Certificate
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="text-[#CBBAC0]/80">
                              Certificate file pending upload
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
