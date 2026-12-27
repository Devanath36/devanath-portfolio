import type {RecommendationItem} from '../types/portfolio';
import {Reveal, SectionDivider} from './MotionPrimitives';

interface RecommendationsSectionProps {
  recommendations: RecommendationItem[];
}

export function RecommendationsSection({recommendations}: RecommendationsSectionProps) {
  if (recommendations.length === 0) return null;

  return (
    <section
      id="recommendations"
      className="relative mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32"
    >
      <SectionDivider />

      <Reveal>
        <p className="text-xs font-medium tracking-[0.16em] text-[#D9A0A7]">Endorsements</p>
        <h2 className="mt-3 font-editorial text-4xl font-semibold tracking-[-0.015em] text-[#F1E5DC] md:text-5xl">
          Recommendations
        </h2>
        <p className="mt-4 max-w-xl text-[15px] leading-[1.72] text-[#B9A9AF]">
          Notes from mentors, instructors, and collaborators.
        </p>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
        {recommendations.map((item, idx) => (
          <Reveal key={item.id} variant="scale" delayMs={idx * 80}>
            <figure className="surface-glass h-full rounded-2xl p-8">
              <blockquote className="font-editorial text-2xl italic leading-[1.55] text-[#F1E5DC]">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-6 border-t border-[#B76E79]/18 pt-4">
                <p className="font-medium text-sm text-[#E7B8A8]">{item.authorName}</p>
                {(item.authorRole || item.organization) && (
                  <p className="mt-0.5 text-xs text-[#D9A0A7]">
                    {[item.authorRole, item.organization].filter(Boolean).join(' · ')}
                  </p>
                )}
                {(item.relationship || item.date) && (
                  <p className="mt-0.5 font-mono text-[11px] text-[#B9A9AF]">
                    {[item.relationship, item.date].filter(Boolean).join(' · ')}
                  </p>
                )}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
