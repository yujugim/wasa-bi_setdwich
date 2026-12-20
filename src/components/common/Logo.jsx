import React from 'react';

export default function Logo({ variant = 'navy', size = 'md' }) {
  const isLight = variant === 'light';
  const textColor = isLight ? '#ffffff' : 'var(--navy-900)';
  const accentColor = 'var(--yellow-400)';
  const fontSize = size === 'lg' ? '2.5rem' : size === 'sm' ? '1.3rem' : '1.85rem';
  const iconSize = size === 'lg' ? 46 : size === 'sm' ? 28 : 36;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size === 'sm' ? '8px' : '12px',
        userSelect: 'none',
      }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="42"
          height="42"
          rx="13"
          fill={isLight ? accentColor : 'var(--navy-900)'}
          stroke={isLight ? '#ffffff' : 'var(--navy-950)'}
          strokeWidth="3"
        />
        <circle
          cx="24"
          cy="25"
          r="11"
          fill={isLight ? 'var(--navy-900)' : accentColor}
        />
        <path
          d="M19 25L22.5 28.5L29.5 21"
          stroke={isLight ? accentColor : 'var(--navy-900)'}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="35"
          cy="13"
          r="4"
          fill={isLight ? '#ffffff' : accentColor}
        />
      </svg>

      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize,
          lineHeight: 1,
          color: textColor,
          letterSpacing: '0.02em',
        }}
      >
        WASA
        <span style={{ color: accentColor }}>:</span>
        BI
      </span>
    </div>
  );
}
