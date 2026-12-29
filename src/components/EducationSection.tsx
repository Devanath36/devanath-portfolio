import {Award, Building2, ExternalLink, GraduationCap, MapPin} from 'lucide-react';
import type {EducationItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface EducationSectionProps {
  education: EducationItem[];
}

interface ParsedEducationMeta {
  status: 'Currently Pursuing' | 'Completed' | 'Pending Verification' | '';
  affiliation: {name: string; url: string} | null;
  percentage: string;
  cleanSummary: string;
}

const UNIVERSITY_OF_MADRAS_URL = 'https://www.universitymadras.com/';

function parseEducationMeta(item: EducationItem): ParsedEducationMeta {
  const rawSummary = item.summary ?? '';
  const periodLower = (item.period ?? '').toLowerCase();
  const summaryLower = rawSummary.toLowerCase();

  let status: ParsedEducationMeta['status'] = '';
  if (periodLower.includes('present') || summaryLower.includes('currently pursuing')) {
    status = 'Currently Pursuing';
  } else if (
    summaryLower.includes('status: completed') ||
    summaryLower.includes('completed') ||
    /percentage\s*[:\-]?\s*\d/i.test(rawSummary)
  ) {
    status = 'Completed';
  } else if (summaryLower.includes('pending verification')) {
    status = 'Pending Verification';
  }

  const affiliation = summaryLower.includes('university of madras')
    ? {name: 'University of Madras', url: UNIVERSITY_OF_MADRAS_URL}
    : null;

  const percentageMatch = rawSummary.match(/percentage\s*[:\-]?\s*(\d{1,3}(?:\.\d+)?%)/i);
  const percentage = percentageMatch ? percentageMatch[1] : '';

  // Remove tokens already surfaced as structured metadata so card copy stays crisp
  const cleanSummary = rawSummary
    .replace(/affiliated\s+(?:with|:)\s*university of madras\s*\.?/gi, '')
    .replace(/status\s*:\s*(?:currently pursuing|completed|pending verification)\s*\.?/gi, '')
    .replace(/percentage\s*[:\-]?\s*\d{1,3}(?:\.\d+)?%\s*\.?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return {status, affiliation, percentage, cleanSummary};
}

export function EducationSection({education}: EducationSectionProps) {
  return (
    <section
      id="education"
      className="relative overflow-x-clip px-6 py-14 md:px-10 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <SectionDivider />

        <Reveal>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
            <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">Academics</p>
          </div>
          <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
            Education —{' '}
            <span className="italic font-medium text-rose-metallic">My Academic Journey</span>
          </h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
            Verified qualifications, institutions, and academic milestones. Records awaiting source
            documents are transparently noted.
          </p>
        </Reveal>

        {education.length === 0 ? (
          <Reveal variant="scale" delayMs={80} className="mt-10">
            <div className="surface-glass rounded-2xl p-10">
              <p className="text-[16px] leading-[1.68] text-[#CBBAC0]">
                Education records will appear here once published.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="relative mt-11 pl-8 sm:pl-12">
            {/* Vertical Rose Gold Timeline Spine */}
            <div
              aria-hidden="true"
              className="absolute bottom-3 left-2.5 top-3 w-px bg-gradient-to-b from-[#E7B8A8] via-[#B76E79]/55 to-transparent sm:left-3.5"
            />

            <div className="space-y-7">
              {education.map((item, idx) => {
                const meta = parseEducationMeta(item);
                const isPursuing = meta.status === 'Currently Pursuing';
                const isCompleted = meta.status === 'Completed';

                return (
                  <Reveal key={item.id} variant="right" delayMs={idx * 85}>
                    <article className="relative">
                      {/* Sculpted Rose Gold Diamond Node on Timeline */}
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[27px] top-8 flex h-3.5 w-3.5 rotate-45 items-center justify-center border transition-transform duration-300 sm:-left-[39px] ${
                          isPursuing
                            ? 'border-[#F1E5DC] bg-[#B76E79] shadow-[0_0_16px_rgba(231,184,168,0.55)]'
                            : isCompleted
                              ? 'border-[#E7B8A8] bg-[#390D20]'
                              : 'border-[#B76E79]/70 bg-[#1B0610]'
                        }`}
                      >
                        {isPursuing && <span className="h-1 w-1 bg-[#F1E5DC]" />}
                      </span>

                      <TiltCard
                        maxTilt={2.2}
                        className={`surface-glass rounded-2xl p-6 sm:p-8 hover:border-[#D9A0A7]/46 ${
                          isPursuing ? 'border-[#D9A0A7]/38' : ''
                        }`}
                      >
                        {/* Header row: Degree, Specialization, Period & Status */}
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex items-start gap-4">
                            <span
                              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                                isPursuing
                                  ? 'border-[#E7B8A8]/45 bg-[#641A36]/65 text-[#F1E5DC]'
                                  : 'border-[#B76E79]/30 bg-[#390D20]/60 text-[#E7B8A8]'
                              }`}
                            >
                              <GraduationCap className="h-5 w-5" aria-hidden="true" />
                            </span>

                            <div>
                              <h3 className="font-editorial text-[24px] font-semibold leading-snug text-[#F4EAE3] sm:text-[26px]">
                                {item.degree}
                              </h3>
                              {item.department && (
                                <p className="mt-1 text-[15px] font-medium text-[#E7B8A8]">
                                  {item.department.toLowerCase().startsWith('department ')
                                    ? `Department: ${item.department}`
                                    : `Specialization: ${item.department}`}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col items-start gap-1.5 sm:items-end shrink-0">
                            <p className="font-mono text-[13.5px] font-medium tabular-nums text-[#E7B8A8]">
                              {item.period}
                            </p>
                            {meta.status && (
                              <p
                                className={`text-[13px] font-medium tracking-[0.04em] ${
                                  isPursuing
                                    ? 'text-[#F4EAE3]'
                                    : isCompleted
                                      ? 'text-[#D9A0A7]'
                                      : 'text-[#CBBAC0]'
                                }`}
                              >
                                {meta.status}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Institution, University Affiliation & Location */}
                        <div className="mt-5 flex flex-col gap-2.5 border-t border-[#B76E79]/20 pt-5 text-[15px] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
                          <p className="inline-flex items-center gap-2 font-medium text-[#F4EAE3]">
                            <Building2 className="h-4 w-4 shrink-0 text-[#D9A0A7]" aria-hidden="true" />
                            <span>{item.institution}</span>
                          </p>

                          {meta.affiliation && (
                            <a
                              href={meta.affiliation.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#E7B8A8] transition-colors hover:text-[#F8EEE7]"
                            >
                              <span>Affiliated: {meta.affiliation.name}</span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            </a>
                          )}

                          {item.location && (
                            <p className="inline-flex items-center gap-1.5 text-[14px] text-[#CBBAC0]">
                              <MapPin className="h-4 w-4 shrink-0 text-[#D9A0A7]" aria-hidden="true" />
                              <span>{item.location}</span>
                            </p>
                          )}
                        </div>

                        {/* Verified Academic Percentage (only shown when present in record) */}
                        {meta.percentage && (
                          <div className="mt-4 inline-flex items-center gap-2 text-[14px] text-[#F4EAE3]">
                            <Award className="h-4 w-4 text-[#E7B8A8]" aria-hidden="true" />
                            <span>Percentage:</span>
                            <span className="font-mono font-medium tabular-nums text-[#E7B8A8]">
                              {meta.percentage}
                            </span>
                          </div>
                        )}

                        {meta.cleanSummary && (
                          <p className="mt-3.5 max-w-2xl text-[15.5px] leading-[1.7] text-[#CBBAC0]">
                            {meta.cleanSummary}
                          </p>
                        )}

                        {item.coursework && item.coursework.length > 0 && (
                          <p className="mt-5 border-t border-[#B76E79]/18 pt-4 text-[13.5px] tracking-[0.02em] text-[#E7B8A8]">
                            Coursework: {item.coursework.join(' · ')}
                          </p>
                        )}
                      </TiltCard>
                    </article>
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
