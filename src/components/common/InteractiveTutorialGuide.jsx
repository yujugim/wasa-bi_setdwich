import React from 'react';

/**
 * 실제 화면 요소를 강조하며 단계별로 진행하는 체험형 튜토리얼 가이드 바
 * - 모달로 화면을 가리지 않고, 사용자가 강조된 실제 버튼을 직접 눌러 다음 단계로 넘어가도록 안내
 */
export default function InteractiveTutorialGuide({
  isOpen,
  stepIndex,
  totalSteps,
  title,
  description,
  actionHint,
  characterImage,
  characterName,
  onSkip,
  onNext,
  isLastStep = false,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:w-[400px] z-[60] animate-modal-in"
      role="region"
      aria-label="체험형 튜토리얼 안내"
    >
      <div className="rounded-[28px] border-[3px] border-[#FEE500] bg-[#FFFDF8]/95 backdrop-blur-md shadow-2xl p-4 sm:p-5 space-y-3 text-[#333634]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {characterImage && (
              <img
                src={characterImage}
                alt={characterName || '가이드'}
                className="w-10 h-10 rounded-full object-contain bg-[#F2F0E9] border border-[#D9D9D4] p-0.5 shrink-0"
              />
            )}
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FEE500] text-[#3C1E1E] text-[11px] font-extrabold">
                체험 튜토리얼 {stepIndex + 1} / {totalSteps}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold mt-0.5">{title}</h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onSkip}
            className="px-2.5 py-1 rounded-full bg-[#F2F0E9] hover:bg-[#E5E2D8] text-[11px] font-extrabold text-[#5F635F] cursor-pointer shrink-0"
          >
            건너뛰기
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#4F534F] leading-relaxed">{description}</p>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] font-extrabold text-[#7B5D19] bg-[#FFF7D6] px-3 py-1 rounded-xl border border-[#E7CE38]">
            👆 {actionHint}
          </span>
          {typeof onNext === 'function' && (
            <button
              type="button"
              onClick={onNext}
              className="px-3.5 py-1.5 rounded-xl bg-[#3C1E1E] text-[#FEE500] text-xs font-extrabold cursor-pointer shrink-0"
            >
              {isLastStep ? '완료' : '다음 →'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
