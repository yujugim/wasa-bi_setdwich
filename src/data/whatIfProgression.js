export const CYCLE_DAYS = 10;

export const SHOP_PROPERTIES = [
  {
    id: 'bakery',
    name: '작은 동네 빵집',
    type: '기본 점포',
    purchasePrice: 0,
    value: 450000,
    dailyIncome: 38000,
    dailyMaint: 9000,
    desc: '매일 빵을 구워 현금을 벌 수 있는 기본 가게예요.',
  },
  {
    id: 'studio_room',
    name: '역세권 미니 원룸',
    type: '임대 자산',
    purchasePrice: 280000,
    value: 280000,
    dailyIncome: 22000,
    dailyMaint: 6000,
    desc: '임대 수익이 들어오지만 5일마다 유지비가 조금 늘어요.',
  },
  {
    id: 'cafe_corner',
    name: '골목 로스터리 키오스크',
    type: '상업 자산',
    purchasePrice: 460000,
    value: 460000,
    dailyIncome: 36000,
    dailyMaint: 10000,
    desc: '수익성이 높지만 자금 여력이 충분할 때 매입해야 안전해요.',
  },
];

export const ACHIEVEMENT_BADGES = [
  {
    id: 'tiny_drops',
    emoji: '🐷',
    title: '티끌 모아 태산',
    desc: '예금 통장 잔고 150,000원 이상 달성하기',
  },
  {
    id: 'first_repay',
    emoji: '💳',
    title: '첫 대출 상환 완료',
    desc: '긴급 대출금을 1원 이상 직접 상환하기',
  },
  {
    id: 'debt_free',
    emoji: '🕊️',
    title: '무부채 자립 성공',
    desc: '생긴 대출을 모두 갚아 0원으로 만들기',
  },
  {
    id: 'crisis_master',
    emoji: '🧠',
    title: '위기 극복의 달인',
    desc: '경제 알림 위기를 4회 이상 현명하게 해결하기',
  },
  {
    id: 'cashflow_pro',
    emoji: '📊',
    title: '철저한 현금 흐름 관리자',
    desc: '5일 주기 고정 지출을 대출 없이 2회 이상 통과하기',
  },
  {
    id: 'scam_shield',
    emoji: '🛡️',
    title: '금융 사기 철벽 방어',
    desc: '불법 사금융·스미싱 함정을 거절해 자산을 지켜내기',
  },
  {
    id: 'property_owner',
    emoji: '🏡',
    title: '동네 작은 건물주',
    desc: '부동산 자산을 2개 이상 보유하기',
  },
  {
    id: 'marathon_10',
    emoji: '🏁',
    title: '10일 계획 완주자',
    desc: '10일 계획 주기를 파산 없이 성공적으로 완주하기',
  },
];

export const PLAN_STRATEGIES = [
  {
    id: 'save',
    title: '선저축 집중 플랜',
    desc: '여유 현금으로 매일 안전 예금을 차곡차곡 쌓아요.',
  },
  {
    id: 'liquidity',
    title: '현금 유동성 방어 플랜',
    desc: '고지서 마감 전 현금을 넉넉히 남겨 연체·대출을 막아요.',
  },
  {
    id: 'wellness',
    title: '체력·멘탈 회복 플랜',
    desc: '침대 휴식을 챙겨 체력과 스트레스를 안정적으로 관리해요.',
  },
  {
    id: 'asset',
    title: '자산 확장 플랜',
    desc: '종잣돈을 모아 새 부동산 자산으로 일일 수익을 늘려요.',
  },
];

export const INITIAL_TEN_DAY_PLAN = {
  strategyId: 'liquidity',
  title: '현금 유동성 방어 플랜',
  targetSaveDays: 3,
  minCashBuffer: 50000,
  memo: '고지서 마감 전 최소 현금 50,000원을 남겨두고 무리하지 않게 저축하기',
};

/**
 * 최근 10일간 활동 기록과 목표 달성 정도를 분석하여
 * 기존 계획의 적절성을 판단하고, 무리하지 않는 다음 10일 계획을 제안합니다.
 */
export function analyzeTenDayCycle({
  cycleNumber,
  cycleLogs = [],
  previousPlan = INITIAL_TEN_DAY_PLAN,
  cash,
  savings,
  debt,
  condition,
  stress,
  creditIndex,
  ownedIds,
}) {
  const saveDays = cycleLogs.filter((l) => l.saved).length;
  const workDays = cycleLogs.filter((l) => l.worked).length;
  const restDays = cycleLogs.filter((l) => l.rested).length;
  const billPaidCount = cycleLogs.filter((l) => l.billPaid).length;
  const avgCondition =
    cycleLogs.length > 0
      ? Math.round(cycleLogs.reduce((s, l) => s + l.condition, 0) / cycleLogs.length)
      : condition;
  const avgStress =
    cycleLogs.length > 0
      ? Math.round(cycleLogs.reduce((s, l) => s + l.stress, 0) / cycleLogs.length)
      : stress;

  const targetSaveDays = Math.max(1, Number(previousPlan?.targetSaveDays) || 3);
  const saveRate = Math.min(100, Math.round((saveDays / targetSaveDays) * 100));
  const bufferKept = cash >= (Number(previousPlan?.minCashBuffer) || 50000);
  const adherenceScore = Math.min(
    100,
    Math.round(
      saveRate * 0.45 +
        (debt === 0 ? 25 : 5) +
        (bufferKept ? 15 : 5) +
        (avgCondition >= 55 ? 15 : 5)
    )
  );

  // 잘 실천한 부분 & 부족했던 부분 구분
  const strengths = [];
  const improvements = [];

  if (saveDays >= targetSaveDays) {
    strengths.push(`저축 목표(${targetSaveDays}일)를 ${saveDays}일 달성해 계획 실천력이 매우 높았어요.`);
  } else if (saveDays > 0) {
    strengths.push(`바쁜 일정 속에서도 ${saveDays}일 동안 예금 적립을 꾸준히 이어갔어요.`);
  }
  if (debt === 0) {
    strengths.push('긴급 대출 0원으로 건전한 재무 상태를 지켰어요.');
  } else {
    improvements.push(`긴급 대출(${debt.toLocaleString()}원)이 발생해 다음 주기에는 현금 방어가 필요해요.`);
  }
  if (bufferKept) {
    strengths.push(`최소 비상 현금(${(previousPlan?.minCashBuffer || 50000).toLocaleString()}원) 이상을 안정적으로 유지했어요.`);
  } else {
    improvements.push('고지서 마감 전 현금 여유가 부족해 유동성 압박이 있었어요.');
  }
  if (avgStress >= 55 || avgCondition <= 45) {
    improvements.push(`평균 체력(${avgCondition}%)이 낮고 스트레스(${avgStress}%)가 높아 휴식 배분이 부족했어요.`);
  } else if (restDays > 0) {
    strengths.push(`체력(${avgCondition}%)과 스트레스(${avgStress}%) 균형을 안정적으로 관리했어요.`);
  }
  if (billPaidCount >= 2) {
    strengths.push(`5일 주기 고지서를 ${billPaidCount}회 제때 납부해 신용을 지켰어요.`);
  }
  if (saveDays < targetSaveDays) {
    improvements.push(`저축 목표(${targetSaveDays}일) 중 ${saveDays}일만 달성되어 목표 빈도를 현실적으로 조정하면 좋아요.`);
  }

  if (strengths.length === 0) {
    strengths.push(`${cycleNumber}번째 10일 주기를 끝까지 완주하며 경제 흐름을 경험했어요.`);
  }
  if (improvements.length === 0) {
    improvements.push('전반적인 균형이 아주 좋아요! 무리하지 않는 선에서 다음 단계로 확장해 보세요.');
  }

  // 기존 계획 적절성 판단
  let planJudgment = '적정함';
  let judgmentDetail = `지난 계획('${previousPlan.title}')의 실천도는 ${adherenceScore}%로 현재 생활 패턴에 잘 맞았어요.`;
  if (adherenceScore < 55 || debt > 0 || avgStress >= 65) {
    planJudgment = '조정 필요 (다소 버거움)';
    judgmentDetail = `실천도 ${adherenceScore}%로, 지출 압박이나 체력 소모가 커서 목표 강도를 조금 낮추고 현금·휴식 비중을 늘릴 필요가 있어요.`;
  } else if (adherenceScore >= 85 && cash >= 180000 && debt === 0) {
    planJudgment = '여유 있음 (한 단계 확장 추천)';
    judgmentDetail = `실천도 ${adherenceScore}%로 매우 안정적이에요! 무리 없는 범위에서 저축이나 자산 비중을 소폭 늘려볼 수 있어요.`;
  }

  // 실제 기록 기반, 무리하지 않는 새 10일 계획 제안
  let nextStrategyId = previousPlan?.strategyId || 'liquidity';
  let nextTargetSaveDays = targetSaveDays;
  let nextMinCashBuffer = Number(previousPlan?.minCashBuffer) || 50000;
  let nextMemo = '';

  if (avgStress >= 55 || avgCondition <= 50) {
    nextStrategyId = 'wellness';
    nextTargetSaveDays = Math.max(2, Math.min(4, saveDays + 1));
    nextMinCashBuffer = 60000;
    nextMemo = '하루에 최소 1번은 체력을 살피며 무리하지 않게 저축·근무를 병행하기';
  } else if (debt > 0 || !bufferKept) {
    nextStrategyId = 'liquidity';
    nextTargetSaveDays = Math.max(2, Math.min(4, saveDays));
    nextMinCashBuffer = 70000;
    nextMemo = '대출 상환과 고지서 대비 현금 70,000원 확보를 최우선으로 두기';
  } else if (ownedIds.length < 2 && cash + savings >= 290000 && adherenceScore >= 75) {
    nextStrategyId = 'asset';
    nextTargetSaveDays = Math.min(5, Math.max(3, saveDays));
    nextMinCashBuffer = 60000;
    nextMemo = '안정적인 현금 여유를 지키면서 소규모 임대/상업 자산 1곳 늘려보기';
  } else {
    nextStrategyId = 'save';
    nextTargetSaveDays = Math.min(6, Math.max(2, saveDays + (saveDays >= targetSaveDays ? 1 : 0)));
    nextMinCashBuffer = 55000;
    nextMemo = '무리 없는 빈도로 안전 예금을 적립하며 신용과 현금 흐름 유지하기';
  }

  const strategyMeta = PLAN_STRATEGIES.find((s) => s.id === nextStrategyId) || PLAN_STRATEGIES[1];

  const suggestedPlan = {
    strategyId: strategyMeta.id,
    title: strategyMeta.title,
    targetSaveDays: nextTargetSaveDays,
    minCashBuffer: nextMinCashBuffer,
    memo: nextMemo,
  };

  // 이전 계획 vs 새 계획 달라진 점 정리
  const changes = [];
  if (previousPlan.title !== suggestedPlan.title) {
    changes.push(`집중 전략: "${previousPlan.title}" → "${suggestedPlan.title}"`);
  } else {
    changes.push(`집중 전략: "${suggestedPlan.title}" 유지 (안정적 흐름 반영)`);
  }
  if (targetSaveDays !== suggestedPlan.targetSaveDays) {
    changes.push(`10일간 목표 저축 횟수: ${targetSaveDays}회 → ${suggestedPlan.targetSaveDays}회`);
  }
  if ((previousPlan.minCashBuffer || 50000) !== suggestedPlan.minCashBuffer) {
    changes.push(
      `비상 현금 기준: ${(previousPlan.minCashBuffer || 50000).toLocaleString()}원 → ${suggestedPlan.minCashBuffer.toLocaleString()}원`
    );
  }
  if (changes.length === 1) {
    changes.push(`실천 목표: 최근 ${saveDays}일 저축·${workDays}일 근무 패턴에 맞춰 난이도를 미세 조정했어요.`);
  }

  return {
    cycleNumber,
    summaryStats: {
      saveDays,
      workDays,
      restDays,
      billPaidCount,
      avgCondition,
      avgStress,
      adherenceScore,
      creditGradeIndex: creditIndex,
    },
    planJudgment,
    judgmentDetail,
    strengths,
    improvements,
    changes,
    suggestedPlan,
  };
}

export function evaluateWhatIfEnding({
  cash,
  savings,
  debt,
  creditIndex,
  condition,
  stress,
  ownedIds,
  unlockedBadges,
  stats,
}) {
  const propertyAssets = SHOP_PROPERTIES.filter((p) => ownedIds.includes(p.id)).reduce(
    (sum, p) => sum + p.value,
    0
  );
  const netWorth = cash + savings + propertyAssets - debt;

  if (debt > 50000 || creditIndex <= 1 || (condition <= 15 && stress >= 85)) {
    return {
      id: 'liquidity_crisis',
      emoji: '💸',
      badge: 'ENDING · 유동성 경고',
      title: '현금 흐름 위기와 재도전',
      summary:
        '예상치 못한 지출과 대출, 혹은 과도한 스트레스가 겹치며 한 달 살이가 버거웠어요. 하지만 실패의 원인을 알았으니 다음 한 달은 훨씬 단단하게 설계할 수 있어요!',
      advice: '고정 지출일(5일 주기) 전에 항상 비상 현금을 남겨 두고, 무리한 할부·고금리 유혹은 꼭 피하세요.',
      netWorth,
    };
  }

  if (debt === 0 && netWorth >= 780000 && creditIndex >= 3 && unlockedBadges.length >= 4) {
    return {
      id: 'economy_master',
      emoji: '🌟',
      badge: 'TRUE ENDING · S등급',
      title: '전설의 경제 마스터',
      summary:
        '빚 없이 탄탄한 현금 흐름을 지키고, 예금과 소규모 자산, 컨디션까지 완벽한 균형을 이루었어요! 어떤 경제 위기가 와도 흔들리지 않는 진정한 자립 시민입니다.',
      advice: '당신은 이미 실전 금융 감각이 최상위권이에요. 이 습관을 실생활 용돈 관리에도 그대로 이어가 보세요!',
      netWorth,
    };
  }

  if (ownedIds.length >= 2 && debt === 0) {
    return {
      id: 'asset_builder',
      emoji: '🏡',
      badge: 'ENDING · 자산 성장형',
      title: '동네 소상공인 자산가',
      summary:
        '열심히 모은 현금으로 새로운 부동산 자산을 매입하고 유지비와 임대 흐름을 성공적으로 관리해 냈어요!',
      advice: '자산을 늘릴 때는 항상 유지비와 공실 리스크를 감당할 유동성(현금)을 함께 확보하는 게 핵심이에요.',
      netWorth,
    };
  }

  if (savings >= 220000 || stats.depositCount >= 3) {
    return {
      id: 'savings_king',
      emoji: '🐷',
      badge: 'ENDING · 저축 전략형',
      title: '성실한 티끌모아 저축왕',
      summary:
        '충동 소비를 꾹 참고 틈틈이 예금 통장을 불려 나갔어요. 복리와 이자의 힘을 믿는 꾸준한 저축가입니다!',
      advice: '저축 습관이 아주 탄탄해요. 앞으로는 모은 종잣돈을 어디에 현명하게 투자할지도 함께 고민해 보세요.',
      netWorth,
    };
  }

  if (stats.smartDefenseCount >= 4 && creditIndex >= 3) {
    return {
      id: 'risk_guardian',
      emoji: '🛡️',
      badge: 'ENDING · 리스크 방어형',
      title: '현명한 리스크 수호자',
      summary:
        '불법 사금융, 스미싱, 할부 함정 같은 위험 신호를 정확히 간파해 내 자산과 신용등급을 철벽처럼 지켜냈어요.',
      advice: '돈을 버는 것만큼이나 사기와 나쁜 빚으로부터 돈을 지키는 능력이 뛰어납니다!',
      netWorth,
    };
  }

  return {
    id: 'yolo_balanced',
    emoji: '🛍️',
    badge: 'ENDING · 자유 소비형',
    title: '오늘을 즐기는 자유 소비가',
    summary:
      '파산 없이 30일을 무사히 완주했지만, 저축이나 자산 증식보다는 현재의 기분과 소비를 더 우선한 한 달이었어요.',
    advice: '다음 한 달에서는 소득의 30%를 먼저 예금에 떼어 두는 "선저축"에 도전해 보는 건 어떨까요?',
    netWorth,
  };
}
