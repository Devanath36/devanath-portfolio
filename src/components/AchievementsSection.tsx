import {Award, Calendar, ExternalLink, Sparkles, Trophy} from 'lucide-react';
import type {AchievementItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface AchievementsSectionProps {
  achievements: AchievementItem[];
}

export function AchievementsSection({achievements}: AchievementsSectionProps) {
  if (achievements.length === 0) return null;

  return (
    <section
      id="achievements"
      className="relative mx-auto max-w-6xl px-6 py-14 md:px-10 md:py-20"
    >
      <SectionDivider />

      <Reveal>
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
          <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">Recognition</p>
        </div>
        <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
          Achievements &amp; Activities
        </h2>
        <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
          Recognitions, competitive programming milestones, workshops, and verified accomplishments.
        </p>
      </Reveal>

      <div className="mt-11 space-y-6">
        {achievements.map((item, idx) => {
          const hasRank = Boolean(item.rank && item.rank.trim());
          const hasBadge = Boolean(item.badge && item.badge.trim());
          const hasCertificateImage = Boolean(item.mediaUrl && item.mediaType === 'image');
          const certificateHref = item.proofUrl?.trim() || (hasCertificateImage ? item.mediaUrl?.trim() : '');

          return (
            <Reveal key={item.id} variant="soft" delayMs={idx * 70}>
              <TiltCard
                maxTilt={2.2}
                liftPx={4}
                scaleHover={1.006}
                borderGlow
                className="rounded-2xl"
              >
                <article
                  className={`surface-glass group relative overflow-hidden rounded-2xl p-6 sm:p-8 transition-colors duration-300 ${
                    hasBadge
                      ? 'border-[#E7B8A8]/48 shadow-[0_18px_52px_-20px_rgba(231,184,168,0.28)] hover:border-[#F4EAE3]/65'
                      : 'hover:border-[#E7B8A8]/45'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
                      hasBadge ? 'via-[#F4EAE3]/80' : 'via-[#E7B8A8]/55'
                    } to-transparent`}
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-100 ${
                      hasBadge ? 'bg-[#E7B8A8]/16 opacity-85' : 'bg-[#B76E79]/10 opacity-60'
                    }`}
                  />

                  <div
                    className={`relative grid grid-cols-1 gap-6 ${
                      hasCertificateImage ? 'lg:grid-cols-12 lg:items-center lg:gap-8' : ''
                    }`}
                  >
                    <div className={hasCertificateImage ? 'lg:col-span-8' : ''}>
                      {/* Top row: Category & Prominent Rank / Special Badge callout */}
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[0.08em] text-[#E7B8A8]">
                            {hasRank ? (
                              <Trophy className="h-3.5 w-3.5 text-[#E7B8A8]" aria-hidden="true" />
                            ) : hasBadge ? (
                              <Sparkles className="h-3.5 w-3.5 text-[#F4EAE3]" aria-hidden="true" />
                            ) : (
                              <Award className="h-3.5 w-3.5 text-[#D9A0A7]" aria-hidden="true" />
                            )}
                            <span>{item.category}</span>
                            {item.level && (
                              <>
                                <span aria-hidden="true" className="text-[#B76E79]/55">
                                  ·
                                </span>
                                <span className="tracking-normal text-[#CBBAC0]">{item.level}</span>
                              </>
                            )}
                          </p>
                          {item.organization && (
                            <p className="text-[15.5px] font-medium text-[#F1E5DC]/90">
                              {item.organization}
                            </p>
                          )}
                        </div>

                        {hasRank ? (
                          <div className="shrink-0 text-left sm:text-right">
                            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#D9A0A7]">
                              Secured
                            </p>
                            <p className="mt-0.5 font-editorial text-[2.2rem] font-semibold leading-none tracking-[-0.02em] text-rose-metallic sm:text-[2.6rem]">
                              Rank {item.rank}
                            </p>
                          </div>
                        ) : (
                          hasBadge && (
                            <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#E7B8A8]/55 bg-gradient-to-r from-[#4A142B]/90 via-[#350D1E]/95 to-[#4A142B]/90 px-4 py-1.5 shadow-[0_0_24px_-6px_rgba(231,184,168,0.48),inset_0_1px_0_rgba(248,238,231,0.22)]">
                              <Sparkles
                                className="h-3.5 w-3.5 shrink-0 text-[#F4EAE3]"
                                aria-hidden="true"
                              />
                              <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-rose-metallic whitespace-nowrap">
                                {item.badge}
                              </span>
                            </div>
                          )
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="mt-4 font-editorial text-[24px] font-semibold leading-[1.2] text-[#F4EAE3] sm:text-[27px]">
                        {item.title}
                      </h3>

                      {/* Description */}
                      {item.description && (
                        <p className="mt-3 max-w-2xl text-[16px] leading-[1.7] text-[#CBBAC0] sm:text-[16.5px]">
                          {item.description}
                        </p>
                      )}

                      {/* Unboxed Metadata grid */}
                      <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-[#B76E79]/20 pt-4 text-[14px] sm:grid-cols-2 lg:grid-cols-4">
                        {item.event && (
                          <div>
                            <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                              {hasRank || item.category === 'Activity' ? 'Event' : 'Program'}
                            </dt>
                            <dd className="mt-1 text-[#F1E5DC]/92">{item.event}</dd>
                          </div>
                        )}
                        {item.audience && (
                          <div>
                            <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                              Audience
                            </dt>
                            <dd className="mt-1 text-[#F1E5DC]/92">{item.audience}</dd>
                          </div>
                        )}
                        {item.round && (
                          <div>
                            <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                              Round
                            </dt>
                            <dd className="mt-1 text-[#F1E5DC]/92">{item.round}</dd>
                          </div>
                        )}
                        {item.date && (
                          <div>
                            <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                              {hasRank
                                ? 'Contest Date'
                                : item.category === 'Hackathon'
                                  ? 'Event Date'
                                  : item.category === 'Workshop'
                                    ? 'Completion Date'
                                    : item.category === 'Activity'
                                      ? 'Participation Date'
                                      : item.event
                                        ? 'Period'
                                        : 'Date'}
                            </dt>
                            <dd className="mt-1 inline-flex items-center gap-1.5 font-mono text-[13.5px] tabular-nums text-[#E7B8A8]">
                              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#D9A0A7]" aria-hidden="true" />
                              <span>{item.date}</span>
                            </dd>
                          </div>
                        )}
                        {item.issueDate && (
                          <div>
                            <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                              Certificate Issue Date
                            </dt>
                            <dd className="mt-1 font-mono text-[13.5px] tabular-nums text-[#F1E5DC]/90">
                              {item.issueDate}
                            </dd>
                          </div>
                        )}
                        {item.speaker && (
                          <div className="sm:col-span-2">
                            <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                              Speaker
                            </dt>
                            <dd className="mt-1 text-[#F1E5DC]/95">
                              <span>{item.speaker}</span>
                              {item.speakerRole && (
                                <span className="mt-0.5 block text-[13px] leading-[1.45] text-[#CBBAC0]">
                                  {item.speakerRole}
                                </span>
                              )}
                            </dd>
                          </div>
                        )}
                        {item.toolsUsed && item.toolsUsed.length > 0 && (
                          <div className="sm:col-span-2">
                            <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                              Tools Used
                            </dt>
                            <dd className="mt-1 text-[#F1E5DC]/92">
                              {item.toolsUsed.join(' · ')}
                            </dd>
                          </div>
                        )}
                        {item.outcome && (
                          <div className="sm:col-span-2 lg:col-span-4">
                            <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                              Outcome
                            </dt>
                            <dd className="mt-1 text-[#F1E5DC]/92">{item.outcome}</dd>
                          </div>
                        )}
                        {item.credentialId && (
                          <div>
                            <dt className="text-[12px] font-medium tracking-[0.06em] text-[#D9A0A7]">
                              Credential ID
                            </dt>
                            <dd className="mt-1 font-mono text-[13.5px] tabular-nums text-[#F1E5DC]/92 break-all">
                              {item.credentialId}
                            </dd>
                          </div>
                        )}
                      </dl>

                      {/* Action button */}
                      {certificateHref && (
                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          <a
                            href={certificateHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-5 py-2.5 text-[14px] font-semibold text-[#1A060F] shadow-[0_10px_28px_-10px_rgba(183,110,121,0.55)] transition-all hover:brightness-105 whitespace-nowrap"
                          >
                            View Certificate
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>

                    {hasCertificateImage && item.mediaUrl && (
                      <div className="lg:col-span-4">
                        <a
                          href={certificateHref || item.mediaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open full certificate for ${item.event || item.title}`}
                          className="group/cert block overflow-hidden rounded-xl border border-[#D9A0A7]/28 bg-[#12040A]/90 p-2 transition-colors duration-300 hover:border-[#E7B8A8]/65"
                        >
                          <div className="relative aspect-[1.41/1] w-full overflow-hidden rounded-lg bg-[#0D0308]">
                            <img
                              src={item.mediaUrl}
                              alt={`${item.organization || ''} ${item.event || item.title} certificate`}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="h-full w-full object-contain transition-transform duration-500 group-hover/cert:scale-[1.02]"
                            />
                          </div>
                          <p className="mt-2 flex items-center justify-between gap-2 px-1 text-[12px] text-[#CBBAC0] transition-colors group-hover/cert:text-[#F1E5DC]">
                            <span className="truncate">Official Certificate</span>
                            <ExternalLink className="h-3 w-3 shrink-0 text-[#E7B8A8]" aria-hidden="true" />
                          </p>
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
