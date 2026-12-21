import React, { useEffect, useMemo, useState } from 'react';
import { fetchMarketIndicators } from '../services/ecosApi';
import { fetchProductMarketAnalysis } from '../services/marketPriceService';
import HangingWoodSign from '../components/common/HangingWoodSign';
import WasabiLogoBadge from '../components/common/WasabiLogoBadge';
import BgmControl from '../components/common/BgmControl';
import FloatingCharacterBuddy from '../components/common/FloatingCharacterBuddy';
import GoalCelebrationOverlay from '../components/common/GoalCelebrationOverlay';
import WishlistMarketAnalyzer from '../components/realEconomy/WishlistMarketAnalyzer';
import ConsumptionDiaryCard from '../components/realEconomy/ConsumptionDiaryCard';
import { getCharacter } from '../constants/characters';

const REAL_ECONOMY_CONFIG_KEY = 'wasabi_real_economy_config_v1';
const REAL_ECONOMY_LEDGER_KEY = 'wasabi_real_economy_diary_v1';
const REAL_ECONOMY_CELEBRATED_KEY = 'wasabi_real_celebrated_goals_v1';

function loadSavedConfig() {
  try {
    const raw = localStorage.getItem(REAL_ECONOMY_CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return null;
}

function loadSavedDiary() {
  try {
    const raw = localStorage.getItem(REAL_ECONOMY_LEDGER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

const FALLBACK_MARKET = {
  baseRate: {
    value: 2.75,
    date: '기본값',
    unit: '%',
    live: false,
    history: [
      { date: '2025.01', value: 3.0 },
      { date: '2025.02', value: 3.0 },
      { date: '2025.03', value: 2.75 },
      { date: '2025.04', value: 2.75 },
      { date: '2025.05', value: 2.75 },
      { date: '2025.06', value: 2.75 },
    ],
  },
  cpi: {
    value: 115.2,
    yoyRate: 2.1,
    date: '기본값',
    unit: '2020=100',
    live: false,
    history: [
      { date: '2025.01', value: 113.8 },
      { date: '2025.02', value: 114.1 },
      { date: '2025.03', value: 114.4 },
      { date: '2025.04', value: 114.7 },
      { date: '2025.05', value: 115.0 },
      { date: '2025.06', value: 115.2 },
    ],
  },
  exchangeRate: {
    value: 1385.0,
    date: '기본값',
    unit: '원',
    live: false,
    history: [
      { date: '2025.01', value: 1410 },
      { date: '2025.02', value: 1398 },
      { date: '2025.03', value: 1405 },
      { date: '2025.04', value: 1390 },
      { date: '2025.05', value: 1382 },
      { date: '2025.06', value: 1385 },
    ],
  },
};

const MARKET_INDICATOR_GLOSSARY = {
  baseRate: {
    title: '🏦 한국은행 기준금리란?',
    short: '우리나라 모든 은행 이자의 기준이 되는 대표 금리예요.',
    detail:
      '한국은행이 정하는 기준 금리입니다. 기준금리가 오르면 은행 예·적금 이자가 높아져 저축할수록 유리해지고, 반대로 내리면 대출 이자가 줄어 소비와 투자가 활발해져요.',
    example: '예) 기준금리가 높을수록 내 용돈을 모아 저축했을 때 받는 이자가 더 커져요!',
  },
  cpi: {
    title: '🛒 소비자물가지수(CPI)란?',
    short: '우리가 자주 사는 물건·서비스 가격의 평균 변화를 보여주는 지표예요.',
    detail:
      'Consumer Price Index의 줄임말로, 2020년 평균 물가를 100으로 두고 현재 물가가 얼마나 변했는지 나타냅니다. 물가가 오를수록 같은 용돈으로 살 수 있는 양이 줄어들어요.',
    example: '예) CPI가 115라면 2020년에 10,000원이던 장바구니가 지금 약 11,500원이 되었다는 뜻이에요!',
  },
  exchangeRate: {
    title: '💵 원/달러 환율이란?',
    short: '미국 1달러($1)를 우리 돈(원화) 얼마로 바꿀 수 있는지 나타내는 가격이에요.',
    detail:
      '환율이 오르면(원화 가치 하락) 해외 직구, 해외 게임 결제, 수입 간식·운동화 가격이 비싸지고, 환율이 내리면 해외 상품을 더 저렴하게 살 수 있어요.',
    example: '예) 10달러짜리 아이템이 환율 1,300원일 땐 13,000원이지만, 1,450원일 땐 14,500원이 돼요!',
  },
};

const DEFAULT_WISHLIST = [
  { id: 'w-1', name: '에어팟 프로 2세대', amount: 245000, emoji: '🎧' },
  { id: 'w-2', name: '아이폰 16', amount: 980000, emoji: '📱' },
  { id: 'w-3', name: '나이키 덩크 로우 운동화', amount: 138000, emoji: '👟' },
  { id: 'w-4', name: '아이패드 에어', amount: 710000, emoji: '💻' },
];

function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(dateStr) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function addDays(dateStr, days) {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + days);
  return toLocalDateString(dt);
}

function addMonths(dateStr, monthsCount) {
  const dt = parseLocalDate(dateStr);
  dt.setMonth(dt.getMonth() + monthsCount);
  return toLocalDateString(dt);
}

function diffInDays(startStr, endStr) {
  const s = parseLocalDate(startStr);
  const e = parseLocalDate(endStr);
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)));
}

/**
 * 지표 카드 및 모달용 반응형 SVG 선그래프
 */
function IndicatorLineChart({ history = [], strokeColor = '#5e4f73', height = 56, large = false }) {
  const pointsData = history.length >= 2 ? history : [{ value: 1 }, { value: 1 }];
  const values = pointsData.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = maxVal - minVal || 1;

  const width = large ? 480 : 220;
  const padX = large ? 18 : 8;
  const padY = large ? 18 : 8;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const coords = pointsData.map((pt, idx) => {
    const x = padX + (idx / Math.max(1, pointsData.length - 1)) * plotW;
    const y = padY + plotH - ((pt.value - minVal) / span) * plotH;
    return { x, y, ...pt };
  });

  const linePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPoints = `${padX},${height - padY} ${linePoints} ${width - padX},${height - padY}`;
  const lastPt = coords[coords.length - 1];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto overflow-visible"
      aria-hidden="true"
    >
      <polygon points={areaPoints} fill={strokeColor} fillOpacity="0.14" />
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth={large ? 3.5 : 2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={linePoints}
      />
      {coords.map((c, idx) =>
        large || idx === coords.length - 1 ? (
          <circle
            key={idx}
            cx={c.x}
            cy={c.y}
            r={idx === coords.length - 1 ? (large ? 6 : 4) : 3.5}
            fill="#ffffff"
            stroke={strokeColor}
            strokeWidth={large ? 3 : 2.2}
          />
        ) : null
      )}
      {large && lastPt && (
        <text
          x={Math.min(width - 42, lastPt.x)}
          y={Math.max(14, lastPt.y - 10)}
          textAnchor="middle"
          fontSize="12"
          fontWeight="bold"
          fill={strokeColor}
        >
          {lastPt.value}
        </text>
      )}
    </svg>
  );
}

export default function RealEconomyScreen({
  setCurrentScreen,
  playerName = '경제탐험가',
  pinnedGoal,
  setPinnedGoal,
  characterId,
  bgmControl,
}) {
  const todayStr = useMemo(() => toLocalDateString(new Date()), []);
  const character = getCharacter(characterId);
  const { theme } = character;

  // -------------------------------------------------------
  // [1] 오늘의 경제 시장 (ECOS 3대 지표 + 큰 모달)
  // -------------------------------------------------------
  const [marketData, setMarketData] = useState({
    baseRate: null,
    cpi: null,
    exchangeRate: null,
    errors: [],
  });
  const [loadingMarket, setLoadingMarket] = useState(true);
  const [activeIndicatorModalKey, setActiveIndicatorModalKey] = useState(null);

  const loadMarketData = async () => {
    setLoadingMarket(true);
    try {
      const result = await fetchMarketIndicators();
      setMarketData(result);
    } catch (error) {
      setMarketData({
        baseRate: null,
        cpi: null,
        exchangeRate: null,
        errors: [error.message || 'ECOS 지표를 불러오지 못했습니다.'],
      });
    } finally {
      setLoadingMarket(false);
    }
  };

  useEffect(() => {
    loadMarketData();
  }, []);

  const effectiveMarket = useMemo(() => {
    const baseRate = marketData.baseRate || FALLBACK_MARKET.baseRate;
    const cpi = marketData.cpi || FALLBACK_MARKET.cpi;
    const exchangeRate = marketData.exchangeRate || FALLBACK_MARKET.exchangeRate;
    return { baseRate, cpi, exchangeRate };
  }, [marketData]);

  // -------------------------------------------------------
  // [2] 위시리스트 + 달력 + 현재 용돈 + 소비 일기 전환 상태 (localStorage 영구 저장)
  //     - 설정에서 목표가 초기화(pinnedGoal 비움)된 경우 초기 입력 화면으로 복귀
  // -------------------------------------------------------
  const savedConfig = useMemo(() => loadSavedConfig(), []);
  const hasPinnedGoal = Boolean(pinnedGoal && pinnedGoal.name && pinnedGoal.name.trim());
  const wasSavedPreviously = Boolean(savedConfig?.isWishlistSaved && hasPinnedGoal);

  useEffect(() => {
    if (!hasPinnedGoal && savedConfig?.isWishlistSaved) {
      try {
        localStorage.removeItem(REAL_ECONOMY_CONFIG_KEY);
      } catch {
        // ignore storage errors
      }
    }
  }, [hasPinnedGoal, savedConfig]);

  const [showDiaryMode, setShowDiaryMode] = useState(wasSavedPreviously);
  const [wishlist, setWishlist] = useState(savedConfig?.wishlist || DEFAULT_WISHLIST);
  const [selectedWishId, setSelectedWishId] = useState(
    wasSavedPreviously
      ? savedConfig?.selectedWishId || DEFAULT_WISHLIST[0].id
      : DEFAULT_WISHLIST[0].id
  );
  const [goalName, setGoalName] = useState(
    wasSavedPreviously
      ? savedConfig?.goalName || pinnedGoal?.name || DEFAULT_WISHLIST[0].name
      : pinnedGoal?.name || DEFAULT_WISHLIST[0].name
  );
  const [goalAmount, setGoalAmount] = useState(
    wasSavedPreviously && Number(savedConfig?.goalAmount) > 0
      ? Number(savedConfig.goalAmount)
      : Number(pinnedGoal?.amount) > 0
      ? Number(pinnedGoal.amount)
      : DEFAULT_WISHLIST[0].amount
  );
  const [flagPinnedNotice, setFlagPinnedNotice] = useState(false);

  // 저축 기간 달력 모달 상태
  const [isCalendarConfigured, setIsCalendarConfigured] = useState(wasSavedPreviously);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [startDate, setStartDate] = useState(
    wasSavedPreviously ? savedConfig?.startDate || todayStr : todayStr
  );
  const [endDate, setEndDate] = useState(() =>
    wasSavedPreviously ? savedConfig?.endDate || addMonths(todayStr, 6) : addMonths(todayStr, 6)
  );
  const [calendarMode, setCalendarMode] = useState('end');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const initialEnd = wasSavedPreviously
      ? savedConfig?.endDate || addMonths(todayStr, 6)
      : addMonths(todayStr, 6);
    const endDt = parseLocalDate(initialEnd);
    return { year: endDt.getFullYear(), month: endDt.getMonth() };
  });

  // 현재 용돈 모달 상태 (몇 달/주/일마다 얼마 + 현재 가진 돈)
  const [isAllowanceConfigured, setIsAllowanceConfigured] = useState(wasSavedPreviously);
  const [showAllowanceModal, setShowAllowanceModal] = useState(false);
  const [allowanceIntervalCount, setAllowanceIntervalCount] = useState(
    wasSavedPreviously ? savedConfig?.allowanceIntervalCount || 1 : 1
  );
  const [allowanceIntervalUnit, setAllowanceIntervalUnit] = useState(
    wasSavedPreviously ? savedConfig?.allowanceIntervalUnit || 'month' : 'month'
  );
  const [allowanceAmount, setAllowanceAmount] = useState(
    wasSavedPreviously && savedConfig?.allowanceAmount !== undefined
      ? savedConfig.allowanceAmount
      : ''
  );
  const [currentMoney, setCurrentMoney] = useState(
    wasSavedPreviously && savedConfig?.currentMoney !== undefined
      ? savedConfig.currentMoney
      : ''
  );

  // 소비 일기 상태 (localStorage 저장)
  const [diaryEntries, setDiaryEntries] = useState(() => loadSavedDiary());
  const [diarySyncReport, setDiarySyncReport] = useState(null);
  const [lastSyncedLabel, setLastSyncedLabel] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(REAL_ECONOMY_LEDGER_KEY, JSON.stringify(diaryEntries));
    } catch {
      // ignore storage errors
    }
  }, [diaryEntries]);

  // 단계별 분석 상태: 이전 방문에서 위시리스트 저장 완료 시 바로 분석 표시
  const [hasAnalyzed, setHasAnalyzed] = useState(wasSavedPreviously);
  const [isDeepOpen, setIsDeepOpen] = useState(wasSavedPreviously);
  const [productAnalysis, setProductAnalysis] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  // 우측 하단 캐릭터 클릭 시 뜨는 구매·저축 결론 팝업 & 목표 달성 축하
  const [showPlannerPopup, setShowPlannerPopup] = useState(false);
  const [celebrationGoal, setCelebrationGoal] = useState(null);
  const [celebratedGoals, setCelebratedGoals] = useState(() => {
    try {
      const raw = localStorage.getItem(REAL_ECONOMY_CELEBRATED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(REAL_ECONOMY_CELEBRATED_KEY, JSON.stringify(celebratedGoals));
    } catch {
      // ignore storage errors
    }
  }, [celebratedGoals]);

  // 현재 보유 자금 + 소비 일기 순변동이 목표 금액에 도달했을 때 1회만 축하 애니메이션 실행
  useEffect(() => {
    const targetAmt = Number(goalAmount) || 0;
    const trimmedName = (goalName || '').trim();
    if (!trimmedName || targetAmt <= 0 || !isAllowanceConfigured) return;

    let netDelta = 0;
    diaryEntries.forEach((entry) => {
      const amt = Number(entry.amount) || 0;
      if (entry.type === 'income' || entry.type === 'savings') netDelta += amt;
      else netDelta -= amt;
    });

    const totalAchievedMoney = Math.max(0, (Number(currentMoney) || 0) + netDelta);
    const goalKey = `real:${trimmedName}:${targetAmt}`;

    if (totalAchievedMoney >= targetAmt && !celebratedGoals.includes(goalKey)) {
      setCelebratedGoals((prev) => [...prev, goalKey]);
      setCelebrationGoal({
        name: trimmedName,
        amount: targetAmt,
        totalMoney: totalAchievedMoney,
      });
    }
  }, [goalName, goalAmount, currentMoney, diaryEntries, isAllowanceConfigured, celebratedGoals]);

  const persistWishlistConfig = (override = {}) => {
    try {
      const payload = {
        isWishlistSaved: true,
        wishlist,
        selectedWishId,
        goalName,
        goalAmount,
        startDate,
        endDate,
        allowanceIntervalCount,
        allowanceIntervalUnit,
        allowanceAmount,
        currentMoney,
        ...override,
      };
      localStorage.setItem(REAL_ECONOMY_CONFIG_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    if (wasSavedPreviously && !productAnalysis) {
      runProductAnalysis(goalName, goalAmount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncPinnedGoal = (nextName, nextAmount) => {
    if (typeof setPinnedGoal === 'function') {
      setPinnedGoal({
        name: String(nextName || '').trim(),
        amount: Math.max(0, Number(nextAmount) || 0),
      });
    }
  };

  const handleSelectWishlist = (item) => {
    setSelectedWishId(item.id);
    setGoalName(item.name);
    setGoalAmount(item.amount);
    syncPinnedGoal(item.name, item.amount);
  };

  const handleSaveGoalToWishlist = () => {
    const trimmed = goalName.trim();
    const numericAmount = Math.max(1000, Number(goalAmount) || 0);
    if (!trimmed) return;

    syncPinnedGoal(trimmed, numericAmount);
    setFlagPinnedNotice(true);
    setTimeout(() => setFlagPinnedNotice(false), 2000);

    const existing = wishlist.find((w) => w.id === selectedWishId);
    if (existing && existing.name === trimmed) {
      setWishlist((prev) =>
        prev.map((w) => (w.id === selectedWishId ? { ...w, amount: numericAmount } : w))
      );
      return;
    }

    const newItem = {
      id: `w-${Date.now()}`,
      name: trimmed,
      amount: numericAmount,
      emoji: '⭐',
    };
    setWishlist((prev) => [newItem, ...prev]);
    setSelectedWishId(newItem.id);
  };

  const runProductAnalysis = async (queryName, amountOverride) => {
    const trimmedQuery = String(queryName || goalName || '').trim();
    const isSameAsGoal = trimmedQuery.toLowerCase() === String(goalName || '').trim().toLowerCase();
    const resolvedFallback =
      amountOverride ?? (isSameAsGoal ? goalAmount : 180000);

    setLoadingAnalysis(true);
    try {
      const result = await fetchProductMarketAnalysis(trimmedQuery, {
        fallbackAmount: resolvedFallback,
        marketIndicators: effectiveMarket,
      });
      setProductAnalysis(result);
      setIsDeepOpen(true);
    } catch (error) {
      console.error('품목 시세 분석 실패:', error);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  const handleStartTenFactorAnalysis = async () => {
    if (!canAnalyze) return;
    syncPinnedGoal(goalName, goalAmount);
    persistWishlistConfig({ isWishlistSaved: true });
    await runProductAnalysis(goalName, goalAmount);
    setHasAnalyzed(true);
    setIsDeepOpen(true);
  };

  // 소비 일기 내용을 반영해 아래 시세/저축 분석 업데이트
  const handleSyncAnalysisWithDiary = async () => {
    let totalIncome = 0;
    let totalExpense = 0;
    let totalSavings = 0;
    const catTotals = {};

    diaryEntries.forEach((entry) => {
      const amt = Number(entry.amount) || 0;
      if (entry.type === 'income') totalIncome += amt;
      else if (entry.type === 'savings') totalSavings += amt;
      else {
        totalExpense += amt;
        catTotals[entry.category] = (catTotals[entry.category] || 0) + amt;
      }
    });

    const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const topCategory = sortedCats[0] ? { name: sortedCats[0][0], amount: sortedCats[0][1] } : null;
    const baseMoney = Math.max(0, Number(currentMoney) || 0);
    const netDiaryDelta = totalIncome + totalSavings - totalExpense;
    const adjustedMoney = Math.max(0, baseMoney + netDiaryDelta);

    await runProductAnalysis(goalName, goalAmount);
    setHasAnalyzed(true);

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setLastSyncedLabel(`${timeStr} (${diaryEntries.length}건 반영)`);

    setDiarySyncReport({
      totalIncome,
      totalExpense,
      totalSavings,
      netDiaryDelta,
      adjustedMoney,
      topCategory,
      entryCount: diaryEntries.length,
    });
  };

  const handleApplyCompletedPriceToGoal = (displayName, completedPrice) => {
    setGoalName(displayName);
    setGoalAmount(completedPrice);
    syncPinnedGoal(displayName, completedPrice);
  };

  // 달력 계산
  const calendarGrid = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ day, dateStr });
    }
    return cells;
  }, [calendarMonth]);

  const handleCalendarDayClick = (dateStr) => {
    if (calendarMode === 'start') {
      setStartDate(dateStr);
      if (dateStr >= endDate) setEndDate(addMonths(dateStr, 1));
    } else {
      if (dateStr <= startDate) setStartDate(addDays(dateStr, -30));
      setEndDate(dateStr);
    }
  };

  const applyQuickPeriod = (monthsCount) => {
    const nextEnd = addMonths(startDate, monthsCount);
    setEndDate(nextEnd);
    const dt = parseLocalDate(nextEnd);
    setCalendarMonth({ year: dt.getFullYear(), month: dt.getMonth() });
  };

  const shiftCalendarMonth = (delta) => {
    setCalendarMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const canAnalyze =
    Boolean(goalName.trim()) &&
    Number(goalAmount) > 0 &&
    isCalendarConfigured &&
    isAllowanceConfigured;

  // 캐릭터 팝업용 구매·저축 결론 계산 (소비일기 반영 금액 포함)
  const plannerSummary = useMemo(() => {
    const safeTarget = Math.max(0, Number(goalAmount) || 0);
    const safeCurrentMoney = diarySyncReport
      ? diarySyncReport.adjustedMoney
      : Math.max(0, Number(currentMoney) || 0);
    const remainingNeeded = Math.max(0, safeTarget - safeCurrentMoney);
    const totalDays = diffInDays(startDate, endDate);
    const exactWeeks = Math.max(1, Number((totalDays / 7).toFixed(1)));
    const exactMonths = Math.max(1, Number((totalDays / 30.4375).toFixed(1)));

    const weeklyNeeded = Math.ceil(remainingNeeded / exactWeeks);
    const monthlyNeeded = Math.ceil(remainingNeeded / exactMonths);
    const unitLabel =
      allowanceIntervalUnit === 'day'
        ? '일'
        : allowanceIntervalUnit === 'week'
        ? '주'
        : '개월';

    let timingInfo = {
      pressure: '보합',
      advice: `${goalName}은(는) 지금 안정적인 시세 흐름이에요! 목표 기간에 맞춰 차근차근 모아보세요.`,
    };

    if (productAnalysis) {
      const upCount = productAnalysis.tenFactors.filter((f) => f.impact === '상승').length;
      const downCount = productAnalysis.tenFactors.filter((f) => f.impact === '하락').length;
      if (upCount >= downCount + 2) {
        timingInfo = {
          pressure: '상승 압력',
          advice: `이 물건은 지금 상승 압력이 강해서, 2주 이내에 실거래 완료가(${productAnalysis.completedTradeAvg.toLocaleString()}원) 수준 매물을 잡는 게 유리해!`,
        };
      } else if (downCount >= upCount + 1) {
        timingInfo = {
          pressure: '하락 압력',
          advice: `이 물건은 지금 하락 압력 중이야! 약 1개월 정도 기다렸다가 시세가 조금 더 내려갈 때 사는 걸 추천해!`,
        };
      } else {
        timingInfo = {
          pressure: '안정·보합',
          advice: `가격이 크게 튀지 않는 안정 구간이야! 목표일(${endDate})에 맞춰 실거래가를 확인하고 구매하면 딱 좋아!`,
        };
      }
    }

    return {
      safeTarget,
      safeCurrentMoney,
      remainingNeeded,
      totalDays,
      weeklyNeeded,
      monthlyNeeded,
      allowanceSummary: `${allowanceIntervalCount}${unitLabel}마다 ${Number(allowanceAmount || 0).toLocaleString()}원`,
      timingInfo,
    };
  }, [
    goalAmount,
    currentMoney,
    diarySyncReport,
    startDate,
    endDate,
    allowanceIntervalCount,
    allowanceIntervalUnit,
    allowanceAmount,
    goalName,
    productAnalysis,
  ]);

  const indicatorCards = [
    {
      key: 'baseRate',
      name: '🏦 한국은행 기준금리',
      displayValue: loadingMarket ? '...' : `${effectiveMarket.baseRate.value.toFixed(2)}%`,
      history: effectiveMarket.baseRate.history || FALLBACK_MARKET.baseRate.history,
    },
    {
      key: 'cpi',
      name: '🛒 소비자물가지수',
      displayValue: loadingMarket ? '...' : effectiveMarket.cpi.value.toFixed(1),
      history: effectiveMarket.cpi.history || FALLBACK_MARKET.cpi.history,
    },
    {
      key: 'exchangeRate',
      name: '💵 원/달러 환율',
      displayValue: loadingMarket
        ? '...'
        : `${Math.round(effectiveMarket.exchangeRate.value).toLocaleString()}원`,
      history: effectiveMarket.exchangeRate.history || FALLBACK_MARKET.exchangeRate.history,
    },
  ];

  const activeModalGlossary = activeIndicatorModalKey
    ? MARKET_INDICATOR_GLOSSARY[activeIndicatorModalKey]
    : null;
  const activeModalCard = activeIndicatorModalKey
    ? indicatorCards.find((c) => c.key === activeIndicatorModalKey)
    : null;

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-300 pb-24"
      style={{ backgroundColor: theme.pageBg, color: theme.heroText }}
    >
      {/* 상단 고정 네비게이션 바 */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md px-4 sm:px-6 py-2.5 rounded-b-3xl shadow-sm border-b transition-colors duration-300"
        style={{
          backgroundColor: theme.headerBg,
          borderColor: theme.headerBorder,
          color: theme.headerText,
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => typeof setCurrentScreen === 'function' && setCurrentScreen('home')}
              style={{
                backgroundColor: theme.headerBtnBg,
                color: theme.headerBtnText,
              }}
              className="min-h-[40px] px-4 py-2 rounded-full font-bold text-xs sm:text-sm border border-white/50 shadow-sm hover:brightness-95 transition-all cursor-pointer"
            >
              ← 홈으로
            </button>
            <WasabiLogoBadge theme={theme} />
          </div>

          <div className="flex items-center gap-2">
            {bgmControl && (
              <BgmControl
                isPlaying={bgmControl.isPlaying}
                onToggle={bgmControl.onToggle}
                volume={bgmControl.volume}
                onVolumeChange={bgmControl.onVolumeChange}
                theme={theme}
              />
            )}
            <span
              className="px-3.5 py-1.5 rounded-full text-xs font-extrabold border border-white/50 shadow-sm"
              style={{
                backgroundColor: theme.headerBtnBg,
                color: theme.headerBtnText,
              }}
            >
              {playerName}님
            </span>
          </div>
        </div>

        {/* 중앙 매달린 나무 표지판 (클릭 불가, 톤다운 파스텔 브라운) */}
        <HangingWoodSign goal={pinnedGoal} />
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 sm:pt-36 pb-10 flex flex-col gap-6">
        {/* ===================================================== */}
        {/* ① 오늘의 경제 시장 (ECOS 3대 지표 + 선그래프 + 큰 모달) */}
        {/* ===================================================== */}
        <section
          className="p-5 sm:p-7 rounded-3xl shadow-md border-2 transition-all"
          style={{
            background: theme.heroGradient,
            borderColor: theme.heroBorder,
            color: theme.heroText,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <span
                className="inline-block px-3.5 py-1 rounded-full text-xs font-extrabold mb-2 border shadow-sm"
                style={{
                  backgroundColor: theme.accentBg,
                  color: theme.accentText,
                  borderColor: theme.accentBorder,
                }}
              >
                한국은행 ECOS 실시간 시장 브리핑
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold">오늘의 경제 시장</h1>
            </div>
            <button
              type="button"
              onClick={loadMarketData}
              disabled={loadingMarket}
              style={{
                backgroundColor: theme.heroGlassBg,
                color: theme.heroText,
                borderColor: theme.heroGlassBorder,
              }}
              className="min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border-2 shadow-sm hover:brightness-95 cursor-pointer disabled:opacity-50"
            >
              {loadingMarket ? '불러오는 중...' : '🔄 지표 새로고침'}
            </button>
          </div>

          {/* 3개 박스: 이름, 숫자, 물음표(?), 선그래프, '클릭해 보기' 버튼만 배치 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {indicatorCards.map((card) => (
              <div
                key={card.key}
                style={{
                  backgroundColor: theme.heroGlassBg,
                  borderColor: theme.heroGlassBorder,
                }}
                className="rounded-3xl p-4 sm:p-5 border-2 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold">{card.name}</span>
                  <span
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-extrabold shrink-0"
                    style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
                  >
                    ?
                  </span>
                </div>

                <div className="text-2xl sm:text-3xl font-extrabold">{card.displayValue}</div>

                {/* 추세 선그래프 */}
                <div className="py-1">
                  <IndicatorLineChart
                    history={card.history}
                    strokeColor={theme.progressBarBg}
                    height={52}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setActiveIndicatorModalKey(card.key)}
                  style={{
                    backgroundColor: theme.primaryBtnBg,
                    color: theme.primaryBtnText,
                  }}
                  className="w-full min-h-[40px] py-2 rounded-2xl text-xs sm:text-sm font-extrabold hover:opacity-95 cursor-pointer transition-opacity"
                >
                  클릭해 보기
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ===================================================== */}
        {/* ② 최초엔 위시리스트 영역 / 저장 후 재진입 시 소비 일기 영역 */}
        {/* ===================================================== */}
        {showDiaryMode ? (
          <ConsumptionDiaryCard
            todayStr={todayStr}
            entries={diaryEntries}
            setEntries={setDiaryEntries}
            goalName={goalName}
            goalAmount={goalAmount}
            onSyncAnalysis={handleSyncAnalysisWithDiary}
            isSyncing={loadingAnalysis}
            lastSyncedLabel={lastSyncedLabel}
            onEditWishlist={() => setShowDiaryMode(false)}
            theme={theme}
          />
        ) : (
          <section
            className="p-5 sm:p-7 rounded-3xl shadow-lg border-[3px] transition-all"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.accentBorder,
              color: theme.heroText,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="px-3 py-1 rounded-full text-xs font-extrabold border shadow-xs"
                  style={{
                    backgroundColor: theme.accentBg,
                    color: theme.accentText,
                    borderColor: theme.accentBorder,
                  }}
                >
                  STEP 1 · 핵심 목표
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  🚩 위시리스트 목표 정하기
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {flagPinnedNotice && (
                  <span className="text-xs font-extrabold text-emerald-600">
                    상단 표지판에 고정되었어요!
                  </span>
                )}
                {wasSavedPreviously && (
                  <button
                    type="button"
                    onClick={() => setShowDiaryMode(true)}
                    style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
                    className="px-3 py-1 rounded-xl border text-xs font-bold cursor-pointer"
                  >
                    📒 소비 일기로 돌아가기
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs sm:text-sm opacity-75 mb-4">
              사고 싶은 물건과 금액을 적은 뒤, <strong>저축 기간 달력</strong>과 <strong>현재 용돈</strong>을 입력하면 10대 요인 분석이 열립니다.
            </p>

            {/* 빠른 위시리스트 선택 칩 */}
            <div className="flex flex-wrap gap-2 mb-4">
              {wishlist.map((item) => {
                const isSelected = item.id === selectedWishId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectWishlist(item)}
                    style={
                      isSelected
                        ? {
                            backgroundColor: theme.accentBg,
                            borderColor: theme.accentBorder,
                            color: theme.accentText,
                          }
                        : { backgroundColor: theme.softBg, borderColor: theme.cardBorder }
                    }
                    className="min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold border-2 transition-all cursor-pointer"
                  >
                    {item.emoji} {item.name} ({item.amount.toLocaleString()}원)
                  </button>
                );
              })}
            </div>

            {/* 통합 목표 입력 */}
            <div
              className="rounded-3xl p-4 sm:p-5 border-2 space-y-4"
              style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-3.5 rounded-2xl border-2 border-black/10">
                <div className="sm:col-span-7">
                  <label htmlFor="unified-goal-name" className="block text-xs font-extrabold opacity-70 mb-1">
                    무엇을 사고 싶나요? (목표 이름)
                  </label>
                  <input
                    id="unified-goal-name"
                    type="text"
                    value={goalName}
                    onChange={(e) => {
                      setGoalName(e.target.value);
                      syncPinnedGoal(e.target.value, goalAmount);
                    }}
                    placeholder="예: 에어팟 프로 2세대, 아이패드 에어"
                    className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#faf9fc] focus:outline-none text-base font-bold"
                  />
                </div>

                <div className="sm:col-span-5 sm:border-l sm:border-black/10 sm:pl-3">
                  <label htmlFor="unified-goal-amount" className="block text-xs font-extrabold opacity-70 mb-1">
                    얼마가 필요한가요? (목표 금액)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="unified-goal-amount"
                      type="number"
                      min="0"
                      step="10000"
                      value={goalAmount}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value));
                        setGoalAmount(val);
                        syncPinnedGoal(goalName, val);
                      }}
                      className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#faf9fc] focus:outline-none text-base font-extrabold"
                    />
                    <span className="text-sm font-extrabold opacity-70 shrink-0">원</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveGoalToWishlist}
                style={{ backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }}
                className="w-full min-h-[46px] py-2.5 px-4 rounded-2xl font-extrabold text-sm hover:opacity-95 cursor-pointer transition-all"
              >
                🚩 상단 깃발 고정 &amp; 목록 저장
              </button>

              {/* 두 개의 필수 입력 버튼: [저축 기간 달력 설정] + [현재 용돈] */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCalendarModal(true)}
                  style={
                    isCalendarConfigured
                      ? {
                          backgroundColor: '#eaf6ec',
                          borderColor: '#7eb687',
                          color: '#254a2b',
                        }
                      : {
                          backgroundColor: '#ffffff',
                          borderColor: theme.accentBorder,
                          color: theme.heroText,
                        }
                  }
                  className="min-h-[54px] px-4 py-3 rounded-2xl border-2 text-sm font-extrabold flex items-center justify-between gap-2 cursor-pointer hover:brightness-95 shadow-sm"
                >
                  <span>📅 저축 기간 달력 설정</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/80 border border-black/10">
                    {isCalendarConfigured ? `✓ ${startDate.slice(5)}~${endDate.slice(5)}` : '입력 필요'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAllowanceModal(true)}
                  style={
                    isAllowanceConfigured
                      ? {
                          backgroundColor: '#eaf6ec',
                          borderColor: '#7eb687',
                          color: '#254a2b',
                        }
                      : {
                          backgroundColor: '#ffffff',
                          borderColor: theme.accentBorder,
                          color: theme.heroText,
                        }
                  }
                  className="min-h-[54px] px-4 py-3 rounded-2xl border-2 text-sm font-extrabold flex items-center justify-between gap-2 cursor-pointer hover:brightness-95 shadow-sm"
                >
                  <span>💰 현재 용돈</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/80 border border-black/10">
                    {isAllowanceConfigured
                      ? `✓ 보유 ${Number(currentMoney || 0).toLocaleString()}원`
                      : '입력 필요'}
                  </span>
                </button>
              </div>

              {/* 위 두 정보를 모두 입력 완료해야만 활성화되는 분석 버튼 */}
              <button
                type="button"
                disabled={!canAnalyze || loadingAnalysis}
                onClick={handleStartTenFactorAnalysis}
                style={
                  canAnalyze
                    ? {
                        backgroundColor: theme.accentBg,
                        color: theme.accentText,
                        borderColor: theme.accentBorder,
                      }
                    : {
                        backgroundColor: '#e6e4ec',
                        color: '#8f8b9c',
                        borderColor: '#d1cedb',
                      }
                }
                className="w-full min-h-[56px] py-3.5 px-5 rounded-2xl border-2 text-base font-extrabold shadow-sm cursor-pointer disabled:cursor-not-allowed transition-all"
              >
                {loadingAnalysis
                  ? '분석 준비 중...'
                  : canAnalyze
                  ? '🔍 이 물건 시세 10대 요인 분석'
                  : '🔒 저축 기간 달력과 현재 용돈을 모두 입력하면 열립니다'}
              </button>
            </div>
          </section>
        )}

        {/* 소비일기에 맞춰 분석 업데이트 실행 시 상단 피드백 배너 */}
        {diarySyncReport && (
          <div
            className="p-5 rounded-3xl border-2 shadow-sm animate-pop-in space-y-2"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.accentBorder,
              color: theme.heroText,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="px-3 py-1 rounded-full text-xs font-extrabold"
                style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
              >
                📒 소비 일기 연동 분석 반영 완료 ({diarySyncReport.entryCount}건)
              </span>
              <span className="text-xs font-bold opacity-75">
                조정된 현재 보유 자금: {diarySyncReport.adjustedMoney.toLocaleString()}원
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold leading-relaxed">
              {diarySyncReport.topCategory
                ? `최근 소비 일기에서 '${diarySyncReport.topCategory.name}' 지출(${diarySyncReport.topCategory.amount.toLocaleString()}원)이 가장 커요! 이 지출을 20%만 줄여도 매월 약 ${Math.round(diarySyncReport.topCategory.amount * 0.2).toLocaleString()}원을 더 모아 "${goalName}" 목표에 한 걸음 더 빨리 다가갈 수 있어요.`
                : `소비 일기의 저축(+${diarySyncReport.totalSavings.toLocaleString()}원)과 수입(+${diarySyncReport.totalIncome.toLocaleString()}원)이 반영되어 "${goalName}" 달성 계획이 최신화되었어요!`}
            </p>
          </div>
        )}

        {/* ===================================================== */}
        {/* ③ 분석 결과 영역: 소비 일기 모드일 때는 항상 아래에 표시 */}
        {/* ===================================================== */}
        {(hasAnalyzed || showDiaryMode) && (
          <WishlistMarketAnalyzer
            analysis={productAnalysis}
            loading={loadingAnalysis}
            isDeepOpen={isDeepOpen}
            onToggleDeep={() => setIsDeepOpen((prev) => !prev)}
            onAnalyzeItem={(itemQuery, presetAmt) => runProductAnalysis(itemQuery, presetAmt)}
            onApplyCompletedPrice={handleApplyCompletedPriceToGoal}
            theme={theme}
          />
        )}
      </main>

      {/* 우측 하단 캐릭터 고정: 분석 전에는 조용히 대기, 분석 완료/소비 일기 모드에서는 클릭 시 결론 팝업! */}
      <FloatingCharacterBuddy
        characterId={characterId}
        interactive={hasAnalyzed || showDiaryMode}
        badgeText={hasAnalyzed || showDiaryMode ? '💬 내 결론 들어볼래?' : ''}
        onClick={() => (hasAnalyzed || showDiaryMode) && setShowPlannerPopup(true)}
      />

      {/* ===================================================== */}
      {/* MODAL A: ECOS 지표 '클릭해 보기' 대형 중앙 팝업 */}
      {/* ===================================================== */}
      {activeModalGlossary && activeModalCard && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            className="w-full max-w-2xl rounded-[34px] border-4 p-6 sm:p-8 shadow-2xl animate-pop-in space-y-5"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.accentBorder,
              color: theme.heroText,
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-extrabold mb-2"
                  style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
                >
                  ECOS 경제 지표 상세 보기
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold">{activeModalGlossary.title}</h3>
                <p className="text-sm sm:text-base font-bold opacity-85 mt-1">
                  {activeModalGlossary.short}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndicatorModalKey(null)}
                className="w-10 h-10 rounded-full bg-black/5 hover:bg-black/10 font-extrabold cursor-pointer shrink-0"
                aria-label="닫기"
              >
                ✕
              </button>
            </div>

            <div
              className="p-5 rounded-3xl border-2 space-y-3"
              style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-bold opacity-75">현재 최신 수치</span>
                <span className="text-3xl font-extrabold">{activeModalCard.displayValue}</span>
              </div>
              <IndicatorLineChart
                history={activeModalCard.history}
                strokeColor={theme.primaryBtnBg}
                height={150}
                large
              />
              <div className="flex justify-between text-xs font-bold opacity-65">
                <span>{activeModalCard.history[0]?.date}</span>
                <span>추이 선그래프</span>
                <span>{activeModalCard.history[activeModalCard.history.length - 1]?.date}</span>
              </div>
            </div>

            <p className="text-sm sm:text-base leading-relaxed">{activeModalGlossary.detail}</p>

            <div
              className="p-4 rounded-2xl border-2 text-sm font-bold"
              style={{ backgroundColor: theme.softBg, borderColor: theme.accentBorder }}
            >
              ✨ {activeModalGlossary.example}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* MODAL B: 저축 기간 달력 설정 모달 */}
      {/* ===================================================== */}
      {showCalendarModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[32px] border-4 p-6 shadow-2xl animate-pop-in space-y-4"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.accentBorder,
              color: theme.heroText,
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold">📅 저축 기간 달력 설정</h3>
              <button
                type="button"
                onClick={() => setShowCalendarModal(false)}
                className="w-9 h-9 rounded-full bg-black/5 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">저축 시작일</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    setStartDate(val);
                    if (val >= endDate) setEndDate(addMonths(val, 1));
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-2xl border-2 border-black/15 font-bold bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">목표 완료일</label>
                <input
                  type="date"
                  min={addDays(startDate, 1)}
                  value={endDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    setEndDate(val);
                    const dt = parseLocalDate(val);
                    setCalendarMonth({ year: dt.getFullYear(), month: dt.getMonth() });
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-2xl border-2 border-black/15 font-bold bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '+1개월', m: 1 },
                { label: '+3개월', m: 3 },
                { label: '+6개월', m: 6 },
                { label: '+1년', m: 12 },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => applyQuickPeriod(b.m)}
                  style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
                  className="min-h-[40px] rounded-xl border text-xs font-extrabold cursor-pointer"
                >
                  {b.label}
                </button>
              ))}
            </div>

            <div
              className="rounded-2xl p-4 border-2"
              style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => shiftCalendarMonth(-1)}
                    className="w-9 h-9 rounded-xl bg-white border font-bold cursor-pointer"
                  >
                    ◀
                  </button>
                  <span className="font-extrabold text-sm">
                    {calendarMonth.year}년 {calendarMonth.month + 1}월
                  </span>
                  <button
                    type="button"
                    onClick={() => shiftCalendarMonth(1)}
                    className="w-9 h-9 rounded-xl bg-white border font-bold cursor-pointer"
                  >
                    ▶
                  </button>
                </div>
                <div className="flex gap-1 bg-white p-1 rounded-xl border">
                  <button
                    type="button"
                    onClick={() => setCalendarMode('start')}
                    style={
                      calendarMode === 'start'
                        ? { backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }
                        : {}
                    }
                    className="px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    시작일
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarMode('end')}
                    style={
                      calendarMode === 'end'
                        ? { backgroundColor: theme.accentBg, color: theme.accentText }
                        : {}
                    }
                    className="px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    목표일
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold opacity-65 mb-1">
                {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calendarGrid.map((cell, idx) => {
                  if (!cell) return <div key={`e-${idx}`} className="h-9" />;
                  const isStart = cell.dateStr === startDate;
                  const isEnd = cell.dateStr === endDate;
                  const inRange = cell.dateStr > startDate && cell.dateStr < endDate;
                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => handleCalendarDayClick(cell.dateStr)}
                      style={
                        isStart
                          ? { backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }
                          : isEnd
                          ? { backgroundColor: theme.accentBg, color: theme.accentText }
                          : inRange
                          ? { backgroundColor: '#ffffff' }
                          : { backgroundColor: 'rgba(255,255,255,0.6)' }
                      }
                      className="h-9 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsCalendarConfigured(true);
                setShowCalendarModal(false);
                if (wasSavedPreviously) persistWishlistConfig({ startDate, endDate });
              }}
              style={{ backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }}
              className="w-full min-h-[48px] rounded-2xl font-extrabold text-sm sm:text-base cursor-pointer"
            >
              ✓ 달력 설정 완료 (총 {diffInDays(startDate, endDate)}일)
            </button>
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* MODAL C: 현재 용돈 입력 모달 */}
      {/* ===================================================== */}
      {showAllowanceModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (Number(allowanceAmount) > 0 && currentMoney !== '') {
                setIsAllowanceConfigured(true);
                setShowAllowanceModal(false);
                if (wasSavedPreviously) {
                  persistWishlistConfig({
                    allowanceIntervalCount,
                    allowanceIntervalUnit,
                    allowanceAmount,
                    currentMoney,
                  });
                }
              }
            }}
            className="w-full max-w-md rounded-[32px] border-4 p-6 shadow-2xl animate-pop-in space-y-5"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.accentBorder,
              color: theme.heroText,
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold">💰 현재 용돈 입력</h3>
              <button
                type="button"
                onClick={() => setShowAllowanceModal(false)}
                className="w-9 h-9 rounded-full bg-black/5 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-extrabold">
                용돈을 얼마나 자주, 얼마씩 받나요?
              </label>
              <div className="grid grid-cols-12 gap-2">
                <input
                  type="number"
                  min="1"
                  max="90"
                  required
                  value={allowanceIntervalCount}
                  onChange={(e) => setAllowanceIntervalCount(Math.max(1, Number(e.target.value)))}
                  className="col-span-3 min-h-[48px] px-3 rounded-2xl border-2 border-black/15 text-center font-extrabold bg-white"
                />
                <select
                  value={allowanceIntervalUnit}
                  onChange={(e) => setAllowanceIntervalUnit(e.target.value)}
                  className="col-span-4 min-h-[48px] px-2.5 rounded-2xl border-2 border-black/15 font-extrabold bg-white"
                >
                  <option value="month">달마다</option>
                  <option value="week">주마다</option>
                  <option value="day">일마다</option>
                </select>
                <input
                  type="number"
                  min="1000"
                  step="1000"
                  required
                  placeholder="금액(원)"
                  value={allowanceAmount}
                  onChange={(e) => setAllowanceAmount(e.target.value)}
                  className="col-span-5 min-h-[48px] px-3 rounded-2xl border-2 border-black/15 font-extrabold bg-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="current-money-input" className="block text-sm font-extrabold">
                지금 현재 내가 가진 돈은 얼마인가요? (원)
              </label>
              <input
                id="current-money-input"
                type="number"
                min="0"
                step="1000"
                required
                placeholder="예: 35000 (없으면 0)"
                value={currentMoney}
                onChange={(e) => setCurrentMoney(e.target.value)}
                className="w-full min-h-[50px] px-4 py-3 rounded-2xl border-2 border-black/15 font-extrabold text-base bg-white"
              />
            </div>

            <button
              type="submit"
              style={{ backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }}
              className="w-full min-h-[48px] rounded-2xl font-extrabold text-sm sm:text-base cursor-pointer"
            >
              ✓ 현재 용돈 저장하기
            </button>
          </form>
        </div>
      )}

      {/* ===================================================== */}
      {/* MODAL D: 우측 하단 캐릭터 클릭 시 대빵만하게 뜨는 결론 팝업 */}
      {/* ===================================================== */}
      {showPlannerPopup && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[36px] border-4 p-6 sm:p-8 shadow-2xl animate-pop-in space-y-6"
            style={{
              background: theme.heroGradient,
              borderColor: theme.accentBorder,
              color: theme.heroText,
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className="inline-block px-3.5 py-1 rounded-full text-xs font-extrabold mb-2 border"
                  style={{
                    backgroundColor: theme.accentBg,
                    color: theme.accentText,
                    borderColor: theme.accentBorder,
                  }}
                >
                  ✨ 시세 비교 스냅샷 &amp; 스마트 저축 플래너
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold">
                  {productAnalysis?.emoji || '🎯'} {goalName} 한눈에 보는 구매·저축 결론
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPlannerPopup(false)}
                className="w-10 h-10 rounded-full bg-white/75 font-extrabold cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* 캐릭터가 직접 귀여운 말투로 해설해 주는 영역 */}
            <div
              className="rounded-3xl p-5 border-2 flex flex-col sm:flex-row items-center gap-4 shadow-sm"
              style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
            >
              <img
                src={character.image}
                alt={character.name}
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain shrink-0 animate-float"
              />
              <div className="space-y-2 text-center sm:text-left">
                <span
                  className="inline-block px-3 py-0.5 rounded-full text-xs font-extrabold"
                  style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
                >
                  🐾 {character.name}의 맞춤 해설
                </span>
                <p className="text-sm sm:text-base font-bold leading-relaxed">
                  &ldquo;{playerName}야! 내가 {goalName} 시세랑 네 지갑 사정을 꼼꼼히 계산해 봤어.{' '}
                  {plannerSummary.timingInfo.advice}&rdquo;
                </p>
              </div>
            </div>

            {/* ① 최적 구매 타이밍 + ② 맞춤형 저축 계획 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                className="rounded-3xl p-5 border-2 space-y-2"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
              >
                <div className="text-xs font-extrabold opacity-70">⏰ ① 최적의 구매 타이밍</div>
                <div className="text-lg font-extrabold">{plannerSummary.timingInfo.pressure}</div>
                <p className="text-xs sm:text-sm leading-relaxed">
                  {plannerSummary.timingInfo.advice}
                </p>
                {productAnalysis && (
                  <div className="text-xs font-bold pt-1 opacity-80">
                    권장 실거래가: {productAnalysis.completedTradeAvg.toLocaleString()}원
                  </div>
                )}
              </div>

              <div
                className="rounded-3xl p-5 border-2 space-y-2"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.accentBorder }}
              >
                <div className="text-xs font-extrabold opacity-70">
                  🐷 ② {character.name}의 저축 계획 ({plannerSummary.totalDays}일)
                </div>
                <div className="text-base sm:text-lg font-extrabold leading-snug">
                  {diarySyncReport ? '소비일기를 반영한 현재 보유 자금' : '지금 가진 돈'}{' '}
                  {plannerSummary.safeCurrentMoney.toLocaleString()}원을 빼면{' '}
                  <span
                    className="px-2 py-0.5 rounded-lg"
                    style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
                  >
                    앞으로 {plannerSummary.remainingNeeded.toLocaleString()}원
                  </span>
                  이 더 필요해!
                </div>
                <p className="text-xs sm:text-sm font-bold leading-relaxed">
                  매주 {plannerSummary.weeklyNeeded.toLocaleString()}원 (또는 매월{' '}
                  {plannerSummary.monthlyNeeded.toLocaleString()}원)씩 모으면 목표일({endDate})에 딱 살 수 있어!
                </p>
                <div className="text-xs opacity-75 font-semibold">
                  내 용돈 설정: {plannerSummary.allowanceSummary}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPlannerPopup(false)}
              style={{ backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }}
              className="w-full min-h-[48px] rounded-2xl font-extrabold text-sm sm:text-base cursor-pointer"
            >
              고마워 {character.name}! 확인 완료 ✓
            </button>
          </div>
        </div>
      )}

      {/* 목표 달성 특별 축하 애니메이션 (1회성) */}
      <GoalCelebrationOverlay
        isOpen={Boolean(celebrationGoal)}
        badgeText="실생활 목표 달성!"
        title={`${celebrationGoal?.name || '목표'} 금액을 모았어요!`}
        subtitle={`목표 금액 ${Number(celebrationGoal?.amount || 0).toLocaleString()}원을 넘겨 현재 ${Number(celebrationGoal?.totalMoney || 0).toLocaleString()}원을 달성했어요!`}
        characterImage={character.image}
        characterName={character.name}
        onClose={() => setCelebrationGoal(null)}
      />
    </div>
  );
}
