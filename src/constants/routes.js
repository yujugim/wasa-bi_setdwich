export const SCREENS = {
  AUTH: 'AUTH',
  LOADING: 'LOADING',
  HOME: 'HOME',
  REAL_ECONOMY: 'REAL_ECONOMY',
  PRICELESS: 'PRICELESS',
  WHAT_IF: 'WHAT_IF',
};

export const SCREEN_META = {
  [SCREENS.AUTH]: {
    id: SCREENS.AUTH,
    label: '로그인 / 회원가입',
    shortLabel: '로그인',
    description: 'WASA:BI 계정으로 경제 탐험 시작하기',
  },
  [SCREENS.LOADING]: {
    id: SCREENS.LOADING,
    label: '로딩 화면',
    shortLabel: '로딩',
    description: '세계관을 연결하는 중...',
  },
  [SCREENS.HOME]: {
    id: SCREENS.HOME,
    label: '메인 홈',
    shortLabel: '홈',
    description: '실생활 경제와 두 가지 가상 경제 허브',
  },
  [SCREENS.REAL_ECONOMY]: {
    id: SCREENS.REAL_ECONOMY,
    label: '실생활 경제',
    shortLabel: '실생활 경제',
    description: '소비 목표, 용돈 관리 & AI 소비 전략',
  },
  [SCREENS.PRICELESS]: {
    id: SCREENS.PRICELESS,
    label: '가상 경제 1: Priceless',
    shortLabel: 'Priceless',
    description: '화폐와 가격이 사라진 세계의 가치 추리',
  },
  [SCREENS.WHAT_IF]: {
    id: SCREENS.WHAT_IF,
    label: '가상 경제 2: What If?',
    shortLabel: 'What If?',
    description: '수요/공급과 투자로 변화하는 마을 시뮬레이션',
  },
};
