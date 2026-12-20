import React from 'react';

/**
 * PRICELESS 공식 마스코트: 하얀색 대두 고양이 (Soft, but Profound)
 * mood: 'neutral' | 'curious' | 'happy' | 'worried' | 'wise'
 */
export default function BigHeadCatGuide({ mood = 'neutral', dialogue, speaker = '하얀 대두 고양이' }) {
  const renderEyes = () => {
    if (mood === 'happy') {
      return (
        <>
          <path d="M56 72 Q62 65 68 72" stroke="#3A3D3B" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M92 72 Q98 65 104 72" stroke="#3A3D3B" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </>
      );
    }
    if (mood === 'worried') {
      return (
        <>
          <ellipse cx="62" cy="72" rx="4.5" ry="5.5" fill="#3A3D3B" />
          <ellipse cx="98" cy="72" rx="4.5" ry="5.5" fill="#3A3D3B" />
          <path d="M54 62 L68 65" stroke="#6B6E6B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M106 62 L92 65" stroke="#6B6E6B" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    }
    if (mood === 'wise') {
      return (
        <>
          <path d="M56 71 H68" stroke="#3A3D3B" strokeWidth="3" strokeLinecap="round" />
          <path d="M92 71 H104" stroke="#3A3D3B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="62" cy="74" r="2.5" fill="#3A3D3B" />
          <circle cx="98" cy="74" r="2.5" fill="#3A3D3B" />
        </>
      );
    }
    return (
      <>
        <circle cx="62" cy="71" r="4.8" fill="#3A3D3B" />
        <circle cx="98" cy="71" r="4.8" fill="#3A3D3B" />
        <circle cx="60.5" cy="69" r="1.6" fill="#FFFFFF" />
        <circle cx="96.5" cy="69" r="1.6" fill="#FFFFFF" />
      </>
    );
  };

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
      {/* 하얀 대두 고양이 캐릭터 */}
      <div className="shrink-0 animate-float motion-reduce:animate-none">
        <svg
          width="112"
          height="116"
          viewBox="0 0 160 165"
          fill="none"
          aria-label="하얀색 대두 고양이 마스코트"
          className="drop-shadow-[0_6px_12px_rgba(90,95,90,0.14)]"
        >
          {/* 작은 몸통 */}
          <path
            d="M60 118 C54 134 56 150 66 153 H94 C104 150 106 134 100 118 Z"
            fill="#FFFFFF"
            stroke="#C9C8C2"
            strokeWidth="3"
          />
          {/* 스카프 포인트 (Sage Green) */}
          <path
            d="M57 115 Q80 126 103 115 Q100 125 80 127 Q60 125 57 115 Z"
            fill="#B8C2B3"
          />
          {/* 왼귀 / 오른귀 */}
          <path d="M36 52 L32 20 L62 34 Z" fill="#FFFFFF" stroke="#C9C8C2" strokeWidth="3" strokeLinejoin="round" />
          <path d="M124 52 L128 20 L98 34 Z" fill="#FFFFFF" stroke="#C9C8C2" strokeWidth="3" strokeLinejoin="round" />
          <path d="M40 46 L38 28 L55 37 Z" fill="#E8DFDC" />
          <path d="M120 46 L122 28 L105 37 Z" fill="#E8DFDC" />

          {/* 대두 머리 */}
          <ellipse
            cx="80"
            cy="74"
            rx="54"
            ry="46"
            fill="#FFFFFF"
            stroke="#C9C8C2"
            strokeWidth="3"
          />

          {/* 수염 */}
          <path d="M22 72 L37 74 M21 82 L37 81" stroke="#B6B6B0" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M138 72 L123 74 M139 82 L123 81" stroke="#B6B6B0" strokeWidth="2.2" strokeLinecap="round" />

          {/* 볼터치 */}
          <ellipse cx="48" cy="82" rx="7" ry="4" fill="#EFE2DF" />
          <ellipse cx="112" cy="82" rx="7" ry="4" fill="#EFE2DF" />

          {/* 표정 눈 */}
          {renderEyes()}

          {/* 코 & 입 */}
          <polygon points="80,77 77,81 83,81" fill="#C9A8A8" />
          {mood === 'worried' ? (
            <path d="M74 87 Q80 83 86 87" stroke="#5A5D5A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M73 84 Q76.5 88 80 84 Q83.5 88 87 84" stroke="#5A5D5A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          )}
        </svg>
      </div>

      {/* 안내 말풍선 */}
      <div className="flex-1 bg-white/90 border-2 border-[#D9D9D4] rounded-3xl p-4 sm:p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="px-2.5 py-0.5 rounded-full bg-[#B8C2B3]/45 text-[#3A3D3B] text-xs font-extrabold">
            🐾 {speaker}
          </span>
          {mood === 'curious' && <span className="text-xs text-[#6B6E6B]">생각 중...</span>}
        </div>
        <p className="text-sm sm:text-base text-[#3A3D3B] leading-relaxed">
          {dialogue}
        </p>
      </div>
    </div>
  );
}
