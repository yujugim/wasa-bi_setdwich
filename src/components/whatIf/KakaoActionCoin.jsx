import React, { useId } from 'react';

/**
 * 카카오뱅크 시그니처 옐로우/골드 + 다크 브라운 타이포그래피 기반
 * 입체적인 5개 행동력 코인 ('K', 'A', 'K', 'A', 'O')
 */
export default function KakaoActionCoin({ letter = 'K', active = true, size = 34 }) {
  const uid = useId();
  const rimId = `kakao-coin-rim-${uid}`;
  const faceId = `kakao-coin-face-${uid}`;
  const shineId = `kakao-coin-shine-${uid}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full transition-all duration-500 ease-out select-none ${
        active
          ? 'scale-100 opacity-100 drop-shadow-[0_4px_7px_rgba(165,120,0,0.34)]'
          : 'scale-90 opacity-35 grayscale'
      }`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={rimId} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="45%" stopColor="#FFD400" />
            <stop offset="100%" stopColor="#C98D00" />
          </linearGradient>
          <radialGradient id={faceId} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFF8AE" />
            <stop offset="52%" stopColor="#FEE500" />
            <stop offset="100%" stopColor="#F0B400" />
          </radialGradient>
          <linearGradient id={shineId} x1="10" y1="6" x2="36" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* 하단 입체 두께 림 */}
        <circle cx="24" cy="25.5" r="20.5" fill="#A67200" opacity="0.55" />

        {/* 코인 외곽 테두리 */}
        <circle
          cx="24"
          cy="24"
          r="20.5"
          fill={`url(#${rimId})`}
          stroke="#6A4500"
          strokeWidth="1.6"
        />

        {/* 내부 깎인 베벨 링 */}
        <circle
          cx="24"
          cy="24"
          r="16.4"
          fill={`url(#${faceId})`}
          stroke="#FFFBE0"
          strokeWidth="1.3"
        />

        {/* 은은한 대각선 광택 */}
        <path
          d="M11 16C14 10 21 7.8 28 8.5C22 13 17 20 13 28C9.5 24 9.5 19.5 11 16Z"
          fill={`url(#${shineId})`}
        />

        {/* 얇은 음각 섀도우 + 선명한 다크 브라운 타이포그래피 */}
        <text
          x="24"
          y="30.6"
          textAnchor="middle"
          fill="#FFF7C2"
          fontSize="18.5"
          fontWeight="900"
          opacity="0.7"
          style={{ fontFamily: "'memomentKkukKkuk', 'Nunito', sans-serif" }}
        >
          {letter}
        </text>
        <text
          x="24"
          y="29.8"
          textAnchor="middle"
          fill="#3C1E1E"
          fontSize="18.5"
          fontWeight="900"
          style={{ fontFamily: "'memomentKkukKkuk', 'Nunito', sans-serif" }}
        >
          {letter}
        </text>
      </svg>
    </div>
  );
}
