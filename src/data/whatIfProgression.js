export const MAX_DAYS = 30;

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
    id: 'marathon_30',
    emoji: '🏁',
    title: '한 달(30일) 완주자',
    desc: '30일 동안 파산 없이 끝까지 살아남기',
  },
];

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
