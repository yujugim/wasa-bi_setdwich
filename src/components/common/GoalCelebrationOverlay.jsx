import React, { useEffect } from 'react';

const CONFETTI_PIECES = [
  { left: '8%', color: '#FEE500', delay: '0ms', size: 12 },
  { left: '16%', color: '#FF9EAA', delay: '120ms', size: 10 },
  { left: '24%', color: '#9BD4B4', delay: '220ms', size: 13 },
  { left: '33%', color: '#A5C9F7', delay: '80ms', size: 11 },
  { left: '42%', color: '#FFD15C', delay: '190ms', size: 14 },
  { left: '51%', color: '#D3B8F2', delay: '40ms', size: 12 },
  { left: '60%', color: '#FEE500', delay: '260ms', size: 10 },
  { left: '69%', color: '#9BD4B4', delay: '140ms', size: 13 },
  { left: '78%', color: '#FF9EAA', delay: '90ms', size: 11 },
  { left: '86%', color: '#A5C9F7', delay: '210ms', size: 14 },
  { left: '92%', color: '#FFD15C', delay: '160ms', size: 10 },
];

/**
 * 목표 달성 시 한 번만 재생되는 특별 축하 애니메이션 오버레이
 */
export default function GoalCelebrationOverlay({
  isOpen,
  title = '목표 달성을 축하해요!',
  subtitle = '',
  badgeText = 'GOAL ACHIEVED',
  characterImage,
  characterName,
  onClose,
  autoCloseMs = 4600,
}) {
  useEffect(() => {
    if (!isOpen || !autoCloseMs) return undefined;
    const timer = setTimeout(() => {
      if (typeof onClose === 'function') onClose();
    }, autoCloseMs);
    return () => clearTimeout(timer);
  }, [isOpen, autoCloseMs, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[70] bg-[#1d192b]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden"
      onClick={onClose}
    >
      {/* 상단에서 흩날리는 축하 컨페티 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            className="absolute top-0 rounded-sm animate-confetti-fall"
            style={{
              left: piece.left,
              width: `${piece.size}px`,
              height: `${Math.round(piece.size * 1.4)}px`,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
            }}
          />
        ))}
      </div>

      {/* 중앙 축하 카드 */}
      <div
        className="relative w-full max-w-md rounded-[36px] border-4 border-[#FEE500] bg-[#FFFDF7] p-7 sm:p-8 text-center shadow-2xl space-y-4 animate-celebration-burst text-[#333634]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#FEE500] text-[#3C1E1E] text-xs font-extrabold shadow-sm">
          <span>🎉</span>
          <span>{badgeText}</span>
        </div>

        {characterImage && (
          <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-[#FEE500]/35 blur-xl animate-pulse" />
            <img
              src={characterImage}
              alt={characterName || '캐릭터'}
              className="relative w-24 h-24 object-contain animate-bounce"
            />
          </div>
        )}

        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2f2938]">{title}</h2>
        {subtitle && (
          <p className="text-sm sm:text-base text-[#5c5669] leading-relaxed font-bold">
            {subtitle}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-2xl bg-[#3C1E1E] hover:bg-[#522b2b] text-[#FEE500] font-extrabold text-sm cursor-pointer shadow-sm"
        >
          계속 이어가기
        </button>
      </div>
    </div>
  );
}
