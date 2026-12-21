import React from 'react';
import { getCharacter } from '../../constants/characters';

/**
 * 우측 하단에 상시 고정되는 선택 캐릭터 동반 위젯.
 * - interactive=false일 때는 순수하게 캐릭터만 떠있음
 * - interactive=true일 때 클릭하면 요약 결론 팝업 등을 호출
 */
export default function FloatingCharacterBuddy({
  characterId,
  interactive = false,
  badgeText = '',
  onClick,
}) {
  const character = getCharacter(characterId);
  const { theme } = character;

  if (!interactive) {
    return (
      <div
        className="fixed bottom-16 right-3 sm:bottom-20 sm:right-5 z-30 pointer-events-none select-none"
        aria-hidden="true"
      >
        <div className="relative flex flex-col items-center">
          <div
            className="absolute inset-2 rounded-full blur-xl opacity-45 -z-10"
            style={{ backgroundColor: theme.accentBg }}
          />
          <img
            src={character.image}
            alt={character.name}
            draggable={false}
            className="w-32 h-32 sm:w-44 sm:h-44 object-contain animate-float drop-shadow-[0_10px_14px_rgba(60,50,100,0.28)]"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-16 right-3 sm:bottom-20 sm:right-5 z-40 select-none">
      <button
        type="button"
        onClick={onClick}
        aria-label={`${character.name} 눌러서 구매·저축 결론 보기`}
        className="group relative flex flex-col items-center cursor-pointer focus:outline-none transition-transform hover:scale-105 active:scale-95"
      >
        {badgeText && (
          <span
            className="mb-1 px-3 py-1 rounded-full text-xs font-extrabold border-2 shadow-md animate-bounce"
            style={{
              backgroundColor: theme.accentBg,
              borderColor: theme.accentBorder,
              color: theme.accentText,
            }}
          >
            {badgeText}
          </span>
        )}
        <div
          className="absolute inset-3 rounded-full blur-xl opacity-55 -z-10"
          style={{ backgroundColor: theme.accentBg }}
        />
        <img
          src={character.image}
          alt={character.name}
          draggable={false}
          className="w-36 h-36 sm:w-48 sm:h-48 object-contain animate-float drop-shadow-[0_12px_16px_rgba(60,50,100,0.34)]"
        />
      </button>
    </div>
  );
}
