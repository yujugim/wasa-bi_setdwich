import React, { useEffect, useRef, useState } from 'react';

import homeBgm from '../assets/sounds/homebackgroundmusic.mp3';
import pricelessBgm from '../assets/sounds/pricelessbackgroundmusic.mp3';
import whatifBgm from '../assets/sounds/whatifbackgroundmusic.mp3';
import lifeBgm from '../assets/sounds/실생활경제화면backgroundmusic.mp3';

function getAudioSource(screen) {
  switch (screen) {
    case 'priceless':
      return pricelessBgm;
    case 'whatIf':
    case 'whatif':
      return whatifBgm;
    case 'realEconomy':
    case 'life':
      return lifeBgm;
    case 'home':
    default:
      return homeBgm;
  }
}

export default function SoundPlayer({
  currentScreen,
  isPlaying: controlledPlaying,
  onToggle: controlledToggle,
  volume = 0.5,
}) {
  const [internalPlaying, setInternalPlaying] = useState(false);
  const isControlled = typeof controlledPlaying === 'boolean' && typeof controlledToggle === 'function';
  const isPlaying = isControlled ? controlledPlaying : internalPlaying;

  const audioRef = useRef(null);
  const currentScreenRef = useRef(currentScreen);
  const isPlayingRef = useRef(isPlaying);

  isPlayingRef.current = isPlaying;

  if (!audioRef.current) {
    const audio = new Audio(getAudioSource(currentScreen));
    audio.loop = true;
    audio.volume = Math.max(0, Math.min(1, volume));
    audioRef.current = audio;
  }

  // 음량 변경 시 즉시 반영
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, volume));
    }
  }, [volume]);

  // 재생/일시정지 상태 동기화 + 브라우저 자동재생 정책 차단 시 첫 상호작용에 즉시 자동 재생
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    let unlockListener = null;

    const removeUnlockListener = () => {
      if (unlockListener) {
        window.removeEventListener('pointerdown', unlockListener, true);
        window.removeEventListener('keydown', unlockListener, true);
        unlockListener = null;
      }
    };

    const tryPlay = () => {
      audio.play().catch((err) => {
        console.log('자동재생 정책 제한 (첫 상호작용 시 자동 시작):', err);
        if (!unlockListener && isPlayingRef.current) {
          unlockListener = () => {
            if (isPlayingRef.current && audioRef.current) {
              audioRef.current.play().catch(() => {});
            }
            removeUnlockListener();
          };
          window.addEventListener('pointerdown', unlockListener, true);
          window.addEventListener('keydown', unlockListener, true);
        }
      });
    };

    if (isPlaying) {
      tryPlay();
    } else {
      removeUnlockListener();
      audio.pause();
    }

    return () => {
      removeUnlockListener();
    };
  }, [isPlaying]);

  // 화면 전환 시 음악 자동 교체
  useEffect(() => {
    if (currentScreenRef.current === currentScreen) return;
    currentScreenRef.current = currentScreen;

    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.src = getAudioSource(currentScreen);
    audio.loop = true;
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.load();

    if (isPlayingRef.current) {
      audio.play().catch((err) => {
        console.log('재생 오류:', err);
      });
    }
  }, [currentScreen, volume]);

  // 언마운트 시 정리
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleTogglePlay = () => {
    if (isControlled) {
      controlledToggle();
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (internalPlaying) {
      audio.pause();
      setInternalPlaying(false);
    } else {
      audio
        .play()
        .then(() => setInternalPlaying(true))
        .catch((err) => {
          console.log('자동재생 정책 제한:', err);
        });
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        type="button"
        onClick={handleTogglePlay}
        className="px-4 py-2 bg-white/90 backdrop-blur-md rounded-full shadow-lg border border-gray-200 text-xs sm:text-sm font-semibold hover:bg-white transition-all flex items-center gap-2 text-slate-800 cursor-pointer"
        aria-label={isPlaying ? 'BGM 끄기' : 'BGM 켜기'}
      >
        <span>{isPlaying ? '🔊 BGM 끄기' : '🔇 BGM 켜기'}</span>
      </button>
    </div>
  );
}
