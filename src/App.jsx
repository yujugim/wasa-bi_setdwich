import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { AppProvider } from './context/AppContext';
import AuthScreen from './screens/AuthScreen';
import HomeScreen from './screens/HomeScreen';
import LoadingScreen from './screens/LoadingScreen';
import RealEconomyScreen from './screens/RealEconomyScreen';
import PricelessScreen from './screens/PricelessScreen';
import WhatIfScreen from './screens/WhatIfScreen';
import SoundPlayer from './components/SoundPlayer'; // 🎵 BGM 플레이어 임포트
import clickSfx from './assets/sounds/버튼 누를때 효과음.mp3'; // 🔊 전역 버튼 클릭 효과음
import { CHARACTERS, DEFAULT_CHARACTER_ID } from './constants/characters';

const PLAYER_NAME_KEY = 'wasabi_player_name_v1';
const PINNED_GOAL_KEY = 'wasabi_pinned_goal_v2';
const CHARACTER_KEY = 'wasabi_character_v1';
const CURRENT_SCREEN_KEY = 'wasabi_current_screen_v1';
const VALID_SCREENS = ['home', 'realEconomy', 'priceless', 'whatIf'];

const SCREEN_LOADING_MESSAGES = {
  realEconomy: '실생활 경제 시뮬레이터로 이동하고 있어요...',
  priceless: '화폐가 없는 세계, VELU로 이동하고 있어요...',
  whatIf: 'What If? 경제 마을로 출발하고 있어요...',
  home: '홈 화면으로 돌아가는 중이에요...',
};

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState(() => {
    try {
      const saved = localStorage.getItem(CURRENT_SCREEN_KEY);
      if (saved && VALID_SCREENS.includes(saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return 'home';
  });

  useEffect(() => {
    try {
      localStorage.setItem(CURRENT_SCREEN_KEY, currentScreen);
    } catch {
      // ignore storage errors
    }
  }, [currentScreen]);
  const [isScreenLoading, setIsScreenLoading] = useState(false);
  const [isLoadingFadingOut, setIsLoadingFadingOut] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('새로운 경제 세계로 이동 중이에요...');
  const navTimerRef = useRef(null);
  const fadeTimerRef = useRef(null);

  // 플레이어 이름 및 최초 설정 완료 여부
  const [playerName, setPlayerName] = useState(() => {
    try {
      return localStorage.getItem(PLAYER_NAME_KEY) || '';
    } catch {
      return '';
    }
  });

  const [isNameConfigured, setIsNameConfigured] = useState(false);

  // 선택 캐릭터 (최초 접속 시 기본값: 도금이 dogeum)
  const [characterId, setCharacterId] = useState(() => {
    try {
      const saved = localStorage.getItem(CHARACTER_KEY);
      if (saved && CHARACTERS.some((c) => c.id === saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CHARACTER_ID;
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHARACTER_KEY, characterId);
    } catch {
      // ignore storage errors
    }
  }, [characterId]);

  // 네비게이션바 나무 표지판 고정 목표
  const [pinnedGoal, setPinnedGoal] = useState(() => {
    try {
      const saved = localStorage.getItem(PINNED_GOAL_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return null;
  });

  useEffect(() => {
    try {
      localStorage.setItem(PLAYER_NAME_KEY, playerName);
    } catch {
      // ignore storage errors
    }
  }, [playerName]);

  useEffect(() => {
    if (!user?.uid) return;
    try {
      localStorage.setItem(`wasabi_profile_configured_v2_${user.uid}`, String(isNameConfigured));
    } catch {
      // ignore storage errors
    }
  }, [isNameConfigured, user?.uid]);

  useEffect(() => {
    try {
      if (pinnedGoal && pinnedGoal.name && pinnedGoal.name.trim()) {
        localStorage.setItem(PINNED_GOAL_KEY, JSON.stringify(pinnedGoal));
      } else {
        localStorage.removeItem(PINNED_GOAL_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [pinnedGoal]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setPlayerName((prev) => prev || currentUser.email?.split('@')[0] || '경제탐험가');
        try {
          const configured =
            localStorage.getItem(`wasabi_profile_configured_v2_${currentUser.uid}`) === 'true';
          setIsNameConfigured(configured);
        } catch {
          setIsNameConfigured(false);
        }
      } else {
        setIsNameConfigured(false);
        setCurrentScreen('home');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    };
  }, []);

  const navigateWithLoading = useCallback((nextScreen) => {
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);

    if (nextScreen === 'home') {
      setIsScreenLoading(false);
      setIsLoadingFadingOut(false);
      setCurrentScreen('home');
      return;
    }

    setLoadingMsg(SCREEN_LOADING_MESSAGES[nextScreen] || '이동 중이에요...');
    setIsLoadingFadingOut(false);
    setIsScreenLoading(true);

    // 로딩 완료 시 대상 화면을 먼저 마운트하고 로딩 화면을 부드럽게 페이드 아웃
    navTimerRef.current = setTimeout(() => {
      setCurrentScreen(nextScreen);
      setIsLoadingFadingOut(true);
      fadeTimerRef.current = setTimeout(() => {
        setIsScreenLoading(false);
        setIsLoadingFadingOut(false);
      }, 480);
    }, 1000);
  }, []);

  // BGM 재생 여부 및 소리 크기 상태 (접속 시 자동 재생 기본 활성화)
  const [isBgmPlaying, setIsBgmPlaying] = useState(true);
  const [bgmVolume, setBgmVolume] = useState(() => {
    try {
      const savedVol = Number(localStorage.getItem('wasabi_bgm_volume_v1'));
      if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 1) return savedVol;
    } catch {
      // ignore storage errors
    }
    return 0.5;
  });

  // 전역 버튼 클릭 효과음 리스너 (button, a, [role="button"])
  useEffect(() => {
    const handleGlobalButtonClick = (event) => {
      const target = event.target?.closest?.('button, a, [role="button"]');
      if (!target || target.disabled || target.getAttribute('aria-disabled') === 'true') return;

      try {
        const sfx = new Audio(clickSfx);
        sfx.volume = Math.max(0.15, Math.min(1, bgmVolume));
        sfx.play().catch(() => {
          // 브라우저 자동재생 정책 제한 예외 처리
        });
      } catch {
        // ignore audio instantiation errors
      }
    };

    document.addEventListener('click', handleGlobalButtonClick, true);
    return () => document.removeEventListener('click', handleGlobalButtonClick, true);
  }, [bgmVolume]);

  useEffect(() => {
    try {
      localStorage.setItem('wasabi_bgm_volume_v1', String(bgmVolume));
    } catch {
      // ignore storage errors
    }
  }, [bgmVolume]);

  const bgmControl = useMemo(
    () => ({
      isPlaying: isBgmPlaying,
      onToggle: () => setIsBgmPlaying((prev) => !prev),
      volume: bgmVolume,
      onVolumeChange: (nextVol) => setBgmVolume(Math.max(0, Math.min(1, nextVol))),
    }),
    [isBgmPlaying, bgmVolume]
  );

  if (loading) {
    return (
      <LoadingScreen
        characterId={characterId}
        message="WASA:BI 경제 마을을 불러오고 있어요..."
      />
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const displayName = playerName.trim() || user.email?.split('@')[0] || '경제탐험가';

  const renderScreen = () => {
    switch (currentScreen) {
      case 'realEconomy':
        return (
          <RealEconomyScreen
            setCurrentScreen={navigateWithLoading}
            playerName={displayName}
            pinnedGoal={pinnedGoal}
            setPinnedGoal={setPinnedGoal}
            characterId={characterId}
            bgmControl={bgmControl}
          />
        );
      case 'priceless':
        return (
          <PricelessScreen
            setCurrentScreen={navigateWithLoading}
            playerName={displayName}
            characterId={characterId}
            bgmControl={bgmControl}
          />
        );
      case 'whatIf':
        return (
          <WhatIfScreen
            setCurrentScreen={navigateWithLoading}
            playerName={displayName}
            characterId={characterId}
            bgmControl={bgmControl}
          />
        );
      case 'home':
      default:
        return (
          <HomeScreen
            setCurrentScreen={navigateWithLoading}
            playerName={playerName}
            setPlayerName={setPlayerName}
            isNameConfigured={isNameConfigured}
            setIsNameConfigured={setIsNameConfigured}
            pinnedGoal={pinnedGoal}
            setPinnedGoal={setPinnedGoal}
            characterId={characterId}
            setCharacterId={setCharacterId}
            bgmControl={bgmControl}
          />
        );
    }
  };

  return (
    <AppProvider>
      <div className="relative min-h-screen">
        {renderScreen()}
        {/* 🎵 화면 상태에 따라 음악이 바뀌는 BGM 플레이어 */}
        <SoundPlayer
          currentScreen={currentScreen}
          isPlaying={isBgmPlaying}
          onToggle={() => setIsBgmPlaying((prev) => !prev)}
          volume={bgmVolume}
        />
      </div>
      {isScreenLoading && (
        <LoadingScreen
          characterId={characterId}
          message={loadingMsg}
          isFadingOut={isLoadingFadingOut}
        />
      )}
    </AppProvider>
  );
}