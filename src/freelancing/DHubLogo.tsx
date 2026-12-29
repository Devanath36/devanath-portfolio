interface DHubLogoProps {
  compact?: boolean;
}

export function DHubLogo({compact = false}: DHubLogoProps) {
  return (
    <span className="inline-flex items-center gap-3 select-none">
      <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#C87D4B]/45 bg-[#121216] shadow-[inset_0_1px_0_rgba(224,163,118,0.22)]">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path
            d="M7 9.5H13.5C17.642 9.5 21 12.858 21 17C21 21.142 17.642 24.5 13.5 24.5H7V9.5Z"
            stroke="url(#dhub-copper-a)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M23 9.5V26.5M29 9.5V26.5M23 18H29"
            stroke="url(#dhub-copper-b)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient
              id="dhub-copper-a"
              x1="7"
              y1="9.5"
              x2="21"
              y2="24.5"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#E8B48D" />
              <stop offset="1" stopColor="#B86B38" />
            </linearGradient>
            <linearGradient
              id="dhub-copper-b"
              x1="23"
              y1="9.5"
              x2="29"
              y2="26.5"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#E0A376" />
              <stop offset="1" stopColor="#9A562B" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-dhub text-[16px] font-semibold tracking-[-0.02em] text-[#F2EFE9]">
            D Hub Studios
          </span>
          <span className="mt-0.5 text-[11px] font-medium tracking-[0.04em] text-[#C87D4B]">
            Web &amp; AI Craft
          </span>
        </span>
      )}
    </span>
  );
}
