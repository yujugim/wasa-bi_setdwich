import React, { useEffect, useRef, useState } from 'react';

/**
 * 상단 네비게이션 바(설정 옆)에 배치되는 BGM 켜기/끄기 + 자동 페이드 음량 조절 컨트롤
 * - 처음에는 소리 크기 조절바가 숨겨져 있다가, 소리 켜기를 누르면 버튼 아래에 나타남
 * - 일정 시간(2.8초) 조작이 없으면 부드럽게 fade-out 되어 사라짐
 */
export default function BgmControl({
  isPlaying,
  onToggle,
  volume,
  onVolumeChange,
  theme,
  isDark = false,
}) {
  const [isVolumeMounted, setIsVolumeMounted] = useState(false);
  const [isVolumeVisible, setIsVolumeVisible] = useState(false);
  const fadeTimerRef = useRef(null);
  const unmountTimerRef = useRef(null);

  const clearTimers = () => {
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current);
  };

  const scheduleFadeOut = () => {
    clearTimers();
    fadeTimerRef.current = setTimeout(() => {
      setIsVolumeVisible(false);
      unmountTimerRef.current = setTimeout(() => {
        setIsVolumeMounted(false);
      }, 420);
    }, 2800);
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleToggleClick = () => {
    const nextPlaying = !isPlaying;
    onToggle();

    if (nextPlaying) {
      setIsVolumeMounted(true);
      requestAnimationFrame(() => setIsVolumeVisible(true));
      scheduleFadeOut();
    } else {
      clearTimers();
      setIsVolumeVisible(false);
      unmountTimerRef.current = setTimeout(() => {
        setIsVolumeMounted(false);
      }, 300);
    }
  };

  const handleVolumeInput = (e) => {
    onVolumeChange(Number(e.target.value));
    setIsVolumeVisible(true);
    scheduleFadeOut();
  };

  const bgStyle = isDark
    ? 'rgba(255,255,255,0.14)'
    : theme?.headerBtnBg || 'rgba(255, 255, 255, 0.85)';
  const textStyle = isDark
    ? '#FFFFFF'
    : theme?.headerBtnText || '#333634';
  const borderStyle = isDark
    ? 'rgba(255,255,255,0.24)'
    : 'rgba(255,255,255,0.65)';
  const accentColor = theme?.primaryBtnBg || '#5e4f73';

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleToggleClick}
        style={{
          backgroundColor: bgStyle,
          color: textStyle,
          borderColor: borderStyle,
        }}
        className="min-h-[40px] px-3.5 py-2 border rounded-full text-xs sm:text-sm font-bold shadow-sm hover:brightness-95 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
        aria-label={isPlaying ? 'BGM 끄기' : 'BGM 켜기'}
      >
        <span>{isPlaying ? '🔊' : '🔇'}</span>
        <span>{isPlaying ? 'BGM 끄기' : 'BGM 켜기'}</span>
      </button>

      {isVolumeMounted && (
        <div
          onMouseEnter={clearTimers}
          onMouseLeave={scheduleFadeOut}
          style={{
            backgroundColor: isDark ? 'rgba(34, 30, 58, 0.94)' : 'rgba(255, 253, 248, 0.96)',
            color: isDark ? '#FFFFFF' : '#333634',
            borderColor: isDark ? 'rgba(255,255,255,0.24)' : theme?.cardBorder || '#D9D9D4',
          }}
          className={`absolute top-full right-0 mt-2 z-50 px-3.5 py-2.5 rounded-2xl border-2 shadow-xl backdrop-blur-md flex items-center gap-2 transition-all duration-400 ${
            isVolumeVisible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 -translate-y-1 pointer-events-none'
          }`}
        >
          <span className="text-[11px] font-extrabold whitespace-nowrap opacity-80">음량</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={handleVolumeInput}
            aria-label="BGM 소리 크기 조절"
            style={{ accentColor }}
            className="w-24 sm:w-28 h-1.5 cursor-pointer"
          />
          <span className="text-[11px] font-extrabold w-8 text-right tabular-nums">
            {Math.round(volume * 100)}%
          </span>
        </div>
      )}
    </div>
  );
}
