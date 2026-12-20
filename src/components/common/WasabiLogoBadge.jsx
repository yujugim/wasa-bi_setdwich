import React, { useEffect, useRef, useState } from 'react';
import bubbleLogoImg from '../../assets/wasabi-white-logo.png';
import { getCharacter } from '../../constants/characters';

const ACROSTIC_LINES = [
  { key: 'W', rest: '-itty' },
  { key: 'A', rest: '-nd' },
  { key: 'S', rest: '-upportive' },
  { key: 'A', rest: '-ssistant' },
  { key: ':', rest: '', isColon: true },
  { key: 'B', rest: '-road' },
  { key: 'I', rest: '-ntelligence' },
];

export default function WasabiLogoBadge({ theme, className = '' }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const containerRef = useRef(null);

  const activeTheme = theme || getCharacter().theme;
  const isOpen = isHovered || isPinned;

  useEffect(() => {
    if (!isPinned) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsPinned(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsPinned(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPinned]);

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center ${className}`.trim()}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        onClick={() => setIsPinned((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="WASA:BI 로고 의미 보기"
        className="inline-flex items-center cursor-pointer hover:scale-[1.03] active:scale-[0.98] transition-transform focus:outline-none"
      >
        <img
          src={bubbleLogoImg}
          alt="WASA:BI"
          draggable={false}
          className="h-12 sm:h-14 md:h-16 w-auto max-w-[240px] object-contain drop-shadow-[0_3px_8px_rgba(35,30,70,0.3)] select-none"
        />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          style={{
            background: activeTheme.tooltipBg,
            borderColor: activeTheme.tooltipBorder,
            color: activeTheme.tooltipText,
          }}
          className="absolute left-0 top-full mt-2.5 z-50 min-w-[210px] backdrop-blur-md border-2 rounded-3xl shadow-2xl px-4 py-3.5 transition-colors duration-300"
        >
          {/* 상단 말풍선 화살표 */}
          <div
            style={{
              backgroundColor: activeTheme.tooltipArrowBg,
              borderColor: activeTheme.tooltipBorder,
            }}
            className="absolute -top-2 left-6 w-3.5 h-3.5 border-l-2 border-t-2 rotate-45"
          />

          <div className="flex flex-col gap-0.5 font-['memomentKkukKkuk',sans-serif]">
            {ACROSTIC_LINES.map((line, index) =>
              line.isColon ? (
                <div
                  key={`colon-${index}`}
                  style={{ color: activeTheme.tooltipAccent }}
                  className="text-base font-extrabold leading-none py-0.5 pl-1"
                >
                  :
                </div>
              ) : (
                <div
                  key={`${line.key}-${index}`}
                  className="text-sm sm:text-base font-bold leading-snug tracking-wide flex items-baseline"
                >
                  <span
                    style={{ color: activeTheme.tooltipAccent }}
                    className="font-extrabold text-base sm:text-lg w-4 inline-block"
                  >
                    {line.key}
                  </span>
                  <span>{line.rest}</span>
                </div>
              )
            )}
          </div>

          {isPinned && (
            <div
              style={{
                borderColor: activeTheme.tooltipBorder,
                color: activeTheme.tooltipSubtle,
              }}
              className="mt-2 pt-2 border-t text-[11px] font-semibold"
            >
              📌 고정됨 · 다시 클릭해 닫기
            </div>
          )}
        </div>
      )}
    </div>
  );
}
