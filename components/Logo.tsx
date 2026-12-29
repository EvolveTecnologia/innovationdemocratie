import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'horizontal' | 'stacked' | 'icon-only';
  inverted?: boolean; // true for dark backgrounds, false for light backgrounds
  size?: 'sm' | 'md' | 'lg' | 'xl';
  useImage?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  variant = 'horizontal',
  inverted = false,
  size = 'md',
}) => {
  const heightMap = {
    sm: 'h-7',
    md: 'h-9 sm:h-10',
    lg: 'h-12 sm:h-14',
    xl: 'h-16 sm:h-20',
  };

  if (variant === 'icon-only') {
    return (
      <div className={`inline-flex items-center justify-center select-none shrink-0 ${className}`}>
        <img
          src="/ifd-icon-transparent.png"
          alt="Innovation Foundation for Democracy"
          className="w-full h-full object-contain"
          loading="eager"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/icon.svg';
          }}
        />
      </div>
    );
  }

  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center justify-center gap-3 select-none ${className}`}>
        <img
          src="/ifd-icon-transparent.png"
          alt="Innovation Foundation for Democracy"
          className="w-20 h-20 object-contain"
          loading="eager"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/icon.svg';
          }}
        />
        <span
          className={`text-center font-extrabold tracking-tight leading-[1.1] text-sm uppercase ${
            inverted ? 'text-white' : 'text-[#1E1E1E]'
          }`}
        >
          Innovation Foundation
          <br />
          for Democracy
        </span>
      </div>
    );
  }

  // Horizontal variant (default) - uses the official transparent lockup
  const logoSrc = inverted ? '/ifd-logo-dark.png' : '/ifd-logo-light.png';
  const sizeClass = className.includes('h-') ? '' : heightMap[size];

  return (
    <div className={`inline-flex items-center select-none shrink-0 ${className}`}>
      <img
        src={logoSrc}
        alt="Innovation Foundation for Democracy"
        className={`${sizeClass || 'h-full'} w-auto max-w-full object-contain shrink-0`}
        loading="eager"
        onError={(e) => {
          (e.target as HTMLImageElement).src = '/logo.svg';
        }}
      />
    </div>
  );
};

export default Logo;
