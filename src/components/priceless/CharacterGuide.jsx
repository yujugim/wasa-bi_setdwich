import React from 'react';
import { getCharacter } from '../../constants/characters';

const MOOD_BADGE = {
  neutral: '🌱 함께 기록 중',
  curious: '💭 함께 고민 중...',
  happy: '✨ 온기가 퍼지는 중',
  worried: '🌧️ 신중히 살피는 중',
  wise: '🌙 깊이 사유 중',
};

/**
 * PRICELESS 공식 안내자: 사용자가 선택한 대표 캐릭터(도금이/예금이/벌금이/유금이)
 */
export default function CharacterGuide({
  characterId,
  mood = 'neutral',
  dialogue,
}) {
  const character = getCharacter(characterId);
  const { theme } = character;

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4 sm:gap-5">
      {/* 선택된 대표 캐릭터 프레임 */}
      <div className="relative shrink-0 flex flex-col items-center justify-center">
        <div
          className="w-28 h-28 sm:w-32 sm:h-32 rounded-[30px] border-2 flex items-center justify-center p-2 shadow-sm overflow-hidden transition-all"
          style={{
            background: theme.heroGradient,
            borderColor: theme.cardBorder,
          }}
        >
          <img
            src={character.image}
            alt={character.name}
            draggable={false}
            className="w-24 h-24 sm:w-28 sm:h-28 object-contain animate-float drop-shadow-[0_6px_10px_rgba(60,55,80,0.2)] select-none"
          />
        </div>
      </div>

      {/* 안내 말풍선 (Soft, but Profound) */}
      <div className="flex-1 bg-white/92 border-2 border-[#D9D9D4] rounded-[28px] p-5 sm:p-6 shadow-sm flex flex-col justify-center">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span
            className="px-3 py-0.5 rounded-full text-xs font-extrabold border"
            style={{
              backgroundColor: theme.softBg,
              borderColor: theme.cardBorder,
              color: theme.heroText,
            }}
          >
            🐾 안내자 {character.name}
          </span>
          <span className="text-xs font-bold text-[#7A7E7A]">
            {MOOD_BADGE[mood] || MOOD_BADGE.neutral}
          </span>
        </div>
        <p className="text-base sm:text-lg text-[#3A3D3B] leading-relaxed font-medium">
          {dialogue}
        </p>
      </div>
    </div>
  );
}
