import {useId} from 'react';
import type {WhatIDoItem} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface WhatIDoSectionProps {
  items: WhatIDoItem[];
}

type DisciplineKey = 'software' | 'frontend' | 'backend' | 'ai' | 'interests';

function resolveDisciplineKey(item: WhatIDoItem, index: number): DisciplineKey {
  const id = item.id.toLowerCase();
  const title = item.title.toLowerCase();
  if (id.includes('software') || title.includes('software')) return 'software';
  if (id.includes('frontend') || title.includes('frontend')) return 'frontend';
  if (id.includes('backend') || title.includes('backend')) return 'backend';
  if (id.includes('ai') || title.includes('ai')) return 'ai';
  if (id.includes('interest') || title.includes('interest')) return 'interests';
  const fallbackOrder: DisciplineKey[] = ['software', 'frontend', 'backend', 'ai', 'interests'];
  return fallbackOrder[index % fallbackOrder.length];
}

function DisciplineIcon({kind}: {kind: DisciplineKey}) {
  const strokeId = useId();

  return (
    <div
      aria-hidden="true"
      className="bento-icon-frame flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D9A0A7]/24 bg-[#390D20]/45"
    >
      <svg
        viewBox="0 0 28 28"
        fill="none"
        className="h-6 w-6"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={strokeId} x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8EEE7" />
            <stop offset="48%" stopColor="#E7B8A8" />
            <stop offset="100%" stopColor="#B76E79" />
          </linearGradient>
        </defs>

        {kind === 'software' && (
          <>
            <path
              d="M14 3.5L23.5 8.8V19.2L14 24.5L4.5 19.2V8.8L14 3.5Z"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M4.5 8.8L14 14L23.5 8.8"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <path d="M14 14V24.5" stroke={`url(#${strokeId})`} strokeWidth="1.35" />
            <circle cx="14" cy="14" r="2" fill="#E7B8A8" />
          </>
        )}

        {kind === 'frontend' && (
          <>
            <rect
              x="3.5"
              y="5"
              width="21"
              height="18"
              rx="3"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.5"
            />
            <path d="M3.5 10H24.5" stroke={`url(#${strokeId})`} strokeWidth="1.3" />
            <path
              d="M10.5 10V23"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.3"
              strokeOpacity="0.8"
            />
            <path
              d="M14 14.5H20.5M14 18.2H18.5"
              stroke="#E7B8A8"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle cx="7" cy="7.5" r="1" fill="#E7B8A8" />
          </>
        )}

        {kind === 'backend' && (
          <>
            <ellipse
              cx="14"
              cy="7.5"
              rx="8.5"
              ry="3.2"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.5"
            />
            <path
              d="M5.5 7.5V14C5.5 15.77 9.3 17.2 14 17.2C18.7 17.2 22.5 15.77 22.5 14V7.5"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.5"
            />
            <path
              d="M5.5 14V20.5C5.5 22.27 9.3 23.7 14 23.7C18.7 23.7 22.5 22.27 22.5 20.5V14"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.5"
            />
            <circle cx="14" cy="14" r="1.4" fill="#E7B8A8" />
          </>
        )}

        {kind === 'ai' && (
          <>
            <circle
              cx="14"
              cy="14"
              r="3.2"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.5"
              fill="#E7B8A8"
              fillOpacity="0.16"
            />
            <circle cx="6.2" cy="8.2" r="2" stroke={`url(#${strokeId})`} strokeWidth="1.4" />
            <circle cx="21.8" cy="8.2" r="2" stroke={`url(#${strokeId})`} strokeWidth="1.4" />
            <circle cx="6.2" cy="19.8" r="2" stroke={`url(#${strokeId})`} strokeWidth="1.4" />
            <circle cx="21.8" cy="19.8" r="2" stroke={`url(#${strokeId})`} strokeWidth="1.4" />
            <path
              d="M7.9 9.5L11.4 12.1M20.1 9.5L16.6 12.1M7.9 18.5L11.4 15.9M20.1 18.5L16.6 15.9"
              stroke="#E7B8A8"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </>
        )}

        {kind === 'interests' && (
          <>
            <circle
              cx="14"
              cy="14"
              r="8.8"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.4"
              strokeOpacity="0.88"
            />
            <ellipse
              cx="14"
              cy="14"
              rx="11"
              ry="4.3"
              transform="rotate(-24 14 14)"
              stroke={`url(#${strokeId})`}
              strokeWidth="1.35"
            />
            <circle cx="14" cy="14" r="2.1" fill="#E7B8A8" />
            <circle cx="22.8" cy="10.2" r="1.4" fill="#F8EEE7" />
          </>
        )}
      </svg>
    </div>
  );
}

/**
 * Restrained architectural line-art accents rendered inside the featured bento cards
 * so the wider cells feel purposefully composed without introducing stock imagery or clutter.
 */
function FeaturedGeometricArtwork({kind}: {kind: DisciplineKey}) {
  const gradId = useId();

  if (kind === 'software') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 210 180"
        fill="none"
        className="bento-artwork h-auto w-[156px] opacity-80 xl:w-[186px]"
      >
        <defs>
          <linearGradient id={gradId} x1="16" y1="14" x2="194" y2="168" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8EEE7" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#E7B8A8" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#B76E79" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <g stroke={`url(#${gradId})`} strokeWidth="1.15">
          {/* Outer isometric system layers */}
          <path d="M105 18L178 58L105 98L32 58L105 18Z" fill="rgba(183, 110, 121, 0.06)" />
          <path d="M32 88L105 128L178 88" strokeOpacity="0.62" />
          <path d="M32 118L105 158L178 118" strokeOpacity="0.38" />
          <path d="M105 98V158" strokeOpacity="0.5" strokeDasharray="3 4" />
          <path d="M68 38L142 78M142 38L68 78" strokeOpacity="0.36" />
          <rect
            x="93"
            y="46"
            width="24"
            height="24"
            rx="4"
            transform="rotate(45 105 58)"
            fill="rgba(57, 13, 32, 0.65)"
            strokeOpacity="0.72"
          />
        </g>
        <circle cx="105" cy="18" r="3" fill="#E7B8A8" fillOpacity="0.85" />
        <circle cx="178" cy="58" r="2.6" fill="#D9A0A7" fillOpacity="0.7" />
        <circle cx="32" cy="58" r="2.6" fill="#D9A0A7" fillOpacity="0.7" />
        <circle cx="105" cy="58" r="3.4" fill="#F8EEE7" fillOpacity="0.92" />
        <circle cx="105" cy="128" r="2.5" fill="#E7B8A8" fillOpacity="0.65" />
      </svg>
    );
  }

  if (kind === 'ai') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 220 180"
        fill="none"
        className="bento-artwork h-auto w-[176px] opacity-85 xl:w-[206px]"
      >
        <defs>
          <linearGradient id={gradId} x1="20" y1="20" x2="200" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8EEE7" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#E7B8A8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#B76E79" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <g stroke={`url(#${gradId})`} strokeWidth="1.1">
          {/* Concentric reasoning rings */}
          <circle cx="110" cy="90" r="68" strokeOpacity="0.24" strokeDasharray="3 6" />
          <circle cx="110" cy="90" r="46" strokeOpacity="0.38" />
          <ellipse
            cx="110"
            cy="90"
            rx="78"
            ry="28"
            transform="rotate(-18 110 90)"
            strokeOpacity="0.46"
          />
          <ellipse
            cx="110"
            cy="90"
            rx="78"
            ry="28"
            transform="rotate(24 110 90)"
            strokeOpacity="0.34"
          />
          {/* Synaptic links */}
          <path d="M54 56L110 90L168 58M56 124L110 90L166 122M110 44V136" strokeOpacity="0.48" />
        </g>
        <circle cx="110" cy="90" r="14" fill="rgba(183, 110, 121, 0.16)" stroke="#E7B8A8" strokeOpacity="0.7" strokeWidth="1.2" />
        <circle cx="110" cy="90" r="4.5" fill="#F8EEE7" fillOpacity="0.95" />
        <circle cx="54" cy="56" r="3" fill="#E7B8A8" fillOpacity="0.88" />
        <circle cx="168" cy="58" r="3" fill="#E7B8A8" fillOpacity="0.88" />
        <circle cx="56" cy="124" r="2.8" fill="#D9A0A7" fillOpacity="0.76" />
        <circle cx="166" cy="122" r="2.8" fill="#D9A0A7" fillOpacity="0.76" />
        <circle cx="110" cy="44" r="2.5" fill="#F8EEE7" fillOpacity="0.82" />
        <circle cx="110" cy="136" r="2.5" fill="#D9A0A7" fillOpacity="0.68" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 210 100"
      fill="none"
      className="bento-artwork h-[92px] w-[196px] opacity-80"
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="12" x2="196" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8EEE7" stopOpacity="0.64" />
          <stop offset="52%" stopColor="#E7B8A8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#B76E79" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${gradId})`} strokeWidth="1.1">
        <path d="M16 50H194" strokeOpacity="0.22" strokeDasharray="3 5" />
        <ellipse cx="105" cy="50" rx="72" ry="26" strokeOpacity="0.42" />
        <ellipse cx="105" cy="50" rx="46" ry="38" strokeOpacity="0.3" />
        <circle cx="105" cy="50" r="14" strokeOpacity="0.56" fill="rgba(57, 13, 32, 0.55)" />
      </g>
      <circle cx="105" cy="50" r="4" fill="#F8EEE7" fillOpacity="0.92" />
      <circle cx="38" cy="41" r="2.6" fill="#E7B8A8" fillOpacity="0.82" />
      <circle cx="169" cy="59" r="2.8" fill="#E7B8A8" fillOpacity="0.84" />
      <circle cx="128" cy="18" r="2.2" fill="#D9A0A7" fillOpacity="0.72" />
    </svg>
  );
}

/**
 * Asymmetric 12-column desktop / 2-column tablet / 1-column mobile Bento layout:
 * Row 1: 01 (7 cols, featured) + 02 (5 cols)
 * Row 2: 03 (4 cols) + 04 (8 cols, featured)
 * Row 3: 05 (12 cols, full-width horizontal capstone)
 */
function getBentoSpanClass(index: number, total: number): string {
  if (total !== 5) {
    return index === 0 ? 'md:col-span-2 lg:col-span-7' : 'md:col-span-1 lg:col-span-5';
  }
  switch (index) {
    case 0:
      return 'md:col-span-2 lg:col-span-7';
    case 1:
      return 'md:col-span-1 lg:col-span-5';
    case 2:
      return 'md:col-span-1 lg:col-span-4';
    case 3:
      return 'md:col-span-1 lg:col-span-8';
    case 4:
      return 'md:col-span-1 lg:col-span-12';
    default:
      return 'md:col-span-1 lg:col-span-4';
  }
}

function getAmbientGlowPosition(kind: DisciplineKey): string {
  switch (kind) {
    case 'software':
      return '-right-20 -top-20 h-64 w-64 bg-[radial-gradient(circle,rgba(183,110,121,0.28)_0%,rgba(100,26,54,0.16)_42%,transparent_72%)]';
    case 'frontend':
      return '-bottom-20 -right-16 h-56 w-56 bg-[radial-gradient(circle,rgba(231,184,168,0.22)_0%,rgba(100,26,54,0.14)_44%,transparent_72%)]';
    case 'backend':
      return '-left-16 -top-16 h-56 w-56 bg-[radial-gradient(circle,rgba(183,110,121,0.22)_0%,rgba(57,13,32,0.2)_48%,transparent_74%)]';
    case 'ai':
      return '-right-16 -bottom-24 h-72 w-72 bg-[radial-gradient(circle,rgba(231,184,168,0.28)_0%,rgba(140,42,74,0.18)_44%,transparent_74%)]';
    case 'interests':
      return 'right-[12%] -top-24 h-64 w-80 bg-[radial-gradient(ellipse,rgba(183,110,121,0.24)_0%,rgba(100,26,54,0.14)_46%,transparent_72%)]';
  }
}

export function WhatIDoSection({items}: WhatIDoSectionProps) {
  return (
    <section
      id="what-i-do"
      className="relative mx-auto max-w-6xl px-6 py-14 md:px-10 md:py-20"
    >
      <SectionDivider />

      <Reveal>
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
          <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">Focus Areas</p>
        </div>
        <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.5rem]">
          What I Do
        </h2>
        <p className="mt-4 max-w-2xl text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
          Core engineering disciplines and technical interests spanning full-stack software
          development and practical artificial intelligence integration.
        </p>
      </Reveal>

      {items.length === 0 ? (
        <div className="mt-10 surface-bento rounded-2xl p-10 text-center">
          <p className="text-[16px] text-[#CBBAC0]">
            Focus areas will appear here once published.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          {items.map((item, idx) => {
            const kind = resolveDisciplineKey(item, idx);
            const spanClass = getBentoSpanClass(idx, items.length);
            const isFeatured = items.length === 5 ? idx === 0 || idx === 3 : idx === 0;
            const isWideCapstone = items.length === 5 && idx === 4;
            const orderLabel = String(idx + 1).padStart(2, '0');
            const capabilities = item.capabilities ?? [];

            return (
              <Reveal
                key={item.id}
                variant="scale"
                delayMs={idx * 55}
                className={`min-w-0 ${spanClass}`}
              >
                <TiltCard
                  borderGlow
                  maxTilt={isWideCapstone ? 2.6 : isFeatured ? 4.2 : 5.4}
                  liftPx={6}
                  scaleHover={1.016}
                  perspective={860}
                  className="surface-bento group h-full rounded-2xl"
                  innerClassName="justify-between p-6 sm:p-7 lg:p-8"
                >
                  {/* Shifting ambient burgundy & rose-gold wash */}
                  <div
                    aria-hidden="true"
                    className={`bento-ambient-orb pointer-events-none absolute rounded-full opacity-65 ${getAmbientGlowPosition(kind)}`}
                  />

                  {/* Subtle top champagne hairline */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-7 top-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/55 to-transparent opacity-45 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  {isWideCapstone ? (
                    <div className="relative z-10 flex h-full flex-col justify-between gap-7 lg:flex-row lg:items-center lg:gap-10">
                      <div className="max-w-2xl flex-1">
                        <div className="flex items-center gap-3.5">
                          <DisciplineIcon kind={kind} />
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-[13.5px] font-medium tabular-nums tracking-[0.14em] text-[#E7B8A8]">
                              {orderLabel}
                            </span>
                            <span aria-hidden="true" className="h-px w-5 bg-[#D9A0A7]/45" />
                          </div>
                        </div>

                        <h3 className="mt-5 font-editorial text-[1.85rem] font-semibold leading-[1.14] text-[#F4EAE3] transition-colors duration-300 group-hover:text-[#FBF4EE] sm:text-[2.1rem]">
                          {item.title}
                        </h3>
                        <p className="mt-3 max-w-[60ch] text-[16px] leading-[1.72] text-[#CFC0C5] sm:text-[16.5px]">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex flex-col items-start justify-between gap-5 lg:min-w-[270px] lg:items-end lg:border-l lg:border-[#B76E79]/22 lg:pl-8">
                        <div className="hidden lg:block">
                          <FeaturedGeometricArtwork kind={kind} />
                        </div>
                        {capabilities.length > 0 && (
                          <div className="w-full border-t border-[#B76E79]/22 pt-4 lg:border-t-0 lg:pt-0 lg:text-right">
                            <p className="text-[13.5px] leading-relaxed tracking-[0.02em] text-[#E7B8A8]">
                              {capabilities.join(' · ')}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="relative z-10 flex h-full flex-col justify-between gap-6">
                        <div
                          className={
                            isFeatured
                              ? 'grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-5'
                              : 'flex flex-col'
                          }
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-3.5">
                              <DisciplineIcon kind={kind} />
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono text-[13.5px] font-medium tabular-nums tracking-[0.14em] text-[#E7B8A8]">
                                  {orderLabel}
                                </span>
                                <span aria-hidden="true" className="h-px w-5 bg-[#D9A0A7]/45" />
                              </div>
                            </div>

                            <h3
                              className={`mt-5 font-editorial font-semibold text-[#F4EAE3] transition-colors duration-300 group-hover:text-[#FBF4EE] ${
                                isFeatured
                                  ? 'text-[1.9rem] leading-[1.12] sm:text-[2.15rem]'
                                  : 'text-[1.65rem] leading-[1.16] sm:text-[1.85rem]'
                              }`}
                            >
                              {item.title}
                            </h3>

                            <p
                              className={`mt-3 leading-[1.7] text-[#CFC0C5] ${
                                isFeatured
                                  ? 'max-w-[48ch] text-[16.5px]'
                                  : 'max-w-[46ch] text-[15.5px] sm:text-[16px]'
                              }`}
                            >
                              {item.description}
                            </p>
                          </div>

                          {isFeatured && (
                            <div className="hidden self-center lg:flex lg:items-center lg:justify-center">
                              <FeaturedGeometricArtwork kind={kind} />
                            </div>
                          )}
                        </div>

                        {capabilities.length > 0 && (
                          <div className="mt-auto border-t border-[#B76E79]/22 pt-4">
                            <p className="text-[13.5px] leading-relaxed tracking-[0.02em] text-[#E7B8A8]">
                              {capabilities.join(' · ')}
                            </p>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
