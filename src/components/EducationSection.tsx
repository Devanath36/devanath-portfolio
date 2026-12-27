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
      className="relative overflow-x-clip px-6 py-24 md:px-10 md:py-32"
    >
      {/* Subtle 3D Atmospheric Burgundy + Rose Gold backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute right-[-6%] top-[20%] h-[420px] w-[420px] rounded-full opacity-35 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(100,26,54,0.72) 0%, rgba(57,13,32,0.28) 52%, transparent 76%)',
          }}
        />
        <div
          className="absolute left-[-8%] bottom-[10%] h-[360px] w-[360px] rounded-full opacity-22 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(183,110,121,0.4) 0%, rgba(57,13,32,0.12) 55%, transparent 78%)',
          }}
        />
      </div>

      <div className="mx-auto max-w-6xl">
        <SectionDivider />

        <Reveal>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
            <p className="text-xs font-medium tracking-[0.18em] text-[#D9A0A7]">Academics</p>
          </div>
          <h2 className="mt-4 font-editorial text-4xl font-semibold leading-[1.08] tracking-[-0.015em] text-[#F1E5DC] sm:text-5xl">
            Education —{' '}
            <span className="italic font-medium text-rose-metallic">My Academic Journey</span>
          </h2>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.74] text-[#B9A9AF]">
            Verified qualifications, institutions, and academic milestones from the connected
            portfolio database. Records awaiting source documents are transparently noted.
          </p>
        </Reveal>

        {education.length === 0 ? (
          <Reveal variant="scale" delayMs={80} className="mt-12">
            <div className="surface-glass rounded-2xl p-10">
              <p className="text-sm leading-[1.68] text-[#B9A9AF]">
                Education records will appear here once published.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="relative mt-16 pl-8 sm:pl-12">
            {/* Vertical Rose Gold Timeline Spine */}
            <div
              aria-hidden="true"
              className="absolute bottom-3 left-2.5 top-3 w-px bg-gradient-to-b from-[#E7B8A8] via-[#B76E79]/55 to-transparent sm:left-3.5"
            />

            <div className="space-y-9">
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
                              <h3 className="font-editorial text-2xl font-semibold leading-snug text-[#F1E5DC] sm:text-[1.7rem]">
                                {item.degree}
                              </h3>
                              {item.department && (
                                <p className="mt-1 text-sm font-medium text-[#E7B8A8]">
                                  Specialization: {item.department}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col items-start gap-1.5 sm:items-end shrink-0">
                            <p className="font-mono text-xs font-medium tabular-nums text-[#E7B8A8]">
                              {item.period}
                            </p>
                            {meta.status && (
                              <p
                                className={`text-[11px] font-medium tracking-[0.08em] ${
                                  isPursuing
                                    ? 'text-[#F1E5DC]'
                                    : isCompleted
                                      ? 'text-[#D9A0A7]'
                                      : 'text-[#B9A9AF]'
                                }`}
                              >
                                {meta.status}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Institution, University Affiliation & Location */}
                        <div className="mt-6 flex flex-col gap-2.5 border-t border-[#B76E79]/18 pt-5 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
                          <p className="inline-flex items-center gap-2 font-medium text-[#F1E5DC]/94">
                            <Building2 className="h-4 w-4 shrink-0 text-[#D9A0A7]" aria-hidden="true" />
                            <span>{item.institution}</span>
                          </p>

                          {meta.affiliation && (
                            <a
                              href={meta.affiliation.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E7B8A8] transition-colors hover:text-[#F1E5DC]"
                            >
                              <span>Affiliated: {meta.affiliation.name}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                            </a>
                          )}

                          {item.location && (
                            <p className="inline-flex items-center gap-1.5 text-xs text-[#B9A9AF]">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B76E79]" aria-hidden="true" />
                              <span>{item.location}</span>
                            </p>
                          )}
                        </div>

                        {/* Verified Academic Percentage (only shown when present in record) */}
                        {meta.percentage && (
                          <div className="mt-4 inline-flex items-center gap-2 text-xs text-[#F1E5DC]/90">
                            <Award className="h-3.5 w-3.5 text-[#E7B8A8]" aria-hidden="true" />
                            <span>Percentage:</span>
                            <span className="font-mono font-medium tabular-nums text-[#E7B8A8]">
                              {meta.percentage}
                            </span>
                          </div>
                        )}

                        {meta.cleanSummary && (
                          <p className="mt-4 max-w-2xl text-sm leading-[1.72] text-[#B9A9AF]">
                            {meta.cleanSummary}
                          </p>
                        )}

                        {item.coursework && item.coursework.length > 0 && (
                          <p className="mt-5 border-t border-[#B76E79]/16 pt-4 text-xs tracking-[0.03em] text-[#D9A0A7]/90">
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
