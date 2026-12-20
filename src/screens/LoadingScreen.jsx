import React, { useId } from 'react';
import { getCharacter } from '../constants/characters';

/**
 * 카카오뱅크 심볼('k' 마크)이 각인된 입체 금빛 코인 SVG
 */
function KakaoBankCoin({ size = 38 }) {
  const uid = useId();
  const rimId = `kb-rim-${uid}`;
  const faceId = `kb-face-${uid}`;
  const shineId = `kb-shine-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_4px_7px_rgba(180,150,70,0.28)] select-none"
    >
      <defs>
        <linearGradient id={rimId} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDF0" />
          <stop offset="48%" stopColor="#FFF0A8" />
          <stop offset="100%" stopColor="#E6CC7A" />
        </linearGradient>
        <radialGradient id={faceId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFFEF5" />
          <stop offset="54%" stopColor="#FFF3B2" />
          <stop offset="100%" stopColor="#F5DC86" />
        </radialGradient>
        <linearGradient id={shineId} x1="10" y1="6" x2="36" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
          <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 입체 하단 림 */}
      <circle cx="24" cy="25.6" r="20.2" fill="#D4B86A" opacity="0.58" />

      {/* 코인 외곽 테두리 */}
      <circle cx="24" cy="24" r="20.2" fill={`url(#${rimId})`} stroke="#B5964C" strokeWidth="1.5" />

      {/* 코인 베벨 면 */}
      <circle cx="24" cy="24" r="16.2" fill={`url(#${faceId})`} stroke="#FFFDF2" strokeWidth="1.3" />

      {/* 대각선 글래스 광택 */}
      <path
        d="M11 16C14 10 21 7.8 28 8.5C22 13 17 20 13 28C9.5 24 9.5 19.5 11 16Z"
        fill={`url(#${shineId})`}
      />

      {/* 정중앙 카카오뱅크 브랜드 심볼 (코코아 브라운 둥근 스탬프 + 파스텔 옐로우 'k' 마크) */}
      <rect x="15.2" y="14.5" width="17.6" height="19" rx="5.2" fill="#4A322C" />
      {/* 소문자 'k' 심볼 */}
      <path
        d="M20.3 18.4V29.6"
        stroke="#FFF3B2"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M26.7 21.8L21.2 25.4L27.1 29.6"
        stroke="#FFF3B2"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const FOUNTAIN_COINS = [
  { fx: '-74px', fy: '-122px', fr: '-26deg', delay: '0ms', size: 36 },
  { fx: '74px', fy: '-124px', fr: '26deg', delay: '260ms', size: 36 },
  { fx: '-34px', fy: '-148px', fr: '-14deg', delay: '520ms', size: 40 },
  { fx: '34px', fy: '-150px', fr: '14deg', delay: '780ms', size: 40 },
  { fx: '-4px', fy: '-164px', fr: '-8deg', delay: '1040ms', size: 42 },
  { fx: '8px', fy: '-134px', fr: '12deg', delay: '1300ms', size: 34 },
];

const FOUNTAIN_DROPLETS = [
  { dx: '-56px', dy: '-88px', delay: '120ms' },
  { dx: '58px', dy: '-92px', delay: '420ms' },
  { dx: '-24px', dy: '-108px', delay: '740ms' },
  { dx: '26px', dy: '-106px', delay: '1060ms' },
];

export default function LoadingScreen({
  characterId,
  isFadingOut = false,
}) {
  const character = getCharacter(characterId);
  const { theme } = character;

  return (
    <div
      className={`fixed inset-0 z-50 min-h-screen flex flex-col items-center justify-center px-6 text-center transition-opacity duration-500 ease-out select-none ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: theme.loadingGradient || theme.heroGradient,
        color: theme.heroText,
      }}
      role="status"
      aria-live="polite"
      aria-label="로딩 중..."
    >
      {/* 중앙 '카카오뱅크 코인 분수대' 인터랙션 */}
      <div className="relative w-72 h-72 flex flex-col items-center justify-end pb-2">
        {/* 위로 힘차게 솟구쳐 오르는 코인 분수 파티클 */}
        <div
          className="relative w-full h-36 flex items-end justify-center pointer-events-none z-20"
          aria-hidden="true"
        >
          {FOUNTAIN_COINS.map((coin, idx) => (
            <div
              key={idx}
              className="absolute bottom-2 animate-coin-fountain"
              style={{
                '--fx': coin.fx,
                '--fy': coin.fy,
                '--fr': coin.fr,
                animationDelay: coin.delay,
              }}
            >
              <KakaoBankCoin size={coin.size} />
            </div>
          ))}

          {FOUNTAIN_DROPLETS.map((drop, idx) => (
            <span
              key={idx}
              className="absolute bottom-3 w-2.5 h-2.5 rounded-full bg-white/85 animate-fountain-droplet"
              style={{
                '--dx': drop.dx,
                '--dy': drop.dy,
                animationDelay: drop.delay,
              }}
            />
          ))}
        </div>

        {/* 중앙 2단 파스텔 분수대 그래픽 + 은은한 물결 */}
        <div className="relative w-64 h-32 flex items-center justify-center -mt-3">
          {/* 수면 동심원 물결 */}
          <span
            aria-hidden="true"
            className="absolute bottom-2 w-48 h-12 rounded-full border-2 border-white/70 animate-water-ripple"
            style={{ animationDelay: '0ms' }}
          />
          <span
            aria-hidden="true"
            className="absolute bottom-2 w-48 h-12 rounded-full border-2 border-white/45 animate-water-ripple"
            style={{ animationDelay: '780ms' }}
          />

          <svg
            width="224"
            height="120"
            viewBox="0 0 224 120"
            fill="none"
            aria-hidden="true"
            className="relative z-10 drop-shadow-[0_12px_20px_rgba(80,70,110,0.16)]"
          >
            {/* 하단 분수 수조 받침 */}
            <ellipse cx="112" cy="94" rx="92" ry="18" fill="rgba(255,255,255,0.42)" />
            <path
              d="M34 74 C34 98, 62 110, 112 110 C162 110, 190 98, 190 74 Z"
              fill="rgba(255,255,255,0.72)"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="2.5"
            />
            <ellipse
              cx="112"
              cy="74"
              rx="78"
              ry="14"
              fill="#DCE9F5"
              fillOpacity="0.8"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="2"
            />

            {/* 중앙 기둥 */}
            <rect
              x="98"
              y="44"
              width="28"
              height="32"
              rx="8"
              fill="rgba(255,255,255,0.88)"
              stroke="#E2DEC9"
              strokeWidth="2"
            />

            {/* 상단 분수 접시 */}
            <path
              d="M66 40 C66 56, 84 62, 112 62 C140 62, 158 56, 158 40 Z"
              fill="rgba(255,255,255,0.86)"
              stroke="rgba(255,255,255,0.98)"
              strokeWidth="2.5"
            />
            <ellipse
              cx="112"
              cy="40"
              rx="46"
              ry="9.5"
              fill="#FFF3B2"
              fillOpacity="0.62"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="2"
            />

            {/* 분수대 노즐 입구 */}
            <path
              d="M104 40 L108 24 H116 L120 40 Z"
              fill="#FFFFFF"
              stroke="#D9D9D4"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <ellipse cx="112" cy="24" rx="5.5" ry="2.2" fill="#FFF3B2" />
          </svg>
        </div>
      </div>

      {/* 간소화된 단일 문구 ("로딩 중...") */}
      <p
        className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-wide"
        style={{
          fontFamily: "'memomentKkukKkuk', 'Gowun Dodum', sans-serif",
          textShadow: '0 2px 12px rgba(255,255,255,0.82)',
        }}
      >
        로딩 중...
      </p>
    </div>
  );
}
