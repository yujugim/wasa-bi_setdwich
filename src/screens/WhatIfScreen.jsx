import React, { useEffect, useMemo, useState } from 'react';
import { getCharacter } from '../constants/characters';
import KakaoActionCoin from '../components/whatIf/KakaoActionCoin';
import BgmControl from '../components/common/BgmControl';
import FloatingCharacterBuddy from '../components/common/FloatingCharacterBuddy';
import GoalCelebrationOverlay from '../components/common/GoalCelebrationOverlay';
import InteractiveTutorialGuide from '../components/common/InteractiveTutorialGuide';
import {
  BedIcon,
  BellAlertIcon,
  BillCalendarIcon,
  ClipboardInfoIcon,
  HeartPulseIcon,
  HomeAssetIcon,
  LaptopIcon,
  MailboxIcon,
  SavingsJarIcon,
  SettingsGearIcon,
  SparkIdeaIcon,
  TrophyIcon,
  WalletIcon,
  WorkBagIcon,
} from '../components/whatIf/WhatIfIcons';
import { generateRandomScenario } from '../data/whatIfScenarios';
import {
  ACHIEVEMENT_BADGES,
  CYCLE_DAYS,
  INITIAL_TEN_DAY_PLAN,
  PLAN_STRATEGIES,
  SHOP_PROPERTIES,
  analyzeTenDayCycle,
  evaluateWhatIfEnding,
} from '../data/whatIfProgression';

function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, val));
}

const CREDIT_GRADES = ['D (위험)', 'C (주의)', 'B (보통)', 'A (우량)', 'S (최우수)'];
const AP_LETTERS = ['K', 'A', 'K', 'A', 'O'];
const MAX_AP = AP_LETTERS.length;
const WHATIF_STORAGE_KEY = 'wasabi_whatif_state_v2';
const WHATIF_TUTORIAL_KEY = 'wasabi_whatif_tutorial_done_v2';

const WHATIF_TUTORIAL_STEPS = [
  {
    key: 'work',
    title: '동네 빵집 출근하기',
    description: '상단의 K-A-K-A-O 코인 1개를 사용해 동네 빵집에서 일하고 현금을 벌어보세요.',
    actionHint: '반짝이는 [동네 빵집 출근] 버튼을 직접 눌러보세요!',
  },
  {
    key: 'laptop',
    title: '책상 노트북으로 알림·저축 확인',
    description: '노트북을 누르면 도착한 경제 알림을 확인하거나 안전 예금을 저축할 수 있어요.',
    actionHint: '반짝이는 [책상 노트북] 버튼을 직접 눌러보세요!',
  },
  {
    key: 'bed',
    title: '침대에서 하루 마무리 & 10일 계획',
    description: '침대에서 휴식하거나 내일로 넘어가면 하루 기록이 저장되고, 10일마다 새 계획을 세워요.',
    actionHint: '반짝이는 [포근한 침대] 버튼을 눌러 체험을 마쳐보세요!',
  },
];

function loadSavedWhatIfState() {
  try {
    const raw = localStorage.getItem(WHATIF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.day === 'number') return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

// #F2F0E9(Warm Ivory), #D9D9D4(Soft Grey), #B8C2B3(Sage Green), #C5D1D5(Powder Blue)와
// 각 캐릭터 고유의 색감을 조화시킨 맑고 편안한 실내 파스텔 룸 팔레트 (칙칙한 황토/노란빛 배제)
const ROOM_THEMES = {
  dogeum: {
    wallBg: 'linear-gradient(155deg, #EDE8F3 0%, #F2F0E9 52%, #E2EAEB 100%)',
    floorBg: 'linear-gradient(180deg, rgba(217, 217, 212, 0.34) 0%, rgba(197, 209, 213, 0.44) 100%)',
    rugBg: 'rgba(242, 240, 233, 0.85)',
    rugBorder: '#B8C2B3',
    windowSky: 'linear-gradient(180deg, #C5D1D5 0%, #F2F0E9 100%)',
    windowFrame: '#D9D9D4',
    haloColor: 'rgba(197, 209, 213, 0.55)',
    isDark: false,
  },
  yeugeum: {
    wallBg: 'linear-gradient(155deg, #F9E7EE 0%, #F2F0E9 54%, #EAE4F3 100%)',
    floorBg: 'linear-gradient(180deg, rgba(217, 217, 212, 0.32) 0%, rgba(232, 223, 234, 0.44) 100%)',
    rugBg: 'rgba(252, 248, 250, 0.86)',
    rugBorder: '#E2C4D0',
    windowSky: 'linear-gradient(180deg, #F3DCE6 0%, #F2F0E9 100%)',
    windowFrame: '#D9D9D4',
    haloColor: 'rgba(243, 214, 226, 0.55)',
    isDark: false,
  },
  bergeum: {
    wallBg: 'linear-gradient(155deg, #322C4D 0%, #2A2F4F 54%, #373759 100%)',
    floorBg: 'linear-gradient(180deg, rgba(28, 30, 54, 0.48) 0%, rgba(20, 22, 42, 0.72) 100%)',
    rugBg: 'rgba(197, 209, 213, 0.22)',
    rugBorder: 'rgba(197, 209, 213, 0.45)',
    windowSky: 'linear-gradient(180deg, #252B4D 0%, #564D7C 100%)',
    windowFrame: '#7B749E',
    haloColor: 'rgba(197, 209, 213, 0.24)',
    isDark: true,
  },
  yugeum: {
    wallBg: 'linear-gradient(155deg, #DAE7F3 0%, #F2F0E9 52%, #DCE6E0 100%)',
    floorBg: 'linear-gradient(180deg, rgba(197, 209, 213, 0.36) 0%, rgba(184, 194, 179, 0.40) 100%)',
    rugBg: 'rgba(244, 248, 250, 0.86)',
    rugBorder: '#C5D1D5',
    windowSky: 'linear-gradient(180deg, #C5D1D5 0%, #F2F0E9 100%)',
    windowFrame: '#B8C2B3',
    haloColor: 'rgba(197, 209, 213, 0.55)',
    isDark: false,
  },
};

export default function WhatIfScreen({
  setCurrentScreen,
  playerName = '탐험가',
  characterId,
  bgmControl,
}) {
  const character = getCharacter(characterId);
  const { theme } = character;
  const roomTheme = ROOM_THEMES[character.id] || ROOM_THEMES.dogeum;
  const saved = useMemo(() => loadSavedWhatIfState(), []);

  // 핵심 재정 & 시민 상태 (localStorage 복원으로 화면 이탈·새로고침 시에도 유지)
  const [day, setDay] = useState(() => saved?.day ?? 1);
  const [actionPoints, setActionPoints] = useState(() => saved?.actionPoints ?? MAX_AP);
  const [cash, setCash] = useState(() => saved?.cash ?? 160000);
  const [savings, setSavings] = useState(() => saved?.savings ?? 100000);
  const [debt, setDebt] = useState(() => saved?.debt ?? 0);
  const [hadDebtBefore, setHadDebtBefore] = useState(() => saved?.hadDebtBefore ?? false);
  const [creditIndex, setCreditIndex] = useState(() => saved?.creditIndex ?? 3);
  const [condition, setCondition] = useState(() => saved?.condition ?? 84);
  const [stress, setStress] = useState(() => saved?.stress ?? 18);
  const [ownedIds, setOwnedIds] = useState(() => saved?.ownedIds ?? ['bakery']);
  const [savedToday, setSavedToday] = useState(() => saved?.savedToday ?? false);

  // 10일 주기 계획 & 일일 활동/주기 기록 (이전 기간 기록 보존)
  const [currentPlan, setCurrentPlan] = useState(
    () => saved?.currentPlan || INITIAL_TEN_DAY_PLAN
  );
  const [todayActivity, setTodayActivity] = useState(
    () =>
      saved?.todayActivity || {
        worked: false,
        saved: false,
        rested: false,
        billPaid: false,
      }
  );
  const [dailyLogs, setDailyLogs] = useState(() => saved?.dailyLogs || []);
  const [cycleHistory, setCycleHistory] = useState(() => saved?.cycleHistory || []);
  const [celebratedKeys, setCelebratedKeys] = useState(() => saved?.celebratedKeys || []);
  const [celebrationData, setCelebrationData] = useState(null);

  // 접이식 우측 '시민 생활 정보' 패널
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [infoTab, setInfoTab] = useState('citizen');

  // 시장 상황 & 5일 주기 고지서
  const [economyMood, setEconomyMood] = useState(() => saved?.economyMood ?? '보통');
  const [marketRate, setMarketRate] = useState(() => saved?.marketRate ?? 2.75);
  const [inflationNote, setInflationNote] = useState(() => saved?.inflationNote ?? '안정 (+2.1%)');
  const [billDueAmount, setBillDueAmount] = useState(() => saved?.billDueAmount ?? 45000);

  // 업적 & 통계
  const [unlockedBadges, setUnlockedBadges] = useState(() => saved?.unlockedBadges ?? []);
  const [badgeToast, setBadgeToast] = useState(null);
  const [stats, setStats] = useState(
    () =>
      saved?.stats ?? {
        depositCount: 0,
        smartDefenseCount: 0,
        cleanBillCount: 0,
        repayCount: 0,
        scamBlocked: false,
      }
  );

  // 랜덤 시나리오 ("띠링!" 스마트폰 팝업) & 방 오브젝트 모달
  const [recentTemplateIds, setRecentTemplateIds] = useState(
    () => saved?.recentTemplateIds ?? []
  );
  const [activeScenario, setActiveScenario] = useState(() =>
    saved && 'activeScenario' in saved ? saved.activeScenario : generateRandomScenario([])
  );
  const [showEventModal, setShowEventModal] = useState(false);
  const [activeRoomModal, setActiveRoomModal] = useState(null);
  const [statusCaption, setStatusCaption] = useState(
    () =>
      saved?.statusCaption ||
      `${playerName}님의 원룸이에요. K-A-K-A-O 코인 5개로 오늘 하루를 설계해 보세요.`
  );
  const [lastLesson, setLastLesson] = useState(() => saved?.lastLesson ?? '');

  // 10일 주기 분석·계획 수정 모달 & 지난 기록 모달 & 체험형 튜토리얼
  const [showCycleReviewModal, setShowCycleReviewModal] = useState(false);
  const [cycleAnalysis, setCycleAnalysis] = useState(null);
  const [editablePlan, setEditablePlan] = useState(null);
  const [showCycleHistoryModal, setShowCycleHistoryModal] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(() => {
    try {
      return localStorage.getItem(WHATIF_TUTORIAL_KEY) === 'true' ? -1 : 0;
    } catch {
      return -1;
    }
  });
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const currentCycle = Math.ceil(day / CYCLE_DAYS);
  const dayInCycle = ((day - 1) % CYCLE_DAYS) + 1;

  const finishTutorial = () => {
    setTutorialStep(-1);
    try {
      localStorage.setItem(WHATIF_TUTORIAL_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  };

  // 진행 상태 자동 저장 (새로고침·재접속 시 마지막 상태 복원)
  useEffect(() => {
    try {
      localStorage.setItem(
        WHATIF_STORAGE_KEY,
        JSON.stringify({
          day,
          actionPoints,
          cash,
          savings,
          debt,
          hadDebtBefore,
          creditIndex,
          condition,
          stress,
          ownedIds,
          savedToday,
          currentPlan,
          todayActivity,
          dailyLogs,
          cycleHistory,
          celebratedKeys,
          economyMood,
          marketRate,
          inflationNote,
          billDueAmount,
          unlockedBadges,
          stats,
          recentTemplateIds,
          activeScenario,
          statusCaption,
          lastLesson,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [
    day,
    actionPoints,
    cash,
    savings,
    debt,
    hadDebtBefore,
    creditIndex,
    condition,
    stress,
    ownedIds,
    savedToday,
    currentPlan,
    todayActivity,
    dailyLogs,
    cycleHistory,
    celebratedKeys,
    economyMood,
    marketRate,
    inflationNote,
    billDueAmount,
    unlockedBadges,
    stats,
    recentTemplateIds,
    activeScenario,
    statusCaption,
    lastLesson,
  ]);

  const ownedProperties = useMemo(
    () => SHOP_PROPERTIES.filter((p) => ownedIds.includes(p.id)),
    [ownedIds]
  );

  const totalAssetValue = useMemo(
    () => ownedProperties.reduce((sum, p) => sum + p.value, 0) + savings,
    [ownedProperties, savings]
  );

  const estimatedDailyNet = useMemo(() => {
    const gross = ownedProperties.reduce((sum, p) => sum + p.dailyIncome, 0);
    const maint = ownedProperties.reduce((sum, p) => sum + p.dailyMaint, 0);
    const mult = economyMood === '호황' ? 1.2 : economyMood === '침체' ? 0.82 : 1.0;
    return Math.round(gross * mult - maint);
  }, [ownedProperties, economyMood]);

  // 고지서 마감 D-day 계산 (5일, 10일, 15일...)
  const nextBillDay = Math.ceil(day / 5) * 5;
  const billDDay = nextBillDay - day;
  const isMailboxRedAlert = (billDueAmount > 0 && billDDay <= 2) || debt > 0;

  // 스트레스/체력에 따른 캐릭터 상태 연출
  const characterMood = useMemo(() => {
    if (stress >= 70 || condition <= 25) {
      return {
        level: 'stressed',
        label: '압박감 주의',
        badgeBg: '#FBE8EB',
        badgeBorder: '#E5A9B3',
        badgeText: '#8C3141',
        line: '고지서와 스트레스가 너무 벅차요.',
        filterClass: 'saturate-75 brightness-95',
        haloColor: 'rgba(224, 122, 138, 0.28)',
      };
    }
    if (stress >= 45 || condition <= 50) {
      return {
        level: 'tense',
        label: '휴식 필요',
        badgeBg: '#F2F0E9',
        badgeBorder: '#D9D9D4',
        badgeText: '#4F524E',
        line: '조금 피곤해요. 침대에서 쉬어가요.',
        filterClass: 'saturate-90',
        haloColor: 'rgba(197, 209, 213, 0.45)',
      };
    }
    if (stress < 35 && condition >= 70) {
      return {
        level: 'happy',
        label: '컨디션 최상',
        badgeBg: '#E9EFE7',
        badgeBorder: '#B8C2B3',
        badgeText: '#354A38',
        line: '기분이 상쾌해요. 현금 흐름을 지켜봐요.',
        filterClass: 'brightness-105',
        haloColor: roomTheme.haloColor,
      };
    }
    return {
      level: 'calm',
      label: '안정 상태',
      badgeBg: '#EBF0F2',
      badgeBorder: '#C5D1D5',
      badgeText: '#36464D',
      line: '방 안에서 차분하게 하루를 꾸려가요.',
      filterClass: '',
      haloColor: roomTheme.haloColor,
    };
  }, [stress, condition, roomTheme.haloColor]);

  // 업적 해금 체크
  const unlockBadge = (badgeId) => {
    setUnlockedBadges((prev) => {
      if (prev.includes(badgeId)) return prev;
      const found = ACHIEVEMENT_BADGES.find((b) => b.id === badgeId);
      if (found) {
        setBadgeToast(found);
        setTimeout(() => setBadgeToast(null), 3200);
      }
      return [...prev, badgeId];
    });
  };

  useEffect(() => {
    if (savings >= 150000) unlockBadge('tiny_drops');
    if (ownedIds.length >= 2) unlockBadge('property_owner');
    if (stats.smartDefenseCount >= 4) unlockBadge('crisis_master');
    if (stats.cleanBillCount >= 2) unlockBadge('cashflow_pro');
    if (stats.repayCount >= 1) unlockBadge('first_repay');
    if (hadDebtBefore && debt === 0) unlockBadge('debt_free');
    if (stats.scamBlocked) unlockBadge('scam_shield');
    if (day >= CYCLE_DAYS && debt === 0) unlockBadge('marathon_10');
  }, [savings, ownedIds.length, stats, hadDebtBefore, debt, day]);

  const applyCashDelta = (currentCash, delta) => {
    const raw = currentCash + delta;
    if (raw >= 0) return { nextCash: raw, borrowed: 0 };
    const shortfall = Math.abs(raw);
    setDebt((prev) => prev + shortfall);
    setHadDebtBefore(true);
    setCreditIndex((prev) => Math.max(0, prev - 1));
    return { nextCash: 0, borrowed: shortfall };
  };

  const spendAp = (cost = 1) => {
    setActionPoints((prev) => Math.max(0, prev - cost));
  };

  // 동네 빵집 출근 (1 코인)
  const handleWorkShift = () => {
    if (actionPoints <= 0) {
      setStatusCaption('오늘의 K-A-K-A-O 코인을 모두 썼어요. 침대를 눌러 내일로 잠들어요.');
      return;
    }
    const earn = Math.max(15000, estimatedDailyNet);
    setCash((prev) => prev + earn);
    setCondition((prev) => clamp(prev - 9));
    setStress((prev) => clamp(prev + 7));
    setTodayActivity((prev) => ({ ...prev, worked: true }));
    spendAp(1);
    setStatusCaption(`동네 빵집에서 일해 +${earn.toLocaleString()}원을 벌었어요.`);
    if (tutorialStep === 0) setTutorialStep(1);
  };

  // 침대에서 휴식 (1 코인)
  const handleRestInBed = () => {
    if (actionPoints <= 0) {
      setStatusCaption('오늘 코인이 없어요. "내일로 잠들기"를 선택해 주세요.');
      return;
    }
    setCondition((prev) => clamp(prev + 22));
    setStress((prev) => clamp(prev - 18));
    setTodayActivity((prev) => ({ ...prev, rested: true }));
    spendAp(1);
    setActiveRoomModal(null);
    setStatusCaption('침대에서 포근하게 쉬며 체력과 스트레스를 회복했어요.');
  };

  // 노트북 스마트 뱅킹 저축 (1일 1회, 1 코인)
  const handleLaptopSave = () => {
    if (savedToday) {
      setStatusCaption('저축은 하루에 한 번만 가능해요. 현금 흐름도 함께 지켜보세요.');
      return;
    }
    if (actionPoints <= 0) {
      setStatusCaption('오늘의 K-A-K-A-O 코인을 모두 썼어요. 침대에서 내일로 잠들어요.');
      return;
    }
    if (cash < 30000) {
      setStatusCaption('30,000원을 저축하기엔 보유 현금이 부족해요.');
      return;
    }
    setCash((prev) => prev - 30000);
    setSavings((prev) => prev + 30000);
    setSavedToday(true);
    setTodayActivity((prev) => ({ ...prev, saved: true }));
    setStats((prev) => ({ ...prev, depositCount: prev.depositCount + 1 }));
    spendAp(1);
    setActiveRoomModal(null);
    setStatusCaption('스마트 뱅킹으로 30,000원을 안전 예금에 넣었어요.');

    // 현재 10일 계획의 목표 저축 횟수 달성 시 1회성 축하 애니메이션
    const cycleSavedSoFar =
      dailyLogs.filter((l) => l.cycle === currentCycle && l.saved).length + 1;
    const targetDays = Number(currentPlan?.targetSaveDays) || 3;
    const celebrationKey = `whatif-cycle-save-${currentCycle}-${targetDays}`;
    if (cycleSavedSoFar >= targetDays && !celebratedKeys.includes(celebrationKey)) {
      setCelebratedKeys((prev) => [...prev, celebrationKey]);
      setCelebrationData({
        badgeText: `${currentCycle}번째 10일 주기 목표 달성!`,
        title: '저축 목표를 해냈어요!',
        subtitle: `이번 10일 주기 목표였던 저축 ${targetDays}회를 달성해 ${currentPlan.title}을 멋지게 지켜냈어요!`,
      });
    }
  };

  // 우편함 고지서 납부 / 대출 상환
  const handlePayBillsOrDebt = () => {
    if (billDueAmount > 0) {
      if (cash < billDueAmount) {
        setStatusCaption(`고지서 ${billDueAmount.toLocaleString()}원을 낼 현금이 부족해요.`);
        return;
      }
      setCash((prev) => prev - billDueAmount);
      setBillDueAmount(0);
      setStress((prev) => clamp(prev - 10));
      setTodayActivity((prev) => ({ ...prev, billPaid: true }));
      setStats((prev) => ({ ...prev, cleanBillCount: prev.cleanBillCount + 1 }));
      setStatusCaption(`고지서 ${billDueAmount.toLocaleString()}원을 깔끔하게 완납했어요.`);
      return;
    }

    if (debt > 0) {
      if (cash <= 0) {
        setStatusCaption('대출을 갚을 현금이 부족해요. 일을 해서 현금을 모아보세요.');
        return;
      }
      const repay = Math.min(debt, cash);
      setCash((prev) => prev - repay);
      setDebt((prev) => prev - repay);
      if (debt - repay === 0) setCreditIndex((prev) => clamp(prev + 1, 0, 4));
      setStats((prev) => ({ ...prev, repayCount: prev.repayCount + 1 }));
      setStatusCaption(`긴급 대출 ${repay.toLocaleString()}원을 상환했어요.`);
      return;
    }

    setStatusCaption('지금 납부할 고지서나 대출이 없어요.');
  };

  // 소규모 부동산 매입 (1 코인)
  const handleBuyProperty = (prop) => {
    if (actionPoints <= 0) {
      setStatusCaption('오늘의 K-A-K-A-O 코인이 부족해요. 내일 다시 시도해 보세요.');
      return;
    }
    if (ownedIds.includes(prop.id) || cash < prop.purchasePrice) return;
    setCash((prev) => prev - prop.purchasePrice);
    setOwnedIds((prev) => [...prev, prop.id]);
    spendAp(1);
    setActiveRoomModal(null);
    setStatusCaption(`'${prop.name}' 계약을 마쳤어요. 일일 수익이 늘어났어요.`);
  };

  // "띠링!" 스마트폰 팝업 선택지 처리
  const handleSelectScenarioChoice = (choice) => {
    const fx = choice.effects || {};
    const { nextCash, borrowed } = applyCashDelta(cash, fx.cash || 0);
    setCash(nextCash);
    if (fx.savings) setSavings((prev) => Math.max(0, prev + fx.savings));
    if (fx.debt) {
      setDebt((prev) => Math.max(0, prev + fx.debt));
      setHadDebtBefore(true);
    }
    if (fx.condition) setCondition((prev) => clamp(prev + fx.condition));
    if (fx.stress) setStress((prev) => clamp(prev + fx.stress));
    if (fx.credit) setCreditIndex((prev) => clamp(prev + fx.credit, 0, 4));

    const isSmart = (fx.credit || 0) > 0 || (fx.debt || 0) === 0;
    const isScam =
      activeScenario?.templateId === 'illegal_micro_loan' ||
      activeScenario?.templateId === 'phishing_link_scam';

    setStats((prev) => ({
      ...prev,
      smartDefenseCount: isSmart ? prev.smartDefenseCount + 1 : prev.smartDefenseCount,
      scamBlocked: prev.scamBlocked || (isScam && (fx.credit || 0) > 0),
    }));

    if (actionPoints > 0) spendAp(1);
    setStatusCaption(
      `${choice.feedback}${borrowed > 0 ? ` (긴급 대출 ${borrowed.toLocaleString()}원 발생)` : ''}`
    );
    setLastLesson(choice.lesson || '');
    setActiveScenario(null);
    setShowEventModal(false);
  };

  // 하루 마무리 (10일 주기 기록 보존 + 주기 종료 시 10일 분석 및 계획 재수립)
  const handleNextDay = () => {
    setActiveRoomModal(null);

    const completedDayLog = {
      day,
      cycle: currentCycle,
      worked: todayActivity.worked,
      saved: todayActivity.saved,
      rested: todayActivity.rested,
      billPaid: todayActivity.billPaid,
      cash,
      savings,
      debt,
      condition,
      stress,
    };
    const updatedLogs = [...dailyLogs.filter((l) => l.day !== day), completedDayLog];
    setDailyLogs(updatedLogs);

    const nextDay = day + 1;
    let updatedCash = cash;
    let extraNote = '';

    if (day % 5 === 0 && billDueAmount > 0) {
      const { nextCash, borrowed } = applyCashDelta(updatedCash, -billDueAmount);
      updatedCash = nextCash;
      setCash(nextCash);
      setStress((prev) => clamp(prev + 16));
      extraNote =
        borrowed > 0
          ? ` 미납 고지서가 연체되어 긴급 대출 ${borrowed.toLocaleString()}원이 생겼어요.`
          : ` 마감된 고지서 ${billDueAmount.toLocaleString()}원이 자동 출금되었어요.`;
      setBillDueAmount(0);
    }

    if (nextDay % 5 === 1 && nextDay > 1) {
      const interest = Math.round(savings * 0.02);
      setSavings((prev) => prev + interest);
      const newBill = 45000 + (ownedIds.length - 1) * 15000 + Math.round(debt * 0.08);
      setBillDueAmount(newBill);
    }

    setDay(nextDay);
    setActionPoints(MAX_AP);
    setSavedToday(false);
    setTodayActivity({ worked: false, saved: false, rested: false, billPaid: false });

    const moods = ['호황', '보통', '보통', '침체'];
    const nextMood = moods[Math.floor(Math.random() * moods.length)];
    setEconomyMood(nextMood);
    setMarketRate(nextMood === '호황' ? 2.5 : nextMood === '침체' ? 3.25 : 2.75);
    setInflationNote(
      nextMood === '침체' ? '상승 압박 (+3.1%)' : nextMood === '호황' ? '완만 (+1.8%)' : '안정 (+2.1%)'
    );

    const nextScenario = generateRandomScenario(recentTemplateIds);
    setRecentTemplateIds((prev) => [nextScenario.templateId, ...prev].slice(0, 4));
    setActiveScenario(nextScenario);
    setLastLesson('');
    setStatusCaption(`Day ${nextDay} 아침이 밝았어요. K-A-K-A-O 코인 5개가 충전되었어요.${extraNote}`);

    // 10일 계획 주기가 끝날 때마다(Day 10, 20, 30...) 분석 및 수정 가능한 새 계획 제안 모달 열기
    if (day % CYCLE_DAYS === 0) {
      const cycleLogs = updatedLogs.filter((l) => l.cycle === currentCycle);
      const analysis = analyzeTenDayCycle({
        cycleNumber: currentCycle,
        cycleLogs,
        previousPlan: currentPlan,
        cash: updatedCash,
        savings,
        debt,
        condition,
        stress,
        creditIndex,
        ownedIds,
      });
      setCycleAnalysis(analysis);
      setEditablePlan({ ...analysis.suggestedPlan });
      setShowEventModal(false);
      setShowCycleReviewModal(true);
    } else {
      setShowEventModal(true);
    }
  };

  const handleSaveEditedPlan = () => {
    if (!editablePlan || !cycleAnalysis) return;
    const finalizedPlan = {
      ...editablePlan,
      targetSaveDays: Math.max(1, Math.min(10, Number(editablePlan.targetSaveDays) || 3)),
      minCashBuffer: Math.max(0, Number(editablePlan.minCashBuffer) || 0),
    };
    const archivedRecord = {
      cycleNumber: cycleAnalysis.cycleNumber,
      previousPlan: currentPlan,
      adoptedPlan: finalizedPlan,
      summaryStats: cycleAnalysis.summaryStats,
      planJudgment: cycleAnalysis.planJudgment,
      strengths: cycleAnalysis.strengths,
      improvements: cycleAnalysis.improvements,
      changes: cycleAnalysis.changes,
      recordedAtDay: day - 1,
    };
    setCycleHistory((prev) => [...prev, archivedRecord]);
    setCurrentPlan(finalizedPlan);
    setShowCycleReviewModal(false);
    setStatusCaption(
      `${cycleAnalysis.cycleNumber + 1}번째 10일 계획 "${finalizedPlan.title}" 저장 완료!`
    );
  };

  const handleReset = () => {
    setDay(1);
    setActionPoints(MAX_AP);
    setCash(160000);
    setSavings(100000);
    setDebt(0);
    setHadDebtBefore(false);
    setCreditIndex(3);
    setCondition(84);
    setStress(18);
    setOwnedIds(['bakery']);
    setSavedToday(false);
    setCurrentPlan(INITIAL_TEN_DAY_PLAN);
    setTodayActivity({ worked: false, saved: false, rested: false, billPaid: false });
    setDailyLogs([]);
    setCycleHistory([]);
    setCelebratedKeys([]);
    setCelebrationData(null);
    setBillDueAmount(45000);
    setUnlockedBadges([]);
    setStats({
      depositCount: 0,
      smartDefenseCount: 0,
      cleanBillCount: 0,
      repayCount: 0,
      scamBlocked: false,
    });
    setLastLesson('');
    setActiveRoomModal(null);
    setShowCycleReviewModal(false);
    setShowCycleHistoryModal(false);
    setShowEventModal(false);
    setShowSettingsModal(false);
    const fresh = generateRandomScenario([]);
    setRecentTemplateIds([fresh.templateId]);
    setActiveScenario(fresh);
    setStatusCaption(`${playerName}님의 원룸이에요. K-A-K-A-O 코인 5개로 오늘 하루를 설계해 보세요.`);
    try {
      localStorage.removeItem(WHATIF_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const endingResult = useMemo(
    () =>
      evaluateWhatIfEnding({
        cash,
        savings,
        debt,
        creditIndex,
        condition,
        stress,
        ownedIds,
        unlockedBadges,
        stats,
      }),
    [cash, savings, debt, creditIndex, condition, stress, ownedIds, unlockedBadges, stats]
  );

  const cycleSaveDays = useMemo(
    () => dailyLogs.filter((l) => l.cycle === currentCycle && l.saved).length + (todayActivity.saved ? 1 : 0),
    [dailyLogs, currentCycle, todayActivity.saved]
  );

  return (
    <div
      className="relative isolate min-h-screen flex flex-col overflow-x-hidden transition-colors duration-500"
      style={{
        background: roomTheme.wallBg,
        fontFamily: "'memomentKkukKkuk', 'Gowun Dodum', sans-serif",
      }}
    >
      {/* 1인 가구 시민 원룸 실내 연출 레이어 (힐링 파스텔 톤) */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* 원룸 창문 */}
        <div
          className="hidden sm:block absolute top-28 left-8 md:left-16 w-28 h-36 rounded-t-full rounded-b-2xl border-4 shadow-inner opacity-85"
          style={{ background: roomTheme.windowSky, borderColor: roomTheme.windowFrame }}
        >
          <div
            className="w-full h-0.5 absolute top-1/2 -translate-y-1/2"
            style={{ backgroundColor: roomTheme.windowFrame }}
          />
          <div
            className="h-full w-0.5 absolute left-1/2 -translate-x-1/2"
            style={{ backgroundColor: roomTheme.windowFrame }}
          />
        </div>

        {/* 원룸 실내 바닥면 */}
        <div
          className="absolute inset-x-0 bottom-0 h-[34vh] border-t-2"
          style={{
            background: roomTheme.floorBg,
            borderColor: roomTheme.isDark ? 'rgba(255,255,255,0.1)' : '#D9D9D4',
          }}
        />
      </div>

      {/* ===================================================== */}
      {/* 시원하고 여유로운 상단 바 (Top Bar): 넉넉한 높이 & 인포 카드 배치 */}
      {/* ===================================================== */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md px-4 sm:px-8 py-4 rounded-b-[28px] shadow-sm border-b"
        style={{
          backgroundColor: roomTheme.isDark
            ? 'rgba(34, 30, 58, 0.84)'
            : 'rgba(242, 240, 233, 0.88)',
          borderColor: roomTheme.isDark ? 'rgba(197, 209, 213, 0.18)' : '#D9D9D4',
          color: roomTheme.isDark ? '#F2F0E9' : '#333634',
        }}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3.5 min-h-[52px]">
          {/* 좌측: 홈 버튼 + 타이틀 + 날짜 카드 */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => typeof setCurrentScreen === 'function' && setCurrentScreen('home')}
              className="min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold border shadow-xs cursor-pointer transition-all hover:brightness-95"
              style={{
                backgroundColor: roomTheme.isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF',
                borderColor: roomTheme.isDark ? 'rgba(255,255,255,0.2)' : '#D9D9D4',
                color: roomTheme.isDark ? '#F2F0E9' : '#333634',
              }}
            >
              ← 홈으로
            </button>
            <span className="text-lg sm:text-xl font-extrabold tracking-tight">What If?</span>
            <div
              className="px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border shadow-xs"
              style={{
                backgroundColor: roomTheme.isDark ? 'rgba(184, 194, 179, 0.22)' : '#E9EFE7',
                borderColor: roomTheme.isDark ? 'rgba(184, 194, 179, 0.45)' : '#B8C2B3',
                color: roomTheme.isDark ? '#F2F0E9' : '#2E4032',
              }}
            >
              주기 {currentCycle} · {dayInCycle}/{CYCLE_DAYS}일 (Day {day})
            </div>
          </div>

          {/* 중앙: 세련된 입체 'K-A-K-A-O' 5개 코인 행동력 게이지 */}
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-2xl border shadow-sm"
            style={{
              backgroundColor: roomTheme.isDark ? 'rgba(255, 255, 255, 0.10)' : '#FFFFFF',
              borderColor: roomTheme.isDark ? 'rgba(254, 229, 0, 0.4)' : '#D9D9D4',
            }}
            aria-label={`남은 행동 코인 ${actionPoints}개`}
          >
            <span
              className="text-xs font-extrabold tracking-wide mr-0.5 hidden sm:inline"
              style={{ color: roomTheme.isDark ? '#FEE500' : '#5E4912' }}
            >
              AP
            </span>
            <div className="flex items-center gap-1.5">
              {AP_LETTERS.map((letter, idx) => (
                <KakaoActionCoin
                  key={`${letter}-${idx}`}
                  letter={letter}
                  active={idx < actionPoints}
                  size={32}
                />
              ))}
            </div>
            <span
              className="text-xs font-extrabold ml-1 px-2 py-0.5 rounded-lg"
              style={{
                backgroundColor: roomTheme.isDark ? 'rgba(254, 229, 0, 0.18)' : '#F2F0E9',
                color: roomTheme.isDark ? '#FEE500' : '#3C1E1E',
              }}
            >
              {actionPoints}/{MAX_AP}
            </span>
          </div>

          {/* 우측: 둥근 모서리 인포 카드들 (현금 잔고 · 체력 · 고지서 D-day) + 업적/설정 */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border shadow-xs flex items-center gap-2"
              style={{
                backgroundColor: roomTheme.isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF',
                borderColor: roomTheme.isDark ? 'rgba(255,255,255,0.2)' : '#D9D9D4',
                color: roomTheme.isDark ? '#FFFFFF' : '#333634',
              }}
            >
              <WalletIcon size={17} />
              <span>{cash.toLocaleString()}원</span>
            </div>

            <div
              className="px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border shadow-xs flex items-center gap-2"
              style={{
                backgroundColor: roomTheme.isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF',
                borderColor: roomTheme.isDark ? 'rgba(255,255,255,0.2)' : '#D9D9D4',
                color:
                  condition <= 30
                    ? '#E11D48'
                    : roomTheme.isDark
                    ? '#FFFFFF'
                    : '#333634',
              }}
            >
              <HeartPulseIcon size={17} />
              <span>체력 {condition}%</span>
            </div>

            <button
              type="button"
              onClick={() => setActiveRoomModal('mailbox')}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border shadow-xs cursor-pointer transition-all flex items-center gap-1.5 ${
                billDueAmount > 0 && billDDay <= 1
                  ? 'bg-rose-500 text-white border-rose-300 animate-pulse'
                  : billDueAmount > 0
                  ? 'bg-[#C5D1D5] text-[#28363B] border-[#A7B9C0]'
                  : 'bg-[#B8C2B3]/65 text-[#2B3B2E] border-[#9EAC98]'
              }`}
            >
              <BillCalendarIcon size={16} />
              <span>
                {billDueAmount > 0
                  ? billDDay === 0
                    ? '고지서 D-DAY'
                    : `고지서 D-${billDDay}`
                  : '고지서 완납'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowBadgeModal(true)}
              className="min-h-[40px] px-3 py-2 rounded-2xl text-xs font-extrabold border shadow-xs cursor-pointer flex items-center gap-1.5 hover:brightness-95"
              style={{
                backgroundColor: roomTheme.isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF',
                borderColor: roomTheme.isDark ? 'rgba(255,255,255,0.2)' : '#D9D9D4',
                color: roomTheme.isDark ? '#FFFFFF' : '#333634',
              }}
              aria-label="업적 배지"
            >
              <TrophyIcon size={17} />
              <span>{unlockedBadges.length}</span>
            </button>

            {bgmControl && (
              <BgmControl
                isPlaying={bgmControl.isPlaying}
                onToggle={bgmControl.onToggle}
                volume={bgmControl.volume}
                onVolumeChange={bgmControl.onVolumeChange}
                theme={theme}
                isDark={roomTheme.isDark}
              />
            )}

            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              className="min-h-[40px] w-10 rounded-2xl text-xs font-extrabold border shadow-xs cursor-pointer flex items-center justify-center hover:brightness-95"
              style={{
                backgroundColor: roomTheme.isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF',
                borderColor: roomTheme.isDark ? 'rgba(255,255,255,0.2)' : '#D9D9D4',
                color: roomTheme.isDark ? '#FFFFFF' : '#333634',
              }}
              aria-label="설정"
            >
              <SettingsGearIcon size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* 업적 토스트 */}
      {badgeToast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#3C1E1E] text-[#FEE500] border-2 border-[#FEE500] shadow-2xl text-sm font-extrabold animate-pop-in flex items-center gap-2">
          <TrophyIcon size={18} />
          <span>업적 달성 · {badgeToast.title}</span>
        </div>
      )}

      {/* ===================================================== */}
      {/* 우측 접이식 '시민 생활 정보' 반투명 아이콘 / 서랍 패널 */}
      {/* ===================================================== */}
      <div className="fixed right-3 sm:right-6 top-28 z-30">
        {!isInfoOpen ? (
          <button
            type="button"
            onClick={() => setIsInfoOpen(true)}
            aria-label="시민 생활 정보 펼치기"
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/80 hover:bg-white backdrop-blur-md border-2 border-[#D9D9D4] shadow-md text-xs sm:text-sm font-extrabold text-[#333634] transition-all hover:scale-105 cursor-pointer"
          >
            <ClipboardInfoIcon size={18} />
            <span className="hidden sm:inline">시민 정보</span>
            {debt > 0 && <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />}
          </button>
        ) : (
          <aside
            className="w-[300px] sm:w-[330px] rounded-[28px] p-4 border-2 shadow-2xl backdrop-blur-md animate-pop-in space-y-3"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.96)',
              borderColor: '#D9D9D4',
              color: '#333634',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 grid grid-cols-2 gap-1 p-1 rounded-xl border border-[#D9D9D4] bg-[#F2F0E9]">
                <button
                  type="button"
                  onClick={() => setInfoTab('citizen')}
                  style={
                    infoTab === 'citizen'
                      ? { backgroundColor: '#FEE500', color: '#3C1E1E' }
                      : {}
                  }
                  className="py-1.5 rounded-lg text-xs font-extrabold cursor-pointer"
                >
                  시민 생활 정보
                </button>
                <button
                  type="button"
                  onClick={() => setInfoTab('market')}
                  style={
                    infoTab === 'market'
                      ? { backgroundColor: '#FEE500', color: '#3C1E1E' }
                      : {}
                  }
                  className="py-1.5 rounded-lg text-xs font-extrabold cursor-pointer"
                >
                  시장 상황
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsInfoOpen(false)}
                aria-label="시민 생활 정보 접기"
                className="w-8 h-8 rounded-full bg-[#F2F0E9] hover:bg-[#D9D9D4]/60 font-bold text-xs cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {infoTab === 'citizen' ? (
              <div className="space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl border border-[#D9D9D4] bg-[#F2F0E9]/80">
                    <div className="opacity-70 font-bold">예금 통장</div>
                    <div className="text-sm font-extrabold">{savings.toLocaleString()}원</div>
                  </div>
                  <div className="p-2.5 rounded-xl border border-[#D9D9D4] bg-[#F2F0E9]/80">
                    <div className="opacity-70 font-bold">총 자산 가치</div>
                    <div className="text-sm font-extrabold">{totalAssetValue.toLocaleString()}원</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-[#D9D9D4] bg-[#F2F0E9]/65 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>현재 10일 계획</span>
                    <span className="font-extrabold">{currentPlan.title}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>이번 주기 저축</span>
                    <span className="font-extrabold">
                      {cycleSaveDays} / {currentPlan.targetSaveDays}회
                    </span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>신용 등급</span>
                    <span className="font-extrabold">{CREDIT_GRADES[creditIndex]}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>고지서 (D-{billDDay === 0 ? 'DAY' : billDDay})</span>
                    <span className={billDueAmount > 0 ? 'text-rose-600 font-extrabold' : ''}>
                      {billDueAmount > 0 ? `${billDueAmount.toLocaleString()}원` : '완납'}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>긴급 대출</span>
                    <span className={debt > 0 ? 'text-rose-600 font-extrabold' : ''}>
                      {debt > 0 ? `${debt.toLocaleString()}원` : '0원'}
                    </span>
                  </div>
                </div>

                {cycleHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCycleHistoryModal(true)}
                    className="w-full py-2 rounded-xl border border-[#C5D1D5] bg-[#EDF3F6] hover:bg-[#E1EBF0] text-xs font-extrabold text-[#2D4B59] cursor-pointer"
                  >
                    📜 지난 10일 주기 기록 ({cycleHistory.length}개) 보기
                  </button>
                )}

                <div className="space-y-1.5">
                  <div>
                    <div className="flex justify-between font-bold mb-0.5">
                      <span>체력 컨디션</span>
                      <span>{condition}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#E6E4DD] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${condition}%`,
                          backgroundColor: condition <= 30 ? '#E11D48' : '#8CA687',
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold mb-0.5">
                      <span>스트레스</span>
                      <span>{stress}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#E6E4DD] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${stress}%`,
                          backgroundColor: stress >= 70 ? '#E11D48' : '#95AAB3',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-xs p-3 rounded-xl border border-[#D9D9D4] bg-[#F2F0E9]/80">
                <div className="flex justify-between font-bold">
                  <span>동네 경기</span>
                  <span className="font-extrabold">{economyMood}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>기준금리</span>
                  <span className="font-extrabold">{marketRate.toFixed(2)}%</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>물가 흐름</span>
                  <span className="font-extrabold">{inflationNote}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>보유 자산</span>
                  <span className="font-extrabold">{ownedIds.length}곳</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>일일 순수익</span>
                  <span className="font-extrabold">+{estimatedDailyNet.toLocaleString()}원</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handlePayBillsOrDebt}
              style={{ backgroundColor: '#3C1E1E', color: '#FEE500' }}
              className="w-full min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer hover:opacity-95"
            >
              {billDueAmount > 0
                ? `고지서 납부하기 (${billDueAmount.toLocaleString()}원)`
                : debt > 0
                ? `대출 상환하기 (${Math.min(debt, cash).toLocaleString()}원)`
                : '미납 내역 없음'}
            </button>
          </aside>
        )}
      </div>

      {/* ===================================================== */}
      {/* 메인 1인 가구 시민 원룸 공간: 중앙 캐릭터 상태창 + 라인 아이콘 방 오브젝트 */}
      {/* ===================================================== */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 flex flex-col items-center justify-between gap-4">
        {/* 상단 "띠링!" 스마트폰 도착 배지 */}
        <div className="min-h-[38px] flex items-center justify-center">
          {activeScenario && !showEventModal && (
            <button
              type="button"
              onClick={() => setShowEventModal(true)}
              className="px-4 py-2 rounded-2xl bg-[#FEE500] hover:bg-[#FFD900] border-2 border-[#3C1E1E]/20 text-[#3C1E1E] text-xs sm:text-sm font-extrabold shadow-md animate-bounce cursor-pointer flex items-center gap-2"
            >
              <BellAlertIcon size={17} />
              <span>띠링! 오늘의 금융·소비 알림 도착 — 눌러서 확인</span>
            </button>
          )}
        </div>

        {/* 중앙 무대: 세련된 라인 아이콘 방 오브젝트 + 정중앙 캐릭터 & 상태창 */}
        <div className="relative w-full flex-1 flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10 my-auto py-2">
          {/* 왼쪽 원룸 오브젝트 (데스크톱) */}
          <div className="hidden md:flex flex-col gap-5 items-end w-48">
            <button
              type="button"
              onClick={() => {
                if (tutorialStep === 1) setTutorialStep(2);
                if (activeScenario) {
                  setShowEventModal(true);
                } else {
                  setActiveRoomModal('laptop');
                }
              }}
              className={`group relative w-44 p-4 rounded-[26px] bg-white/90 hover:bg-white backdrop-blur-md border-2 border-[#D9D9D4] shadow-md transition-all hover:-translate-y-1 cursor-pointer flex flex-col items-center text-center ${
                tutorialStep === 1 ? 'tutorial-spotlight' : ''
              }`}
            >
              {activeScenario && (
                <span className="absolute -top-2.5 -right-2 px-2.5 py-0.5 rounded-full bg-[#FEE500] border-2 border-white text-[10px] font-extrabold text-[#3C1E1E] shadow-sm animate-pulse">
                  NEW
                </span>
              )}
              <div className="w-12 h-12 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] flex items-center justify-center text-[#333634] mb-2 group-hover:scale-105 transition-transform">
                <LaptopIcon size={24} hasAlert={Boolean(activeScenario)} />
              </div>
              <div className="text-sm font-extrabold text-[#333634]">책상 노트북</div>
              <div className="text-[11px] font-bold text-[#6F7470] mt-0.5">경제 알림 · 스마트 뱅킹</div>
            </button>

            <button
              type="button"
              onClick={() => {
                if (tutorialStep === 2) finishTutorial();
                setActiveRoomModal('bed');
              }}
              className={`group relative w-44 p-4 rounded-[26px] backdrop-blur-md border-2 shadow-md transition-all hover:-translate-y-1 cursor-pointer flex flex-col items-center text-center ${
                actionPoints === 0
                  ? 'bg-[#EEF3EC] border-[#B8C2B3] ring-4 ring-[#B8C2B3]/40'
                  : 'bg-white/90 hover:bg-white border-[#D9D9D4]'
              } ${tutorialStep === 2 ? 'tutorial-spotlight' : ''}`}
            >
              {actionPoints === 0 && (
                <span className="absolute -top-2.5 -right-2 px-2.5 py-0.5 rounded-full bg-[#3C1E1E] text-[#FEE500] text-[10px] font-extrabold shadow-sm animate-bounce">
                  내일로
                </span>
              )}
              <div className="w-12 h-12 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] flex items-center justify-center text-[#333634] mb-2 group-hover:scale-105 transition-transform">
                <BedIcon size={24} />
              </div>
              <div className="text-sm font-extrabold text-[#333634]">포근한 침대</div>
              <div className="text-[11px] font-bold text-[#6F7470] mt-0.5">
                {actionPoints === 0 ? '자고 내일 시작하기' : '휴식 · 하루 마감'}
              </div>
            </button>
          </div>

          {/* 정중앙 주인공 캐릭터 + 컨디션·스트레스 상태창 */}
          <div className="relative flex flex-col items-center justify-center">
            <span
              className="mb-1.5 px-3.5 py-1 rounded-full border-2 text-xs font-extrabold shadow-xs"
              style={{
                backgroundColor: characterMood.badgeBg,
                borderColor: characterMood.badgeBorder,
                color: characterMood.badgeText,
              }}
            >
              {characterMood.label}
            </span>

            <div className="relative flex flex-col items-center justify-center">
              <div
                className="absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full blur-2xl -z-10 transition-colors duration-500"
                style={{ backgroundColor: characterMood.haloColor }}
              />
              <img
                key={character.id}
                src={character.image}
                alt={character.name}
                draggable={false}
                className={`w-48 sm:w-60 lg:w-64 max-h-[34vh] object-contain animate-float motion-reduce:animate-none drop-shadow-[0_14px_18px_rgba(40,45,55,0.22)] select-none transition-all duration-500 ${characterMood.filterClass}`}
              />
              <div
                aria-hidden="true"
                className="-mt-4 w-52 sm:w-64 h-10 rounded-full border-2 shadow-inner -z-10"
                style={{
                  backgroundColor: roomTheme.rugBg,
                  borderColor: roomTheme.rugBorder,
                }}
              />
            </div>

            {/* 캐릭터 바로 아래 미니 상태창 */}
            <div
              className="mt-2.5 w-64 sm:w-72 rounded-2xl backdrop-blur-md border-2 shadow-md p-3.5 space-y-2 transition-colors"
              style={{
                backgroundColor: roomTheme.isDark
                  ? 'rgba(255, 255, 255, 0.14)'
                  : 'rgba(255, 255, 255, 0.9)',
                borderColor: roomTheme.isDark
                  ? 'rgba(255, 255, 255, 0.28)'
                  : '#D9D9D4',
                color: roomTheme.isDark ? '#F8F7FC' : '#333634',
              }}
            >
              <div className="text-xs font-extrabold text-center">
                {character.name} · &ldquo;{characterMood.line}&rdquo;
              </div>
              <div className="grid grid-cols-2 gap-3 text-[11px] font-bold">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>체력</span>
                    <span>{condition}%</span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full overflow-hidden"
                    style={{
                      backgroundColor: roomTheme.isDark
                        ? 'rgba(255, 255, 255, 0.2)'
                        : '#ECEAE4',
                    }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${condition}%`,
                        backgroundColor: condition <= 30 ? '#FB7185' : '#8CA687',
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>스트레스</span>
                    <span>{stress}%</span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full overflow-hidden"
                    style={{
                      backgroundColor: roomTheme.isDark
                        ? 'rgba(255, 255, 255, 0.2)'
                        : '#ECEAE4',
                    }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${stress}%`,
                        backgroundColor: stress >= 70 ? '#FB7185' : '#95AAB3',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 오른쪽 원룸/문 앞 오브젝트 (데스크톱) */}
          <div className="hidden md:flex flex-col gap-5 items-start w-48">
            <button
              type="button"
              onClick={() => setActiveRoomModal('mailbox')}
              className={`group relative w-44 p-4 rounded-[26px] backdrop-blur-md border-2 shadow-md transition-all hover:-translate-y-1 cursor-pointer flex flex-col items-center text-center ${
                isMailboxRedAlert
                  ? 'bg-[#FFF5F6] border-rose-300 ring-4 ring-rose-300/35'
                  : 'bg-white/90 hover:bg-white border-[#D9D9D4]'
              }`}
            >
              {isMailboxRedAlert && (
                <span className="absolute -top-2.5 -right-2 px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold shadow-md animate-pulse flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
                  {debt > 0 ? '대출 주의' : billDDay === 0 ? '오늘 마감' : '납부 임박'}
                </span>
              )}
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-2 group-hover:scale-105 transition-transform ${
                  isMailboxRedAlert
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-[#F2F0E9] border-[#D9D9D4] text-[#333634]'
                }`}
              >
                <MailboxIcon size={24} urgent={isMailboxRedAlert} />
              </div>
              <div className="text-sm font-extrabold text-[#333634]">문 앞 우편함</div>
              <div className="text-[11px] font-bold text-[#6F7470] mt-0.5">고지서 · 부동산 관리</div>
            </button>

            <button
              type="button"
              onClick={handleWorkShift}
              className={`group relative w-44 p-4 rounded-[26px] bg-white/90 hover:bg-white backdrop-blur-md border-2 border-[#D9D9D4] shadow-md transition-all hover:-translate-y-1 cursor-pointer flex flex-col items-center text-center ${
                tutorialStep === 0 ? 'tutorial-spotlight' : ''
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] flex items-center justify-center text-[#333634] mb-2 group-hover:scale-105 transition-transform">
                <WorkBagIcon size={24} />
              </div>
              <div className="text-sm font-extrabold text-[#333634]">동네 빵집 출근</div>
              <div className="text-[11px] font-bold text-[#6F7470] mt-0.5">
                +{Math.max(15000, estimatedDailyNet).toLocaleString()}원 · 1 AP
              </div>
            </button>
          </div>

          {/* 모바일 전용 2x2 원룸 오브젝트 */}
          <div className="grid md:hidden grid-cols-2 gap-2.5 w-full max-w-sm">
            <button
              type="button"
              onClick={() => (activeScenario ? setShowEventModal(true) : setActiveRoomModal('laptop'))}
              className="relative p-3.5 rounded-2xl bg-white/90 border-2 border-[#D9D9D4] flex flex-col items-center gap-1.5 shadow-sm cursor-pointer"
            >
              {activeScenario && (
                <span className="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-[#FEE500] text-[#3C1E1E] text-[10px] font-extrabold">
                  NEW
                </span>
              )}
              <LaptopIcon size={22} hasAlert={Boolean(activeScenario)} />
              <span className="text-xs font-extrabold text-[#333634]">책상 노트북</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveRoomModal('bed')}
              className={`relative p-3.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 shadow-sm cursor-pointer ${
                actionPoints === 0 ? 'bg-[#EEF3EC] border-[#B8C2B3]' : 'bg-white/90 border-[#D9D9D4]'
              }`}
            >
              <BedIcon size={22} />
              <span className="text-xs font-extrabold text-[#333634]">
                {actionPoints === 0 ? '침대 (내일로)' : '포근한 침대'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveRoomModal('mailbox')}
              className={`relative p-3.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 shadow-sm cursor-pointer ${
                isMailboxRedAlert ? 'bg-[#FFF5F6] border-rose-300' : 'bg-white/90 border-[#D9D9D4]'
              }`}
            >
              {isMailboxRedAlert && (
                <span className="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold animate-pulse">
                  긴급
                </span>
              )}
              <MailboxIcon size={22} urgent={isMailboxRedAlert} />
              <span className="text-xs font-extrabold text-[#333634]">문 앞 우편함</span>
            </button>

            <button
              type="button"
              onClick={handleWorkShift}
              className="p-3.5 rounded-2xl bg-white/90 border-2 border-[#D9D9D4] flex flex-col items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <WorkBagIcon size={22} />
              <span className="text-xs font-extrabold text-[#333634]">동네 빵집 출근</span>
            </button>
          </div>
        </div>

        {/* 하단 한 줄 안내 캡션 */}
        <div className="w-full max-w-xl text-center space-y-2 pb-1">
          <div className="inline-block px-5 py-2.5 rounded-2xl bg-white/90 backdrop-blur-md border border-[#D9D9D4] shadow-sm text-xs sm:text-sm font-extrabold text-[#333634]">
            {statusCaption}
          </div>
          {lastLesson && (
            <div className="flex justify-center">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-[#F2F0E9] border border-[#B8C2B3] text-[11px] sm:text-xs font-bold text-[#354538]">
                <SparkIdeaIcon size={15} />
                <span>{lastLesson}</span>
              </span>
            </div>
          )}
        </div>
      </main>

      {/* ===================================================== */}
      {/* 스마트폰 시네마틱 팝업 ("띠링!" 알림 + 선택지 일원화) */}
      {/* ===================================================== */}
      {showEventModal && activeScenario && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#232629]/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            className="w-full max-w-md rounded-[36px] border-[5px] p-5 sm:p-6 shadow-2xl animate-pop-in space-y-4"
            style={{
              backgroundColor: '#FFFFFF',
              borderColor: '#3C1E1E',
              color: '#333634',
            }}
          >
            <div className="flex flex-col items-center gap-2.5">
              <div className="w-20 h-1.5 rounded-full bg-[#D9D9D4]" />
              <div className="w-full flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-[#FEE500] text-[#3C1E1E]">
                  <BellAlertIcon size={15} />
                  <span>띠링 · {activeScenario.category}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  aria-label="나중에 보기"
                  className="px-3 py-1 rounded-full bg-[#F2F0E9] hover:bg-[#D9D9D4]/60 text-[11px] font-bold cursor-pointer"
                >
                  접어두기 ✕
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg sm:text-xl font-extrabold leading-snug">
                {activeScenario.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#5A5E5B] leading-relaxed">
                {activeScenario.description}
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              {activeScenario.choices.map((choice, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectScenarioChoice(choice)}
                  className="w-full text-left p-3.5 sm:p-4 rounded-2xl bg-[#F2F0E9] hover:bg-[#E7ECE6] border-2 border-[#D9D9D4] hover:border-[#B8C2B3] active:scale-[0.99] transition-all cursor-pointer space-y-1 animate-fade-in"
                >
                  <div className="text-sm font-extrabold text-[#2E312F]">
                    {idx + 1}. {choice.label}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#646965] font-bold">{choice.hint}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* 원룸 오브젝트 모달: 노트북 / 침대 / 우편함 */}
      {/* ===================================================== */}
      {activeRoomModal === 'laptop' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveRoomModal(null)}
        >
          <div
            className="w-full max-w-md rounded-[32px] border-2 border-[#D9D9D4] bg-white p-6 space-y-4 shadow-2xl animate-pop-in text-[#333634]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F2F0E9] border border-[#D9D9D4] flex items-center justify-center">
                  <LaptopIcon size={20} />
                </div>
                <h3 className="text-lg font-extrabold">책상 위 스마트 뱅킹</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoomModal(null)}
                className="w-9 h-9 rounded-full bg-[#F2F0E9] font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl border border-[#D9D9D4] bg-[#F2F0E9]/80 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between font-bold">
                <span>예금 통장 잔액</span>
                <span className="font-extrabold">{savings.toLocaleString()}원</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>적용 금리 (5일마다 +2% 이자)</span>
                <span className="font-extrabold">{marketRate.toFixed(2)}%</span>
              </div>
            </div>

            {billDueAmount > 0 && cash - 30000 < billDueAmount && (
              <div className="p-3 rounded-2xl bg-[#F2F0E9] border border-[#C5D1D5] text-xs font-bold text-[#3D4B52]">
                다가오는 고지서({billDueAmount.toLocaleString()}원)가 있어요. 현금 유동성도 함께 남겨 두세요.
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={savedToday || cash < 30000 || actionPoints <= 0}
                onClick={handleLaptopSave}
                style={{ backgroundColor: '#FEE500', color: '#3C1E1E' }}
                className="w-full min-h-[48px] rounded-2xl text-sm font-extrabold cursor-pointer disabled:opacity-45 flex items-center justify-center gap-2"
              >
                <SavingsJarIcon size={18} />
                <span>
                  {savedToday
                    ? '오늘은 이미 저축했어요 (하루 1회 제한)'
                    : '30,000원 안전 예금 넣기 (1 AP)'}
                </span>
              </button>

              {activeScenario ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoomModal(null);
                    setShowEventModal(true);
                  }}
                  style={{ backgroundColor: '#3C1E1E', color: '#FEE500' }}
                  className="w-full min-h-[46px] rounded-2xl text-sm font-extrabold cursor-pointer flex items-center justify-center gap-2"
                >
                  <BellAlertIcon size={17} />
                  <span>도착한 경제 알림 열기 →</span>
                </button>
              ) : (
                <div className="text-center text-xs font-bold text-[#6F7470] py-1">
                  오늘 도착한 경제 알림은 모두 확인했어요
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeRoomModal === 'bed' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveRoomModal(null)}
        >
          <div
            className="w-full max-w-sm rounded-[32px] border-2 border-[#D9D9D4] bg-white p-6 space-y-4 shadow-2xl animate-pop-in text-[#333634]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F2F0E9] border border-[#D9D9D4] flex items-center justify-center">
                  <BedIcon size={20} />
                </div>
                <h3 className="text-lg font-extrabold">포근한 침대</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoomModal(null)}
                className="w-9 h-9 rounded-full bg-[#F2F0E9] font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#5A5E5B] leading-relaxed">
              잠깐 쉬면서 체력을 회복하거나, 오늘 하루를 마치고 내일 아침을 맞이할 수 있어요.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={actionPoints <= 0}
                onClick={handleRestInBed}
                className="w-full min-h-[48px] rounded-2xl border-2 border-[#D9D9D4] bg-[#F2F0E9] hover:bg-[#E7ECE6] text-sm font-extrabold cursor-pointer disabled:opacity-45"
              >
                잠깐 휴식하기 (체력 +22% · 스트레스 -18% · 1 AP)
              </button>
              <button
                type="button"
                onClick={handleNextDay}
                style={{ backgroundColor: '#FEE500', color: '#3C1E1E' }}
                className="w-full min-h-[50px] rounded-2xl text-sm sm:text-base font-extrabold cursor-pointer"
              >
                {day % CYCLE_DAYS === 0
                  ? `10일 주기(${currentCycle}주기) 결산 & 새 계획 세우기`
                  : `자고 Day ${day + 1} 아침 맞이하기`}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeRoomModal === 'mailbox' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setActiveRoomModal(null)}
        >
          <div
            className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-[32px] border-2 border-[#D9D9D4] bg-white p-6 space-y-4 shadow-2xl animate-pop-in text-[#333634]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F2F0E9] border border-[#D9D9D4] flex items-center justify-center">
                  <MailboxIcon size={20} urgent={isMailboxRedAlert} />
                </div>
                <h3 className="text-lg font-extrabold">문 앞 우편함 & 부동산</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoomModal(null)}
                className="w-9 h-9 rounded-full bg-[#F2F0E9] font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div
              className={`p-4 rounded-2xl border-2 space-y-3 ${
                isMailboxRedAlert
                  ? 'bg-rose-50 border-rose-200'
                  : 'bg-[#F2F0E9]/85 border-[#D9D9D4]'
              }`}
            >
              <div className="flex items-center justify-between text-sm font-extrabold">
                <span>
                  이번 주기 고지서 ({billDDay === 0 ? '오늘 마감' : `D-${billDDay}`})
                </span>
                <span className={billDueAmount > 0 ? 'text-rose-600' : 'text-emerald-700'}>
                  {billDueAmount > 0 ? `${billDueAmount.toLocaleString()}원` : '완납 완료'}
                </span>
              </div>
              {debt > 0 && (
                <div className="flex items-center justify-between text-sm font-extrabold text-rose-600">
                  <span>긴급 대출 잔액</span>
                  <span>{debt.toLocaleString()}원</span>
                </div>
              )}
              <button
                type="button"
                onClick={handlePayBillsOrDebt}
                style={{ backgroundColor: '#3C1E1E', color: '#FEE500' }}
                className="w-full min-h-[44px] rounded-xl text-sm font-extrabold cursor-pointer"
              >
                {billDueAmount > 0
                  ? `고지서 ${billDueAmount.toLocaleString()}원 납부하기`
                  : debt > 0
                  ? `대출 ${Math.min(debt, cash).toLocaleString()}원 상환하기`
                  : '납부할 고지서·대출이 없어요'}
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-extrabold text-[#6F7470] flex items-center gap-1.5">
                <HomeAssetIcon size={16} />
                <span>소규모 자산 매입 (매입 시 1 AP 소모 · 5일 주기 고지서 소폭 상승)</span>
              </div>
              {SHOP_PROPERTIES.map((prop) => {
                const isOwned = ownedIds.includes(prop.id);
                return (
                  <div
                    key={prop.id}
                    className="p-3.5 rounded-2xl border-2 border-[#D9D9D4] bg-[#F2F0E9]/70 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-extrabold">{prop.name}</div>
                      <div className="text-[11px] text-[#646965] mt-0.5">{prop.desc}</div>
                      <div className="text-xs font-bold mt-1">
                        일일 +{prop.dailyIncome.toLocaleString()}원 / 유지 -{prop.dailyMaint.toLocaleString()}원
                      </div>
                    </div>
                    {isOwned ? (
                      <span className="px-3 py-1.5 rounded-xl bg-white border border-[#D9D9D4] text-xs font-extrabold shrink-0">
                        보유 중
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={cash < prop.purchasePrice || actionPoints <= 0}
                        onClick={() => handleBuyProperty(prop)}
                        style={{ backgroundColor: '#FEE500', color: '#3C1E1E' }}
                        className="px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 cursor-pointer disabled:opacity-45"
                      >
                        {prop.purchasePrice.toLocaleString()}원 매입
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 업적 배지 모달 */}
      {showBadgeModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowBadgeModal(false)}
        >
          <div
            className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-[32px] border-2 border-[#D9D9D4] bg-white p-6 space-y-4 shadow-2xl text-[#333634]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrophyIcon size={20} />
                <h3 className="text-lg font-extrabold">
                  업적 배지 ({unlockedBadges.length}/{ACHIEVEMENT_BADGES.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBadgeModal(false)}
                className="w-9 h-9 rounded-full bg-[#F2F0E9] font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENT_BADGES.map((badge) => {
                const earned = unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-3.5 rounded-2xl border-2 flex items-start gap-3 ${
                      earned
                        ? 'bg-[#EEF3EC] border-[#B8C2B3] opacity-100'
                        : 'bg-[#F2F0E9]/70 border-[#D9D9D4] opacity-55 grayscale'
                    }`}
                  >
                    <TrophyIcon size={20} className="shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-extrabold">{badge.title}</div>
                      <div className="text-xs text-[#646965] mt-0.5">{badge.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 설정 모달 */}
      {showSettingsModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-[32px] border-2 border-[#D9D9D4] bg-white p-6 space-y-4 shadow-2xl text-[#333634]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SettingsGearIcon size={20} />
                <h3 className="text-lg font-extrabold">시뮬레이션 설정</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="w-9 h-9 rounded-full bg-[#F2F0E9] font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[#5A5E5B] leading-relaxed">
              캐릭터와 테마 변경은 홈 화면 설정에서 할 수 있어요. 이곳에서는 진행 중인 10일 계획 시뮬레이션을 처음부터 다시 시작할 수 있습니다.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="w-full min-h-[46px] rounded-2xl bg-[#3C1E1E] text-[#FEE500] font-extrabold text-sm cursor-pointer"
            >
              10일 주기 시뮬레이션 처음부터 다시하기
            </button>
          </div>
        </div>
      )}

      {/* 10일 주기 종료 시 AI 분석 + 수정 가능한 새 계획 모달 */}
      {showCycleReviewModal && cycleAnalysis && editablePlan && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1e1a2b]/65 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[36px] border-4 bg-[#FAF8F2] p-6 sm:p-8 shadow-2xl animate-modal-in space-y-5 text-[#333634]"
            style={{ borderColor: theme.accentBorder }}
          >
            {/* 상단 캐릭터 & 10일 주기 분석 헤더 */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pb-4 border-b-2 border-[#E5E0D3]">
              <div
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-[26px] border-2 flex items-center justify-center shrink-0 p-2 shadow-sm"
                style={{ background: theme.heroGradient, borderColor: theme.cardBorder }}
              >
                <img
                  src={character.image}
                  alt={character.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 object-contain animate-float"
                />
              </div>
              <div className="text-center sm:text-left space-y-1.5">
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#FEE500] text-[#3C1E1E] text-xs font-extrabold">
                  {cycleAnalysis.cycleNumber}번째 10일 계획 결산 · 판단: {cycleAnalysis.planJudgment}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold">
                  {playerName}님의 지난 10일 분석 &amp; 새 계획 제안
                </h2>
                <p className="text-xs sm:text-sm text-[#5A5E5B] font-bold">
                  {cycleAnalysis.judgmentDetail}
                </p>
              </div>
            </div>

            {/* 최근 10일 활동 요약 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-white border border-[#D9D9D4]">
                <div className="text-[11px] text-[#6F7470] font-bold">저축 실천일</div>
                <div className="text-sm font-extrabold">
                  {cycleAnalysis.summaryStats.saveDays} / {CYCLE_DAYS}일
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-white border border-[#D9D9D4]">
                <div className="text-[11px] text-[#6F7470] font-bold">계획 실천도</div>
                <div className="text-sm font-extrabold">{cycleAnalysis.summaryStats.adherenceScore}%</div>
              </div>
              <div className="p-3 rounded-2xl bg-white border border-[#D9D9D4]">
                <div className="text-[11px] text-[#6F7470] font-bold">예상 흐름</div>
                <div className="text-sm font-extrabold truncate">{endingResult.title}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white border border-[#D9D9D4]">
                <div className="text-[11px] text-[#6F7470] font-bold">평균 체력/스트레스</div>
                <div className="text-sm font-extrabold">
                  {cycleAnalysis.summaryStats.avgCondition}% / {cycleAnalysis.summaryStats.avgStress}%
                </div>
              </div>
            </div>

            {/* 잘 실천한 부분 vs 부족했던 부분 + 이전 계획 대비 달라진 점 */}
            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-[#EEF5EF] border border-[#B8D2BC] space-y-1">
                <div className="font-extrabold text-[#2B5232]">👏 잘 실천한 부분</div>
                <ul className="list-disc pl-4 space-y-0.5 text-[#354A38]">
                  {cycleAnalysis.strengths.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFF6EA] border border-[#E6C79C] space-y-1">
                <div className="font-extrabold text-[#754C16]">🛠️ 부족했던 부분</div>
                <ul className="list-disc pl-4 space-y-0.5 text-[#5E411B]">
                  {cycleAnalysis.improvements.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-2xl bg-[#EDF3F6] border border-[#B7CBD4] space-y-1">
                <div className="font-extrabold text-[#2D4B59]">🔄 이전 계획에서 달라진 점</div>
                <ul className="list-disc pl-4 space-y-0.5 text-[#38505B]">
                  {cycleAnalysis.changes.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* AI 제안 계획 확인 & 사용자 직접 수정 */}
            <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-[#D9D9D4] space-y-3">
              <div className="text-sm font-extrabold">
                ✏️ 다음 10일 계획 (AI 제안을 직접 확인하고 원하는 대로 수정할 수 있어요)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PLAN_STRATEGIES.map((strategy) => {
                  const selected = editablePlan.strategyId === strategy.id;
                  return (
                    <button
                      key={strategy.id}
                      type="button"
                      onClick={() =>
                        setEditablePlan((prev) => ({
                          ...prev,
                          strategyId: strategy.id,
                          title: strategy.title,
                        }))
                      }
                      className={`text-left p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#FFF9D6] border-[#E0C226] shadow-xs'
                          : 'bg-[#F2F0E9]/60 border-[#D9D9D4] hover:bg-[#F2F0E9]'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{strategy.title}</div>
                      <div className="text-[11px] text-[#646965] mt-0.5">{strategy.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-extrabold text-[#5A5E5B] mb-1">
                    10일 동안 목표 저축 횟수 (1~10회)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={editablePlan.targetSaveDays}
                    onChange={(e) =>
                      setEditablePlan((prev) => ({
                        ...prev,
                        targetSaveDays: e.target.value,
                      }))
                    }
                    className="w-full min-h-[40px] px-3 rounded-xl border-2 border-[#D9D9D4] bg-[#FAF8F2] text-sm font-extrabold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#5A5E5B] mb-1">
                    유지할 최소 비상 현금 (원)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={editablePlan.minCashBuffer}
                    onChange={(e) =>
                      setEditablePlan((prev) => ({
                        ...prev,
                        minCashBuffer: e.target.value,
                      }))
                    }
                    className="w-full min-h-[40px] px-3 rounded-xl border-2 border-[#D9D9D4] bg-[#FAF8F2] text-sm font-extrabold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#5A5E5B] mb-1">
                  나만의 다음 10일 다짐 메모
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={editablePlan.memo}
                  onChange={(e) =>
                    setEditablePlan((prev) => ({ ...prev, memo: e.target.value }))
                  }
                  className="w-full min-h-[40px] px-3 rounded-xl border-2 border-[#D9D9D4] bg-[#FAF8F2] text-xs sm:text-sm font-bold"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveEditedPlan}
              style={{ backgroundColor: '#FEE500', color: '#3C1E1E' }}
              className="w-full min-h-[50px] rounded-2xl text-sm sm:text-base font-extrabold cursor-pointer shadow-sm"
            >
              최종 계획 저장하고 {cycleAnalysis.cycleNumber + 1}번째 10일 주기 시작하기
            </button>
          </div>
        </div>
      )}

      {/* 지난 10일 주기 기록 보존 모달 */}
      {showCycleHistoryModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowCycleHistoryModal(false)}
        >
          <div
            className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-[32px] border-2 border-[#D9D9D4] bg-white p-6 space-y-4 shadow-2xl animate-modal-in text-[#333634]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">📜 지난 10일 주기 기록 ({cycleHistory.length}건)</h3>
              <button
                type="button"
                onClick={() => setShowCycleHistoryModal(false)}
                className="w-9 h-9 rounded-full bg-[#F2F0E9] font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              {cycleHistory.map((item) => (
                <div
                  key={item.cycleNumber}
                  className="p-4 rounded-2xl border-2 border-[#D9D9D4] bg-[#F2F0E9]/70 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between font-extrabold">
                    <span>{item.cycleNumber}번째 10일 주기 (Day {item.recordedAtDay} 완료)</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FEE500] text-[#3C1E1E]">
                      실천도 {item.summaryStats.adherenceScore}%
                    </span>
                  </div>
                  <div className="font-bold text-[#4F544F]">
                    이전 계획: {item.previousPlan.title} → 채택 계획: {item.adoptedPlan.title} (저축{' '}
                    {item.adoptedPlan.targetSaveDays}회)
                  </div>
                  <div className="text-[#5A5E5B]">판단: {item.planJudgment}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 체험형 튜토리얼 (실제 화면 버튼을 눌러서 익히기 + 스킵 버튼) */}
      <InteractiveTutorialGuide
        isOpen={tutorialStep >= 0 && tutorialStep < WHATIF_TUTORIAL_STEPS.length}
        stepIndex={Math.max(0, tutorialStep)}
        totalSteps={WHATIF_TUTORIAL_STEPS.length}
        title={WHATIF_TUTORIAL_STEPS[Math.max(0, tutorialStep)]?.title}
        description={WHATIF_TUTORIAL_STEPS[Math.max(0, tutorialStep)]?.description}
        actionHint={WHATIF_TUTORIAL_STEPS[Math.max(0, tutorialStep)]?.actionHint}
        characterImage={character.image}
        characterName={character.name}
        onSkip={finishTutorial}
      />

      {/* 목표 달성 특별 축하 애니메이션 (중복 방지) */}
      <GoalCelebrationOverlay
        isOpen={Boolean(celebrationData)}
        badgeText={celebrationData?.badgeText}
        title={celebrationData?.title}
        subtitle={celebrationData?.subtitle}
        characterImage={character.image}
        characterName={character.name}
        onClose={() => setCelebrationData(null)}
      />

      <FloatingCharacterBuddy characterId={characterId} />
    </div>
  );
}
