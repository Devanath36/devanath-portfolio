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
      ...CATEGORY_ORDER.filter((category) => (categoryCounts.get(category) ?? 0) > 0).map(
        (category) => ({
          id: category,
          label: category,
          count: categoryCounts.get(category) ?? 0,
        })
      ),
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
              Credentials &amp; Learning
            </p>
          </div>
          <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
            Certifications &amp; Workshops
          </h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
            Standalone technical certifications, workshops, and learning program records.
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
            const isFeaturedInternshipCard = Boolean(
              certificate.program && certificate.projectTitle && certificate.credentialId
            );
            const isFeaturedGoldCertCard = Boolean(
              certificate.score && certificate.achievement && certificate.credentialId
            );
            const isFeaturedWorkshopCard = Boolean(
              (((certificate.keyAreas && certificate.keyAreas.length > 0) ||
                (certificate.toolsUsed && certificate.toolsUsed.length > 0) ||
                (certificate.program && certificate.level)) &&
                hasImage) ||
                (certificate.verifyUrl && certificate.credentialId)
            );
            const isFullWidthCard =
              isFeaturedRankCard ||
              isFeaturedInternshipCard ||
              isFeaturedGoldCertCard ||
              isFeaturedWorkshopCard;
            const spanClass = isFullWidthCard ? 'md:col-span-2 lg:col-span-3' : '';
            const certActionHref =
              certificate.proofUrl?.trim() ||
              certificate.pdfUrl?.trim() ||
              certificate.imageUrl?.trim() ||
              '';

            return (
              <Reveal
                key={certificate.id}
                variant="scale"
                delayMs={Math.min(idx * 55, 360)}
                className={spanClass}
              >
                <TiltCard
                  maxTilt={isFullWidthCard ? 1.8 : 2.8}
                  liftPx={4}
                  scaleHover={isFullWidthCard ? 1.004 : 1.008}
                  borderGlow
                  className="h-full rounded-2xl"
                  innerClassName="h-full"
                >
                  <article
                    className={`surface-glass group relative flex h-full min-h-[258px] flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-7 transition-colors duration-300 ${
                      isFeaturedGoldCertCard
                        ? 'border-[#E7B8A8]/48 shadow-[0_18px_52px_-20px_rgba(231,184,168,0.28)] hover:border-[#F4EAE3]/65'
                        : 'hover:border-[#E7B8A8]/48'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent ${
                        isFeaturedGoldCertCard ? 'via-[#F4EAE3]/85' : 'via-[#E7B8A8]/55'
                      } to-transparent ${
                        isFeaturedGoldCertCard ? 'opacity-90' : 'opacity-50'
                      } transition-opacity duration-300 group-hover:opacity-100`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-100 ${
                        isFeaturedGoldCertCard
                          ? 'bg-[#E7B8A8]/16 opacity-80'
                          : 'bg-[#B76E79]/10 opacity-55'
                      }`}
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
                                rel="noopener noreferrer"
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
                              rel="noopener noreferrer"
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
                    ) : isFeaturedInternshipCard ? (
                      <div className="relative flex h-full flex-col justify-between gap-6">
                        <div>
                          {/* Header row: Icon + Program + Organization + Excellent Performance highlight */}
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex items-start gap-3.5">
                              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E7B8A8]/38 bg-gradient-to-br from-[#4D142B]/85 to-[#1E0711]/92 text-[#E7B8A8] transition-transform duration-300 group-hover:scale-105">
                                <Icon className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  <span>{certificate.category}</span>
                                  {certificate.duration && (
                                    <>
                                      <span aria-hidden="true" className="text-[#B76E79]/55">
                                        ·
                                      </span>
                                      <span className="text-[#E7B8A8]">{certificate.duration}</span>
                                    </>
                                  )}
                                </p>
                                <h3 className="mt-1 font-editorial text-[24px] font-semibold leading-[1.18] text-[#F4EAE3] sm:text-[27px]">
                                  {certificate.program}
                                </h3>
                                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[15px] font-medium text-[#E7B8A8]">
                                  <span>{certificate.issuer}</span>
                                  <span aria-hidden="true" className="text-[#B76E79]/55">
                                    ·
                                  </span>
                                  <span className="font-normal text-[#CBBAC0]">
                                    {certificate.title}
                                  </span>
                                </p>
                              </div>
                            </div>

                            {certificate.performance && (
                              <div className="shrink-0 text-left sm:text-right">
                                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#D9A0A7]">
                                  Performance
                                </p>
                                <p className="mt-0.5 font-editorial text-[1.75rem] font-semibold leading-none tracking-[-0.015em] text-rose-metallic sm:text-[2rem]">
                                  {certificate.performance}
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Portfolio description */}
                          {certificate.description && (
                            <p className="mt-4 max-w-4xl text-[15px] leading-[1.72] text-[#CBBAC0] sm:text-[15.5px]">
                              {certificate.description}
                            </p>
                          )}

                          {/* Structured unboxed metadata grid */}
                          <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-[#B76E79]/20 pt-5 text-[14px] sm:grid-cols-2 lg:grid-cols-4">
                            {certificate.period && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Internship Period
                                </dt>
                                <dd className="mt-1 font-mono text-[13.5px] tabular-nums text-[#E7B8A8]">
                                  {certificate.period}
                                </dd>
                              </div>
                            )}
                            {certificate.issueDate && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Issue Date
                                </dt>
                                <dd className="mt-1 font-mono text-[13.5px] tabular-nums text-[#F1E5DC]/92">
                                  {certificate.issueDate}
                                </dd>
                              </div>
                            )}
                            {certificate.credentialId && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Certificate ID
                                </dt>
                                <dd className="mt-1 font-mono text-[13.5px] tabular-nums text-[#F1E5DC]/92 break-all">
                                  {certificate.credentialId}
                                </dd>
                              </div>
                            )}
                            {certificate.industryPartner && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Industry Partner
                                </dt>
                                <dd className="mt-1 text-[#F1E5DC]/92">
                                  {certificate.industryPartner}
                                </dd>
                              </div>
                            )}
                            {certificate.projectTitle && (
                              <div className="sm:col-span-2">
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Project Title
                                </dt>
                                <dd className="mt-1 text-[#F4EAE3]">{certificate.projectTitle}</dd>
                              </div>
                            )}
                            {certificate.domain && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Domain
                                </dt>
                                <dd className="mt-1 text-[#F1E5DC]/92">{certificate.domain}</dd>
                              </div>
                            )}
                            {certificate.internshipType && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Project Type
                                </dt>
                                <dd className="mt-1 text-[#F1E5DC]/92">
                                  {certificate.internshipType}
                                </dd>
                              </div>
                            )}
                          </dl>
                        </div>

                        {/* Actions footer */}
                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#B76E79]/20 pt-4">
                          <div className="flex flex-wrap items-center gap-3">
                            {certActionHref && (
                              <a
                                href={certActionHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group/btn inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-6 py-2.5 text-[14px] font-semibold text-[#1A060F] shadow-[0_10px_24px_-10px_rgba(183,110,121,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-105 whitespace-nowrap"
                              >
                                <span>View Certificate</span>
                                <ExternalLink
                                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                                  aria-hidden="true"
                                />
                              </a>
                            )}
                            {hasPdf && (
                              <button
                                type="button"
                                onClick={() => onPreviewCertificate(certificate)}
                                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D9A0A7]/42 bg-[#220914]/65 px-5 py-2.5 text-[13.5px] font-medium text-[#F1E5DC] transition-colors hover:border-[#E7B8A8] hover:bg-[#390D20]/75 whitespace-nowrap"
                              >
                                <FileText className="h-4 w-4 text-[#E7B8A8]" aria-hidden="true" />
                                <span>Preview PDF</span>
                              </button>
                            )}
                          </div>

                          {certificate.fileSizeBytes > 0 && (
                            <span className="font-mono text-[12px] tabular-nums text-[#CBBAC0]">
                              {certificate.fileName} · {formatFileSize(certificate.fileSizeBytes)}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : isFeaturedGoldCertCard ? (
                      <div className="relative flex h-full flex-col justify-between gap-6">
                        <div>
                          {/* Header row: Icon + Category + Title + Prominent Gold Category callout */}
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex items-start gap-3.5">
                              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E7B8A8]/48 bg-gradient-to-br from-[#52242F]/90 via-[#3B1020]/90 to-[#1E0711]/95 text-[#F4D9A6] shadow-[0_0_24px_-8px_rgba(231,184,168,0.45)] transition-transform duration-300 group-hover:scale-105">
                                <Icon className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  <span>{certificate.category}</span>
                                  {certificate.nsqfLevel && (
                                    <>
                                      <span aria-hidden="true" className="text-[#B76E79]/55">
                                        ·
                                      </span>
                                      <span className="text-[#E7B8A8]">
                                        NSQF Level {certificate.nsqfLevel}
                                      </span>
                                    </>
                                  )}
                                </p>
                                <h3 className="mt-1 font-editorial text-[23px] font-semibold leading-[1.2] text-[#F4EAE3] sm:text-[26px]">
                                  {certificate.title}
                                </h3>
                                <p className="mt-1 text-[15px] font-medium text-[#E7B8A8]">
                                  {certificate.issuer}
                                </p>
                              </div>
                            </div>

                            {certificate.achievement && (
                              <div className="shrink-0 text-left sm:text-right">
                                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#D9A0A7]">
                                  Achievement
                                </p>
                                <p className="mt-0.5 inline-flex items-center gap-1.5 font-editorial text-[1.7rem] font-semibold leading-none tracking-[-0.015em] text-rose-metallic sm:text-[1.95rem]">
                                  <Trophy
                                    className="h-5 w-5 shrink-0 text-[#E7B8A8]"
                                    aria-hidden="true"
                                  />
                                  <span>{certificate.achievement}</span>
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Description */}
                          {certificate.description && (
                            <p className="mt-4 max-w-4xl text-[15px] leading-[1.72] text-[#CBBAC0] sm:text-[15.5px]">
                              {certificate.description}
                            </p>
                          )}

                          {/* Structured unboxed metadata grid */}
                          <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-[#B76E79]/20 pt-5 text-[14px] sm:grid-cols-2 lg:grid-cols-4">
                            {certificate.issueDate && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Issue Date
                                </dt>
                                <dd className="mt-1 font-mono text-[13.5px] tabular-nums text-[#E7B8A8]">
                                  {certificate.issueDate}
                                </dd>
                              </div>
                            )}
                            {certificate.score && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Assessment Score
                                </dt>
                                <dd className="mt-1 font-mono text-[13.5px] font-semibold tabular-nums text-[#F4EAE3]">
                                  {certificate.score}
                                </dd>
                              </div>
                            )}
                            {certificate.nsqfLevel && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  NSQF Level
                                </dt>
                                <dd className="mt-1 font-mono text-[13.5px] tabular-nums text-[#F1E5DC]/92">
                                  Level {certificate.nsqfLevel}
                                </dd>
                              </div>
                            )}
                            {certificate.credentialId && (
                              <div>
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Credential ID
                                </dt>
                                <dd className="mt-1 font-mono text-[13.5px] tabular-nums text-[#F1E5DC]/92 break-all">
                                  {certificate.credentialId}
                                </dd>
                              </div>
                            )}
                            {certificate.skills && certificate.skills.length > 0 && (
                              <div className="sm:col-span-2 lg:col-span-4">
                                <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  Skills
                                </dt>
                                <dd className="mt-1 text-[#F1E5DC]/92">
                                  {certificate.skills.join(' · ')}
                                </dd>
                              </div>
                            )}
                          </dl>
                        </div>

                        {/* Actions footer */}
                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#B76E79]/20 pt-4">
                          <div className="flex flex-wrap items-center gap-3">
                            {certActionHref && (
                              <a
                                href={certActionHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group/btn inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-6 py-2.5 text-[14px] font-semibold text-[#1A060F] shadow-[0_10px_24px_-10px_rgba(183,110,121,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-105 whitespace-nowrap"
                              >
                                <span>View Certificate</span>
                                <ExternalLink
                                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                                  aria-hidden="true"
                                />
                              </a>
                            )}
                            {hasPdf && (
                              <button
                                type="button"
                                onClick={() => onPreviewCertificate(certificate)}
                                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D9A0A7]/42 bg-[#220914]/65 px-5 py-2.5 text-[13.5px] font-medium text-[#F1E5DC] transition-colors hover:border-[#E7B8A8] hover:bg-[#390D20]/75 whitespace-nowrap"
                              >
                                <FileText className="h-4 w-4 text-[#E7B8A8]" aria-hidden="true" />
                                <span>Preview PDF</span>
                              </button>
                            )}
                          </div>

                          {certificate.fileSizeBytes > 0 && (
                            <span className="font-mono text-[12px] tabular-nums text-[#CBBAC0]">
                              {certificate.fileName} · {formatFileSize(certificate.fileSizeBytes)}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : isFeaturedWorkshopCard ? (
                      <div
                        className={`relative grid h-full grid-cols-1 gap-6 ${
                          hasImage ? 'md:grid-cols-12 md:items-center' : ''
                        }`}
                      >
                        <div
                          className={`flex h-full flex-col justify-between ${
                            hasImage ? 'md:col-span-7' : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-start gap-3">
                              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E7B8A8]/38 bg-[#3D0F22]/85 text-[#E7B8A8]">
                                <Icon className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                  <span>{certificate.category}</span>
                                  {certificate.level && (
                                    <>
                                      <span aria-hidden="true" className="text-[#B76E79]/55">
                                        ·
                                      </span>
                                      <span className="tracking-normal text-[#CBBAC0]">
                                        {certificate.level}
                                      </span>
                                    </>
                                  )}
                                </p>
                                {certificate.completionDate && (
                                  <p className="mt-0.5 font-mono text-[12.5px] tabular-nums text-[#E7B8A8]">
                                    Completed {certificate.completionDate}
                                  </p>
                                )}
                              </div>
                            </div>

                            <h3 className="mt-4 font-editorial text-[22.5px] font-semibold leading-[1.22] text-[#F4EAE3] sm:text-[25px]">
                              {certificate.title}
                            </h3>

                            <p className="mt-1.5 text-[15px] font-medium text-[#E7B8A8]">
                              {certificate.issuer}
                            </p>

                            {certificate.achievement && (
                              <p className="mt-2.5 text-[14.5px] font-medium text-[#F1E5DC]/92">
                                {certificate.achievement}
                              </p>
                            )}

                            {certificate.description && (
                              <p className="mt-3 text-[14.5px] leading-[1.68] text-[#CBBAC0]">
                                {certificate.description}
                              </p>
                            )}

                            <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3.5 border-t border-[#B76E79]/20 pt-4 text-[13.5px] sm:grid-cols-2">
                              {certificate.completionDate && (
                                <div>
                                  <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Completion Date
                                  </dt>
                                  <dd className="mt-1 font-mono text-[13px] tabular-nums text-[#E7B8A8]">
                                    {certificate.completionDate}
                                  </dd>
                                </div>
                              )}
                              {certificate.program && (
                                <div>
                                  <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Program
                                  </dt>
                                  <dd className="mt-1 text-[#F1E5DC]/92">{certificate.program}</dd>
                                </div>
                              )}
                              {certificate.issueDate && (
                                <div>
                                  <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Issue Date
                                  </dt>
                                  <dd className="mt-1 font-mono text-[13px] tabular-nums text-[#F1E5DC]/92">
                                    {certificate.issueDate}
                                  </dd>
                                </div>
                              )}
                              {certificate.keyAreas && certificate.keyAreas.length > 0 && (
                                <div className="sm:col-span-2">
                                  <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Key Areas
                                  </dt>
                                  <dd className="mt-1 leading-[1.6] text-[#F1E5DC]/92">
                                    {certificate.keyAreas.join(' · ')}
                                  </dd>
                                </div>
                              )}
                              {certificate.skills && certificate.skills.length > 0 && (
                                <div className="sm:col-span-2">
                                  <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Skills
                                  </dt>
                                  <dd className="mt-1 leading-[1.6] text-[#F1E5DC]/92">
                                    {certificate.skills.join(' · ')}
                                  </dd>
                                </div>
                              )}
                              {certificate.toolsUsed && certificate.toolsUsed.length > 0 && (
                                <div className="sm:col-span-2">
                                  <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Tools Used
                                  </dt>
                                  <dd className="mt-1 leading-[1.6] text-[#F1E5DC]/92">
                                    {certificate.toolsUsed.join(' · ')}
                                  </dd>
                                </div>
                              )}
                              {certificate.outcome && (
                                <div className="sm:col-span-2">
                                  <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Outcome
                                  </dt>
                                  <dd className="mt-1 leading-[1.6] text-[#F1E5DC]/92">
                                    {certificate.outcome}
                                  </dd>
                                </div>
                              )}
                              {certificate.credentialId && (
                                <div>
                                  <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Credential ID
                                  </dt>
                                  <dd className="mt-1 font-mono text-[13px] tabular-nums text-[#F1E5DC]/92 break-all">
                                    {certificate.credentialId}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          </div>

                          {(certificate.verifyUrl || certActionHref) && (
                            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#B76E79]/20 pt-4">
                              {certificate.verifyUrl ? (
                                <>
                                  <a
                                    href={certificate.verifyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group/btn inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-5 py-2 text-[13.5px] font-semibold text-[#1A060F] shadow-[0_10px_24px_-10px_rgba(183,110,121,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-105 whitespace-nowrap"
                                  >
                                    <span>Verify Certificate</span>
                                    <ExternalLink
                                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                                      aria-hidden="true"
                                    />
                                  </a>
                                  {hasPdf && (
                                    <button
                                      type="button"
                                      onClick={() => onPreviewCertificate(certificate)}
                                      className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D9A0A7]/42 bg-[#220914]/65 px-5 py-2 text-[13.5px] font-medium text-[#F1E5DC] transition-colors hover:border-[#E7B8A8] hover:bg-[#390D20]/75 whitespace-nowrap"
                                    >
                                      <FileText className="h-4 w-4 text-[#E7B8A8]" aria-hidden="true" />
                                      <span>Preview PDF</span>
                                    </button>
                                  )}
                                  {hasPdf && certificate.pdfUrl && (
                                    <a
                                      href={certificate.pdfUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#E7B8A8] transition-colors hover:text-[#F4EAE3] whitespace-nowrap"
                                    >
                                      <span>View Certificate PDF</span>
                                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                  )}
                                </>
                              ) : (
                                <a
                                  href={certActionHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group/btn inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-5 py-2 text-[13.5px] font-semibold text-[#1A060F] shadow-[0_10px_24px_-10px_rgba(183,110,121,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-105 whitespace-nowrap"
                                >
                                  <span>View Certificate</span>
                                  <ExternalLink
                                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                                    aria-hidden="true"
                                  />
                                </a>
                              )}
                            </div>
                          )}
                        </div>

                        {certificate.imageUrl && (
                          <div className="md:col-span-5">
                            <a
                              href={certActionHref || certificate.imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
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

                          {certificate.description && (
                            <p className="mt-3 text-[13.5px] leading-[1.62] text-[#CBBAC0]">
                              {certificate.description}
                            </p>
                          )}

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
                              rel="noopener noreferrer"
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
