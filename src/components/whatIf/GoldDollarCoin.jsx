import React from 'react';

/**
 * 행동력(AP)을 표시하는 정중앙 '$' 각인 금색 코인 SVG 컴포넌트
 */
export default function GoldDollarCoin({ active = true, size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`transition-all duration-300 select-none ${
        active
          ? 'drop-shadow-[0_3px_5px_rgba(180,120,10,0.42)] scale-100 opacity-100'
          : 'opacity-30 grayscale scale-90'
      }`}
    >
      <defs>
        <linearGradient id="whatif-gold-rim" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE98A" />
          <stop offset="55%" stopColor="#F5BD2E" />
          <stop offset="100%" stopColor="#C9830B" />
        </linearGradient>
        <linearGradient id="whatif-gold-face" x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF2A8" />
          <stop offset="50%" stopColor="#FFD24C" />
          <stop offset="100%" stopColor="#E49F16" />
        </linearGradient>
      </defs>

      {/* 외곽 코인 테두리 */}
      <circle cx="24" cy="24" r="21" fill="url(#whatif-gold-rim)" stroke="#9B6306" strokeWidth="2.2" />
      {/* 안쪽 코인 면 */}
      <circle cx="24" cy="24" r="16.2" fill="url(#whatif-gold-face)" stroke="#FFF7C8" strokeWidth="1.5" />

      {/* 정중앙 선명한 '$' 심볼 */}
      <path
        d="M24 11.5V36.5"
        stroke="#8C5303"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M29.4 17.6C29.4 15.1 27 13.5 23.9 13.5C20.7 13.5 18.5 15.2 18.5 17.6C18.5 20.1 20.8 21.4 24.2 22.2C27.8 23.1 30 24.4 30 27.3C30 30.1 27.4 32 23.8 32C20.4 32 18.1 30.4 17.8 27.9"
        stroke="#8C5303"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
