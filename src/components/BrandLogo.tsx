import {useId} from 'react';

interface BrandLogoProps {
  /** Wordmark label displayed beside the DN monogram (e.g. "Devanath N") */
  label?: string;
  /** Compact variant hides secondary micro-details and tightens proportions for mobile/small slots */
  variant?: 'full' | 'compact' | 'mark';
  /** Visual size preset for the monogram emblem */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9 sm:h-10 sm:w-10',
  lg: 'h-11 w-11',
} as const;

export function BrandLogo({
  label = 'Devanath N',
  variant = 'full',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const discGradId = `dn-disc-${uid}`;
  const metalGradId = `dn-metal-${uid}`;
  const orbitGradId = `dn-orbit-${uid}`;
  const ringGradId = `dn-ring-${uid}`;

  const isCompact = variant === 'compact';
  const showWordmark = variant !== 'mark';

  return (
    <span className={`group/logo inline-flex items-center gap-2.5 sm:gap-3 shrink-0 ${className}`}>
      {/* Metallic Rose-Gold DN Monogram Emblem with Subtle Orbital Ring */}
      <span
        className={`relative inline-flex ${SIZE_MAP[size]} shrink-0 items-center justify-center transition-transform duration-300 ease-out group-hover/logo:scale-[1.05]`}
      >
        {/* Restrained ambient rose-gold hover glow (no harsh neon) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full opacity-0 transition-opacity duration-300 ease-out group-hover/logo:opacity-100"
          style={{
            background:
              'radial-gradient(circle, rgba(231,184,168,0.28) 0%, rgba(183,110,121,0.12) 48%, transparent 74%)',
          }}
        />

        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden={showWordmark ? true : undefined}
          role={showWordmark ? undefined : 'img'}
          aria-label={showWordmark ? undefined : `${label} monogram logo`}
          className="relative h-full w-full drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] transition-[filter] duration-300 group-hover/logo:drop-shadow-[0_0_14px_rgba(231,184,168,0.34)]"
        >
          <defs>
            {/* Deep Burgundy-to-Obsidian circular emblem fill */}
            <radialGradient id={discGradId} cx="35%" cy="28%" r="74%">
              <stop offset="0%" stopColor="#4A1429" />
              <stop offset="56%" stopColor="#220713" />
              <stop offset="100%" stopColor="#0E060A" />
            </radialGradient>

            {/* Primary metallic rose-gold gradient for DN lettermark */}
            <linearGradient id={metalGradId} x1="14" y1="16" x2="50" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8EEE7" />
              <stop offset="36%" stopColor="#E7B8A8" />
              <stop offset="72%" stopColor="#C9818C" />
              <stop offset="100%" stopColor="#A65A66" />
            </linearGradient>

            {/* Outer bezel metallic hairline gradient */}
            <linearGradient id={ringGradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F1E5DC" stopOpacity="0.68" />
              <stop offset="45%" stopColor="#D9A0A7" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#641A36" stopOpacity="0.72" />
            </linearGradient>

            {/* Orbital ellipse sheen gradient */}
            <linearGradient id={orbitGradId} x1="4" y1="44" x2="60" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B76E79" stopOpacity="0.18" />
              <stop offset="48%" stopColor="#E7B8A8" stopOpacity="0.92" />
              <stop offset="82%" stopColor="#F8EEE7" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#B76E79" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {/* Emblem base disc */}
          <circle cx="32" cy="32" r="26" fill={`url(#${discGradId})`} />
          <circle cx="32" cy="32" r="26" stroke={`url(#${ringGradId})`} strokeWidth={isCompact ? 1.75 : 1.35} />

          {/* Subtle inner architectural hairline ring (omitted in compact variant for extra crispness) */}
          {!isCompact && (
            <circle
              cx="32"
              cy="32"
              r="21.5"
              stroke="#E7B8A8"
              strokeOpacity="0.16"
              strokeWidth="0.75"
            />
          )}

          {/* Subtle diagonal futuristic orbital ring */}
          <g className="origin-center transition-transform duration-500 ease-out group-hover/logo:rotate-[14deg]">
            <ellipse
              cx="32"
              cy="32"
              rx="29"
              ry="10.2"
              transform="rotate(-28 32 32)"
              stroke={`url(#${orbitGradId})`}
              strokeWidth={isCompact ? 1.55 : 1.25}
              strokeLinecap="round"
            />
            {/* Minimal orbital beacon node at upper-right apex */}
            <circle cx="53.2" cy="20.4" r={isCompact ? 2.1 : 1.9} fill="#F8EEE7" />
            {!isCompact && (
              <circle cx="53.2" cy="20.4" r="3.8" fill="#E7B8A8" fillOpacity="0.28" />
            )}
          </g>

          {/* Sculpted DN Interlocking Monogram */}
          <g
            stroke={`url(#${metalGradId})`}
            strokeWidth={isCompact ? 3.5 : 3.15}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* D — clean vertical pillar + generous balanced arch */}
            <path d="M16.5 42V22H22.2C27.9 22 31.6 26 31.6 32C31.6 38 27.9 42 22.2 42H16.5Z" />
            {/* N — sleek precision letterform paired harmoniously beside D */}
            <path d="M35.4 42V22L47.5 42V22" />
          </g>

          {/* Subtle top/bottom serif accent ticks in full variant */}
          {!isCompact && (
            <g stroke="#F8EEE7" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round">
              <line x1="32" y1="3.5" x2="32" y2="6.2" />
              <line x1="32" y1="57.8" x2="32" y2="60.5" />
            </g>
          )}
        </svg>
      </span>

      {/* Refined Editorial Brand Wordmark */}
      {showWordmark && (
        <span
          className={`font-editorial font-semibold tracking-[0.02em] text-[#F4EAE3] transition-colors duration-250 group-hover/logo:text-[#E7B8A8] whitespace-nowrap ${
            isCompact ? 'text-[19px]' : 'text-[21px] xl:text-[22px]'
          }`}
        >
          {label}
        </span>
      )}
    </span>
  );
}
