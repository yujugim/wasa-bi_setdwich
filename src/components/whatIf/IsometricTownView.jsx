import React from 'react';

export default function IsometricTownView({
  playerName = '시민',
  hasUrgentMail = false,
  urgentEnvelopeType = 'cold-blue',
  ownedProperties = [],
  fatigue = 20,
  stress = 20,
  economyMood = '보통',
  onClickKiosk,
  onClickMailbox,
  onClickHome,
}) {
  const hasStudio = ownedProperties.some((p) => p.id === 'studio_room' && p.owned);
  const hasCafe = ownedProperties.some((p) => p.id === 'cafe_corner' && p.owned);
  const isTired = fatigue >= 70 || stress >= 70;

  return (
    <div className="relative rounded-[32px] overflow-hidden border-4 border-[#E6DAC3] bg-gradient-to-b from-[#DCEEF7] via-[#EEF6E8] to-[#D6E8CE] shadow-md p-4 sm:p-6">
      {/* 상단 상태 칩 */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="px-3.5 py-1 rounded-full bg-white/85 border border-[#D9CEB8] text-xs font-extrabold text-[#4E4438]">
          🏡 {playerName}의 등각투영 동네 · 경기 국면: {economyMood}
        </span>
        <span className="text-xs font-bold text-[#6B6052]">
          건물·키오스크·우편함을 클릭해 상호작용하세요!
        </span>
      </div>

      {/* 등각투영(Isometric) 2.5D 일러스트 씬 */}
      <div className="relative w-full flex justify-center">
        <svg
          viewBox="0 0 760 360"
          className="w-full max-w-[740px] h-auto select-none"
          role="img"
          aria-label="마을 주거 및 작은 빵집 등각투영 시뮬레이션 뷰"
        >
          {/* 구름 & 따뜻한 조명 */}
          <ellipse cx="140" cy="54" rx="52" ry="18" fill="#FFFFFF" opacity="0.75" />
          <ellipse cx="172" cy="48" rx="34" ry="14" fill="#FFFFFF" opacity="0.85" />
          <ellipse cx="610" cy="60" rx="58" ry="20" fill="#FFFFFF" opacity="0.75" />
          <circle cx="660" cy="52" r="24" fill="#FFE79E" opacity="0.85" />

          {/* 등각투영 잔디 섬 베이스 */}
          <polygon
            points="380,92 690,210 380,334 70,210"
            fill="#CFE6BE"
            stroke="#A8C894"
            strokeWidth="4"
          />
          <polygon
            points="70,210 380,334 380,350 70,226"
            fill="#B4CEA0"
          />
          <polygon
            points="690,210 380,334 380,350 690,226"
            fill="#9DBB88"
          />

          {/* 돌길 (Isometric Path) */}
          <polygon
            points="270,235 470,235 510,262 245,262"
            fill="#EFE7D6"
            stroke="#D8CCB4"
            strokeWidth="2"
          />

          {/* 추가 매입 부동산 1: 역세권 미니 원룸 (매입 시 등장) */}
          {hasStudio && (
            <g className="transition-all duration-500">
              <polygon points="560,130 635,160 560,192 485,160" fill="#F2D7DF" stroke="#C9A8B3" strokeWidth="2.5" />
              <polygon points="485,160 560,192 560,242 485,210" fill="#FFFDF8" stroke="#D9CEB8" strokeWidth="2.5" />
              <polygon points="560,192 635,160 635,210 560,242" fill="#F2EAE0" stroke="#D9CEB8" strokeWidth="2.5" />
              <rect x="515" y="185" width="16" height="20" rx="4" fill="#B8D8EE" />
              <text x="560" y="122" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5E4650">
                임대 원룸
              </text>
            </g>
          )}

          {/* 추가 매입 부동산 2: 골목 로스터리 (매입 시 등장) */}
          {hasCafe && (
            <g className="transition-all duration-500">
              <polygon points="155,132 222,158 155,186 88,158" fill="#D5E5F5" stroke="#9FBCD8" strokeWidth="2.5" />
              <polygon points="88,158 155,186 155,232 88,204" fill="#FFFDF8" stroke="#D9CEB8" strokeWidth="2.5" />
              <polygon points="155,186 222,158 222,204 155,232" fill="#ECE6DC" stroke="#D9CEB8" strokeWidth="2.5" />
              <text x="155" y="124" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#3B536B">
                로스터리
              </text>
            </g>
          )}

          {/* 좌측: 1인 가구 원룸 집 (클릭 시 휴식/생활비 모달) */}
          <g
            onClick={onClickHome}
            className="cursor-pointer hover:opacity-95 transition-opacity"
          >
            {/* 지붕 */}
            <polygon points="245,95 335,132 245,172 155,132" fill="#E8A58F" stroke="#C67E68" strokeWidth="3" />
            {/* 좌측 벽 */}
            <polygon points="155,132 245,172 245,238 155,198" fill="#FFF9EE" stroke="#D8C9B0" strokeWidth="3" />
            {/* 우측 벽 */}
            <polygon points="245,172 335,132 335,198 245,238" fill="#F3E8D6" stroke="#D8C9B0" strokeWidth="3" />
            {/* 창문 & 문 */}
            <rect x="184" y="168" width="24" height="24" rx="6" fill="#BCE0F2" stroke="#9CBFD1" strokeWidth="2" />
            <rect x="276" y="176" width="26" height="44" rx="6" fill="#C99668" stroke="#9C6D44" strokeWidth="2" />
            <rect x="195" y="238" width="104" height="22" rx="11" fill="#FFFDF8" stroke="#C67E68" strokeWidth="2" />
            <text x="247" y="253" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5A3D28">
              🏠 내 원룸 (휴식)
            </text>
          </g>

          {/* 우측: 작은 동네 빵집 & 매장 키오스크 (클릭 시 운영/자산 매입 모달) */}
          <g
            onClick={onClickKiosk}
            className="cursor-pointer hover:opacity-95 transition-opacity"
          >
            {/* 어닝 지붕 */}
            <polygon points="485,105 585,146 485,188 385,146" fill="#F7D08A" stroke="#D2A253" strokeWidth="3" />
            {/* 빵집 벽 */}
            <polygon points="385,146 485,188 485,252 385,210" fill="#FFFDF8" stroke="#D8C9B0" strokeWidth="3" />
            <polygon points="485,188 585,146 585,210 485,252" fill="#F5ECD9" stroke="#D8C9B0" strokeWidth="3" />
            {/* 쇼윈도 */}
            <rect x="410" y="176" width="44" height="32" rx="8" fill="#FFECC2" stroke="#D2A253" strokeWidth="2.5" />
            <circle cx="424" cy="192" r="6" fill="#D88E52" />
            <circle cx="440" cy="194" r="5" fill="#E3A56B" />
            {/* 키오스크 스탠드 */}
            <rect x="520" y="190" width="24" height="42" rx="6" fill="#6D8EA8" stroke="#4D6A82" strokeWidth="2.5" />
            <rect x="524" y="196" width="16" height="14" rx="3" fill="#DDF2FF" />
            <rect x="430" y="252" width="128" height="24" rx="12" fill="#FFFDF8" stroke="#D2A253" strokeWidth="2" />
            <text x="494" y="268" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5A3D12">
              🥐 빵집 키오스크 · 자산
            </text>
          </g>

          {/* 중앙 앞쪽: 우편함 (고지서 도착 시 다마고치풍 뱃지 강조!) */}
          <g
            onClick={onClickMailbox}
            className="cursor-pointer hover:scale-[1.03] transition-transform"
            style={{ transformOrigin: '365px 265px' }}
          >
            <rect x="360" y="246" width="8" height="34" rx="3" fill="#9E734E" />
            <rect
              x="344"
              y="224"
              width="40"
              height="26"
              rx="10"
              fill={hasUrgentMail ? '#A8CBE8' : '#D5D8DC'}
              stroke={hasUrgentMail ? '#5B84AA' : '#9AA0A6'}
              strokeWidth="3"
            />
            <rect x="352" y="232" width="24" height="4" rx="2" fill="#FFFFFF" />
            {hasUrgentMail && (
              <g className="animate-bounce">
                <circle
                  cx="384"
                  cy="216"
                  r="13"
                  fill={urgentEnvelopeType === 'cold-blue' ? '#5B84AA' : '#E09A48'}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text x="384" y="221" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#FFFFFF">
                  !
                </text>
              </g>
            )}
            <rect x="314" y="282" width="102" height="22" rx="11" fill="#FFFDF8" stroke="#5B84AA" strokeWidth="2" />
            <text x="365" y="297" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#35516B">
              {hasUrgentMail ? '📩 긴급 고지서!' : '📮 마을 우편함'}
            </text>
          </g>

          {/* 1인 가구 시민 캐릭터 */}
          <g className="animate-float motion-reduce:animate-none">
            <circle cx="315" cy="206" r="18" fill="#FFE6C9" stroke="#7A5A42" strokeWidth="2.5" />
            {/* 앞치마 몸통 */}
            <path d="M300 224 H330 L334 250 H296 Z" fill="#F2B8A2" stroke="#7A5A42" strokeWidth="2.5" />
            {/* 눈 */}
            {isTired ? (
              <>
                <path d="M306 205 L311 207 M319 207 L324 205" stroke="#4A3828" strokeWidth="2" strokeLinecap="round" />
                <path d="M311 214 Q315 211 319 214" stroke="#4A3828" strokeWidth="2" fill="none" />
              </>
            ) : (
              <>
                <circle cx="309" cy="205" r="2.2" fill="#4A3828" />
                <circle cx="321" cy="205" r="2.2" fill="#4A3828" />
                <path d="M311 212 Q315 216 319 212" stroke="#4A3828" strokeWidth="2" strokeLinecap="round" fill="none" />
              </>
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}
