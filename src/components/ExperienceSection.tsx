import {
  Briefcase,
  Building2,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  Monitor,
  Sparkles,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {CertificateItem, ExperienceItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
  certificates?: CertificateItem[];
  onPreviewCertificate?: (cert: CertificateItem) => void;
}

type ExperienceFilter = 'all' | 'internships' | 'learning';

function isLearningRecord(item: ExperienceItem): boolean {
  return item.employmentType === 'Training' || item.employmentType === 'Volunteer';
}

function getCategoryLabel(item: ExperienceItem): string {
  if (item.employmentType === 'Training') return 'Learning & Professional Development';
  return item.employmentType || 'Experience';
}

function getMonogram(org: string): string {
  const words = org
    .replace(/[—–-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0 && !/^(and|of|the|for)$/i.test(w));
  if (words.length === 0) return 'EX';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatDisplayDate(value?: string): string {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return value.trim();
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function resolvePeriodLabel(item: ExperienceItem): string {
  if (item.period && item.period.trim() && item.period.trim().toLowerCase() !== 'pending verification') {
    return item.period.trim();
  }
  const start = formatDisplayDate(item.startDate);
  const end = formatDisplayDate(item.endDate);
  if (start && end) return `${start} – ${end}`;
  if (start && item.status === 'Ongoing') return `${start} – Present`;
  if (start) return start;
  return item.period?.trim() || 'Dates pending verification';
}

function findRelatedCertificates(
  item: ExperienceItem,
  certificates: CertificateItem[]
): CertificateItem[] {
  if (isLearningRecord(item)) return [];
  const orgTokens = item.organization
    .toLowerCase()
    .split(/[\s—–-]+/)
    .filter((t) => t.length >= 5);
  if (orgTokens.length === 0) return [];
  return certificates.filter((cert) => {
    if (cert.category && cert.category !== 'Internship Experience') return false;
    const issuerLower = cert.issuer.toLowerCase();
    return orgTokens.some((token) => issuerLower.includes(token));
  });
}

function toPreviewCertItem(item: ExperienceItem): CertificateItem {
  return {
    id: `exp-doc-${item.id}`,
    title: `${item.organization} — Supporting Document`,
    issuer: item.organization,
    issueDate: item.endDate || item.startDate,
    fileName: item.documentFileName || `${item.organization.replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`,
    fileSizeBytes: 0,
    pdfUrl: item.documentUrl,
    order: item.order,
    published: item.published,
    pendingPdf: !item.documentUrl,
  };
}

export function ExperienceSection({
  experience,
  certificates = [],
  onPreviewCertificate,
}: ExperienceSectionProps) {
  const [filter, setFilter] = useState<ExperienceFilter>('all');

  const {internshipCount, learningCount} = useMemo(() => {
    let internships = 0;
    let learning = 0;
    for (const item of experience) {
      if (isLearningRecord(item)) learning += 1;
      else internships += 1;
    }
    return {internshipCount: internships, learningCount: learning};
  }, [experience]);

  const showFilter = internshipCount > 0 && learningCount > 0;

  const visibleItems = useMemo(() => {
    if (filter === 'all') return experience;
    if (filter === 'learning') return experience.filter(isLearningRecord);
    return experience.filter((item) => !isLearningRecord(item));
  }, [experience, filter]);

  return (
    <section
      id="experience"
      className="relative overflow-x-clip px-6 py-14 md:px-10 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <SectionDivider />

        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
              <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">
                Career Journey
              </p>
            </div>
            <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
              Experience —{' '}
              <span className="italic font-medium text-rose-metallic">My Professional Journey</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
              An overview of my practical development experience, internships, technical exposure
              and continuous professional learning.
            </p>
          </div>

          {showFilter && (
            <div
              role="tablist"
              aria-label="Filter experience by category"
              className="flex items-center gap-5 border-b border-[#B76E79]/24 pb-2 text-[14px] font-medium shrink-0"
            >
              {(
                [
                  {id: 'all', label: `All (${experience.length})`},
                  {id: 'internships', label: `Internships (${internshipCount})`},
                  {id: 'learning', label: `Learning (${learningCount})`},
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`relative -mb-[9px] cursor-pointer pb-2 whitespace-nowrap transition-colors ${
                      active ? 'text-[#E7B8A8]' : 'text-[#B9A9AF] hover:text-[#F1E5DC]'
                    }`}
                  >
                    {tab.label}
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
          )}
        </Reveal>

        {experience.length === 0 ? (
          <Reveal variant="scale" delayMs={80} className="mt-12">
            <div className="surface-glass rounded-2xl p-10">
              <p className="text-sm leading-[1.68] text-[#B9A9AF]">
                No experience records are published yet.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="relative mt-11 pl-8 sm:pl-12">
            {/* Vertical brushed Rose Gold timeline spine */}
            <div
              aria-hidden="true"
              className="absolute bottom-3 left-2.5 top-3 w-px bg-gradient-to-b from-[#E7B8A8] via-[#B76E79]/60 to-transparent sm:left-3.5"
            />

            <div className="space-y-7">
              {visibleItems.map((item, idx) => {
                const isLearning = isLearningRecord(item);
                const categoryLabel = getCategoryLabel(item);
                const periodLabel = resolvePeriodLabel(item);
                const isOngoing = item.status === 'Ongoing';
                const isCompleted = item.status === 'Completed';
                const relatedCerts = findRelatedCertificates(item, certificates);
                const hasCertificateMetadata = Boolean(
                  item.certificateProvider ||
                    item.internshipType ||
                    item.program ||
                    item.duration ||
                    item.projectTitle ||
                    item.domain ||
                    item.performance ||
                    item.certificateIssueDate ||
                    item.certificateNumber ||
                    item.certificateTitle
                );
                const hasDetails =
                  (item.responsibilities?.length ?? 0) > 0 ||
                  (item.technologies?.length ?? 0) > 0 ||
                  (item.skillsDeveloped?.length ?? 0) > 0 ||
                  (item.achievements?.length ?? 0) > 0 ||
                  hasCertificateMetadata;
                const isPendingDates = periodLabel.toLowerCase().includes('pending verification');

                return (
                  <Reveal key={item.id} variant="right" delayMs={idx * 90}>
                    <div className="relative">
                      {/* Timeline node — diamond for Internships/Roles, ring for Learning & Development */}
                      {isLearning ? (
                        <span
                          aria-hidden="true"
                          className="absolute -left-[27px] top-9 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#D9A0A7] bg-[#16060D] shadow-[0_0_16px_rgba(217,160,167,0.45)] sm:-left-[41px]"
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isOngoing ? 'bg-[#E7B8A8]' : 'bg-[#D9A0A7]/70'
                            }`}
                          />
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="absolute -left-[26px] top-9 h-3.5 w-3.5 rotate-45 border border-[#E7B8A8] bg-[#2D0A18] shadow-[0_0_18px_rgba(231,184,168,0.38)] sm:-left-[40px]"
                        />
                      )}

                      <TiltCard maxTilt={2.2} className="rounded-2xl">
                        <article
                          className={`surface-glass group relative overflow-hidden rounded-2xl p-6 sm:p-8 transition-colors duration-300 ${
                            isLearning
                              ? 'border-[#D9A0A7]/28 bg-gradient-to-br from-[#1F0813]/92 via-[#18060E]/92 to-[#14050B]/92 hover:border-[#E7B8A8]/48'
                              : 'hover:border-[#D9A0A7]/48'
                          }`}
                        >
                          {/* Subtle top metallic highlight edge */}
                          <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
                              isLearning ? 'via-[#D9A0A7]/45' : 'via-[#E7B8A8]/55'
                            } to-transparent`}
                          />

                          {/* Header row: Organization identity + Dates & Status */}
                          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex min-w-0 items-start gap-4">
                              {/* Organization Logo or refined Monogram */}
                              <div
                                className={`flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-xl border ${
                                  isLearning
                                    ? 'border-[#D9A0A7]/32 bg-[#2B0C1A]/85 text-[#D9A0A7]'
                                    : 'border-[#E7B8A8]/30 bg-[#350D1E]/85 text-[#E7B8A8]'
                                }`}
                              >
                                {item.logoUrl ? (
                                  <img
                                    src={item.logoUrl}
                                    alt={`${item.organization} logo`}
                                    className="h-full w-full object-contain bg-[#F1E5DC]/5 p-1.5"
                                    loading="lazy"
                                  />
                                ) : (
                                  <span className="font-editorial text-lg font-semibold tracking-wide">
                                    {getMonogram(item.organization)}
                                  </span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium tracking-[0.04em]">
                                  <span className="inline-flex items-center gap-1.5 text-[#E7B8A8]">
                                    {isLearning ? (
                                      <GraduationCap className="h-4 w-4" aria-hidden={true} />
                                    ) : (
                                      <Briefcase className="h-4 w-4" aria-hidden={true} />
                                    )}
                                    {categoryLabel}
                                  </span>
                                  {isLearning && (
                                    <span className="tracking-normal text-[#CBBAC0]">
                                      · Learning Program (Not Employment)
                                    </span>
                                  )}
                                </p>

                                <h3 className="mt-1.5 font-editorial text-[24px] font-semibold leading-[1.18] text-[#F4EAE3] sm:text-[26px]">
                                  {item.organization}
                                </h3>

                                <p className="mt-1 text-[15.5px] font-medium text-[#E7B8A8]">
                                  {item.role}
                                </p>
                              </div>
                            </div>

                            {/* Date, Status, Location & Mode metadata rail */}
                            <div className="flex flex-col gap-1.5 text-[13.5px] sm:items-end sm:text-right shrink-0">
                              <p
                                className={`inline-flex items-center gap-1.5 font-mono tabular-nums ${
                                  isPendingDates ? 'text-[#CBBAC0]' : 'text-[#E7B8A8]'
                                }`}
                              >
                                <Calendar className="h-4 w-4 shrink-0 text-[#D9A0A7]" aria-hidden={true} />
                                <span>{periodLabel}</span>
                              </p>

                              {item.status && (
                                isOngoing ? (
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7B8A8]/55 bg-gradient-to-r from-[#4A142B]/85 to-[#2D0A18]/90 px-3 py-0.5 font-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#F4EAE3] shadow-[0_0_20px_-6px_rgba(231,184,168,0.45)]">
                                    <span
                                      aria-hidden="true"
                                      className="h-1.5 w-1.5 rounded-full bg-[#E7B8A8]"
                                    />
                                    {item.status}
                                  </span>
                                ) : (
                                  <p
                                    className={`font-medium ${
                                      isCompleted ? 'text-[#A8DFC1]' : 'text-[#CBBAC0]'
                                    }`}
                                  >
                                    {item.status}
                                  </p>
                                )
                              )}

                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#CBBAC0] sm:justify-end">
                                {item.location && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5 text-[#D9A0A7]" aria-hidden={true} />
                                    {item.location}
                                  </span>
                                )}
                                {item.mode && (
                                  <span className="inline-flex items-center gap-1">
                                    <Monitor className="h-3.5 w-3.5 text-[#D9A0A7]" aria-hidden={true} />
                                    {item.mode}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Description / Summary */}
                          {item.summary && (
                            <p className="mt-5 max-w-3xl text-[16px] leading-[1.7] text-[#CBBAC0] sm:text-[16.5px]">
                              {item.summary}
                            </p>
                          )}

                          {/* Verified Internship & Certificate Metadata (unboxed definition list) */}
                          {hasCertificateMetadata && (
                            <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-[#B76E79]/18 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                              {item.program && (
                                <div>
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Program
                                  </dt>
                                  <dd className="mt-1 text-[15px] text-[#F4EAE3]">
                                    {item.program}
                                  </dd>
                                </div>
                              )}
                              {item.duration && (
                                <div>
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Duration
                                  </dt>
                                  <dd className="mt-1 text-[15px] text-[#F1E5DC]/92">
                                    {item.duration}
                                  </dd>
                                </div>
                              )}
                              {item.performance && (
                                <div>
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Performance
                                  </dt>
                                  <dd className="mt-1 font-semibold text-rose-metallic text-[15px]">
                                    {item.performance}
                                  </dd>
                                </div>
                              )}
                              {item.certificateProvider && (
                                <div>
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Industry Partner
                                  </dt>
                                  <dd className="mt-1 text-[15px] text-[#F1E5DC]/92">
                                    {item.certificateProvider}
                                  </dd>
                                </div>
                              )}
                              {item.internshipType && (
                                <div>
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Internship Type
                                  </dt>
                                  <dd className="mt-1 text-[15px] text-[#F1E5DC]/92">
                                    {item.internshipType}
                                  </dd>
                                </div>
                              )}
                              {item.domain && (
                                <div>
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Domain
                                  </dt>
                                  <dd className="mt-1 text-[15px] text-[#F1E5DC]/92">
                                    {item.domain}
                                  </dd>
                                </div>
                              )}
                              {item.projectTitle && (
                                <div className="sm:col-span-2">
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Project Title
                                  </dt>
                                  <dd className="mt-1 text-[15px] text-[#F4EAE3]">
                                    {item.projectTitle}
                                  </dd>
                                </div>
                              )}
                              {item.certificateIssueDate && (
                                <div>
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Certificate Issue Date
                                  </dt>
                                  <dd className="mt-1 font-mono text-[14px] tabular-nums text-[#E7B8A8]">
                                    {item.certificateIssueDate}
                                  </dd>
                                </div>
                              )}
                              {item.certificateNumber && (
                                <div>
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Certificate Number
                                  </dt>
                                  <dd className="mt-1 font-mono text-[14px] tabular-nums text-[#F1E5DC]/92">
                                    {item.certificateNumber}
                                  </dd>
                                </div>
                              )}
                              {item.certificateTitle && (
                                <div className="sm:col-span-2">
                                  <dt className="text-[12.5px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                                    Certificate
                                  </dt>
                                  <dd className="mt-1 text-[15px] text-[#F1E5DC]/92">
                                    {item.certificateTitle}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          )}

                          {/* Responsibilities & Achievements columns */}
                          {((item.responsibilities?.length ?? 0) > 0 ||
                            (item.achievements?.length ?? 0) > 0) && (
                            <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#B76E79]/18 pt-5 lg:grid-cols-2">
                              {item.responsibilities && item.responsibilities.length > 0 && (
                                <div>
                                  <p className="text-xs font-medium tracking-[0.08em] text-[#D9A0A7]">
                                    {isLearning ? 'Focus Areas & Coursework' : 'Responsibilities'}
                                  </p>
                                  <ul className="mt-2.5 space-y-2 text-sm leading-[1.65] text-[#F1E5DC]/85">
                                    {item.responsibilities.map((entry, index) => (
                                      <li key={`${entry}-${index}`} className="flex gap-3">
                                        <span
                                          aria-hidden="true"
                                          className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#B76E79]"
                                        />
                                        <span>{entry}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {item.achievements && item.achievements.length > 0 && (
                                <div>
                                  <p className="flex items-center gap-1.5 text-xs font-medium tracking-[0.08em] text-[#E7B8A8]">
                                    <Sparkles className="h-3 w-3" aria-hidden={true} />
                                    Verified Achievements
                                  </p>
                                  <ul className="mt-2.5 space-y-2 text-sm leading-[1.65] text-[#F1E5DC]/85">
                                    {item.achievements.map((entry, index) => (
                                      <li key={`${entry}-${index}`} className="flex gap-3">
                                        <span
                                          aria-hidden="true"
                                          className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#E7B8A8]"
                                        />
                                        <span>{entry}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Technologies Used & Skills Developed (concise inline text, zero badge clutter) */}
                          {((item.technologies?.length ?? 0) > 0 ||
                            (item.skillsDeveloped?.length ?? 0) > 0) && (
                            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[#B76E79]/20 pt-5 sm:grid-cols-2">
                              {item.technologies && item.technologies.length > 0 && (
                                <div>
                                  <dt className="text-[13px] font-medium tracking-[0.06em] text-[#E7B8A8]">
                                    Technologies Used
                                  </dt>
                                  <dd className="mt-1.5 text-[14.5px] leading-[1.68] text-[#F1E5DC]/90">
                                    {item.technologies.join(' · ')}
                                  </dd>
                                </div>
                              )}
                              {item.skillsDeveloped && item.skillsDeveloped.length > 0 && (
                                <div>
                                  <dt className="text-[13px] font-medium tracking-[0.06em] text-[#E7B8A8]">
                                    Skills Developed
                                  </dt>
                                  <dd className="mt-1.5 text-[14.5px] leading-[1.68] text-[#F1E5DC]/90">
                                    {item.skillsDeveloped.join(' · ')}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          )}

                          {/* Supporting Certificate / Document footer */}
                          {(item.documentUrl ||
                            relatedCerts.length > 0 ||
                            (!isLearning && (hasCertificateMetadata || !hasDetails))) && (
                            <div className="mt-6 flex flex-col gap-3 border-t border-[#B76E79]/16 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                              <div className="flex flex-wrap items-center gap-4 text-xs">
                                {item.documentUrl && (
                                  <a
                                    href={item.documentUrl}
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

                                {item.documentUrl && item.documentType === 'pdf' && onPreviewCertificate && (
                                  <button
                                    type="button"
                                    onClick={() => onPreviewCertificate(toPreviewCertItem(item))}
                                    className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D9A0A7]/42 bg-[#220914]/65 px-5 py-2 text-[13.5px] font-medium text-[#F1E5DC] transition-colors hover:border-[#E7B8A8] hover:bg-[#390D20]/75 whitespace-nowrap"
                                  >
                                    <FileText className="h-4 w-4 text-[#E7B8A8]" aria-hidden={true} />
                                    <span>Preview PDF</span>
                                  </button>
                                )}

                                {item.documentUrl && item.documentType === 'pdf' && (
                                  <a
                                    href={item.documentUrl}
                                    download={
                                      item.documentFileName ||
                                      `${item.organization.replace(/\s+/g, '_')}_Certificate.pdf`
                                    }
                                    className="inline-flex items-center gap-1.5 font-medium text-[#D9A0A7] hover:text-[#F1E5DC] transition-colors whitespace-nowrap"
                                  >
                                    <Download className="h-3.5 w-3.5" aria-hidden={true} />
                                    <span>Download PDF</span>
                                  </a>
                                )}

                                {!item.documentUrl &&
                                  relatedCerts.map((cert) =>
                                    cert.pdfUrl && onPreviewCertificate ? (
                                      <button
                                        key={cert.id}
                                        type="button"
                                        onClick={() => onPreviewCertificate(cert)}
                                        className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors"
                                      >
                                        <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />
                                        <span>Related Certificate: {cert.title}</span>
                                      </button>
                                    ) : (
                                      <span
                                        key={cert.id}
                                        className="inline-flex items-center gap-1.5 text-[13.5px] text-[#CBBAC0]"
                                      >
                                        <Building2 className="h-4 w-4 shrink-0 text-[#D9A0A7]" aria-hidden={true} />
                                        <span>
                                          Related verified record: {cert.title} (PDF pending upload)
                                        </span>
                                      </span>
                                    )
                                  )}
                              </div>

                              {!item.documentUrl && relatedCerts.length === 0 && (
                                <p className="text-[13px] text-[#CBBAC0]/90">
                                  {hasCertificateMetadata
                                    ? 'Verified certificate details recorded — PDF file pending upload.'
                                    : 'Certificate & detailed deliverables pending verification.'}
                                </p>
                              )}
                            </div>
                          )}
                        </article>
                      </TiltCard>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
