import React from 'react';

export default function StickyGoalFlag({ goal, onClick }) {
  const hasGoal = Boolean(goal && goal.name && goal.name.trim());

  return (
    <button
      type="button"
      onClick={onClick}
      title={hasGoal ? `현재 고정된 목표: ${goal.name}` : '실생활 경제에서 목표를 설정해보세요'}
      className="group inline-flex items-center gap-2 min-h-[38px] max-w-[260px] sm:max-w-[340px] px-3 py-1.5 rounded-r-2xl rounded-tl-xl bg-[#ffd15c] text-[#16274c] border-2 border-[#fff6d6] shadow-md hover:bg-[#ffe18c] transition-all cursor-pointer text-left"
    >
      {/* 2D 깃발 아이콘 */}
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#16274c] text-[#ffd15c] shrink-0">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 3V21"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M6 4H19L15.8 9L19 14H6V4Z"
            fill="currentColor"
          />
        </svg>
      </span>

      {hasGoal ? (
        <span className="truncate text-xs sm:text-sm font-extrabold leading-tight">
          <span className="opacity-75 mr-1">목표</span>
          <span>{goal.name}</span>
          {Number(goal.amount) > 0 && (
            <span className="ml-1.5 px-1.5 py-0.5 rounded-md bg-[#16274c] text-[#ffd15c] text-[11px] font-bold">
              {Number(goal.amount).toLocaleString()}원
            </span>
          )}
        </span>
      ) : (
        <span className="truncate text-xs sm:text-sm font-extrabold">
          목표 함 적어봐! 뭐든 살수있어!
        </span>
      )}
    </button>
  );
}
