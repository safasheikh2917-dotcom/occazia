import React, { useId } from 'react';

interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  layout?: 'horizontal' | 'stacked';
  showTagline?: boolean;
}

export function LogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const pinGradId = `ocz-pin-${uid}`;
  const goldGradId = `ocz-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={pinGradId} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4A154B" />
          <stop offset="52%" stopColor="#A81D6B" />
          <stop offset="100%" stopColor="#F26A6A" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="14" y1="18" x2="50" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D4A037" />
          <stop offset="50%" stopColor="#F2CF73" />
          <stop offset="100%" stopColor="#C9922B" />
        </linearGradient>
      </defs>

      {/* Subtle golden orbit back arc */}
      <path
        d="M44 16.5C50.5 16.2 55 18.8 53.6 24.4"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Cohesive Letter O + Integrated Location Pin */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M32 8C20.4 8 11 17.4 11 29C11 40 22.3 48.2 32 56C41.7 48.2 53 40 53 29C53 17.4 43.6 8 32 8ZM32 18.4C26.15 18.4 21.4 23.15 21.4 29C21.4 34.85 26.15 39.6 32 39.6C37.85 39.6 42.6 34.85 42.6 29C42.6 23.15 37.85 18.4 32 18.4Z"
        fill={`url(#${pinGradId})`}
      />

      {/* 4-point metallic gold sparkle inside the O */}
      <path
        d="M32 22.2Q33.1 27.9 38.8 29Q33.1 30.1 32 35.8Q30.9 30.1 25.2 29Q30.9 27.9 32 22.2Z"
        fill={`url(#${goldGradId})`}
      />

      {/* Smooth front golden orbit swoosh wrapping around the O */}
      <path
        d="M11.5 34.8C8.2 40.6 15.8 44.5 29.2 40.4C41.4 36.7 51.8 29.4 53.5 23.8"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Tiny celebratory confetti dots */}
      <circle cx="40.5" cy="9.5" r="1.7" fill="#E2B455" />
      <circle cx="52.5" cy="36.5" r="1.5" fill="#F26A6A" />
      <circle cx="10.8" cy="24.5" r="1.3" fill="#F26A6A" />
    </svg>
  );
}

export function Logo({
  variant = 'light',
  size = 'md',
  layout = 'horizontal',
  showTagline = false,
}: LogoProps) {
  const isDark = variant === 'dark';
  const wordmarkColor = isDark ? 'text-[#FBF7F2]' : 'text-[#3E1142]';
  const tldColor = isDark ? 'text-[#F28B6B]' : 'text-[#A81D6B]';
  const taglineColor = isDark ? 'text-[#DFD5DA]' : 'text-[#5D5358]';

  const markSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-11 h-11',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-[22px]',
    lg: 'text-[26px]',
  };

  if (layout === 'stacked') {
    return (
      <span className="inline-flex flex-col items-center text-center select-none gap-1.5">
        <LogoMark className={size === 'lg' ? 'w-16 h-16' : 'w-12 h-12'} />
        <span
          className={`font-sans font-bold tracking-[-0.02em] leading-none ${textSizes[size]} ${wordmarkColor}`}
        >
          Occazia
          <span className={`font-semibold text-[0.78em] ${tldColor}`}>.pk</span>
        </span>
        {showTagline && (
          <span className={`text-[11px] tracking-[0.06em] ${taglineColor}`}>
            Where every occasion finds its place
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none">
      <LogoMark className={markSizes[size]} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-sans font-bold tracking-[-0.02em] leading-none ${textSizes[size]} ${wordmarkColor}`}
        >
          Occazia
          <span className={`font-semibold text-[0.78em] tracking-[0.01em] ${tldColor}`}>
            .pk
          </span>
        </span>
        {showTagline && (
          <span className={`text-[10px] tracking-[0.04em] mt-1 ${taglineColor}`}>
            Where every occasion finds its place
          </span>
        )}
      </span>
    </span>
  );
}
