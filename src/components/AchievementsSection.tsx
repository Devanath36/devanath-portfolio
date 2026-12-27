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
      className="relative mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32"
    >
      <SectionDivider />

      <Reveal>
        <p className="text-xs font-medium tracking-[0.16em] text-[#D9A0A7]">Recognition</p>
        <h2 className="mt-3 font-editorial text-4xl font-semibold tracking-[-0.015em] text-[#F1E5DC] md:text-5xl">
          Achievements &amp; Activities
        </h2>
        <p className="mt-4 max-w-xl text-[15px] leading-[1.72] text-[#B9A9AF]">
          Recognitions, workshops, hackathons, and notable milestones.
        </p>
      </Reveal>

      <div className="mt-12 divide-y divide-[#B76E79]/20 border-y border-[#B76E79]/20">
        {achievements.map((item, idx) => (
          <Reveal key={item.id} variant="soft" delayMs={idx * 65}>
            <article className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-3">
                <p className="text-xs font-medium tracking-[0.06em] text-[#D9A0A7]">
                  {item.category}
                </p>
                {item.date && (
                  <p className="mt-1 font-mono text-xs tabular-nums text-[#E7B8A8]">{item.date}</p>
                )}
              </div>

              <div className="md:col-span-9">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h3 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">
                    {item.title}
                  </h3>
                  {item.proofUrl && (
                    <a
                      href={item.proofUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#E7B8A8] hover:text-[#F1E5DC] transition-colors whitespace-nowrap shrink-0"
                    >
                      View Reference
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
                {item.organization && (
                  <p className="mt-1 text-sm text-[#D9A0A7]">{item.organization}</p>
                )}
                {item.description && (
                  <p className="mt-3 max-w-2xl text-sm leading-[1.7] text-[#B9A9AF]">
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
