import React from 'react';

interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  className = '',
  showText = false,
}) => {
  const sizeMap = {
    xs: { icon: 'w-5 h-5', text: 'text-xs' },
    sm: { icon: 'w-7 h-7', text: 'text-sm' },
    md: { icon: 'w-9 h-9', text: 'text-lg' },
    lg: { icon: 'w-12 h-12', text: 'text-xl' },
    xl: { icon: 'w-16 h-16', text: 'text-2xl' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Precision Vector Monogram: Stylized metallic 'N' with 3 ascending neon blue financial bars */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${currentSize.icon} shrink-0 drop-shadow-sm select-none transition-transform`}
        aria-label="NIVORA SPEND Logo"
      >
        <defs>
          <linearGradient id="nivoraMetallic" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="45%" stopColor="#94A3B8" />
            <stop offset="70%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          <linearGradient id="nivoraNeonCyan" x1="24" y1="8" x2="42" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="60%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>

          <linearGradient id="nivoraBg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#111827" />
            <stop offset="100%" stopColor="#030712" />
          </linearGradient>
        </defs>

        {/* Base Squircle Container */}
        <rect width="48" height="48" rx="13" fill="url(#nivoraBg)" stroke="#1F2937" strokeWidth="1.5" />

        {/* 3 Ascending Financial Growth Bars (Neon Blue/Cyan) */}
        <rect x="25" y="19" width="3" height="9" rx="1.5" fill="#0284C7" />
        <rect x="30.5" y="14" width="3" height="14" rx="1.5" fill="#38BDF8" />
        <rect x="36" y="9" width="3.2" height="19" rx="1.6" fill="#60A5FA" />

        {/* Neon Glow Rim behind the diagonal */}
        <path
          d="M17 11L33 33"
          stroke="#38BDF8"
          strokeWidth="6"
          strokeLinecap="round"
          strokeOpacity="0.4"
        />

        {/* Stylized Sculptural Monogram Structure */}
        {/* Left Vertical Pillar */}
        <path
          d="M14 36V12C14 11.4477 14.4477 11 15 11H18.5L14 36Z"
          fill="url(#nivoraMetallic)"
        />

        {/* Folded Diagonal Beam */}
        <path
          d="M14 12L31 35.5C31.5 36.2 32.5 36.5 33.2 36C33.8 35.5 34 34.6 34 33.8V21L19 11H15C14.4477 11 14 11.4477 14 12Z"
          fill="url(#nivoraMetallic)"
        />

        {/* Neon Edge Highlight */}
        <path
          d="M16 13L32 35"
          stroke="#38BDF8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {showText && (
        <span className={`font-bold tracking-tight text-neutral-100 ${currentSize.text}`}>
          NIVORA SPEND
        </span>
      )}
    </div>
  );
};
