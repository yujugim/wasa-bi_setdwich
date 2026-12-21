import React from 'react';

/**
 * 동물의 숲 감성의 "거꾸로 매달린 나무 표지판" 목표 UI.
 * - 목표가 없을 때("뭐살래?")는 클릭 시 실생활 경제로 이동 가능 (onEmptyClick 전달 시)
 * - 목표가 설정되면 클릭 불가(pointer-events-none)로 전환되며, 목표가 비워지면 다시 활성화
 */
export default function HangingWoodSign({ goal, onEmptyClick, onGoalClick, className = '' }) {
  const hasGoal = Boolean(goal && goal.name && goal.name.trim());
  const canClickEmpty = !hasGoal && typeof onEmptyClick === 'function';
  const canClickGoal = hasGoal && typeof onGoalClick === 'function';
  const clickHandler = canClickEmpty ? onEmptyClick : canClickGoal ? onGoalClick : null;

  const signStyle = {
    backgroundColor: '#ccb59d',
    backgroundImage:
      'repeating-linear-gradient(180deg, rgba(141,116,94,0.08) 0px, rgba(141,116,94,0.08) 2px, transparent 2px, transparent 10px)',
  };

  const signInner = (
    <>
      {/* 양쪽 못 장식 */}
      <span className="absolute top-2 left-3 w-2 h-2 rounded-full bg-[#806752]" />
      <span className="absolute top-2 right-3 w-2 h-2 rounded-full bg-[#806752]" />

      {hasGoal ? (
        <span className="block text-[#4a3b2e]">
          <span className="block text-[11px] font-extrabold tracking-widest opacity-70">
            MY GOAL
          </span>
          <span className="block truncate text-base sm:text-xl font-extrabold leading-tight mt-0.5">
            {goal.name}
          </span>
          {Number(goal.amount) > 0 && (
            <span className="inline-block text-xs sm:text-sm font-extrabold text-[#faf4ec] mt-1">
              <span className="px-3 py-0.5 rounded-full bg-[#8d745e] shadow-sm">
                {Number(goal.amount).toLocaleString()}원
              </span>
            </span>
          )}
        </span>
      ) : (
        <span className="block text-[#4a3b2e] py-0.5">
          <span className="block text-[11px] font-extrabold tracking-widest opacity-70">
            MY GOAL
          </span>
          <span className="block text-xl sm:text-2xl font-extrabold leading-tight mt-0.5">
            뭐살래?
          </span>
        </span>
      )}
    </>
  );

  return (
    <div
      className={`absolute top-full left-1/2 -translate-x-1/2 z-20 flex justify-center pointer-events-none select-none ${className}`.trim()}
    >
      <div className="relative origin-top animate-swing motion-reduce:animate-none">
        {/* 밧줄 2가닥 */}
        <span className="absolute -top-3 left-7 w-1.5 h-6 rounded-full bg-[#967e68] shadow-sm pointer-events-none" />
        <span className="absolute -top-3 right-7 w-1.5 h-6 rounded-full bg-[#967e68] shadow-sm pointer-events-none" />

        {clickHandler ? (
          <button
            type="button"
            onClick={clickHandler}
            aria-label={
              hasGoal
                ? `현재 목표 ${goal.name} 달성 현황 보기`
                : '목표 정하러 실생활 경제로 이동하기'
            }
            className="relative mt-2.5 block min-w-[210px] sm:min-w-[290px] max-w-[300px] sm:max-w-[420px] px-7 py-3 sm:px-9 sm:py-3.5 rounded-3xl border-[4px] border-[#8d745e] text-center shadow-[0_7px_0_rgba(141,116,94,0.28)] pointer-events-auto cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.98] focus:outline-none"
            style={signStyle}
          >
            {signInner}
          </button>
        ) : (
          <div
            aria-label={hasGoal ? `현재 목표: ${goal.name}` : '목표: 뭐살래?'}
            className="relative mt-2.5 block min-w-[210px] sm:min-w-[290px] max-w-[300px] sm:max-w-[420px] px-7 py-3 sm:px-9 sm:py-3.5 rounded-3xl border-[4px] border-[#8d745e] text-center shadow-[0_7px_0_rgba(141,116,94,0.28)] pointer-events-none"
            style={signStyle}
          >
            {signInner}
          </div>
        )}
      </div>
    </div>
  );
}
