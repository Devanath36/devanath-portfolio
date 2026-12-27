import type {WhatIDoItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface WhatIDoSectionProps {
  items: WhatIDoItem[];
}

export function WhatIDoSection({items}: WhatIDoSectionProps) {
  return (
    <section
      id="what-i-do"
      className="relative mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32"
    >
      <SectionDivider />

      <Reveal>
        <p className="text-xs font-medium tracking-[0.16em] text-[#D9A0A7]">Focus Areas</p>
        <h2 className="mt-3 font-editorial text-4xl font-semibold tracking-[-0.015em] text-[#F1E5DC] md:text-5xl">
          What I Do
        </h2>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.72] text-[#B9A9AF]">
          Core engineering disciplines and technical interests spanning full-stack software
          development and practical artificial intelligence integration.
        </p>
      </Reveal>

      {items.length === 0 ? (
        <div className="mt-12 surface-glass rounded-2xl p-10 text-center">
          <p className="text-sm text-[#B9A9AF]">
            Focus areas will appear here once published.
          </p>
        </div>
      ) : (
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <Reveal
              key={item.id}
              variant="scale"
              delayMs={idx * 65}
              className={idx === 0 ? 'lg:col-span-2' : ''}
            >
              <TiltCard className="surface-glass flex h-full flex-col justify-between rounded-2xl p-7 hover:border-[#D9A0A7]/46">
                <div>
                  <span className="font-mono text-xs tabular-nums tracking-[0.1em] text-[#D9A0A7]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#F1E5DC] sm:text-[1.7rem]">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-[1.74] text-[#B9A9AF]">
                    {item.description}
                  </p>
                </div>

                {item.capabilities && item.capabilities.length > 0 && (
                  <p className="mt-6 border-t border-[#B76E79]/18 pt-4 text-xs tracking-[0.03em] text-[#E7B8A8]/90">
                    {item.capabilities.join(' · ')}
                  </p>
                )}
              </TiltCard>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
