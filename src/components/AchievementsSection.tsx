import {ArrowUpRight} from 'lucide-react';
import type {AchievementItem} from '../types/portfolio';
import {Reveal, SectionDivider} from './MotionPrimitives';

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
        <h2 className="mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
          Achievements &amp; Activities
        </h2>
        <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
          Recognitions, workshops, hackathons, and notable milestones.
        </p>
      </Reveal>

      <div className="mt-10 divide-y divide-[#B76E79]/22 border-y border-[#B76E79]/22">
        {achievements.map((item, idx) => (
          <Reveal key={item.id} variant="soft" delayMs={idx * 60}>
            <article className="grid grid-cols-1 gap-4 py-7 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-3">
                <p className="text-[13.5px] font-medium tracking-[0.04em] text-[#E7B8A8]">
                  {item.category}
                </p>
                {item.date && (
                  <p className="mt-1 font-mono text-[13.5px] tabular-nums text-[#D9A0A7]">
                    {item.date}
                  </p>
                )}
              </div>

              <div className="md:col-span-9">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h3 className="font-editorial text-[24px] font-semibold leading-snug text-[#F4EAE3] sm:text-[26px]">
                    {item.title}
                  </h3>
                  {item.proofUrl && (
                    <a
                      href={item.proofUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-[14px] font-medium text-[#E7B8A8] hover:text-[#F8EEE7] transition-colors whitespace-nowrap shrink-0"
                    >
                      View Reference
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
                {item.organization && (
                  <p className="mt-1 text-[15.5px] font-medium text-[#E7B8A8]">
                    {item.organization}
                  </p>
                )}
                {item.description && (
                  <p className="mt-3 max-w-2xl text-[16.5px] leading-[1.7] text-[#CBBAC0]">
                    {item.description}
                  </p>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
