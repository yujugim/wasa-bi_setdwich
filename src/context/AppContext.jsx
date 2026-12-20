import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import { SCREENS } from '../constants/routes';

const AppContext = createContext(null);

const INITIAL_REAL_ECONOMY = {
  allowance: 50000,
  savedAmount: 18000,
  wishlistItem: '무선 노이즈캔슬링 헤드폰',
  purpose: '집중 학습 및 등하교 음악 감상',
  targetPrice: 120000,
  aiStrategy:
    '현재 용돈의 40%를 저축하면 약 5주 뒤 목표 달성! 충동 구매(간식/굿즈)를 주 1회 줄이면 1주 단축할 수 있어요.',
};

const INITIAL_PRICELESS = {
  episodeIndex: 0,
  guessedValue: '',
  solvedCount: 0,
  lastFeedback: '',
};

const INITIAL_WHAT_IF = {
  turn: 1,
  townCoins: 100,
  demandLevel: '보통',
  supplyLevel: '보통',
  villageMood: '평온함',
  investedSector: '친환경 빵집',
};

export function AppProvider({ children }) {
  const [currentScreen, setCurrentScreen] = useState(SCREENS.AUTH);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loadingTarget, setLoadingTarget] = useState(SCREENS.HOME);
  const [loadingMessage, setLoadingMessage] = useState('WASA:BI 경제 세계로 이동 중이에요...');

  const [user, setUser] = useState({
    isLoggedIn: false,
    nickname: '경제탐험가',
    grade: '중학생',
  });

  const [realEconomy, setRealEconomy] = useState(INITIAL_REAL_ECONOMY);
  const [pricelessState, setPricelessState] = useState(INITIAL_PRICELESS);
  const [whatIfState, setWhatIfState] = useState(INITIAL_WHAT_IF);

  const transitionTimerRef = useRef(null);

  const navigateTo = useCallback((nextScreen, options = {}) => {
    const { withLoading = false, message = '새로운 경제 세계를 준비하고 있어요...' } = options;

    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }

    setIsTransitioning(true);
    transitionTimerRef.current = setTimeout(() => {
      if (withLoading) {
        setLoadingTarget(nextScreen);
        setLoadingMessage(message);
        setCurrentScreen(SCREENS.LOADING);
      } else {
        setCurrentScreen(nextScreen);
      }
      setIsTransitioning(false);
    }, 200);
  }, []);

  const loginUser = useCallback(
    (nickname = '경제탐험가', mode = 'login') => {
      setUser((prev) => ({
        ...prev,
        isLoggedIn: true,
        nickname: nickname.trim() || '경제탐험가',
      }));
      navigateTo(SCREENS.HOME, {
        withLoading: true,
        message:
          mode === 'signup'
            ? 'WASA:BI 새 모험가 계정을 만들고 있어요!'
            : '내 경제 데이터와 가상 세계를 불러오고 있어요!',
      });
    },
    [navigateTo]
  );

  const logoutUser = useCallback(() => {
    setUser((prev) => ({ ...prev, isLoggedIn: false }));
    navigateTo(SCREENS.AUTH);
  }, [navigateTo]);

  const value = {
    currentScreen,
    isTransitioning,
    loadingTarget,
    loadingMessage,
    navigateTo,
    user,
    loginUser,
    logoutUser,
    realEconomy,
    setRealEconomy,
    pricelessState,
    setPricelessState,
    whatIfState,
    setWhatIfState,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
